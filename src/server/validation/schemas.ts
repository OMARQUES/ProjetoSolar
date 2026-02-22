import { MAIN_STATUSES, WIZARD_STEPS } from '../../shared/constants';
import {
  isValidCpf,
  isValidCpfCnpj,
  isValidPhoneBr
} from '../../shared/doc-utils';
import { z } from 'zod';

const jsonValueSchema: z.ZodType<unknown> = z.lazy(() =>
  z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(jsonValueSchema), z.record(jsonValueSchema)])
);

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  organizationId: z.string().trim().min(1).max(120).optional(),
  fields: z.record(jsonValueSchema).optional()
});

export const patchProjectFieldsSchema = z.object({
  stepKey: z.enum(WIZARD_STEPS.map((step) => step.key) as [string, ...string[]]),
  fields: z.record(jsonValueSchema)
});

function optionalTrimmedString(max: number): z.ZodEffects<z.ZodString, string | undefined, string> {
  return z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value.length > 0 ? value : undefined));
}

const optionalCpfSchema = optionalTrimmedString(20).refine((value) => !value || isValidCpf(value), {
  message: 'CPF inválido.'
});

const optionalPhoneSchema = optionalTrimmedString(40).refine((value) => !value || isValidPhoneBr(value), {
  message: 'Telefone inválido.'
});

const optionalCpfCnpjSchema = optionalTrimmedString(30).refine((value) => !value || isValidCpfCnpj(value), {
  message: 'Documento inválido. Use CPF ou CNPJ válido.'
});

const projectFieldsValidationSchema = z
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
      const parsed = optionalCpfSchema.safeParse(String(fields.titular_cpf));
      if (!parsed.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'CPF inválido em Titular e Contato.'
        });
      }
    }

    if (
      fields.titular_telefone !== undefined &&
      fields.titular_telefone !== null &&
      fields.titular_telefone !== ''
    ) {
      const parsed = optionalPhoneSchema.safeParse(String(fields.titular_telefone));
      if (!parsed.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Telefone inválido em Titular e Contato.'
        });
      }
    }

    if (fields.titular_email !== undefined && fields.titular_email !== null && fields.titular_email !== '') {
      const parsed = z.string().trim().email().safeParse(String(fields.titular_email));
      if (!parsed.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'E-mail inválido em Titular e Contato.'
        });
      }
    }

    if (fields.latitude !== undefined && fields.latitude !== null && fields.latitude !== '') {
      const value = Number(fields.latitude);
      if (!Number.isFinite(value) || value < -90 || value > 90) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Latitude deve estar entre -90 e 90.'
        });
      }
    }

    if (fields.longitude !== undefined && fields.longitude !== null && fields.longitude !== '') {
      const value = Number(fields.longitude);
      if (!Number.isFinite(value) || value < -180 || value > 180) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Longitude deve estar entre -180 e 180.'
        });
      }
    }
  });

export function validateProjectFieldsPayload(fields: Record<string, unknown>): {
  ok: true;
} | {
  ok: false;
  error: string;
} {
  const parsed = projectFieldsValidationSchema.safeParse(fields);
  if (parsed.success) {
    return { ok: true };
  }

  return {
    ok: false,
    error: parsed.error.issues[0]?.message ?? 'Campos inválidos.'
  };
}

export const updateMainStatusSchema = z.object({
  nextStatus: z.enum(MAIN_STATUSES as unknown as [string, ...string[]]),
  note: z.string().trim().max(1000).optional()
});

export const submitProjectSchema = z.object({
  note: z.string().trim().max(1000).optional()
});

export const createNoteSchema = z.object({
  note: z.string().trim().min(1).max(1000),
  noteType: z.enum(['general', 'status_change', 'system']).optional()
});

export const updateChecklistSchema = z.object({
  status: z.enum(['pending', 'done', 'blocked']),
  note: z.string().trim().max(500).optional()
});

export const createCatalogItemSchema = z.object({
  name: z.string().trim().min(1).max(200),
  cpf: optionalCpfSchema.optional(),
  city: z.string().trim().max(100).optional(),
  fullAddress: z.string().trim().max(255).optional(),
  professionalTitle: z.string().trim().max(120).optional(),
  phone: optionalPhoneSchema.optional(),
  email: z.preprocess(
    (value) => (typeof value === 'string' && value.trim().length === 0 ? undefined : value),
    z.string().trim().email().optional()
  ),
  documentNumber: optionalCpfCnpjSchema.optional()
});

export const updateCatalogItemSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  active: z.boolean().optional(),
  cpf: optionalCpfSchema.optional(),
  city: z.string().trim().max(100).optional(),
  fullAddress: z.string().trim().max(255).optional(),
  professionalTitle: z.string().trim().max(120).optional(),
  phone: optionalPhoneSchema.optional(),
  email: z.preprocess(
    (value) => (typeof value === 'string' && value.trim().length === 0 ? undefined : value),
    z.string().trim().email().optional()
  ),
  documentNumber: optionalCpfCnpjSchema.optional()
});

const positiveNumber = z.number().finite().positive();
const nonNegativeNumber = z.number().finite().min(0);

export const createSolarModuleSchema = z.object({
  model: z.string().trim().min(1).max(120),
  brand: z.string().trim().min(1).max(120),
  powerWp: positiveNumber,
  widthM: positiveNumber,
  heightM: positiveNumber
});

export const updateSolarModuleSchema = z
  .object({
    model: z.string().trim().min(1).max(120).optional(),
    brand: z.string().trim().min(1).max(120).optional(),
    powerWp: positiveNumber.optional(),
    widthM: positiveNumber.optional(),
    heightM: positiveNumber.optional(),
    active: z.boolean().optional()
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: 'Payload de atualização vazio.'
  });

export const createSolarInverterSchema = z.object({
  model: z.string().trim().min(1).max(120),
  brand: z.string().trim().min(1).max(120),
  nominalKw: positiveNumber,
  peakA: nonNegativeNumber.optional(),
  mpptConfig: z.string().trim().max(500).optional()
});

export const updateSolarInverterSchema = z
  .object({
    model: z.string().trim().min(1).max(120).optional(),
    brand: z.string().trim().min(1).max(120).optional(),
    nominalKw: positiveNumber.optional(),
    peakA: nonNegativeNumber.optional(),
    mpptConfig: z.string().trim().max(500).optional(),
    active: z.boolean().optional()
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: 'Payload de atualização vazio.'
  });
