import { describe, expect, it } from 'vitest';

import { validateAttachmentExtension } from '../file-validation';

describe('file-validation', () => {
  it('aceita arquivo .dwg', () => {
    const result = validateAttachmentExtension('projeto-unifilar.dwg');
    expect(result.ok).toBe(true);
  });

  it('mantem erro amigavel para extensao nao suportada', () => {
    const result = validateAttachmentExtension('arquivo.exe');
    expect(result.ok).toBe(false);
    expect(result.message).toContain('Formato de arquivo não suportado');
  });
});
