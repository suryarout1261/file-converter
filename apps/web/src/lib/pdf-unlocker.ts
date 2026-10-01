import { createPdfToolkit, PdfToolkit, PdfPasswordError } from 'pdfstudio';

let toolkitPromise: Promise<PdfToolkit> | null = null;

export function getPdfToolkit(): Promise<PdfToolkit> {
  if (!toolkitPromise) {
    toolkitPromise = createPdfToolkit();
  }
  return toolkitPromise;
}

/**
 * Unlock / Decrypt a password-protected PDF file.
 * Removes User Password (open password) and Owner Password (permission restrictions).
 */
export async function unlockPdfBuffer(pdfBuffer: Buffer, password?: string): Promise<Buffer> {
  const toolkit = await getPdfToolkit();
  const pass = (password || '').trim();

  try {
    const isEncrypted = await toolkit.isEncrypted(pdfBuffer);
    if (!isEncrypted) {
      // Document is already unencrypted
      return pdfBuffer;
    }

    // Attempt decryption using supplied password or empty string
    const unlockedBytes = await toolkit.unlock(pdfBuffer, { password: pass });
    return Buffer.from(unlockedBytes);
  } catch (err: any) {
    if (
      err instanceof PdfPasswordError ||
      err.message?.includes('invalid password') ||
      err.message?.includes('password required')
    ) {
      if (!pass) {
        throw new Error('This PDF is password protected. Please enter the password to unlock it.');
      } else {
        throw new Error('Incorrect password provided for this PDF. Please check the password and try again.');
      }
    }
    console.error('PDF Unlock Error:', err);
    throw new Error(`Failed to unlock PDF: ${err.message || 'Unknown error'}`);
  }
}
