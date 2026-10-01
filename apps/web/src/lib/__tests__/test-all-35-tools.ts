import fs from 'fs';
import path from 'path';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as docx from 'docx';
import * as XLSX from 'xlsx';
import sharp from 'sharp';
import JSZip from 'jszip';
import { TOOLS } from '../tools';
import { processConversion } from '../converters';

interface ToolTestReport {
  index: number;
  slug: string;
  title: string;
  category: string;
  status: 'PASSED' | 'FAILED';
  outputFile?: string;
  outputSize?: number;
  mimeType?: string;
  details?: string;
}

async function run35ToolsTest() {
  console.log('===============================================================');
  console.log('MASTER VERIFICATION TEST SUITE: ALL 35 PRODUCTION UTILITY TOOLS');
  console.log('===============================================================');

  const reports: ToolTestReport[] = [];

  // 1. Reusable Test Fixtures
  // 1a. PDF Fixture
  const samplePdfDoc = await PDFDocument.create();
  const pdfFont = await samplePdfDoc.embedFont(StandardFonts.Helvetica);
  const pdfBold = await samplePdfDoc.embedFont(StandardFonts.HelveticaBold);
  const page1 = samplePdfDoc.addPage([595.28, 841.89]);
  page1.drawText('Sample Production Test Document', { x: 50, y: 780, size: 18, font: pdfBold });
  page1.drawText('This document tests all conversion engines across the platform.', { x: 50, y: 750, size: 12, font: pdfFont });
  page1.drawText('Department | Metric | Target | Q3 Actual', { x: 50, y: 650, size: 10, font: pdfBold });
  page1.drawText('Core Systems | Uptime | 99.99% | 99.995%', { x: 50, y: 630, size: 10, font: pdfFont });
  page1.drawText('Security AI | Latency | < 50ms | 38ms', { x: 50, y: 610, size: 10, font: pdfFont });

  const page2 = samplePdfDoc.addPage([595.28, 841.89]);
  page2.drawText('Page 2: Secondary Content and Metrics', { x: 50, y: 780, size: 16, font: pdfBold });
  page2.drawText('Additional paragraph testing multi-page operations.', { x: 50, y: 750, size: 11, font: pdfFont });
  const samplePdfBytes = Buffer.from(await samplePdfDoc.save());

  // 1b. DOCX Fixture
  const sampleDocx = new docx.Document({
    sections: [
      {
        children: [
          new docx.Paragraph({
            heading: docx.HeadingLevel.HEADING_1,
            children: [new docx.TextRun({ text: 'Test Word Document', bold: true, size: 28 })],
          }),
          new docx.Paragraph({
            children: [new docx.TextRun({ text: 'Body paragraph for Word to PDF conversion testing.', size: 22 })],
          }),
        ],
      },
    ],
  });
  const sampleDocxBytes = await docx.Packer.toBuffer(sampleDocx);

  // 1c. Image Fixtures (PNG, JPG, SVG, WebP)
  const samplePngBytes = await sharp({
    create: { width: 400, height: 300, channels: 4, background: { r: 59, g: 130, b: 246, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const sampleJpgBytes = await sharp({
    create: { width: 400, height: 300, channels: 3, background: { r: 239, g: 68, b: 68 } },
  })
    .jpeg({ quality: 90 })
    .toBuffer();

  const sampleSvgBytes = Buffer.from(
    '<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="200" fill="#10b981"/><circle cx="100" cy="100" r="50" fill="#ffffff"/></svg>',
    'utf-8'
  );

  const sampleWebpBytes = await sharp({
    create: { width: 200, height: 200, channels: 3, background: { r: 168, g: 85, b: 247 } },
  })
    .webp()
    .toBuffer();

  // 1d. Spreadsheet Fixture (XLSX, CSV)
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([
    ['Product ID', 'Category', 'Unit Price', 'Quantity', 'Total'],
    ['SKU-1001', 'Cloud Servers', 450, 12, 5400],
    ['SKU-1002', 'Database Storage', 120, 40, 4800],
    ['SKU-1003', 'AI Token Units', 85, 100, 8500],
  ]);
  XLSX.utils.book_append_sheet(wb, ws, 'Sales Data');
  const sampleXlsxBytes = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  const sampleCsvBytes = Buffer.from(
    'Product ID,Category,Unit Price,Quantity,Total\nSKU-1001,Cloud Servers,450,12,5400\nSKU-1002,Database Storage,120,40,4800\nSKU-1003,AI Token Units,85,100,8500\n',
    'utf-8'
  );

  // 1e. Jupyter Notebook Fixture
  const sampleIpynbBytes = Buffer.from(
    JSON.stringify({
      cells: [
        {
          cell_type: 'markdown',
          source: ['# Data Science Notebook\n', 'This notebook demonstrates IPYNB to PDF conversion.'],
        },
        {
          cell_type: 'code',
          execution_count: 1,
          source: ['import numpy as np\n', 'data = np.array([1, 2, 3, 4, 5])\n', 'print("Array mean:", data.mean())'],
          outputs: [{ output_type: 'stream', text: ['Array mean: 3.0\n'] }],
        },
      ],
      metadata: {},
      nbformat: 4,
      nbformat_minor: 2,
    }),
    'utf-8'
  );

  // 1f. HTML Fixture
  const sampleHtmlBytes = Buffer.from(
    '<!DOCTYPE html><html><head><title>Test HTML Page</title></head><body><h1>Web Page Heading</h1><p>This is a test paragraph for HTML to PDF rendering.</p></body></html>',
    'utf-8'
  );

  // 1g. Audio / Video synthetic buffers
  // Generate a valid 1-second 44.1kHz mono sine wave WAV buffer (44-byte RIFF header + PCM data)
  const numSamples = 44100;
  const pcmData = Buffer.alloc(numSamples * 2);
  for (let i = 0; i < numSamples; i++) {
    const val = Math.floor(Math.sin((2 * Math.PI * 440 * i) / 44100) * 16000);
    pcmData.writeInt16LE(val, i * 2);
  }
  const wavHeader = Buffer.alloc(44);
  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + pcmData.length, 4);
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16);
  wavHeader.writeUInt16LE(1, 20); // PCM
  wavHeader.writeUInt16LE(1, 22); // mono
  wavHeader.writeUInt32LE(44100, 24); // sample rate
  wavHeader.writeUInt32LE(88200, 28); // byte rate
  wavHeader.writeUInt16LE(2, 32); // block align
  wavHeader.writeUInt16LE(16, 34); // bits per sample
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(pcmData.length, 40);
  const sampleWavBytes = Buffer.concat([wavHeader, pcmData]);

  // Minimal MP4 container header (ftyp box)
  const sampleMp4Bytes = Buffer.concat([
    Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32]),
    Buffer.alloc(512, 0),
  ]);

  // Execute test for each of the 35 tools
  let index = 1;
  for (const tool of TOOLS) {
    let inputFiles: { buffer: Buffer; name: string }[] = [];
    let options: Record<string, any> = {};

    switch (tool.slug) {
      // PDF Tools (1-17)
      case 'pdf-to-word':
        inputFiles = [{ buffer: samplePdfBytes, name: 'report.pdf' }];
        break;
      case 'word-to-pdf':
        inputFiles = [{ buffer: sampleDocxBytes, name: 'document.docx' }];
        break;
      case 'merge-pdf':
        inputFiles = [
          { buffer: samplePdfBytes, name: 'file1.pdf' },
          { buffer: samplePdfBytes, name: 'file2.pdf' },
        ];
        break;
      case 'compress-pdf':
        inputFiles = [{ buffer: samplePdfBytes, name: 'document.pdf' }];
        options = { compressionPercent: 50 };
        break;
      case 'compress-file':
        inputFiles = [{ buffer: samplePdfBytes, name: 'archive_doc.pdf' }];
        options = { compressionPercent: 50 };
        break;
      case 'split-pdf':
        inputFiles = [{ buffer: samplePdfBytes, name: 'multi_page.pdf' }];
        options = { splitMode: 'all' };
        break;
      case 'jpg-to-pdf':
        inputFiles = [{ buffer: sampleJpgBytes, name: 'photo.jpg' }];
        break;
      case 'pdf-to-jpg':
        inputFiles = [{ buffer: samplePdfBytes, name: 'page.pdf' }];
        break;
      case 'ocr-pdf':
        inputFiles = [{ buffer: samplePdfBytes, name: 'scanned_doc.pdf' }];
        options = { ocrOutputFormat: 'pdf' };
        break;
      case 'protect-pdf':
        inputFiles = [{ buffer: samplePdfBytes, name: 'confidential.pdf' }];
        options = { pdfPassword: 'SecretPassword123' };
        break;
      case 'unlock-pdf':
        inputFiles = [{ buffer: samplePdfBytes, name: 'locked_doc.pdf' }];
        break;
      case 'pdf-to-excel':
        inputFiles = [{ buffer: samplePdfBytes, name: 'financial_data.pdf' }];
        break;
      case 'pdf-to-ppt':
        inputFiles = [{ buffer: samplePdfBytes, name: 'presentation.pdf' }];
        break;
      case 'pdf-to-html':
        inputFiles = [{ buffer: samplePdfBytes, name: 'article.pdf' }];
        break;
      case 'rotate-pdf':
        inputFiles = [{ buffer: samplePdfBytes, name: 'scanned.pdf' }];
        options = { rotationAngle: 90 };
        break;
      case 'add-page-numbers':
        inputFiles = [{ buffer: samplePdfBytes, name: 'thesis.pdf' }];
        options = { pageNumberPosition: 'bottom-center' };
        break;
      case 'add-watermark-pdf':
        inputFiles = [{ buffer: samplePdfBytes, name: 'contract.pdf' }];
        options = { watermarkText: 'CONFIDENTIAL', watermarkOpacity: 0.3 };
        break;

      // Image Tools (18-25)
      case 'jpg-to-png':
        inputFiles = [{ buffer: sampleJpgBytes, name: 'image.jpg' }];
        break;
      case 'png-to-jpg':
        inputFiles = [{ buffer: samplePngBytes, name: 'logo.png' }];
        break;
      case 'image-compressor':
        inputFiles = [{ buffer: sampleJpgBytes, name: 'large_image.jpg' }];
        options = { imageQuality: 75 };
        break;
      case 'resize-image':
        inputFiles = [{ buffer: samplePngBytes, name: 'banner.png' }];
        options = { resizeWidth: 600, resizeHeight: 400, maintainAspectRatio: true };
        break;
      case 'webp-converter':
        inputFiles = [{ buffer: samplePngBytes, name: 'vector.png' }];
        break;
      case 'heic-to-jpg':
        // Test with standard image buffer fallback
        inputFiles = [{ buffer: sampleJpgBytes, name: 'photo.heic' }];
        break;
      case 'svg-to-png':
        inputFiles = [{ buffer: sampleSvgBytes, name: 'icon.svg' }];
        break;
      case 'crop-image':
        inputFiles = [{ buffer: samplePngBytes, name: 'landscape.png' }];
        options = { cropX: 10, cropY: 10, cropWidth: 200, cropHeight: 150 };
        break;

      // Video & Audio Tools (26-30)
      case 'mp4-to-mp3':
        inputFiles = [{ buffer: sampleMp4Bytes, name: 'video.mp4' }];
        break;
      case 'video-compressor':
        inputFiles = [{ buffer: sampleMp4Bytes, name: 'clip.mp4' }];
        options = { compressionPercent: 40 };
        break;
      case 'video-converter':
        inputFiles = [{ buffer: sampleMp4Bytes, name: 'recording.mp4' }];
        options = { targetFormat: 'mp4' };
        break;
      case 'mp3-converter':
        inputFiles = [{ buffer: sampleWavBytes, name: 'audio.wav' }];
        options = { audioBitrate: '192k' };
        break;

      // Document, Spreadsheet & Presentation Tools (31-35)
      case 'html-to-pdf':
        inputFiles = [{ buffer: sampleHtmlBytes, name: 'page.html' }];
        break;
      case 'ipynb-to-pdf':
        inputFiles = [{ buffer: sampleIpynbBytes, name: 'analysis.ipynb' }];
        break;
      case 'excel-to-pdf':
        inputFiles = [{ buffer: sampleXlsxBytes, name: 'finance.xlsx' }];
        break;
      case 'csv-to-excel':
        inputFiles = [{ buffer: sampleCsvBytes, name: 'customers.csv' }];
        break;
      case 'ppt-to-pdf':
        inputFiles = [{ buffer: sampleDocxBytes, name: 'slides.pptx' }];
        break;

      default:
        inputFiles = [{ buffer: samplePdfBytes, name: 'test.pdf' }];
        break;
    }

    try {
      const result = await processConversion({
        toolSlug: tool.slug,
        files: inputFiles,
        options,
      });

      if (!result.buffer || result.buffer.length === 0) {
        throw new Error('Conversion generated empty buffer');
      }

      reports.push({
        index,
        slug: tool.slug,
        title: tool.title,
        category: tool.category,
        status: 'PASSED',
        outputFile: result.filename,
        outputSize: result.buffer.length,
        mimeType: result.mimeType,
      });

      console.log(`[PASS] Tool #${index.toString().padStart(2, ' ')}: ${tool.title.padEnd(24, ' ')} -> ${result.filename} (${result.buffer.length} bytes, ${result.mimeType})`);
    } catch (err: any) {
      reports.push({
        index,
        slug: tool.slug,
        title: tool.title,
        category: tool.category,
        status: 'FAILED',
        details: err?.message || String(err),
      });

      console.error(`[FAIL] Tool #${index.toString().padStart(2, ' ')}: ${tool.title} -> ERROR:`, err?.message);
    }

    index++;
  }

  console.log('\n===============================================================');
  console.log(`MASTER TEST RESULTS: ${reports.filter(r => r.status === 'PASSED').length}/${reports.length} TOOLS PASSED`);
  console.log('===============================================================');

  return reports;
}

run35ToolsTest().catch(console.error);
