import { ALLOWED_UPLOAD_EXTENSIONS } from '../../shared/constants';

export function getFileExtension(fileName: string): string {
  const parts = fileName.split('.');
  if (parts.length < 2) {
    return '';
  }

  return parts[parts.length - 1].toLowerCase();
}

export function validateAttachmentExtension(fileName: string): { ok: boolean; message?: string } {
  const extension = getFileExtension(fileName);

  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(extension as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number])) {
    return {
      ok: false,
      message:
        'Formato de arquivo não suportado. Use: jpg, jpeg, png, webp, heic, pdf, doc, docx, xls, xlsx ou dwg.'
    };
  }

  return { ok: true };
}
