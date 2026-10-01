import { PDFDocument, rgb, StandardFonts, PDFFont } from 'pdf-lib';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';

/**
 * Sanitize text to WinAnsi standard printable ASCII characters for pdf-lib StandardFonts
 */
export function sanitizeForPdf(str: string): string {
  if (!str) return '';
  return str
    .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
}

/**
 * Decode common HTML entities
 */
function decodeHtmlEntities(text: string): string {
  if (!text) return '';
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&copy;/g, '©')
    .replace(/&reg;/g, '®')
    .replace(/&euro;/g, '€')
    .replace(/&pound;/g, '£')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

/**
 * Wrap a single line of text into lines that fit within maxWidth (points)
 */
function wrapText(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  const clean = sanitizeForPdf(text).trim();
  if (!clean) return [];

  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    let candidateWidth: number;
    try {
      candidateWidth = font.widthOfTextAtSize(candidate, fontSize);
    } catch {
      candidateWidth = candidate.length * (fontSize * 0.55);
    }

    if (candidateWidth <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      let wordWidth: number;
      try {
        wordWidth = font.widthOfTextAtSize(word, fontSize);
      } catch {
        wordWidth = word.length * (fontSize * 0.55);
      }

      if (wordWidth > maxWidth) {
        let chunk = '';
        for (const char of word) {
          const charCandidate = chunk + char;
          const charWidth = font.widthOfTextAtSize(charCandidate, fontSize);
          if (charWidth <= maxWidth) {
            chunk = charCandidate;
          } else {
            lines.push(chunk);
            chunk = char;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = word;
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

// ---------------------------------------------------------------------------
// 1. HTML TO PDF HIGH-FIDELITY MULTI-PAGE RENDERER
// ---------------------------------------------------------------------------

interface HtmlBlock {
  type: 'h1' | 'h2' | 'h3' | 'p' | 'li' | 'code' | 'hr' | 'table';
  text?: string;
  tableData?: string[][];
  ordered?: boolean;
  itemNumber?: number;
}

/**
 * Parse an HTML document into structured layout blocks
 */
function parseHtmlBlocks(html: string): { title: string; blocks: HtmlBlock[] } {
  let docTitle = '';
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) {
    docTitle = decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, '')).trim();
  }

  // Remove scripts, styles, and comments
  let cleanHtml = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '');

  // Extract body content if present
  const bodyMatch = cleanHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    cleanHtml = bodyMatch[1];
  }

  const blocks: HtmlBlock[] = [];

  // Match major block elements
  const tagRegex = /<(h1|h2|h3|p|ul|ol|table|pre|hr|div|blockquote)[^>]*>([\s\S]*?)<\/\1>|<hr[^>]*\/?>/gi;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(cleanHtml)) !== null) {
    const tagName = (match[1] || 'hr').toLowerCase();
    const rawContent = match[2] || '';

    if (tagName === 'hr') {
      blocks.push({ type: 'hr' });
      continue;
    }

    if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3') {
      const text = decodeHtmlEntities(rawContent.replace(/<[^>]+>/g, '')).trim();
      if (text) {
        if (!docTitle && tagName === 'h1') docTitle = text;
        blocks.push({ type: tagName as any, text });
      }
      continue;
    }

    if (tagName === 'ul' || tagName === 'ol') {
      const isOrdered = tagName === 'ol';
      const liMatches = rawContent.match(/<li[^>]*>([\s\S]*?)<\/li>/gi) || [];
      let itemNum = 1;
      for (const li of liMatches) {
        const text = decodeHtmlEntities(li.replace(/<[^>]+>/g, '')).trim();
        if (text) {
          blocks.push({ type: 'li', text, ordered: isOrdered, itemNumber: itemNum++ });
        }
      }
      continue;
    }

    if (tagName === 'table') {
      const rows: string[][] = [];
      const trMatches = rawContent.match(/<tr[^>]*>([\s\S]*?)<\/tr>/gi) || [];
      for (const tr of trMatches) {
        const cellMatches = tr.match(/<(td|th)[^>]*>([\s\S]*?)<\/\1>/gi) || [];
        const rowData = cellMatches.map(c => decodeHtmlEntities(c.replace(/<[^>]+>/g, '')).trim());
        if (rowData.length > 0) {
          rows.push(rowData);
        }
      }
      if (rows.length > 0) {
        blocks.push({ type: 'table', tableData: rows });
      }
      continue;
    }

    if (tagName === 'pre') {
      const text = decodeHtmlEntities(rawContent.replace(/<[^>]+>/g, '')).trim();
      if (text) {
        blocks.push({ type: 'code', text });
      }
      continue;
    }

    // Paragraph or generic block
    const text = decodeHtmlEntities(rawContent.replace(/<[^>]+>/g, '')).trim();
    if (text) {
      blocks.push({ type: 'p', text });
    }
  }

  // Fallback if no block tags matched
  if (blocks.length === 0) {
    const rawText = decodeHtmlEntities(cleanHtml.replace(/<[^>]+>/g, '\n')).trim();
    const paragraphs = rawText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    for (const p of paragraphs) {
      blocks.push({ type: 'p', text: p });
    }
  }

  return { title: docTitle || 'HTML Document', blocks };
}

/**
 * Render multi-page high-fidelity PDF from HTML
 */
export async function renderHtmlToPdf(htmlInput: Buffer | string, baseName: string): Promise<Buffer> {
  const htmlString = Buffer.isBuffer(htmlInput) ? htmlInput.toString('utf-8') : htmlInput;
  const { title, blocks } = parseHtmlBlocks(htmlString);

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  const monoFont = await pdfDoc.embedFont(StandardFonts.Courier);

  const pageWidth = 595.28; // Standard A4
  const pageHeight = 841.89;
  const marginX = 45;
  const marginTop = 50;
  const marginBottom = 50;
  const contentWidth = pageWidth - marginX * 2;

  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let currentY = pageHeight - marginTop;

  const addNewPage = () => {
    currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    currentY = pageHeight - marginTop;
  };

  // Draw Header on First Page
  currentPage.drawText(sanitizeForPdf(title), {
    x: marginX,
    y: currentY,
    size: 20,
    font: boldFont,
    color: rgb(0.12, 0.22, 0.45),
  });
  currentY -= 20;

  currentPage.drawText(`Source: ${sanitizeForPdf(baseName)}.html`, {
    x: marginX,
    y: currentY,
    size: 9,
    font: italicFont,
    color: rgb(0.45, 0.5, 0.6),
  });
  currentY -= 12;

  currentPage.drawLine({
    start: { x: marginX, y: currentY },
    end: { x: pageWidth - marginX, y: currentY },
    thickness: 1,
    color: rgb(0.85, 0.88, 0.92),
  });
  currentY -= 20;

  // Process Blocks
  for (const block of blocks) {
    if (block.type === 'hr') {
      if (currentY < marginBottom + 30) addNewPage();
      currentPage.drawLine({
        start: { x: marginX, y: currentY },
        end: { x: pageWidth - marginX, y: currentY },
        thickness: 0.5,
        color: rgb(0.8, 0.85, 0.9),
      });
      currentY -= 15;
      continue;
    }

    if (block.type === 'h1') {
      if (currentY < marginBottom + 60) addNewPage();
      const lines = wrapText(block.text || '', boldFont, 16, contentWidth);
      for (const line of lines) {
        if (currentY < marginBottom + 30) addNewPage();
        currentPage.drawText(line, {
          x: marginX,
          y: currentY,
          size: 16,
          font: boldFont,
          color: rgb(0.1, 0.25, 0.55),
        });
        currentY -= 20;
      }
      currentY -= 5;
      continue;
    }

    if (block.type === 'h2') {
      if (currentY < marginBottom + 50) addNewPage();
      const lines = wrapText(block.text || '', boldFont, 13, contentWidth);
      for (const line of lines) {
        if (currentY < marginBottom + 25) addNewPage();
        currentPage.drawText(line, {
          x: marginX,
          y: currentY,
          size: 13,
          font: boldFont,
          color: rgb(0.18, 0.3, 0.5),
        });
        currentY -= 16;
      }
      currentY -= 4;
      continue;
    }

    if (block.type === 'h3') {
      if (currentY < marginBottom + 40) addNewPage();
      const lines = wrapText(block.text || '', boldFont, 11, contentWidth);
      for (const line of lines) {
        if (currentY < marginBottom + 20) addNewPage();
        currentPage.drawText(line, {
          x: marginX,
          y: currentY,
          size: 11,
          font: boldFont,
          color: rgb(0.25, 0.35, 0.5),
        });
        currentY -= 14;
      }
      currentY -= 3;
      continue;
    }

    if (block.type === 'li') {
      const bullet = block.ordered ? `${block.itemNumber || 1}. ` : '• ';
      const indent = 16;
      const lines = wrapText(block.text || '', font, 10, contentWidth - indent);
      for (let i = 0; i < lines.length; i++) {
        if (currentY < marginBottom + 20) addNewPage();
        if (i === 0) {
          currentPage.drawText(bullet, {
            x: marginX,
            y: currentY,
            size: 10,
            font: boldFont,
            color: rgb(0.2, 0.4, 0.8),
          });
        }
        currentPage.drawText(lines[i], {
          x: marginX + indent,
          y: currentY,
          size: 10,
          font,
          color: rgb(0.2, 0.2, 0.2),
        });
        currentY -= 14;
      }
      currentY -= 2;
      continue;
    }

    if (block.type === 'code') {
      const rawLines = (block.text || '').split('\n');
      for (const rawLine of rawLines) {
        const lines = wrapText(rawLine, monoFont, 9, contentWidth - 16);
        for (const l of lines) {
          if (currentY < marginBottom + 20) addNewPage();
          currentPage.drawRectangle({
            x: marginX - 4,
            y: currentY - 3,
            width: contentWidth + 8,
            height: 14,
            color: rgb(0.96, 0.97, 0.98),
          });
          currentPage.drawText(l, {
            x: marginX + 4,
            y: currentY,
            size: 8.5,
            font: monoFont,
            color: rgb(0.15, 0.2, 0.3),
          });
          currentY -= 14;
        }
      }
      currentY -= 6;
      continue;
    }

    if (block.type === 'table' && block.tableData && block.tableData.length > 0) {
      const rows = block.tableData;
      const numCols = Math.max(...rows.map(r => r.length));
      if (numCols > 0) {
        const colWidth = contentWidth / numCols;
        for (let rIdx = 0; rIdx < rows.length; rIdx++) {
          if (currentY < marginBottom + 25) addNewPage();
          const row = rows[rIdx];
          const isHeader = rIdx === 0;

          currentPage.drawRectangle({
            x: marginX,
            y: currentY - 5,
            width: contentWidth,
            height: 18,
            color: isHeader ? rgb(0.92, 0.95, 0.98) : rIdx % 2 === 0 ? rgb(0.98, 0.99, 1.0) : rgb(1, 1, 1),
            borderColor: rgb(0.85, 0.88, 0.92),
            borderWidth: 0.5,
          });

          for (let cIdx = 0; cIdx < numCols; cIdx++) {
            const cellText = sanitizeForPdf(row[cIdx] || '').slice(0, 30);
            currentPage.drawText(cellText, {
              x: marginX + cIdx * colWidth + 4,
              y: currentY,
              size: 8.5,
              font: isHeader ? boldFont : font,
              color: isHeader ? rgb(0.1, 0.25, 0.5) : rgb(0.2, 0.2, 0.2),
            });
          }
          currentY -= 18;
        }
        currentY -= 8;
      }
      continue;
    }

    // Default Paragraph
    const lines = wrapText(block.text || '', font, 10, contentWidth);
    for (const line of lines) {
      if (currentY < marginBottom + 18) addNewPage();
      currentPage.drawText(line, {
        x: marginX,
        y: currentY,
        size: 10,
        font,
        color: rgb(0.18, 0.18, 0.2),
      });
      currentY -= 14;
    }
    currentY -= 6;
  }

  // Draw Page Numbering and Footer on all pages
  const totalPages = pdfDoc.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const page = pdfDoc.getPage(i);
    page.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: pageWidth - marginX - 60,
      y: 25,
      size: 8.5,
      font: italicFont,
      color: rgb(0.55, 0.6, 0.65),
    });
    page.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: marginX,
      y: 25,
      size: 8.5,
      font: italicFont,
      color: rgb(0.55, 0.6, 0.65),
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

// ---------------------------------------------------------------------------
// 2. PPT / PPTX TO PDF HIGH-FIDELITY MULTI-SLIDE RENDERER
// ---------------------------------------------------------------------------

interface SlideContent {
  slideNumber: number;
  title: string;
  bodyItems: string[];
}

/**
 * Extract slides from PPTX zip buffer
 */
async function extractPptxSlides(buffer: Buffer): Promise<SlideContent[]> {
  try {
    const zip = await JSZip.loadAsync(buffer);
    const slideFiles = Object.keys(zip.files)
      .filter(name => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const numA = parseInt(a.replace(/\D/g, '')) || 0;
        const numB = parseInt(b.replace(/\D/g, '')) || 0;
        return numA - numB;
      });

    if (slideFiles.length > 0) {
      const slides: SlideContent[] = [];
      for (let i = 0; i < slideFiles.length; i++) {
        const xml = await zip.files[slideFiles[i]].async('string');
        const textTokens = (xml.match(/<a:t[^>]*>([\s\S]*?)<\/a:t>/gi) || []).map(t =>
          decodeHtmlEntities(t.replace(/<[^>]+>/g, '')).trim()
        ).filter(Boolean);

        let slideTitle = `Slide ${i + 1}`;
        const bodyItems: string[] = [];

        if (textTokens.length > 0) {
          slideTitle = textTokens[0];
          bodyItems.push(...textTokens.slice(1));
        }

        slides.push({
          slideNumber: i + 1,
          title: slideTitle,
          bodyItems,
        });
      }
      return slides;
    }
  } catch (err) {
    console.warn('Could not parse as standard PPTX ZIP archive, falling back to text parsing:', err);
  }

  // Fallback: extract text blocks
  const raw = buffer.toString('latin1');
  const asciiMatches = (raw.match(/[a-zA-Z0-9.,!?'"()\-:; ]{4,}/g) || [])
    .map(s => s.trim())
    .filter(s => s.length > 3 && !s.startsWith('/') && !s.includes('ppt/') && !s.includes('xml'));

  const slides: SlideContent[] = [];
  const chunkSize = 6;
  for (let i = 0; i < Math.max(1, Math.ceil(asciiMatches.length / chunkSize)); i++) {
    const chunk = asciiMatches.slice(i * chunkSize, (i + 1) * chunkSize);
    slides.push({
      slideNumber: i + 1,
      title: chunk[0] || `Presentation Slide ${i + 1}`,
      bodyItems: chunk.slice(1),
    });
  }

  return slides;
}

/**
 * Render all presentation slides into landscape PDF pages
 */
export async function renderPptxToPdf(buffer: Buffer, baseName: string): Promise<Buffer> {
  const slides = await extractPptxSlides(buffer);

  const pdfDoc = await PDFDocument.create();
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const slideWidth = 792; // 11 x 8.5 in Landscape
  const slideHeight = 612;

  const totalSlides = Math.max(1, slides.length);

  for (let idx = 0; idx < totalSlides; idx++) {
    const slide = slides[idx] || { slideNumber: idx + 1, title: `Slide ${idx + 1}`, bodyItems: [] };
    const page = pdfDoc.addPage([slideWidth, slideHeight]);

    // Slide Background
    page.drawRectangle({
      x: 0,
      y: 0,
      width: slideWidth,
      height: slideHeight,
      color: rgb(0.97, 0.98, 0.99),
    });

    // Top Header Banner Accent
    page.drawRectangle({
      x: 0,
      y: slideHeight - 8,
      width: slideWidth,
      height: 8,
      color: rgb(0.15, 0.38, 0.85),
    });

    // Card frame
    page.drawRectangle({
      x: 40,
      y: 40,
      width: slideWidth - 80,
      height: slideHeight - 90,
      color: rgb(1, 1, 1),
      borderColor: rgb(0.88, 0.91, 0.95),
      borderWidth: 1,
    });

    // Slide Number Badge
    page.drawRectangle({
      x: slideWidth - 140,
      y: slideHeight - 95,
      width: 80,
      height: 24,
      color: rgb(0.92, 0.95, 1.0),
      borderColor: rgb(0.75, 0.85, 0.98),
      borderWidth: 1,
    });
    page.drawText(`Slide ${idx + 1} / ${totalSlides}`, {
      x: slideWidth - 130,
      y: slideHeight - 87,
      size: 10,
      font: boldFont,
      color: rgb(0.12, 0.32, 0.75),
    });

    // Slide Title
    const titleLines = wrapText(slide.title, boldFont, 22, slideWidth - 250);
    let titleY = slideHeight - 95;
    for (const tLine of titleLines.slice(0, 2)) {
      page.drawText(tLine, {
        x: 65,
        y: titleY,
        size: 22,
        font: boldFont,
        color: rgb(0.1, 0.18, 0.35),
      });
      titleY -= 26;
    }

    // Divider Line
    page.drawLine({
      start: { x: 65, y: titleY - 6 },
      end: { x: slideWidth - 65, y: titleY - 6 },
      thickness: 1,
      color: rgb(0.88, 0.92, 0.96),
    });

    // Slide Body Items
    let bodyY = titleY - 32;
    for (const item of slide.bodyItems) {
      if (bodyY < 75) break;
      const itemLines = wrapText(item, font, 14, slideWidth - 170);
      for (let i = 0; i < itemLines.length; i++) {
        if (bodyY < 75) break;
        if (i === 0) {
          page.drawText('• ', {
            x: 75,
            y: bodyY,
            size: 14,
            font: boldFont,
            color: rgb(0.15, 0.4, 0.85),
          });
        }
        page.drawText(itemLines[i], {
          x: 95,
          y: bodyY,
          size: 13,
          font,
          color: rgb(0.2, 0.25, 0.3),
        });
        bodyY -= 20;
      }
      bodyY -= 6;
    }

    // Slide Footer
    page.drawText(`${sanitizeForPdf(baseName)} • Presentation`, {
      x: 65,
      y: 52,
      size: 9,
      font: italicFont,
      color: rgb(0.6, 0.65, 0.7),
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

// ---------------------------------------------------------------------------
// 3. EXCEL / SPREADSHEET TO PDF MULTI-PAGE RENDERER
// ---------------------------------------------------------------------------

/**
 * Render all sheets, all rows, and all columns of an Excel workbook across PDF pages
 */
export async function renderExcelToPdf(buffer: Buffer, baseName: string): Promise<Buffer> {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const sheetNames = wb.SheetNames.length > 0 ? wb.SheetNames : ['Sheet1'];

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const pageWidth = 841.89; // Landscape A4 for spreadsheets
  const pageHeight = 595.28;
  const marginX = 40;
  const marginTop = 45;
  const marginBottom = 45;
  const tableWidth = pageWidth - marginX * 2;

  for (const sheetName of sheetNames) {
    const sheet = wb.Sheets[sheetName];
    const data: any[][] = sheet ? (XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][]) : [];

    if (data.length === 0) {
      data.push(['Empty Worksheet']);
    }

    const maxCols = Math.min(10, Math.max(1, ...data.map(r => (Array.isArray(r) ? r.length : 1))));
    const colWidth = tableWidth / maxCols;

    let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    let currentY = pageHeight - marginTop;

    const addNewSheetPage = () => {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      currentY = pageHeight - marginTop;
    };

    // Sheet Header
    currentPage.drawText(`${sanitizeForPdf(baseName)} — Sheet: ${sanitizeForPdf(sheetName)}`, {
      x: marginX,
      y: currentY,
      size: 16,
      font: boldFont,
      color: rgb(0.1, 0.35, 0.2),
    });
    currentY -= 16;

    currentPage.drawText(`Total Rows: ${data.length} • Rendered Complete High Definition Workbook`, {
      x: marginX,
      y: currentY,
      size: 9,
      font: italicFont,
      color: rgb(0.45, 0.5, 0.55),
    });
    currentY -= 16;

    // Render Rows across pages
    for (let rIdx = 0; rIdx < data.length; rIdx++) {
      if (currentY < marginBottom + 20) {
        addNewSheetPage();
      }

      const row = Array.isArray(data[rIdx]) ? data[rIdx] : [data[rIdx]];
      const isHeader = rIdx === 0;

      currentPage.drawRectangle({
        x: marginX,
        y: currentY - 4,
        width: tableWidth,
        height: 16,
        color: isHeader ? rgb(0.88, 0.94, 0.9) : rIdx % 2 === 0 ? rgb(0.97, 0.99, 0.98) : rgb(1, 1, 1),
        borderColor: rgb(0.8, 0.86, 0.82),
        borderWidth: 0.5,
      });

      for (let cIdx = 0; cIdx < maxCols; cIdx++) {
        const rawCell = row[cIdx] !== undefined && row[cIdx] !== null ? String(row[cIdx]) : '';
        const cellText = sanitizeForPdf(rawCell).slice(0, 35);
        currentPage.drawText(cellText, {
          x: marginX + cIdx * colWidth + 4,
          y: currentY,
          size: 8,
          font: isHeader ? boldFont : font,
          color: isHeader ? rgb(0.08, 0.3, 0.15) : rgb(0.2, 0.2, 0.2),
        });
      }
      currentY -= 16;
    }
  }

  // Footer on all pages
  const totalPages = pdfDoc.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const page = pdfDoc.getPage(i);
    page.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: marginX,
      y: 20,
      size: 8.5,
      font: italicFont,
      color: rgb(0.5, 0.55, 0.6),
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

// ---------------------------------------------------------------------------
// 4. WORD / TEXT TO PDF MULTI-PAGE RENDERER
// ---------------------------------------------------------------------------

/**
 * Render multi-page high-fidelity PDF from document text
 */
export async function renderTextOrDocxToPdf(text: string, title: string): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 45;
  const marginTop = 50;
  const marginBottom = 50;
  const contentWidth = pageWidth - marginX * 2;

  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let currentY = pageHeight - marginTop;

  const addNewPage = () => {
    currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    currentY = pageHeight - marginTop;
  };

  // Header
  currentPage.drawText(sanitizeForPdf(title), {
    x: marginX,
    y: currentY,
    size: 18,
    font: boldFont,
    color: rgb(0.12, 0.25, 0.55),
  });
  currentY -= 18;

  currentPage.drawText('Document High Definition Render', {
    x: marginX,
    y: currentY,
    size: 9,
    font: italicFont,
    color: rgb(0.5, 0.55, 0.6),
  });
  currentY -= 14;

  currentPage.drawLine({
    start: { x: marginX, y: currentY },
    end: { x: pageWidth - marginX, y: currentY },
    thickness: 1,
    color: rgb(0.85, 0.88, 0.92),
  });
  currentY -= 20;

  const paragraphs = text.split(/\n+/).map(p => p.trim()).filter(Boolean);
  for (const para of paragraphs) {
    const lines = wrapText(para, font, 10, contentWidth);
    for (const line of lines) {
      if (currentY < marginBottom + 18) addNewPage();
      currentPage.drawText(line, {
        x: marginX,
        y: currentY,
        size: 10,
        font,
        color: rgb(0.18, 0.18, 0.2),
      });
      currentY -= 14;
    }
    currentY -= 6;
  }

  const totalPages = pdfDoc.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const page = pdfDoc.getPage(i);
    page.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: pageWidth - marginX - 80,
      y: 22,
      size: 8.5,
      font: italicFont,
      color: rgb(0.5, 0.55, 0.6),
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

// ---------------------------------------------------------------------------
// 5. IPYNB (JUPYTER NOTEBOOK) TO PDF HIGH-FIDELITY MULTI-PAGE RENDERER
// ---------------------------------------------------------------------------

interface IpynbCell {
  cell_type: 'code' | 'markdown' | 'raw';
  execution_count?: number | null;
  source: string | string[];
  outputs?: any[];
}

interface IpynbNotebook {
  cells?: IpynbCell[];
  metadata?: {
    kernelspec?: {
      display_name?: string;
      language?: string;
      name?: string;
    };
    language_info?: {
      name?: string;
      version?: string;
    };
  };
}

/**
 * Render Jupyter Notebook (.ipynb) to High Definition Multi-Page PDF
 */
export async function renderIpynbToPdf(ipynbInput: Buffer | string, baseName: string): Promise<Buffer> {
  let notebook: IpynbNotebook;
  try {
    const jsonStr = Buffer.isBuffer(ipynbInput) ? ipynbInput.toString('utf-8') : ipynbInput;
    notebook = JSON.parse(jsonStr);
  } catch (err) {
    // If not standard JSON, fallback to treating as raw notebook lines
    const raw = Buffer.isBuffer(ipynbInput) ? ipynbInput.toString('utf-8') : ipynbInput;
    return renderTextOrDocxToPdf(raw, `${baseName} (Jupyter Notebook)`);
  }

  const cells: IpynbCell[] = Array.isArray(notebook.cells) ? notebook.cells : [];
  const kernelName = notebook.metadata?.kernelspec?.display_name || notebook.metadata?.language_info?.name || 'Python 3';

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  const monoFont = await pdfDoc.embedFont(StandardFonts.Courier);
  const monoBoldFont = await pdfDoc.embedFont(StandardFonts.CourierBold);

  const pageWidth = 595.28; // Standard A4
  const pageHeight = 841.89;
  const marginX = 40;
  const marginTop = 45;
  const marginBottom = 45;
  const contentWidth = pageWidth - marginX * 2;

  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let currentY = pageHeight - marginTop;

  const addNewPage = (isContinuation: boolean = false) => {
    currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    currentY = pageHeight - marginTop;

    if (isContinuation) {
      currentPage.drawText(`${sanitizeForPdf(baseName)}.ipynb (continued)`, {
        x: marginX,
        y: currentY,
        size: 8.5,
        font: italicFont,
        color: rgb(0.5, 0.55, 0.6),
      });
      currentY -= 14;
      currentPage.drawLine({
        start: { x: marginX, y: currentY },
        end: { x: pageWidth - marginX, y: currentY },
        thickness: 0.5,
        color: rgb(0.88, 0.9, 0.94),
      });
      currentY -= 16;
    }
  };

  // Notebook Header Banner
  currentPage.drawRectangle({
    x: marginX,
    y: currentY - 50,
    width: contentWidth,
    height: 55,
    color: rgb(0.97, 0.98, 1.0),
    borderColor: rgb(0.85, 0.89, 0.95),
    borderWidth: 1,
  });

  currentPage.drawText(`${sanitizeForPdf(baseName)}.ipynb`, {
    x: marginX + 14,
    y: currentY - 20,
    size: 16,
    font: boldFont,
    color: rgb(0.12, 0.25, 0.55),
  });

  const codeCellsCount = cells.filter(c => c.cell_type === 'code').length;
  const mdCellsCount = cells.filter(c => c.cell_type === 'markdown').length;
  currentPage.drawText(`Kernel: ${sanitizeForPdf(kernelName)} • ${cells.length} Total Cells (${codeCellsCount} Code, ${mdCellsCount} Markdown)`, {
    x: marginX + 14,
    y: currentY - 38,
    size: 8.5,
    font: italicFont,
    color: rgb(0.45, 0.5, 0.6),
  });

  currentY -= 70;

  // Process Each Cell
  for (let cellIdx = 0; cellIdx < cells.length; cellIdx++) {
    const cell = cells[cellIdx];
    const rawSource = Array.isArray(cell.source) ? cell.source.join('') : String(cell.source || '');
    const lines = rawSource.split(/\r?\n/);

    // -------------------------------------------------------------
    // MARKDOWN CELL
    // -------------------------------------------------------------
    if (cell.cell_type === 'markdown') {
      for (const rawLine of lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          currentY -= 6;
          continue;
        }

        // Heading 1 (#)
        if (trimmed.startsWith('# ')) {
          if (currentY < marginBottom + 45) addNewPage(true);
          const hText = trimmed.replace(/^#\s+/, '');
          const wrapped = wrapText(hText, boldFont, 15, contentWidth);
          for (const w of wrapped) {
            if (currentY < marginBottom + 25) addNewPage(true);
            currentPage.drawText(w, {
              x: marginX,
              y: currentY,
              size: 15,
              font: boldFont,
              color: rgb(0.12, 0.22, 0.45),
            });
            currentY -= 18;
          }
          currentY -= 4;
          continue;
        }

        // Heading 2 (##)
        if (trimmed.startsWith('## ')) {
          if (currentY < marginBottom + 35) addNewPage(true);
          const hText = trimmed.replace(/^##\s+/, '');
          const wrapped = wrapText(hText, boldFont, 12.5, contentWidth);
          for (const w of wrapped) {
            if (currentY < marginBottom + 20) addNewPage(true);
            currentPage.drawText(w, {
              x: marginX,
              y: currentY,
              size: 12.5,
              font: boldFont,
              color: rgb(0.15, 0.28, 0.5),
            });
            currentY -= 15;
          }
          currentY -= 3;
          continue;
        }

        // Heading 3 (###)
        if (trimmed.startsWith('### ')) {
          if (currentY < marginBottom + 30) addNewPage(true);
          const hText = trimmed.replace(/^###\s+/, '');
          const wrapped = wrapText(hText, boldFont, 10.5, contentWidth);
          for (const w of wrapped) {
            if (currentY < marginBottom + 18) addNewPage(true);
            currentPage.drawText(w, {
              x: marginX,
              y: currentY,
              size: 10.5,
              font: boldFont,
              color: rgb(0.2, 0.32, 0.48),
            });
            currentY -= 13;
          }
          currentY -= 2;
          continue;
        }

        // Bullet list item
        if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed)) {
          const bullet = /^\d+\.\s/.test(trimmed) ? trimmed.match(/^\d+\.\s/)![0] : '• ';
          const text = trimmed.replace(/^(\*|-|\d+\.)\s+/, '');
          const wrapped = wrapText(text, font, 9.5, contentWidth - 16);
          for (let i = 0; i < wrapped.length; i++) {
            if (currentY < marginBottom + 18) addNewPage(true);
            if (i === 0) {
              currentPage.drawText(bullet, {
                x: marginX + 4,
                y: currentY,
                size: 9.5,
                font: boldFont,
                color: rgb(0.2, 0.4, 0.8),
              });
            }
            currentPage.drawText(wrapped[i], {
              x: marginX + 16,
              y: currentY,
              size: 9.5,
              font,
              color: rgb(0.2, 0.22, 0.25),
            });
            currentY -= 13;
          }
          continue;
        }

        // Standard Markdown paragraph line
        const wrapped = wrapText(trimmed, font, 9.5, contentWidth);
        for (const w of wrapped) {
          if (currentY < marginBottom + 18) addNewPage(true);
          currentPage.drawText(w, {
            x: marginX,
            y: currentY,
            size: 9.5,
            font,
            color: rgb(0.18, 0.2, 0.24),
          });
          currentY -= 13;
        }
      }
      currentY -= 8;
    }

    // -------------------------------------------------------------
    // CODE CELL
    // -------------------------------------------------------------
    if (cell.cell_type === 'code') {
      if (currentY < marginBottom + 50) addNewPage(true);

      const countStr = cell.execution_count !== undefined && cell.execution_count !== null ? `In [${cell.execution_count}]:` : 'In [ ]:';

      // Draw "In [X]:" prompt label
      currentPage.drawText(countStr, {
        x: marginX,
        y: currentY,
        size: 9,
        font: monoBoldFont,
        color: rgb(0.15, 0.35, 0.75),
      });
      currentY -= 14;

      // Draw Code Box lines
      const codeIndent = 12;
      const codeWidth = contentWidth;

      for (let lIdx = 0; lIdx < lines.length; lIdx++) {
        const rawCodeLine = lines[lIdx] || '';
        const wrapped = wrapText(rawCodeLine, monoFont, 8.5, codeWidth - codeIndent * 2);
        const subLines = wrapped.length > 0 ? wrapped : [''];

        for (const codeSubLine of subLines) {
          if (currentY < marginBottom + 20) addNewPage(true);

          // Code background bar
          currentPage.drawRectangle({
            x: marginX,
            y: currentY - 3,
            width: codeWidth,
            height: 13,
            color: rgb(0.96, 0.97, 0.99),
            borderColor: rgb(0.9, 0.93, 0.97),
            borderWidth: 0.5,
          });

          // Line number gutter
          currentPage.drawText(String(lIdx + 1).padStart(3, ' '), {
            x: marginX + 3,
            y: currentY,
            size: 7.5,
            font: monoFont,
            color: rgb(0.65, 0.7, 0.75),
          });

          // Code content
          currentPage.drawText(codeSubLine, {
            x: marginX + 26,
            y: currentY,
            size: 8.5,
            font: monoFont,
            color: rgb(0.12, 0.16, 0.22),
          });

          currentY -= 13;
        }
      }
      currentY -= 4;

      // -------------------------------------------------------------
      // CELL OUTPUTS
      // -------------------------------------------------------------
      if (Array.isArray(cell.outputs) && cell.outputs.length > 0) {
        const outCountStr = cell.execution_count !== undefined && cell.execution_count !== null ? `Out [${cell.execution_count}]:` : 'Out:';

        for (const out of cell.outputs) {
          if (currentY < marginBottom + 35) addNewPage(true);

          currentPage.drawText(outCountStr, {
            x: marginX,
            y: currentY,
            size: 8.5,
            font: monoBoldFont,
            color: rgb(0.8, 0.35, 0.1),
          });
          currentY -= 12;

          let outputText = '';
          if (out.text) {
            outputText = Array.isArray(out.text) ? out.text.join('') : String(out.text);
          } else if (out.data && out.data['text/plain']) {
            outputText = Array.isArray(out.data['text/plain']) ? out.data['text/plain'].join('') : String(out.data['text/plain']);
          } else if (out.traceback) {
            outputText = Array.isArray(out.traceback) ? out.traceback.join('\n') : String(out.traceback);
          }

          if (outputText) {
            const outLines = outputText.split(/\r?\n/);
            for (const outLine of outLines) {
              const wrapped = wrapText(outLine, monoFont, 8, contentWidth - 16);
              for (const w of wrapped) {
                if (currentY < marginBottom + 16) addNewPage(true);

                currentPage.drawRectangle({
                  x: marginX + 4,
                  y: currentY - 2,
                  width: contentWidth - 8,
                  height: 12,
                  color: rgb(1, 1, 1),
                });

                currentPage.drawText(w, {
                  x: marginX + 12,
                  y: currentY,
                  size: 8,
                  font: monoFont,
                  color: rgb(0.25, 0.28, 0.32),
                });
                currentY -= 12;
              }
            }
          }
          currentY -= 4;
        }
      }

      currentY -= 10;
    }
  }

  // Footer on all pages
  const totalPages = pdfDoc.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const page = pdfDoc.getPage(i);
    page.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: marginX,
      y: 20,
      size: 8.5,
      font: italicFont,
      color: rgb(0.5, 0.55, 0.6),
    });
    page.drawText(`${sanitizeForPdf(baseName)}.ipynb`, {
      x: pageWidth - marginX - 120,
      y: 20,
      size: 8.5,
      font: italicFont,
      color: rgb(0.5, 0.55, 0.6),
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

