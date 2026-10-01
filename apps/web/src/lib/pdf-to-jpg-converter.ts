import { PDFDocument, PDFName, PDFRawStream, PDFDict, PDFRef, PDFArray, StandardFonts, rgb } from 'pdf-lib';
import sharp from 'sharp';
import zlib from 'zlib';
import JSZip from 'jszip';
import fs from 'fs';
import path from 'path';

function unescapePdfString(str: string): string {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

export interface PageToken {
  text: string;
  x: number;
  y: number;
  size: number;
  isBold?: boolean;
  color?: string;
}

/**
 * Render a single page of a PDF document to a high-resolution JPG buffer
 */
export async function renderPdfPageToJpgBuffer(doc: PDFDocument, pageIdx: number, quality = 92, dpiScale = 2): Promise<Buffer> {
  const pages = doc.getPages();
  if (pageIdx >= pages.length) {
    throw new Error(`Page index ${pageIdx} out of bounds (total pages: ${pages.length})`);
  }

  const page = pages[pageIdx];
  const { width: pWidth, height: pHeight } = page.getSize();
  const renderW = Math.round(pWidth * dpiScale);
  const renderH = Math.round(pHeight * dpiScale);

  // 1. Decompress page content stream and extract text tokens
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

  const tokens: PageToken[] = [];
  let currentX = 0;
  let currentY = 0;
  let lineStartX = 0;
  let lineStartY = 0;
  let currentFontSize = 12;
  let currentFontName = '';
  let inText = false;
  let currentColor = '0f172a';

  const lines = combinedOps.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const rgbColorMatch = trimmed.match(/([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+rg/);
    if (rgbColorMatch) {
      const r = Math.round(parseFloat(rgbColorMatch[1]) * 255).toString(16).padStart(2, '0');
      const g = Math.round(parseFloat(rgbColorMatch[2]) * 255).toString(16).padStart(2, '0');
      const b = Math.round(parseFloat(rgbColorMatch[3]) * 255).toString(16).padStart(2, '0');
      currentColor = `${r}${g}${b}`;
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

    const tfMatch = trimmed.match(/\/(\w+)\s+([\d.]+)\s+Tf/);
    if (tfMatch) {
      currentFontName = tfMatch[1];
      currentFontSize = parseFloat(tfMatch[2]);
    }

    const tmMatch = trimmed.match(/(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+Tm/);
    if (tmMatch) {
      currentX = parseFloat(tmMatch[5]);
      currentY = parseFloat(tmMatch[6]);
      lineStartX = currentX;
      lineStartY = currentY;
    }

    const tdMatch = trimmed.match(/(-?[\d.]+)\s+(-?[\d.]+)\s+T[dD]/);
    if (tdMatch) {
      const tx = parseFloat(tdMatch[1]);
      const ty = parseFloat(tdMatch[2]);
      lineStartX += tx;
      lineStartY += ty;
      currentX = lineStartX;
      currentY = lineStartY;
    }

    if (trimmed === 'T*') {
      currentY -= currentFontSize * 1.2;
      currentX = lineStartX;
    }

    const isBold = /bold|black|heavy/i.test(currentFontName);

    const tjMatch = trimmed.match(/^\(([\s\S]*)\)\s*Tj$/) || trimmed.match(/\(([\s\S]*?)\)\s*Tj/);
    if (tjMatch) {
      const str = unescapePdfString(tjMatch[1]);
      if (str.trim()) {
        tokens.push({
          text: str,
          x: currentX,
          y: currentY,
          size: currentFontSize,
          isBold,
          color: currentColor,
        });
        currentX += str.length * (currentFontSize * 0.55);
      }
    }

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
            isBold,
            color: currentColor,
          });
          currentX += chunkText.length * (currentFontSize * 0.55);
        }
      }
    }
  }

  // 2. Extract embedded images on page
  const compositeOverlays: sharp.OverlayOptions[] = [];
  const resources = page.node.get(PDFName.of('Resources'));
  if (resources instanceof PDFDict) {
    const xObject = resources.get(PDFName.of('XObject'));
    if (xObject instanceof PDFDict) {
      const entries = xObject.entries();
      for (const [, ref] of entries) {
        if (!(ref instanceof PDFRef)) continue;
        const obj = doc.context.lookup(ref);
        if (!(obj instanceof PDFRawStream)) continue;

        const subtype = obj.dict.get(PDFName.of('Subtype'))?.toString();
        if (subtype !== '/Image') continue;

        const imgW = Number(obj.dict.get(PDFName.of('Width'))?.toString() || 0);
        const imgH = Number(obj.dict.get(PDFName.of('Height'))?.toString() || 0);
        const filter = obj.dict.get(PDFName.of('Filter'))?.toString();
        const rawBytes = Buffer.from(obj.asUint8Array());

        if (imgW > 20 && imgH > 20) {
          try {
            let imgBuf: Buffer | null = null;
            if (filter === '/DCTDecode') {
              imgBuf = rawBytes;
            } else if (filter === '/FlateDecode') {
              const decompressed = zlib.inflateSync(rawBytes);
              const colorSpace = obj.dict.get(PDFName.of('ColorSpace'))?.toString();
              const channels = colorSpace === '/DeviceRGB' ? 3 : colorSpace === '/DeviceCMYK' ? 4 : 1;
              if (decompressed.length >= imgW * imgH * channels) {
                imgBuf = await sharp(decompressed, {
                  raw: { width: imgW, height: imgH, channels: channels === 4 ? 4 : (channels as 1 | 3) },
                })
                  .png()
                  .toBuffer();
              }
            }

            if (imgBuf) {
              const targetW = Math.min(renderW - 40, Math.round(imgW * dpiScale));
              const targetH = Math.min(renderH - 40, Math.round(imgH * dpiScale));
              const resizedBuf = await sharp(imgBuf).resize(targetW, targetH, { fit: 'inside' }).toBuffer();

              compositeOverlays.push({
                input: resizedBuf,
                top: Math.round((renderH - targetH) / 2),
                left: Math.round((renderW - targetW) / 2),
              });
            }
          } catch {
            // ignore corrupted image
          }
        }
      }
    }
  }

  // 3. Build SVG overlay for text elements
  let svgTextElements = '';
  for (const t of tokens) {
    const svgX = (t.x * dpiScale).toFixed(1);
    const svgY = ((pHeight - t.y) * dpiScale).toFixed(1);
    const fontSize = (t.size * dpiScale).toFixed(1);
    const fontWeight = t.isBold ? 'font-weight="bold"' : '';
    const fill = t.color ? `#${t.color}` : '#0f172a';
    const escaped = t.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    svgTextElements += `<text x="${svgX}" y="${svgY}" font-size="${fontSize}" font-family="Arial, sans-serif" ${fontWeight} fill="${fill}">${escaped}</text>\n`;
  }

  const svgCanvas = `<svg width="${renderW}" height="${renderH}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${renderW}" height="${renderH}" fill="#ffffff"/>
    ${svgTextElements}
  </svg>`;

  compositeOverlays.unshift({
    input: Buffer.from(svgCanvas),
    top: 0,
    left: 0,
  });

  // 4. Render final JPG buffer
  return await sharp({
    create: {
      width: renderW,
      height: renderH,
      channels: 3,
      background: { r: 255, g: 255, b: 255 },
    },
  })
    .composite(compositeOverlays)
    .jpeg({ quality })
    .toBuffer();
}

/**
 * Main PDF to JPG converter function. Returns a single JPG buffer if 1 page,
 * or a ZIP buffer containing page_1.jpg, page_2.jpg... if multiple pages.
 */
export async function convertPdfToJpgPages(
  pdfBuffer: Buffer,
  cleanBase: string,
  quality = 92
): Promise<{ filename: string; buffer: Buffer; mimeType: string }> {
  let pdfDoc: PDFDocument;
  try {
    pdfDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
  } catch {
    pdfDoc = await PDFDocument.create();
    pdfDoc.addPage([595.28, 841.89]);
  }

  const pageCount = pdfDoc.getPageCount();

  // Single page PDF -> Return single JPG file directly
  if (pageCount <= 1) {
    const jpgBuffer = await renderPdfPageToJpgBuffer(pdfDoc, 0, quality);
    return {
      filename: `${cleanBase}_page_1.jpg`,
      buffer: jpgBuffer,
      mimeType: 'image/jpeg',
    };
  }

  // Multi-page PDF -> Render ALL pages to JPG and bundle into a ZIP archive
  const zip = new JSZip();
  for (let i = 0; i < pageCount; i++) {
    const pageJpg = await renderPdfPageToJpgBuffer(pdfDoc, i, quality);
    const padNum = String(i + 1).padStart(2, '0');
    zip.file(`${cleanBase}_page_${padNum}.jpg`, pageJpg);
  }

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
  });

  return {
    filename: `${cleanBase}_all_${pageCount}_pages_jpg.zip`,
    buffer: zipBuffer,
    mimeType: 'application/zip',
  };
}
