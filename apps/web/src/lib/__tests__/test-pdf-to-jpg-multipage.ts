import fs from 'fs';
import path from 'path';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import { convertPdfToJpgPages } from '../pdf-to-jpg-converter';

async function testPdfToJpgMultipage() {
  console.log('--- STARTING MULTI-PAGE PDF TO JPG TEST ---');

  // 1. Create a 3-page PDF document
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Page 1
  const p1 = pdfDoc.addPage([600, 800]);
  p1.drawText('DOCUMENT PAGE 1', { x: 50, y: 750, size: 20, font: boldFont, color: rgb(0.1, 0.2, 0.5) });
  p1.drawText('This is the first page of the multi-page PDF document.', { x: 50, y: 700, size: 12, font });

  // Page 2
  const p2 = pdfDoc.addPage([600, 800]);
  p2.drawText('DOCUMENT PAGE 2', { x: 50, y: 750, size: 20, font: boldFont, color: rgb(0.1, 0.5, 0.2) });
  p2.drawText('This is the second page with different metrics and charts.', { x: 50, y: 700, size: 12, font });

  // Page 3
  const p3 = pdfDoc.addPage([600, 800]);
  p3.drawText('DOCUMENT PAGE 3', { x: 50, y: 750, size: 20, font: boldFont, color: rgb(0.5, 0.1, 0.2) });
  p3.drawText('This is the final page of the document.', { x: 50, y: 700, size: 12, font });

  const pdfBytes = Buffer.from(await pdfDoc.save());
  console.log('Created 3-page PDF, size:', pdfBytes.length, 'bytes');

  // 2. Convert PDF to JPG
  const result = await convertPdfToJpgPages(pdfBytes, 'Financial_Report');

  console.log('\n--- CONVERSION RESULT ---');
  console.log('Filename:', result.filename);
  console.log('MIME Type:', result.mimeType);
  console.log('Buffer Size:', result.buffer.length, 'bytes');

  // 3. Inspect ZIP contents
  if (result.mimeType !== 'application/zip') {
    throw new Error(`Expected application/zip for multi-page PDF, got ${result.mimeType}`);
  }

  const zip = await JSZip.loadAsync(result.buffer);
  const files = Object.keys(zip.files);
  console.log('\nFiles inside ZIP archive:');
  files.forEach(f => console.log('  -', f, `(${zip.files[f] ? 'valid' : 'invalid'})`));

  if (files.length !== 3) {
    throw new Error(`Expected 3 files in ZIP, but found ${files.length}`);
  }

  // 4. Test Single Page PDF
  const singlePdf = await PDFDocument.create();
  const sp = singlePdf.addPage([600, 800]);
  sp.drawText('Single Page PDF', { x: 50, y: 750, size: 20, font: boldFont });
  const singleBytes = Buffer.from(await singlePdf.save());

  const singleResult = await convertPdfToJpgPages(singleBytes, 'Single_Page_Doc');
  console.log('\n--- SINGLE PAGE RESULT ---');
  console.log('Filename:', singleResult.filename);
  console.log('MIME Type:', singleResult.mimeType);
  console.log('Buffer Size:', singleResult.buffer.length, 'bytes');

  if (singleResult.mimeType !== 'image/jpeg') {
    throw new Error(`Expected image/jpeg for single-page PDF, got ${singleResult.mimeType}`);
  }

  console.log('\nSUCCESS: All PDF to JPG multi-page conversion tests PASSED!');
}

testPdfToJpgMultipage().catch(console.error);
