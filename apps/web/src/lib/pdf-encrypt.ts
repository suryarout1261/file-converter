import { encryptPDF } from '@pdfsmaller/pdf-encrypt-lite';

/**
 * Encrypt a PDF buffer with standard PDF password protection (RC4 128-bit)
 * compliant with Adobe Acrobat, Google Chrome, Mozilla Firefox, Apple Preview, and Safari.
 */
export async function encryptPdf(pdfBuffer: Buffer, password: string): Promise<Buffer> {
  if (!password) return pdfBuffer;

  try {
    const encryptedBytes = await encryptPDF(new Uint8Array(pdfBuffer), password);
    return Buffer.from(encryptedBytes);
  } catch (err) {
    console.error('PDF Encryption Error:', err);
    return pdfBuffer;
  }
}
