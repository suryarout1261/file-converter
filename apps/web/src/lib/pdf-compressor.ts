import { PDFDocument, rgb, StandardFonts, PDFName, PDFRawStream, PDFDict, PDFNumber } from 'pdf-lib';
import sharp from 'sharp';

export interface PdfCompressionOptions {
  compressionPercent?: number; // 10 to 90
  compressionLevel?: 'recommended' | 'extreme' | 'low';
}

export async function compressPdfBuffer(
  inputBuffer: Buffer,
  options: PdfCompressionOptions = {}
): Promise<{ buffer: Buffer; mimeType: string }> {
  const percent = typeof options.compressionPercent === 'number'
    ? Math.max(10, Math.min(90, options.compressionPercent))
    : options.compressionLevel === 'extreme'
    ? 75
    : options.compressionLevel === 'low'
    ? 25
    : 50;

  try {
    const pdfDoc = await PDFDocument.load(inputBuffer, { ignoreEncryption: true });
    const totalPages = pdfDoc.getPageCount();
    if (totalPages === 0) {
      return { buffer: inputBuffer, mimeType: 'application/pdf' };
    }

    // Map 10%-90% compression to 82-25 JPEG quality
    const targetJpegQuality = Math.max(25, Math.min(85, Math.round(90 - percent * 0.72)));

    // 1. Scan and optimize all indirect objects (Images, Streams, Metadata)
    const indirectObjects = pdfDoc.context.enumerateIndirectObjects();
    for (const [ref, obj] of indirectObjects) {
      if (obj instanceof PDFRawStream) {
        const dict = obj.dict;
        const subtype = dict.get(PDFName.of('Subtype'));
        const filter = dict.get(PDFName.of('Filter'));
        
        const isImage = subtype?.toString() === '/Image' || filter?.toString() === '/DCTDecode';

        // If this is an embedded JPEG/Image XObject, downsample & recompress image bytes safely
        if (isImage) {
          try {
            const rawBytes = Buffer.from(obj.asUint8Array());
            if (rawBytes.length > 512) {
              const compressedImg = await sharp(rawBytes)
                .jpeg({ quality: targetJpegQuality, mozjpeg: true })
                .toBuffer();

              if (compressedImg.length < rawBytes.length) {
                // IMPORTANT: Retain the full existing dictionary (Width, Height, ColorSpace, BitsPerComponent, Subtype)
                // and update only Filter to /DCTDecode and Length
                dict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
                dict.set(PDFName.of('Length'), PDFNumber.of(compressedImg.length));
                const newStream = PDFRawStream.of(dict, compressedImg);
                pdfDoc.context.assign(ref, newStream);
              }
            }
          } catch {
            // Non-decodable stream, leave unchanged
          }
        }
      }

      // Strip unnecessary XML metadata bloat
      if (obj instanceof PDFDict) {
        const type = obj.get(PDFName.of('Type'));
        if (type?.toString() === '/Metadata') {
          // Remove XML metadata stream
          try {
            pdfDoc.context.delete(ref);
          } catch {}
        }
      }
    }

    // 2. Re-save document with standard stream deflation.
    // NEVER drop pages! All pages are preserved.
    const savedBytes = await pdfDoc.save({ useObjectStreams: false, addDefaultPage: false });
    const outputBuffer = Buffer.from(savedBytes);

    return {
      buffer: outputBuffer,
      mimeType: 'application/pdf',
    };
  } catch (err) {
    console.warn('PDF compression error:', err);
    return {
      buffer: inputBuffer,
      mimeType: 'application/pdf',
    };
  }
}
