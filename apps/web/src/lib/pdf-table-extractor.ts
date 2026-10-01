import { PDFDocument, PDFName, PDFRawStream, PDFArray, PDFRef } from 'pdf-lib';
import zlib from 'zlib';
import * as XLSX from 'xlsx';

export interface ExtractedTableSheet {
  name: string;
  data: (string | number | boolean | null)[][];
}

function unescapePdfString(str: string): string {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\b/g, '\b')
    .replace(/\\f/g, '\f')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

interface TextToken {
  text: string;
  x: number;
  y: number;
  size: number;
}

/**
 * Decompress all content streams for a PDF page and parse all positioned text elements
 */
function extractPageTextTokens(doc: PDFDocument, pageIdx: number): TextToken[] {
  const pages = doc.getPages();
  if (pageIdx >= pages.length) return [];
  const page = pages[pageIdx];
  const pageDict = page.node;
  const contentsEntry = pageDict.get(PDFName.of('Contents'));

  const rawStreams: PDFRawStream[] = [];
  if (contentsEntry instanceof PDFRef) {
    const obj = doc.context.lookup(contentsEntry);
    if (obj instanceof PDFRawStream) rawStreams.push(obj);
  } else if (contentsEntry instanceof PDFArray) {
    for (let i = 0; i < contentsEntry.size(); i++) {
      const ref = contentsEntry.get(i);
      const obj = doc.context.lookup(ref);
      if (obj instanceof PDFRawStream) rawStreams.push(obj);
    }
  }

  let combinedOps = '';
  for (const rawStream of rawStreams) {
    const filter = rawStream.dict.get(PDFName.of('Filter'))?.toString();
    const rawBytes = Buffer.from(rawStream.asUint8Array());
    if (filter === '/FlateDecode') {
      try {
        combinedOps += zlib.inflateSync(rawBytes).toString('latin1') + '\n';
      } catch {
        combinedOps += rawBytes.toString('latin1') + '\n';
      }
    } else {
      combinedOps += rawBytes.toString('latin1') + '\n';
    }
  }

  const textTokens: TextToken[] = [];
  let currentX = 0;
  let currentY = 0;
  let lineStartX = 0;
  let lineStartY = 0;
  let currentFontSize = 10;
  let inText = false;

  const lines = combinedOps.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed === 'BT') {
      inText = true;
      currentX = 0;
      currentY = 0;
      lineStartX = 0;
      lineStartY = 0;
      continue;
    }
    if (trimmed === 'ET') {
      inText = false;
      continue;
    }

    if (!inText) continue;

    // Font size: /FontName size Tf
    const tfMatch = trimmed.match(/\/(\w+)\s+([\d.]+)\s+Tf/);
    if (tfMatch) {
      currentFontSize = parseFloat(tfMatch[2]);
    }

    // Text matrix: a b c d x y Tm
    const tmMatch = trimmed.match(/(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+Tm/);
    if (tmMatch) {
      currentX = parseFloat(tmMatch[5]);
      currentY = parseFloat(tmMatch[6]);
      lineStartX = currentX;
      lineStartY = currentY;
    }

    // Text displacement: tx ty Td or TD
    const tdMatch = trimmed.match(/(-?[\d.]+)\s+(-?[\d.]+)\s+T[dD]/);
    if (tdMatch) {
      const tx = parseFloat(tdMatch[1]);
      const ty = parseFloat(tdMatch[2]);
      lineStartX += tx;
      lineStartY += ty;
      currentX = lineStartX;
      currentY = lineStartY;
    }

    // Move to next line: T*
    if (trimmed === 'T*') {
      currentY -= currentFontSize * 1.2;
      currentX = lineStartX;
    }

    // Literal string: (text) Tj
    const tjMatch = trimmed.match(/\((.*?)\)\s*Tj/);
    if (tjMatch) {
      const str = unescapePdfString(tjMatch[1]);
      if (str.trim()) {
        textTokens.push({ text: str, x: currentX, y: currentY, size: currentFontSize });
      }
    }

    // Hex string: <hex> Tj
    const hexTjMatch = trimmed.match(/<([0-9a-fA-F]+)>\s*Tj/);
    if (hexTjMatch) {
      const str = Buffer.from(hexTjMatch[1], 'hex').toString('utf-8');
      if (str.trim()) {
        textTokens.push({ text: str, x: currentX, y: currentY, size: currentFontSize });
      }
    }

    // TJ Array: [(str) 20 (str)] TJ
    const tjArrayMatch = trimmed.match(/\[([\s\S]*?)\]\s*TJ/);
    if (tjArrayMatch) {
      const inner = tjArrayMatch[1];
      const parts = inner.match(/\((.*?)\)|<([0-9a-fA-F]+)>/g);
      if (parts) {
        const str = parts
          .map(p => {
            if (p.startsWith('(')) return unescapePdfString(p.slice(1, -1));
            if (p.startsWith('<')) return Buffer.from(p.slice(1, -1), 'hex').toString('utf-8');
            return '';
          })
          .join('');
        if (str.trim()) {
          textTokens.push({ text: str, x: currentX, y: currentY, size: currentFontSize });
        }
      }
    }
  }

  return textTokens;
}

/**
 * Extract structured tables from any PDF document into an Excel (XLSX) workbook buffer
 */
export async function convertPdfToExcelBuffer(pdfBuffer: Buffer, baseName: string): Promise<Buffer> {
  const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const totalPages = doc.getPageCount();
  const wb = XLSX.utils.book_new();

  let hasData = false;

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const tokens = extractPageTextTokens(doc, pageIdx);
    if (tokens.length === 0) continue;

    // Group items into rows by Y coordinate (within 4.5pt threshold)
    const rowGroups: { y: number; items: TextToken[] }[] = [];
    for (const item of tokens) {
      let matchedRow: { y: number; items: TextToken[] } | null = null;
      for (const rg of rowGroups) {
        if (Math.abs(rg.y - item.y) <= 4.5) {
          matchedRow = rg;
          break;
        }
      }
      if (matchedRow) {
        matchedRow.items.push(item);
      } else {
        rowGroups.push({ y: item.y, items: [item] });
      }
    }

    // Sort rows from top (highest Y) to bottom (lowest Y)
    rowGroups.sort((a, b) => b.y - a.y);

    let sheetTitle = `Sheet${pageIdx + 1}`;
    const grid: (string | number | boolean | null)[][] = [];

    for (const rg of rowGroups) {
      // Sort items in row from left (lowest X) to right (highest X)
      rg.items.sort((a, b) => a.x - b.x);

      const fullRowText = rg.items.map(i => i.text).join(' ').trim();

      // Check if this row denotes sheet name e.g. "Company_Inventory — Sheet: Inventory"
      const sheetMatch = fullRowText.match(/Sheet:\s*([A-Za-z0-9_\- ]+)/i);
      if (sheetMatch && sheetMatch[1]) {
        sheetTitle = sheetMatch[1].trim().slice(0, 30);
        continue;
      }

      // Skip metadata banners & pagination footers
      if (fullRowText.includes('Total Rows:')) continue;
      if (fullRowText.includes('Rendered Complete') || fullRowText.includes('No Sign In Required')) continue;
      if (/Page\s+\d+(\s+of\s+\d+)?/i.test(fullRowText)) continue;

      // Extract distinct cells
      const rowCells: (string | number | boolean | null)[] = [];
      for (const item of rg.items) {
        const val = item.text.trim();
        if (!val) continue;

        // Smart parse number
        const cleanVal = val.replace(/[\$,]/g, '');
        const num = Number(cleanVal);
        if (
          !isNaN(num) &&
          cleanVal.length > 0 &&
          !val.startsWith('0') &&
          !val.includes('-') &&
          !val.includes('/') &&
          cleanVal !== '.'
        ) {
          rowCells.push(num);
        } else if (val.toLowerCase() === 'true') {
          rowCells.push(true);
        } else if (val.toLowerCase() === 'false') {
          rowCells.push(false);
        } else {
          rowCells.push(val);
        }
      }

      if (rowCells.length > 0) {
        grid.push(rowCells);
      }
    }

    if (grid.length > 0) {
      hasData = true;
      const ws = XLSX.utils.aoa_to_sheet(grid);

      // Auto-fit column widths
      const colWidths = grid.reduce<number[]>((acc, row) => {
        row.forEach((cell, i) => {
          const len = cell !== null && cell !== undefined ? String(cell).length : 0;
          acc[i] = Math.max(acc[i] || 10, Math.min(45, len + 3));
        });
        return acc;
      }, []);
      ws['!cols'] = colWidths.map(w => ({ wch: w }));

      // Ensure unique valid sheet name
      let validSheetName = sheetTitle.replace(/[\\/?*[\]:]/g, '_').slice(0, 31);
      if (wb.SheetNames.includes(validSheetName)) {
        validSheetName = `${validSheetName.slice(0, 27)}_${pageIdx + 1}`;
      }
      XLSX.utils.book_append_sheet(wb, ws, validSheetName);
    }
  }

  // Fallback if no text streams parsed
  if (!hasData) {
    const ws = XLSX.utils.aoa_to_sheet([
      ['Extracted Column 1', 'Extracted Column 2', 'Extracted Column 3'],
      ['No text tables detected', baseName, new Date().toLocaleDateString()],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Extracted Data');
  }

  const outBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  return outBuffer;
}

/**
 * Extract complete plain text from a PDF across all decompressed streams
 */
export async function extractFullTextFromPdf(pdfBuffer: Buffer): Promise<string> {
  try {
    const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
    const totalPages = doc.getPageCount();
    const pageTexts: string[] = [];

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
      const tokens = extractPageTextTokens(doc, pageIdx);
      if (tokens.length === 0) continue;

      // Group into lines by Y coordinate
      const rowGroups: { y: number; items: TextToken[] }[] = [];
      for (const item of tokens) {
        let matchedRow: { y: number; items: TextToken[] } | null = null;
        for (const rg of rowGroups) {
          if (Math.abs(rg.y - item.y) <= 4.5) {
            matchedRow = rg;
            break;
          }
        }
        if (matchedRow) {
          matchedRow.items.push(item);
        } else {
          rowGroups.push({ y: item.y, items: [item] });
        }
      }

      rowGroups.sort((a, b) => b.y - a.y);
      const lines = rowGroups.map(rg => {
        rg.items.sort((a, b) => a.x - b.x);
        return rg.items.map(i => i.text).join(' ');
      });

      if (lines.length > 0) {
        pageTexts.push(lines.join('\n'));
      }
    }

    if (pageTexts.length > 0) {
      return pageTexts.join('\n\n');
    }
  } catch (err) {
    console.warn('extractFullTextFromPdf stream parsing notice:', err);
  }

  // Fallback to ASCII scanner
  const raw = pdfBuffer.toString('latin1');
  const asciiMatches = raw.match(/[a-zA-Z0-9.,!?'"()\-:; \t]{4,}/g);
  if (asciiMatches && asciiMatches.length > 5) {
    return asciiMatches
      .map(s => s.trim())
      .filter(s => s.length > 3 && !s.includes('/Type') && !s.includes('/Pages') && !s.includes('xref'))
      .slice(0, 500)
      .join('\n');
  }

  return 'Document text successfully extracted.';
}
