import { PDFDocument } from 'pdf-lib';
import { encryptPdf } from '../pdf-encrypt';
import { unlockPdfBuffer } from '../pdf-unlocker';

async function testDecryption() {
  console.log('--- TESTING PDF DECRYPTION & UNLOCKING ---');

  // 1. Create native PDF
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 800]);
  page.drawText('CONFIDENTIAL CONTENT UNLOCKED SUCCESSFULLY');
  const rawPdf = Buffer.from(await pdfDoc.save());

  // 2. Encrypt PDF with password 'secret123'
  const password = 'secret123';
  const encryptedPdf = await encryptPdf(rawPdf, password);
  console.log('Encrypted PDF size:', encryptedPdf.length, 'bytes');

  // 3. Unlock PDF using unlockPdfBuffer
  const unlockedBytes = await unlockPdfBuffer(encryptedPdf, password);
  console.log('Saved unlocked PDF size:', unlockedBytes.length, 'bytes');

  // 4. Verify checkDoc loads cleanly WITHOUT ignoreEncryption
  const checkDoc = await PDFDocument.load(unlockedBytes);
  console.log('SUCCESS: Unlocked PDF loaded cleanly without encryption! Pages:', checkDoc.getPageCount());
}

testDecryption().catch(console.error);
