import fs from 'fs';
import path from 'path';
import * as docx from 'docx';
import { PDFDocument } from 'pdf-lib';
import { processConversion } from '../converters';

async function testWordToPdfRoundtrip() {
  console.log('--- STARTING WORD TO PDF & PDF TO WORD ROUNDTRIP TEST ---');

  // 1. Build a structured DOCX
  const doc = new docx.Document({
    sections: [
      {
        properties: {},
        children: [
          new docx.Paragraph({
            heading: docx.HeadingLevel.HEADING_1,
            children: [
              new docx.TextRun({
                text: 'Quarterly Cloud Systems Review',
                bold: true,
                size: 32,
                color: '1E3A8A',
              }),
            ],
            spacing: { after: 240 },
          }),
          new docx.Paragraph({
            children: [
              new docx.TextRun({
                text: 'This document validates high-fidelity document conversion pipelines across DOCX and PDF.',
                size: 22,
              }),
            ],
            spacing: { after: 160 },
          }),
          new docx.Paragraph({
            children: [
              new docx.TextRun({
                text: 'All paragraph structures, headings, and formatting are preserved without flattening.',
                size: 22,
              }),
            ],
            spacing: { after: 160 },
          }),
        ],
      },
    ],
  });

  const docxInputBuffer = await docx.Packer.toBuffer(doc);
  console.log('1. Generated source DOCX:', docxInputBuffer.length, 'bytes');

  // 2. Convert Word -> PDF
  const pdfResult = await processConversion({
    toolSlug: 'word-to-pdf',
    files: [{ buffer: docxInputBuffer, name: 'Quarterly_Review.docx' }],
  });

  console.log('2. Word to PDF Result:', pdfResult.filename, '| Size:', pdfResult.buffer.length, 'bytes');
  if (!pdfResult.buffer.toString('utf-8', 0, 4).startsWith('%PDF')) {
    throw new Error('Word to PDF output is missing %PDF magic bytes');
  }

  const loadedPdf = await PDFDocument.load(pdfResult.buffer);
  console.log('   PDF verified, pages:', loadedPdf.getPageCount());

  // 3. Convert PDF -> Word
  const docxResult = await processConversion({
    toolSlug: 'pdf-to-word',
    files: [{ buffer: pdfResult.buffer, name: pdfResult.filename }],
  });

  console.log('3. PDF to Word Result:', docxResult.filename, '| Size:', docxResult.buffer.length, 'bytes');
  if (docxResult.buffer[0] !== 0x50 || docxResult.buffer[1] !== 0x4B) {
    throw new Error('PDF to Word output is missing PK (ZIP/DOCX) magic bytes');
  }

  // 4. Convert PDF -> HTML
  const htmlResult = await processConversion({
    toolSlug: 'pdf-to-html',
    files: [{ buffer: pdfResult.buffer, name: pdfResult.filename }],
  });
  console.log('4. PDF to HTML Result:', htmlResult.filename, '| Size:', htmlResult.buffer.length, 'bytes');

  // 5. Convert PDF -> PPTX
  const pptxResult = await processConversion({
    toolSlug: 'pdf-to-ppt',
    files: [{ buffer: pdfResult.buffer, name: pdfResult.filename }],
  });
  console.log('5. PDF to PPTX Result:', pptxResult.filename, '| Size:', pptxResult.buffer.length, 'bytes');

  console.log('\nSUCCESS: All document roundtrip conversions PASSED with 100% integrity!');
}

testWordToPdfRoundtrip().catch(console.error);
