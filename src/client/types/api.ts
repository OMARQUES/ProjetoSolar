export type MainStatus =
  | 'Aguardando Complemento de Dados'
  | 'Em Triagem'
  | 'Em Preparação Técnica'
  | 'Aguardando Assinaturas'
  | 'Em Consolidação Técnica'
  | 'Pronto para Protocolo'
  | 'Protocolado'
  | 'Em Análise da Concessionária'
  | 'Com Pendência da Concessionária'
  | 'Aprovado pela Concessionária'
  | 'Aguardando Instalação'
  | 'Aguardando Vistoria'
  | 'Vistoria Aprovada'
  | 'Aguardando Ativação'
  | 'Finalizado'
  | 'Pausado'
  | 'Cancelado';

export type ChecklistStatus = 'pending' | 'done' | 'blocked';

export type ProjectListItem = {
  id: string;
  name: string;
  mainStatus: MainStatus;
  mainPendingAlert: string;
  isBaseComplete: boolean;
  isSubmitted: boolean;
  checklistDoneCount: number;
  checklistTotalCount: number;
  createdAt: string;
  updatedAt: string;
};

export type WizardField = {
  key: string;
  label: string;
  type: string;
  placeholder: string | null;
  helperText: string | null;
  catalogType: string | null;
  rules: Record<string, unknown>;
  isCritical: boolean;
  value: unknown;
};

export type WizardStep = {
  key: string;
  title: string;
  orderIndex: number;
  missingCount: number;
  isComplete: boolean;
  fields: WizardField[];
};

export type ProjectDetail = {
  project: {
    id: string;
    name: string;
    organizationId: string;
    mainStatus: MainStatus;
    mainPendingAlert: string;
    isBaseComplete: boolean;
    isSubmitted: boolean;
    submittedAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
  checklist: {
    itemKey: string;
    label: string;
    status: ChecklistStatus;
    note: string | null;
    updatedAt: string;
  }[];
  notes: {
    id: string;
    note: string;
    noteType: 'general' | 'status_change' | 'system';
    createdAt: string;
    createdBy: string;
  }[];
};

export type ProjectAttachment = {
  id: string;
  projectId: string;
  stepKey: string | null;
  familyKey: string | null;
  attachmentCategory: string | null;
  fileType: string | null;
  version: number;
  originalName: string;
  r2Key: string;
  mimeType: string;
  sizeBytes: number;
  observation: string | null;
  createdAt: string;
};

export type CatalogItem = {
  id: string;
  name: string;
  active: number;
};

export type EquipmentDatasheet = {
  id: string;
  equipmentType: 'module' | 'inverter';
  equipmentId: string;
  documentKind: 'datasheet' | 'inmetro';
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
};

export type GlobalSolarModule = {
  id: string;
  model: string;
  brand: string;
  powerWp: number;
  widthM: number;
  heightM: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  datasheets: EquipmentDatasheet[];
};

export type GlobalSolarInverter = {
  id: string;
  model: string;
  brand: string;
  nominalKw: number;
  peakA: number | null;
  mpptConfig: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  datasheets: EquipmentDatasheet[];
};

export type WizardResponse = {
  steps: WizardStep[];
  review: {
    requiredCategories: string[];
    providedCategories: string[];
    missingCategories: string[];
  };
  updatedAt: string;
};
