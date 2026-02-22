import { describe, expect, it } from 'vitest';

import { normalizeAttachmentCategory } from '../attachment-service';

describe('attachment-service', () => {
  it('aceita categoria explicita valida', () => {
    const category = normalizeAttachmentCategory('conta_energia', {});
    expect(category).toBe('conta_energia');
  });

  it('gera categoria por familia documental quando nao informada', () => {
    const category = normalizeAttachmentCategory(undefined, { familyKey: 'trt' });
    expect(category).toBe('document_family_trt');
  });

  it('falha quando categoria informada e invalida', () => {
    expect(() => normalizeAttachmentCategory('categoria_invalida', {})).toThrow(
      'Categoria de anexo inválida.'
    );
  });
});
