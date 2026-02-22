import {
  BASE_CRITICAL_FIELDS,
  DEFAULT_MAIN_STATUS,
  MAIN_STATUSES,
  REQUIRED_SIGNED_DOCUMENT_FAMILIES,
  type MainStatus
} from '../../shared/constants';
import type { JsonValue } from '../../shared/types';

type EvaluateProjectStateInput = {
  fields: Record<string, JsonValue>;
  signedDocumentFamilies: string[];
  changedCriticalFields: string[];
  currentStatus?: MainStatus;
};

type InferenceOutput = {
  cpf_outorgado: string | null;
  data_procuracao: string | null;
  data_entrada_operacao_pretendida: string | null;
  data_assinatura_anexo_e: string | null;
  local_assinatura_anexo_e: string | null;
  potencia_instalada_geracao_kw: number | null;
  potencia_nominal_conexao_kw: number | null;
  finalidade_instalacao: string | null;
  tipo_geracao_explicitado: string | null;
};

export type ProjectRuleState = {
  isBaseComplete: boolean;
  missingCriticalFields: string[];
  mainPendingAlert: string;
  requiresDocumentRevision: boolean;
  forcedStatus?: MainStatus;
  inferred: InferenceOutput;
};

function isFilledValue(value: JsonValue | undefined): boolean {
  if (value === null || value === undefined) {
    return false;
  }
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (typeof value === 'boolean') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  return Object.keys(value).length > 0;
}

function normalizeStatus(status?: MainStatus): MainStatus {
  return MAIN_STATUSES.includes(status ?? DEFAULT_MAIN_STATUS)
    ? (status as MainStatus)
    : DEFAULT_MAIN_STATUS;
}

export function inferMappedFields(fields: Record<string, JsonValue>): InferenceOutput {
  const inversePower = Number(fields.inversores_potencia_total_kw ?? 0);
  const normalizedPower = Number.isFinite(inversePower) && inversePower > 0 ? inversePower : null;

  return {
    cpf_outorgado: (fields.technical_responsible_cpf as string) ?? null,
    data_procuracao: (fields.data_inicio_projeto as string) ?? null,
    data_entrada_operacao_pretendida: (fields.data_previsao_conclusao as string) ?? null,
    data_assinatura_anexo_e: (fields.data_inicio_projeto as string) ?? null,
    local_assinatura_anexo_e: (fields.technical_responsible_city as string) ?? null,
    potencia_instalada_geracao_kw: normalizedPower,
    potencia_nominal_conexao_kw: normalizedPower,
    finalidade_instalacao: (fields.tipo_instalacao as string) ?? null,
    tipo_geracao_explicitado: ((fields.generation_type_name as string) ?? (fields.generation_type_id as string) ?? null)
  };
}

function computeMissingCriticalFields(fields: Record<string, JsonValue>): string[] {
  const contractorIsHolder = fields.trt_contratante_eh_titular === true;

  return BASE_CRITICAL_FIELDS.filter((fieldKey) => {
    if (fieldKey === 'trt_contratante_id' && contractorIsHolder) {
      return false;
    }

    return !isFilledValue(fields[fieldKey]);
  });
}

function computeMissingSignedFamilies(signedDocumentFamilies: string[]): string[] {
  const signed = new Set(signedDocumentFamilies);
  return REQUIRED_SIGNED_DOCUMENT_FAMILIES.filter((familyKey) => !signed.has(familyKey));
}

export function evaluateProjectState(input: EvaluateProjectStateInput): ProjectRuleState {
  const missingCriticalFields = computeMissingCriticalFields(input.fields);
  const isBaseComplete = missingCriticalFields.length === 0;
  const missingSignedFamilies = computeMissingSignedFamilies(input.signedDocumentFamilies);

  const hasSignedDocs = input.signedDocumentFamilies.length > 0;
  const criticalChanged = input.changedCriticalFields.length > 0;
  const requiresDocumentRevision = hasSignedDocs && criticalChanged;

  let forcedStatus: MainStatus | undefined;
  const currentStatus = normalizeStatus(input.currentStatus);

  if (requiresDocumentRevision && currentStatus !== 'Finalizado') {
    forcedStatus = 'Em Preparação Técnica';
  }

  let mainPendingAlert = 'Sem pendências críticas.';

  if (!isBaseComplete) {
    mainPendingAlert = `Faltam dados-base: ${missingCriticalFields.join(', ')}`;
  } else if (missingSignedFamilies.length > 0) {
    mainPendingAlert = `Assinaturas pendentes: ${missingSignedFamilies.join(', ')}`;
  }

  if (requiresDocumentRevision) {
    mainPendingAlert = `Revisão necessária após alteração de dado-base: ${input.changedCriticalFields.join(', ')}`;
  }

  return {
    isBaseComplete,
    missingCriticalFields,
    mainPendingAlert,
    requiresDocumentRevision,
    forcedStatus,
    inferred: inferMappedFields(input.fields)
  };
}
