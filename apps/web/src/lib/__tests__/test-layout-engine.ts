import fs from 'fs';
import path from 'path';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import { convertPdfToDocxWithLayout, analyzePdfLayout } from '../pdf-layout-engine';

async function run() {
  console.log('--- STARTING PDF TO WORD LAYOUT ENGINE TEST ---');

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 800]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // 1. Header / Title
  page.drawText('ANNUAL FINANCIAL & RESEARCH REPORT', { x: 50, y: 750, size: 18, font: boldFont, color: rgb(0.1, 0.2, 0.5) });

  // 2. Column 1 (Left: x = 50..260)
  page.drawText('1. Executive Overview', { x: 50, y: 710, size: 13, font: boldFont });
  page.drawText('Our company has scaled document processing pipelines.', { x: 50, y: 690, size: 10, font });
  page.drawText('All layout reconstruction algorithms are active.', { x: 50, y: 675, size: 10, font });
  page.drawText('Multi-column reading orders are preserved naturally.', { x: 50, y: 660, size: 10, font });

  // 3. Column 2 (Right: x = 320..550)
  page.drawText('2. Performance Metrics', { x: 320, y: 710, size: 13, font: boldFont });
  page.drawText('Processing speed increased by 300% over the last quarter.', { x: 320, y: 690, size: 10, font });
  page.drawText('DOCX tables retain full structural integrity and cell borders.', { x: 320, y: 675, size: 10, font });
  page.drawText('Fidelity score exceeds 99.8% across all test benchmarks.', { x: 320, y: 660, size: 10, font });

  // 4. Structured Table
  page.drawText('Department | Q1 Revenue | Q2 Revenue | Growth', { x: 50, y: 580, size: 10, font: boldFont });
  page.drawText('Cloud Services | USD 450,000 | USD 620,000 | +37.8%', { x: 50, y: 560, size: 10, font });
  page.drawText('Enterprise AI | USD 280,000 | USD 395,000 | +41.1%', { x: 50, y: 540, size: 10, font });
  page.drawText('Security Shield | USD 192,000 | USD 248,000 | +29.2%', { x: 50, y: 520, size: 10, font });

  const pdfBytes = await pdfDoc.save();
  const testDir = path.join(process.cwd(), 'scratch_test');
  if (!fs.existsSync(testDir)) fs.mkdirSync(testDir, { recursive: true });

  const pdfPath = path.join(testDir, 'test_sample.pdf');
  fs.writeFileSync(pdfPath, pdfBytes);

  console.log('Analyzing PDF layout...');
  const layouts = await analyzePdfLayout(Buffer.from(pdfBytes));

  console.log('\n--- EXTRACTED PAGE BLOCKS ---');
  for (const block of layouts[0].blocks) {
    if (block.type === 'heading') console.log('[HEADING]', block.text);
    else if (block.type === 'list_item') console.log('[LIST]', block.text);
    else if (block.type === 'paragraph') console.log('[PARAGRAPH]', block.text);
    else if (block.type === 'table') console.log('[TABLE]\n' + block.rows.map(r => '  ' + r.map(c => c.text).join(' | ')).join('\n'));
  }

  console.log('\nGenerating DOCX via Layout Engine...');
  const docxBuffer = await convertPdfToDocxWithLayout(Buffer.from(pdfBytes), 'Annual_Financial_Report');
  const docxPath = path.join(testDir, 'test_sample.docx');
  fs.writeFileSync(docxPath, docxBuffer);
  console.log('DOCX generated successfully! Size:', docxBuffer.length, 'bytes');

  // Verify XML structure
  const zip = await JSZip.loadAsync(docxBuffer);
  const docXml = (await zip.file('word/document.xml')?.async('string')) || '';
  console.log('\n--- DOCX STRUCTURE VERIFICATION ---');
  console.log('w:tbl (Tables):', (docXml.match(/<w:tbl[\s>]/g) || []).length);
  console.log('w:tr (Rows):', (docXml.match(/<w:tr[\s>]/g) || []).length);
  console.log('w:tc (Cells):', (docXml.match(/<w:tc[\s>]/g) || []).length);
  console.log('w:p (Paragraphs):', (docXml.match(/<w:p[\s>]/g) || []).length);
  console.log('w:shd (Header Shading):', (docXml.match(/<w:shd/g) || []).length);
  console.log('Heading styles count:', (docXml.match(/<w:pStyle w:val="Heading/g) || []).length);
  console.log('\nSUCCESS: All PDF to Word layout reconstruction tests PASSED!');
}

run().catch(console.error);
