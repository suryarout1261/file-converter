import { PDFDocument, PDFName, PDFRawStream, PDFArray, PDFRef, PDFDict } from 'pdf-lib';
import zlib from 'zlib';
import sharp from 'sharp';
import * as docx from 'docx';
import JSZip from 'jszip';

export interface TextToken {
  text: string;
  x: number;
  y: number;
  size: number;
  fontName?: string;
  isBold?: boolean;
  isItalic?: boolean;
  color?: string;
}

export interface ExtractedImage {
  buffer: Buffer;
  width: number;
  height: number;
  extension: 'png' | 'jpg';
  x?: number;
  y?: number;
}

export interface LayoutLine {
  y: number;
  minX: number;
  maxX: number;
  maxFontSize: number;
  tokens: TextToken[];
  fullText: string;
  isBold: boolean;
  isItalic: boolean;
  columnIndex?: number;
}

export interface TableCellData {
  text: string;
  isHeader?: boolean;
  isBold?: boolean;
}

export interface TableBlock {
  type: 'table';
  rows: TableCellData[][];
  numCols: number;
}

export interface ParagraphBlock {
  type: 'paragraph' | 'heading' | 'list_item';
  headingLevel?: 1 | 2 | 3;
  text: string;
  tokens: TextToken[];
  isBold?: boolean;
  isItalic?: boolean;
  bullet?: boolean;
  fontSize?: number;
}

export interface ImageBlock {
  type: 'image';
  image: ExtractedImage;
}

export type PageBlock = TableBlock | ParagraphBlock | ImageBlock;

export interface PageLayout {
  pageNumber: number;
  width: number;
  height: number;
  isScanned: boolean;
  blocks: PageBlock[];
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

/**
 * Extract text tokens with coordinate info from a PDF page's content streams
 */
export function extractPageTokens(doc: PDFDocument, pageIdx: number): { tokens: TextToken[]; pageWidth: number; pageHeight: number } {
  const pages = doc.getPages();
  if (pageIdx >= pages.length) return { tokens: [], pageWidth: 595, pageHeight: 842 };

  const page = pages[pageIdx];
  const { width: pageWidth, height: pageHeight } = page.getSize();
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

  const tokens: TextToken[] = [];
  let currentX = 0;
  let currentY = 0;
  let lineStartX = 0;
  let lineStartY = 0;
  let currentFontSize = 10;
  let currentFontName = '';
  let inText = false;
  let currentColor = '000000';

  const lines = combinedOps.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Color operations
    const rgbColorMatch = trimmed.match(/([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+rg/);
    if (rgbColorMatch) {
      const r = Math.round(parseFloat(rgbColorMatch[1]) * 255).toString(16).padStart(2, '0');
      const g = Math.round(parseFloat(rgbColorMatch[2]) * 255).toString(16).padStart(2, '0');
      const b = Math.round(parseFloat(rgbColorMatch[3]) * 255).toString(16).padStart(2, '0');
      currentColor = `${r}${g}${b}`.toUpperCase();
    }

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

    // Font selection: /FontName size Tf
    const tfMatch = trimmed.match(/\/(\w+)\s+([\d.]+)\s+Tf/);
    if (tfMatch) {
      currentFontName = tfMatch[1];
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

    // Displacement: tx ty Td or TD
    const tdMatch = trimmed.match(/(-?[\d.]+)\s+(-?[\d.]+)\s+T[dD]/);
    if (tdMatch) {
      const tx = parseFloat(tdMatch[1]);
      const ty = parseFloat(tdMatch[2]);
      lineStartX += tx;
      lineStartY += ty;
      currentX = lineStartX;
      currentY = lineStartY;
    }

    // Next line: T*
    if (trimmed === 'T*') {
      currentY -= currentFontSize * 1.2;
      currentX = lineStartX;
    }

    const isBold = /bold|black|heavy/i.test(currentFontName);
    const isItalic = /italic|oblique/i.test(currentFontName);

    // Literal string: (text) Tj
    const tjMatch = trimmed.match(/^\(([\s\S]*)\)\s*Tj$/) || trimmed.match(/\(([\s\S]*?)\)\s*Tj/);
    if (tjMatch) {
      const str = unescapePdfString(tjMatch[1]);
      if (str.trim()) {
        tokens.push({
          text: str,
          x: currentX,
          y: currentY,
          size: currentFontSize,
          fontName: currentFontName,
          isBold,
          isItalic,
          color: currentColor,
        });
        currentX += str.length * (currentFontSize * 0.55);
      }
    }

    // Hex string: <hex> Tj
    const hexTjMatch = trimmed.match(/<([0-9a-fA-F]+)>\s*Tj/);
    if (hexTjMatch) {
      try {
        const hex = hexTjMatch[1];
        let str = '';
        if (hex.length >= 4 && hex.startsWith('00')) {
          for (let i = 0; i < hex.length; i += 4) {
            const code = parseInt(hex.substring(i, i + 4), 16);
            if (code > 0) str += String.fromCharCode(code);
          }
        } else {
          str = Buffer.from(hex, 'hex').toString('utf-8');
        }
        if (str.trim()) {
          tokens.push({
            text: str,
            x: currentX,
            y: currentY,
            size: currentFontSize,
            fontName: currentFontName,
            isBold,
            isItalic,
            color: currentColor,
          });
          currentX += str.length * (currentFontSize * 0.55);
        }
      } catch {
        // ignore
      }
    }

    // TJ Array: [(str) 20 (str)] TJ
    const tjArrayMatch = trimmed.match(/\[([\s\S]*?)\]\s*TJ/);
    if (tjArrayMatch) {
      const inner = tjArrayMatch[1];
      const items = inner.match(/\(([\s\S]*?)\)|<([0-9a-fA-F]+)>|(-?[\d.]+)/g);
      if (items) {
        let chunkText = '';
        for (const item of items) {
          if (item.startsWith('(') && item.endsWith(')')) {
            chunkText += unescapePdfString(item.slice(1, -1));
          } else if (item.startsWith('<') && item.endsWith('>')) {
            const hex = item.slice(1, -1);
            try {
              if (hex.length >= 4 && hex.startsWith('00')) {
                for (let i = 0; i < hex.length; i += 4) {
                  const code = parseInt(hex.substring(i, i + 4), 16);
                  if (code > 0) chunkText += String.fromCharCode(code);
                }
              } else {
                chunkText += Buffer.from(hex, 'hex').toString('utf-8');
              }
            } catch {
              // ignore
            }
          } else {
            const offset = parseFloat(item);
            if (!isNaN(offset) && offset < -150) {
              chunkText += ' ';
            }
          }
        }
        if (chunkText.trim()) {
          tokens.push({
            text: chunkText,
            x: currentX,
            y: currentY,
            size: currentFontSize,
            fontName: currentFontName,
            isBold,
            isItalic,
            color: currentColor,
          });
          currentX += chunkText.length * (currentFontSize * 0.55);
        }
      }
    }
  }

  return { tokens, pageWidth, pageHeight };
}

/**
 * Extract embedded XObject images from a PDF page
 */
export async function extractPageImages(doc: PDFDocument, pageIdx: number): Promise<ExtractedImage[]> {
  const images: ExtractedImage[] = [];
  const pages = doc.getPages();
  if (pageIdx >= pages.length) return images;

  const page = pages[pageIdx];
  const resources = page.node.get(PDFName.of('Resources'));
  if (!(resources instanceof PDFDict)) return images;

  const xObject = resources.get(PDFName.of('XObject'));
  if (!(xObject instanceof PDFDict)) return images;

  const entries = xObject.entries();
  for (const [, ref] of entries) {
    if (!(ref instanceof PDFRef)) continue;
    const obj = doc.context.lookup(ref);
    if (!(obj instanceof PDFRawStream)) continue;

    const subtype = obj.dict.get(PDFName.of('Subtype'))?.toString();
    if (subtype !== '/Image') continue;

    const width = Number(obj.dict.get(PDFName.of('Width'))?.toString() || 0);
    const height = Number(obj.dict.get(PDFName.of('Height'))?.toString() || 0);
    const filter = obj.dict.get(PDFName.of('Filter'))?.toString();
    const rawBytes = Buffer.from(obj.asUint8Array());

    if (width > 20 && height > 20) {
      if (filter === '/DCTDecode') {
        images.push({
          buffer: rawBytes,
          width,
          height,
          extension: 'jpg',
        });
      } else if (filter === '/FlateDecode') {
        try {
          const decompressed = zlib.inflateSync(rawBytes);
          const colorSpace = obj.dict.get(PDFName.of('ColorSpace'))?.toString();
          const channels = colorSpace === '/DeviceRGB' ? 3 : colorSpace === '/DeviceCMYK' ? 4 : 1;

          if (decompressed.length >= width * height * channels) {
            const pngBuf = await sharp(decompressed, {
              raw: { width, height, channels: channels === 4 ? 4 : (channels as 1 | 3) },
            })
              .png()
              .toBuffer();

            images.push({
              buffer: pngBuf,
              width,
              height,
              extension: 'png',
            });
          }
        } catch {
          // ignore corrupted streams
        }
      }
    }
  }

  return images;
}

/**
 * Group raw tokens into lines with spatial separation for columns
 */
export function groupTokensIntoLines(tokens: TextToken[], pageWidth: number): LayoutLine[] {
  if (tokens.length === 0) return [];

  const midX = pageWidth / 2;
  const sortedTokens = [...tokens].sort((a, b) => b.y - a.y || a.x - b.x);
  const rawLineBuckets: TextToken[][] = [];

  for (const token of sortedTokens) {
    let placed = false;
    for (const bucket of rawLineBuckets) {
      const avgY = bucket.reduce((sum, t) => sum + t.y, 0) / bucket.length;
      if (Math.abs(token.y - avgY) <= Math.max(3, token.size * 0.35)) {
        // Check if token is separated by a column boundary (gap > 45pt across page center)
        const isTableLine = bucket.some(t => t.text.includes('|'));
        const lastTokenInBucket = bucket[bucket.length - 1];
        const horizontalGap = token.x - (lastTokenInBucket.x + lastTokenInBucket.text.length * (lastTokenInBucket.size * 0.5));

        if (!isTableLine && horizontalGap > 45 && ((lastTokenInBucket.x < midX && token.x >= midX - 20) || (lastTokenInBucket.x < midX + 20 && token.x >= midX))) {
          // Distinct column segment
          continue;
        }

        bucket.push(token);
        placed = true;
        break;
      }
    }
    if (!placed) {
      rawLineBuckets.push([token]);
    }
  }

  const lines: LayoutLine[] = [];
  for (const bucket of rawLineBuckets) {
    bucket.sort((a, b) => a.x - b.x);
    const avgY = bucket.reduce((sum, t) => sum + t.y, 0) / bucket.length;
    const minX = bucket[0].x;
    const last = bucket[bucket.length - 1];
    const maxX = last.x + last.text.length * (last.size * 0.55);
    const maxFontSize = Math.max(...bucket.map(t => t.size));

    let fullText = '';
    for (let i = 0; i < bucket.length; i++) {
      const tok = bucket[i];
      if (i > 0) {
        const prev = bucket[i - 1];
        const prevEnd = prev.x + prev.text.length * (prev.size * 0.5);
        if (tok.x - prevEnd > tok.size * 0.25 && !fullText.endsWith(' ') && !tok.text.startsWith(' ')) {
          fullText += ' ';
        }
      }
      fullText += tok.text;
    }

    const isBold = bucket.some(t => t.isBold);
    const isItalic = bucket.some(t => t.isItalic);

    lines.push({
      y: avgY,
      minX,
      maxX,
      maxFontSize,
      tokens: bucket,
      fullText: fullText.trim(),
      isBold,
      isItalic,
    });
  }

  return lines.sort((a, b) => b.y - a.y);
}

/**
 * Detect multi-column documents and order lines by reading flow
 */
export function organizeLinesByReadingOrder(lines: LayoutLine[], pageWidth: number): LayoutLine[] {
  if (lines.length <= 3) return lines;

  const midX = pageWidth / 2;
  const leftColLines: LayoutLine[] = [];
  const rightColLines: LayoutLine[] = [];
  const fullWidthLines: LayoutLine[] = [];

  for (const line of lines) {
    const isFullWidth = line.minX < midX - 40 && line.maxX > midX + 40;
    if (isFullWidth || line.fullText.includes('|')) {
      fullWidthLines.push(line);
    } else if (line.maxX <= midX + 10) {
      leftColLines.push({ ...line, columnIndex: 0 });
    } else if (line.minX >= midX - 10) {
      rightColLines.push({ ...line, columnIndex: 1 });
    } else {
      fullWidthLines.push(line);
    }
  }

  // If we have distinct left and right columns (each at least 2 lines)
  if (leftColLines.length >= 2 && rightColLines.length >= 2) {
    const minYCol = Math.min(leftColLines[leftColLines.length - 1].y, rightColLines[rightColLines.length - 1].y);
    const maxYCol = Math.max(leftColLines[0].y, rightColLines[0].y);

    const topFullWidth = fullWidthLines.filter(l => l.y > maxYCol);
    const bottomFullWidth = fullWidthLines.filter(l => l.y < minYCol);

    leftColLines.sort((a, b) => b.y - a.y);
    rightColLines.sort((a, b) => b.y - a.y);

    return [...topFullWidth.sort((a, b) => b.y - a.y), ...leftColLines, ...rightColLines, ...bottomFullWidth.sort((a, b) => b.y - a.y)];
  }

  return lines;
}

/**
 * Detect tables, headings, lists, and paragraphs from ordered lines
 */
export function detectTablesAndBlocks(lines: LayoutLine[]): PageBlock[] {
  const blocks: PageBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Explicit pipe-delimited table or structured tabular columns
    const isPipeDelimited = line.fullText.includes('|') && line.fullText.split('|').length >= 2;
    const hasMultipleColumns =
      line.tokens.length >= 3 &&
      line.fullText.length < 120 &&
      line.tokens.every(t => t.text.length < 35) &&
      line.tokens.some((t, idx) => idx > 0 && t.x - (line.tokens[idx - 1].x + line.tokens[idx - 1].text.length * 4) > 25);

    if (isPipeDelimited || hasMultipleColumns) {
      const tableLines: LayoutLine[] = [line];
      let j = i + 1;

      while (j < lines.length) {
        const nextLine = lines[j];
        const nextIsPipe = nextLine.fullText.includes('|') && nextLine.fullText.split('|').length >= 2;
        const nextHasMulti =
          nextLine.tokens.length >= 2 &&
          nextLine.fullText.length < 120 &&
          nextLine.tokens.every(t => t.text.length < 35) &&
          nextLine.tokens.some((t, idx) => idx > 0 && t.x - (nextLine.tokens[idx - 1].x + nextLine.tokens[idx - 1].text.length * 4) > 20);

        if (nextIsPipe || nextHasMulti) {
          tableLines.push(nextLine);
          j++;
        } else {
          break;
        }
      }

      if (tableLines.length >= 2) {
        const rows: TableCellData[][] = [];
        let maxCols = 0;

        for (let r = 0; r < tableLines.length; r++) {
          const tLine = tableLines[r];
          let cellTexts: string[] = [];

          if (tLine.fullText.includes('|')) {
            cellTexts = tLine.fullText
              .split('|')
              .map(c => c.trim())
              .filter(c => c.length > 0);
          } else {
            cellTexts = tLine.tokens.map(t => t.text.trim()).filter(Boolean);
          }

          if (cellTexts.length > maxCols) maxCols = cellTexts.length;

          rows.push(
            cellTexts.map(text => ({
              text,
              isHeader: r === 0,
              isBold: r === 0 || tLine.isBold,
            }))
          );
        }

        for (const row of rows) {
          while (row.length < maxCols) {
            row.push({ text: '' });
          }
        }

        blocks.push({
          type: 'table',
          rows,
          numCols: maxCols,
        });

        i = j;
        continue;
      }
    }

    const text = line.fullText;
    const isBullet = /^[\u2022\u2023\u25E6\u2043\u2219\*\-]\s+/.test(text);
    const isNumbered = /^\(?\d+[\.\)]\s+/.test(text) || /^[a-zA-Z][\.\)]\s+/.test(text);

    if (line.maxFontSize >= 16) {
      blocks.push({
        type: 'heading',
        headingLevel: 1,
        text,
        tokens: line.tokens,
        isBold: true,
        fontSize: line.maxFontSize,
      });
    } else if (line.maxFontSize >= 13 || (line.isBold && text.length < 80)) {
      blocks.push({
        type: 'heading',
        headingLevel: 2,
        text,
        tokens: line.tokens,
        isBold: true,
        fontSize: line.maxFontSize,
      });
    } else if (isBullet || isNumbered) {
      blocks.push({
        type: 'list_item',
        text: text.replace(/^[\u2022\u2023\u25E6\u2043\u2219\*\-]\s+/, '').replace(/^\(?\d+[\.\)]\s+/, ''),
        tokens: line.tokens,
        bullet: isBullet,
        isBold: line.isBold,
        isItalic: line.isItalic,
      });
    } else {
      const prevBlock = blocks[blocks.length - 1];
      if (
        prevBlock &&
        prevBlock.type === 'paragraph' &&
        !prevBlock.text.endsWith('.') &&
        !prevBlock.text.endsWith(':') &&
        !prevBlock.text.endsWith('!') &&
        !prevBlock.text.endsWith('?') &&
        Math.abs(line.maxFontSize - (prevBlock.fontSize || 10)) <= 2
      ) {
        prevBlock.text += ' ' + text;
        prevBlock.tokens.push(...line.tokens);
      } else {
        blocks.push({
          type: 'paragraph',
          text,
          tokens: line.tokens,
          isBold: line.isBold,
          isItalic: line.isItalic,
          fontSize: line.maxFontSize,
        });
      }
    }

    i++;
  }

  return blocks;
}

/**
 * Main Layout Analysis Pipeline for PDF to Word
 */
export async function analyzePdfLayout(pdfBuffer: Buffer): Promise<PageLayout[]> {
  const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  const pageCount = doc.getPageCount();
  const pagesLayout: PageLayout[] = [];

  for (let idx = 0; idx < pageCount; idx++) {
    const { tokens, pageWidth, pageHeight } = extractPageTokens(doc, idx);
    const images = await extractPageImages(doc, idx);

    const isScanned = tokens.length === 0 && images.length > 0;
    const blocks: PageBlock[] = [];

    if (tokens.length > 0) {
      const rawLines = groupTokensIntoLines(tokens, pageWidth);
      const orderedLines = organizeLinesByReadingOrder(rawLines, pageWidth);
      const extractedBlocks = detectTablesAndBlocks(orderedLines);
      blocks.push(...extractedBlocks);
    }

    for (const img of images) {
      blocks.push({
        type: 'image',
        image: img,
      });
    }

    pagesLayout.push({
      pageNumber: idx + 1,
      width: pageWidth,
      height: pageHeight,
      isScanned,
      blocks,
    });
  }

  return pagesLayout;
}

/**
 * Converts PageLayout[] into a complete, high-fidelity DOCX document buffer
 */
export async function convertPdfToDocxWithLayout(pdfBuffer: Buffer, documentTitle = 'Document'): Promise<Buffer> {
  const pagesLayout = await analyzePdfLayout(pdfBuffer);
  const docxChildren: (docx.Paragraph | docx.Table)[] = [];

  // Title Header
  docxChildren.push(
    new docx.Paragraph({
      children: [
        new docx.TextRun({
          text: documentTitle.replace(/_/g, ' '),
          bold: true,
          size: 32,
          color: '1E3A8A',
        }),
      ],
      spacing: { after: 300 },
    })
  );

  for (let pIdx = 0; pIdx < pagesLayout.length; pIdx++) {
    const page = pagesLayout[pIdx];

    if (pIdx > 0) {
      docxChildren.push(
        new docx.Paragraph({
          children: [new docx.PageBreak()],
        })
      );
    }

    for (const block of page.blocks) {
      if (block.type === 'heading') {
        docxChildren.push(
          new docx.Paragraph({
            heading: block.headingLevel === 1 ? docx.HeadingLevel.HEADING_1 : docx.HeadingLevel.HEADING_2,
            children: [
              new docx.TextRun({
                text: block.text,
                bold: true,
                size: block.headingLevel === 1 ? 28 : 24,
                color: '1E293B',
              }),
            ],
            spacing: { before: 240, after: 120 },
          })
        );
      } else if (block.type === 'list_item') {
        docxChildren.push(
          new docx.Paragraph({
            bullet: { level: 0 },
            children: [
              new docx.TextRun({
                text: block.text,
                size: 22,
                bold: block.isBold,
                italics: block.isItalic,
              }),
            ],
            spacing: { after: 80 },
          })
        );
      } else if (block.type === 'paragraph') {
        docxChildren.push(
          new docx.Paragraph({
            children: [
              new docx.TextRun({
                text: block.text,
                size: Math.max(18, Math.min(26, Math.round((block.fontSize || 11) * 2))),
                bold: block.isBold,
                italics: block.isItalic,
              }),
            ],
            spacing: { after: 160 },
          })
        );
      } else if (block.type === 'table') {
        const tableRows: docx.TableRow[] = [];

        for (let rIdx = 0; rIdx < block.rows.length; rIdx++) {
          const rowData = block.rows[rIdx];
          const isHeader = rIdx === 0;

          const cells: docx.TableCell[] = rowData.map(cell => {
            return new docx.TableCell({
              children: [
                new docx.Paragraph({
                  children: [
                    new docx.TextRun({
                      text: cell.text,
                      bold: isHeader || cell.isBold,
                      size: isHeader ? 20 : 18,
                      color: isHeader ? '1E293B' : '334155',
                    }),
                  ],
                  spacing: { before: 80, after: 80 },
                }),
              ],
              shading: isHeader
                ? {
                    fill: 'F1F5F9',
                    type: docx.ShadingType.CLEAR,
                    color: 'auto',
                  }
                : undefined,
              margins: {
                top: 100,
                bottom: 100,
                left: 140,
                right: 140,
              },
            });
          });

          tableRows.push(
            new docx.TableRow({
              children: cells,
              tableHeader: isHeader,
            })
          );
        }

        const table = new docx.Table({
          rows: tableRows,
          width: {
            size: 100,
            type: docx.WidthType.PERCENTAGE,
          },
          borders: {
            top: { style: docx.BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
            bottom: { style: docx.BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
            left: { style: docx.BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
            right: { style: docx.BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
            insideHorizontal: { style: docx.BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
            insideVertical: { style: docx.BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
          },
        });

        docxChildren.push(table);
        docxChildren.push(new docx.Paragraph({ spacing: { after: 180 } }));
      } else if (block.type === 'image') {
        try {
          const maxWidth = 500;
          let targetW = block.image.width;
          let targetH = block.image.height;

          if (targetW > maxWidth) {
            const ratio = maxWidth / targetW;
            targetW = maxWidth;
            targetH = Math.round(targetH * ratio);
          }

          docxChildren.push(
            new docx.Paragraph({
              children: [
                new docx.ImageRun({
                  data: block.image.buffer,
                  transformation: {
                    width: targetW,
                    height: targetH,
                  },
                  type: block.image.extension === 'jpg' ? 'jpg' : 'png',
                }),
              ],
              spacing: { before: 120, after: 160 },
            })
          );
        } catch {
          // ignore embedding error
        }
      }
    }
  }

  docxChildren.push(
    new docx.Paragraph({
      children: [
        new docx.TextRun({
          text: 'Document Layout & Structure Preserved',
          italics: true,
          size: 16,
          color: '94A3B8',
        }),
      ],
      spacing: { before: 400 },
    })
  );

  const doc = new docx.Document({
    sections: [
      {
        properties: {},
        children: docxChildren,
      },
    ],
  });

  return await docx.Packer.toBuffer(doc);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Converts PDF buffer into high-fidelity semantic HTML
 */
export async function convertPdfToHtmlWithLayout(pdfBuffer: Buffer, documentTitle = 'Document'): Promise<string> {
  const pagesLayout = await analyzePdfLayout(pdfBuffer);
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(documentTitle.replace(/_/g, ' '))}</title>
  <style>
    :root {
      --primary: #2563eb;
      --text: #1e293b;
      --bg: #ffffff;
      --card-bg: #f8fafc;
      --border: #e2e8f0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      line-height: 1.6;
      color: var(--text);
      background: #f1f5f9;
      margin: 0;
      padding: 40px 20px;
    }
    .document-container {
      max-width: 860px;
      margin: 0 auto;
      background: var(--bg);
      border-radius: 16px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
      border: 1px solid var(--border);
      overflow: hidden;
    }
    .page-section {
      padding: 48px;
      border-bottom: 2px dashed var(--border);
      position: relative;
    }
    .page-section:last-child {
      border-bottom: none;
    }
    .page-badge {
      position: absolute;
      top: 20px;
      right: 24px;
      background: #eff6ff;
      color: var(--primary);
      font-size: 12px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 9999px;
    }
    h1 {
      font-size: 28px;
      font-weight: 800;
      color: #0f172a;
      margin-top: 0;
      margin-bottom: 20px;
      line-height: 1.3;
    }
    h2 {
      font-size: 20px;
      font-weight: 700;
      color: #1e3a8a;
      margin-top: 24px;
      margin-bottom: 12px;
    }
    p {
      margin-bottom: 16px;
      font-size: 15px;
      color: #334155;
    }
    ul {
      margin-bottom: 16px;
      padding-left: 24px;
    }
    li {
      margin-bottom: 6px;
      font-size: 15px;
    }
    .table-container {
      overflow-x: auto;
      margin: 24px 0;
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
      text-align: left;
    }
    th {
      background: #f8fafc;
      font-weight: 600;
      color: #0f172a;
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
    }
    td {
      padding: 10px 16px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
    }
    tr:last-child td {
      border-bottom: none;
    }
    .image-container {
      margin: 20px 0;
      text-align: center;
    }
    img {
      max-width: 100%;
      height: auto;
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    footer {
      text-align: center;
      padding: 24px;
      background: #f8fafc;
      color: #64748b;
      font-size: 13px;
      border-top: 1px solid var(--border);
    }
  </style>
</head>
<body>
  <div class="document-container">
`;

  for (let pIdx = 0; pIdx < pagesLayout.length; pIdx++) {
    const page = pagesLayout[pIdx];
    html += `    <section class="page-section">\n`;
    html += `      <span class="page-badge">Page ${pIdx + 1}</span>\n`;

    if (pIdx === 0) {
      html += `      <h1>${escapeHtml(documentTitle.replace(/_/g, ' '))}</h1>\n`;
    }

    for (const block of page.blocks) {
      if (block.type === 'heading') {
        if (block.headingLevel === 1) {
          html += `      <h2>${escapeHtml(block.text)}</h2>\n`;
        } else {
          html += `      <h3>${escapeHtml(block.text)}</h3>\n`;
        }
      } else if (block.type === 'list_item') {
        html += `      <ul><li>${escapeHtml(block.text)}</li></ul>\n`;
      } else if (block.type === 'paragraph') {
        html += `      <p>${escapeHtml(block.text)}</p>\n`;
      } else if (block.type === 'table') {
        html += `      <div class="table-container">\n        <table>\n`;
        for (let rIdx = 0; rIdx < block.rows.length; rIdx++) {
          const row = block.rows[rIdx];
          html += `          <tr>\n`;
          for (const cell of row) {
            if (rIdx === 0) {
              html += `            <th>${escapeHtml(cell.text)}</th>\n`;
            } else {
              html += `            <td>${escapeHtml(cell.text)}</td>\n`;
            }
          }
          html += `          </tr>\n`;
        }
        html += `        </table>\n      </div>\n`;
      } else if (block.type === 'image') {
        const mime = block.image.extension === 'jpg' ? 'image/jpeg' : 'image/png';
        const b64 = block.image.buffer.toString('base64');
        html += `      <div class="image-container"><img src="data:${mime};base64,${b64}" alt="Document graphic" /></div>\n`;
      }
    }

    html += `    </section>\n`;
  }

  html += `    <footer>Document Structure Preserved</footer>
  </div>
</body>
</html>`;

  return html;
}

/**
 * Converts PDF buffer into high-fidelity editable PowerPoint (.pptx) presentation
 */
export async function convertPdfToPptxWithLayout(pdfBuffer: Buffer, documentTitle = 'Presentation'): Promise<Buffer> {
  const pagesLayout = await analyzePdfLayout(pdfBuffer);
  const zip = new JSZip();

  // 1. [Content_Types].xml
  let contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>\n`;

  for (let i = 1; i <= Math.max(1, pagesLayout.length); i++) {
    contentTypesXml += `  <Override PartName="/ppt/slides/slide${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n`;
  }
  contentTypesXml += `</Types>`;
  zip.file('[Content_Types].xml', contentTypesXml);

  // 2. _rels/.rels
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
  );

  // 3. ppt/_rels/presentation.xml.rels
  let presRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n`;
  for (let i = 1; i <= Math.max(1, pagesLayout.length); i++) {
    presRelsXml += `  <Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i}.xml"/>\n`;
  }
  presRelsXml += `</Relationships>`;
  zip.file('ppt/_rels/presentation.xml.rels', presRelsXml);

  // 4. ppt/presentation.xml
  let presXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <p:sldIdLst>\n`;
  for (let i = 1; i <= Math.max(1, pagesLayout.length); i++) {
    presXml += `    <p:sldId id="${255 + i}" r:id="rId${i}"/>\n`;
  }
  presXml += `  </p:sldIdLst>
  <p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>
  <p:notesSz cx="6858000" cy="12192000"/>
</p:presentation>`;
  zip.file('ppt/presentation.xml', presXml);

  // 5. Slides
  for (let pIdx = 0; pIdx < Math.max(1, pagesLayout.length); pIdx++) {
    const page = pagesLayout[pIdx] || { blocks: [] };
    const slideNumber = pIdx + 1;

    let slideTitle = slideNumber === 1 ? documentTitle.replace(/_/g, ' ') : `Slide ${slideNumber}`;
    const slideBodyParagraphs: string[] = [];

    for (const block of page.blocks) {
      if (block.type === 'heading' && slideNumber > 1 && !slideTitle.includes('Slide')) {
        slideTitle = block.text;
      } else if (block.type === 'paragraph' || block.type === 'list_item' || block.type === 'heading') {
        slideBodyParagraphs.push(block.text);
      } else if (block.type === 'table') {
        const tableSummary = block.rows.map(r => r.map(c => c.text).join(' | ')).join('\n');
        slideBodyParagraphs.push(tableSummary);
      }
    }

    if (slideBodyParagraphs.length === 0) {
      slideBodyParagraphs.push('Converted slide from PDF document with preserved structure.');
    }

    let pXml = '';
    for (const p of slideBodyParagraphs.slice(0, 10)) {
      const cleanP = p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      pXml += `<a:p><a:r><a:rPr lang="en-US" sz="1800"><a:solidFill><a:srgbClr val="334155"/></a:solidFill></a:rPr><a:t>${cleanP}</a:t></a:r></a:p>`;
    }

    const cleanTitle = slideTitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const slideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="838200" y="600000"/><a:ext cx="10515600" cy="1100000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="3200" b="1"><a:solidFill><a:srgbClr val="1E3A8A"/></a:solidFill></a:rPr><a:t>${cleanTitle}</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Content"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="838200" y="1900000"/><a:ext cx="10515600" cy="4400000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/>${pXml}</p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;

    zip.file(`ppt/slides/slide${slideNumber}.xml`, slideXml);
  }

  return await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

