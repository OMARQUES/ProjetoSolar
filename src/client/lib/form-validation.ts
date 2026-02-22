import { z } from 'zod';

import { isValidCpf, isValidCpfCnpj, isValidPhoneBr } from '@shared/doc-utils';

const projectFieldsSchema = z
  .object({
    titular_cpf: z.any().optional(),
    titular_telefone: z.any().optional(),
    titular_email: z.any().optional(),
    latitude: z.any().optional(),
    longitude: z.any().optional()
  })
  .passthrough()
  .superRefine((fields, ctx) => {
    if (fields.titular_cpf !== undefined && fields.titular_cpf !== null && fields.titular_cpf !== '') {
      if (!isValidCpf(String(fields.titular_cpf))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'CPF inválido.'
        });
      }
    }

    if (
      fields.titular_telefone !== undefined &&
      fields.titular_telefone !== null &&
      fields.titular_telefone !== ''
    ) {
      if (!isValidPhoneBr(String(fields.titular_telefone))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Telefone inválido.'
        });
      }
    }

    if (fields.titular_email !== undefined && fields.titular_email !== null && fields.titular_email !== '') {
      if (!z.string().trim().email().safeParse(String(fields.titular_email)).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'E-mail inválido.'
        });
      }
    }

    if (fields.latitude !== undefined && fields.latitude !== null && fields.latitude !== '') {
      const value = Number(fields.latitude);
      if (!Number.isFinite(value) || value < -90 || value > 90) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Latitude inválida.'
        });
      }
    }

    if (fields.longitude !== undefined && fields.longitude !== null && fields.longitude !== '') {
      const value = Number(fields.longitude);
      if (!Number.isFinite(value) || value < -180 || value > 180) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Longitude inválida.'
        });
      }
    }
  });

const catalogBaseSchema = z.object({
  name: z.string().trim().min(1).max(200),
  cpf: z.string().trim().max(20).optional(),
  city: z.string().trim().max(100).optional(),
  fullAddress: z.string().trim().max(255).optional(),
  professionalTitle: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.preprocess(
    (value) => (typeof value === 'string' && value.trim().length === 0 ? undefined : value),
    z.string().trim().email().optional()
  ),
  documentNumber: z.string().trim().max(30).optional()
});

export function validateProjectFields(fields: Record<string, unknown>): { ok: true } | { ok: false; error: string } {
  const result = projectFieldsSchema.safeParse(fields);
  if (result.success) {
    return { ok: true };
  }

  return {
    ok: false,
    error: result.error.issues[0]?.message ?? 'Campos inválidos.'
  };
}

export function validateCatalogPayload(
  type: string,
  payload: {
    name: string;
    cpf?: string;
    city?: string;
    fullAddress?: string;
    professionalTitle?: string;
    phone?: string;
    email?: string;
    documentNumber?: string;
  }
): { ok: true } | { ok: false; error: string } {
  const base = catalogBaseSchema.safeParse(payload);
  if (!base.success) {
    return {
      ok: false,
      error: base.error.issues[0]?.message ?? 'Dados inválidos.'
    };
  }

  if (type === 'technical_responsibles') {
    if (payload.cpf && !isValidCpf(payload.cpf)) {
      return { ok: false, error: 'CPF do responsável técnico inválido.' };
    }
    if (payload.phone && !isValidPhoneBr(payload.phone)) {
      return { ok: false, error: 'Telefone do responsável técnico inválido.' };
    }
  }

  if (type === 'trt_contractors') {
    if (payload.documentNumber && !isValidCpfCnpj(payload.documentNumber)) {
      return { ok: false, error: 'Documento do contratante inválido (CPF/CNPJ).' };
    }
  }

  return { ok: true };
}
