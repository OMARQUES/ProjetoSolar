import type {
  AttachmentFileType,
  CatalogType,
  ChecklistItemKey,
  MainStatus,
  RuleDefinition,
  WizardStepKey
} from './constants';

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export type Project = {
  id: string;
  organizationId: string;
  name: string;
  mainStatus: MainStatus;
  mainPendingAlert: string;
  isBaseComplete: boolean;
  isSubmitted: boolean;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectField = {
  fieldKey: string;
  value: JsonValue;
  updatedAt: string;
};

export type StepDefinition = {
  key: WizardStepKey;
  title: string;
  orderIndex: number;
};

export type FieldDefinition = {
  id: string;
  stepKey: WizardStepKey;
  fieldKey: string;
  label: string;
  fieldType: string;
  placeholder: string | null;
  helperText: string | null;
  catalogType: CatalogType | null;
  defaultValue: JsonValue | null;
  isCritical: boolean;
  rules: RuleDefinition;
};

export type StepProgress = {
  stepKey: WizardStepKey;
  missingCount: number;
  isComplete: boolean;
  lastSavedAt: string;
};

export type ChecklistItem = {
  itemKey: ChecklistItemKey;
  label: string;
  status: 'pending' | 'done' | 'blocked';
  updatedAt: string;
  note: string | null;
};

export type NoteTimelineItem = {
  id: string;
  projectId: string;
  note: string;
  noteType: 'general' | 'status_change' | 'system';
  createdAt: string;
  createdBy: string;
};

export type Attachment = {
  id: string;
  projectId: string;
  stepKey: WizardStepKey | null;
  familyKey: string | null;
  attachmentCategory: string | null;
  fileType: AttachmentFileType | null;
  version: number;
  originalName: string;
  r2Key: string;
  mimeType: string;
  sizeBytes: number;
  note: string | null;
  createdAt: string;
};

export type CatalogItem = {
  id: string;
  name: string;
  active: boolean;
};

export type AuditEvent = {
  id: string;
  organizationId: string;
  projectId: string | null;
  eventType: string;
  actor: string;
  payload: JsonValue;
  createdAt: string;
};
