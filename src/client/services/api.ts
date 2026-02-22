import type {
  CatalogItem,
  GlobalSolarInverter,
  GlobalSolarModule,
  ProjectAttachment,
  ProjectDetail,
  ProjectListItem,
  WizardResponse
} from '@client/types/api';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'x-actor': 'operacao-mvp',
      ...(init?.body instanceof FormData ? {} : { 'content-type': 'application/json' }),
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({ error: 'Erro inesperado.' }))) as { error?: string };
    throw new Error(body.error ?? 'Falha na requisição.');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function listProjects(): Promise<ProjectListItem[]> {
  const result = await request<{ projects: ProjectListItem[] }>('/projects');
  return result.projects;
}

export async function createProject(payload?: {
  name?: string;
  fields?: Record<string, unknown>;
}): Promise<ProjectDetail> {
  return request<ProjectDetail>('/projects', {
    method: 'POST',
    body: JSON.stringify(payload ?? {})
  });
}

export async function getProject(projectId: string): Promise<ProjectDetail> {
  return request<ProjectDetail>(`/projects/${projectId}`);
}

export async function getWizard(projectId: string): Promise<WizardResponse> {
  return request<WizardResponse>(`/projects/${projectId}/wizard`);
}

export async function patchWizardFields(payload: {
  projectId: string;
  stepKey: string;
  fields: Record<string, unknown>;
}): Promise<void> {
  await request<{ ok: boolean }>(`/projects/${payload.projectId}/fields`, {
    method: 'PATCH',
    body: JSON.stringify({
      stepKey: payload.stepKey,
      fields: payload.fields
    })
  });
}

export async function updateMainStatus(payload: {
  projectId: string;
  nextStatus: string;
  note?: string;
}): Promise<void> {
  await request<{ ok: boolean }>(`/projects/${payload.projectId}/main-status`, {
    method: 'PATCH',
    body: JSON.stringify({
      nextStatus: payload.nextStatus,
      note: payload.note
    })
  });
}

export async function createNote(payload: { projectId: string; note: string }): Promise<void> {
  await request<{ ok: boolean }>(`/projects/${payload.projectId}/notes`, {
    method: 'POST',
    body: JSON.stringify({ note: payload.note })
  });
}

export async function listChecklist(projectId: string): Promise<ProjectDetail['checklist']> {
  const result = await request<{ checklist: ProjectDetail['checklist'] }>(`/projects/${projectId}/checklist`);
  return result.checklist;
}

export async function listNotes(projectId: string): Promise<ProjectDetail['notes']> {
  const result = await request<{ notes: ProjectDetail['notes'] }>(`/projects/${projectId}/notes`);
  return result.notes;
}

export async function updateChecklistItem(payload: {
  projectId: string;
  itemKey: string;
  status: 'pending' | 'done' | 'blocked';
  note?: string;
}): Promise<void> {
  await request<{ ok: boolean }>(`/projects/${payload.projectId}/checklist/${payload.itemKey}`, {
    method: 'PATCH',
    body: JSON.stringify({
      status: payload.status,
      note: payload.note
    })
  });
}

export async function listAttachments(projectId: string): Promise<ProjectAttachment[]> {
  const result = await request<{ attachments: ProjectAttachment[] }>(`/projects/${projectId}/attachments`);
  return result.attachments;
}

export async function uploadAttachment(payload: {
  projectId: string;
  file: File;
  stepKey?: string;
  familyKey?: string;
  attachmentCategory?: string;
  fileType?: string;
  note?: string;
}): Promise<{ attachmentId: string }> {
  const formData = new FormData();
  formData.append('file', payload.file);

  if (payload.stepKey) {
    formData.append('stepKey', payload.stepKey);
  }

  if (payload.familyKey) {
    formData.append('familyKey', payload.familyKey);
  }

  if (payload.attachmentCategory) {
    formData.append('attachmentCategory', payload.attachmentCategory);
  }

  if (payload.fileType) {
    formData.append('fileType', payload.fileType);
  }

  if (payload.note) {
    formData.append('note', payload.note);
  }

  const result = await request<{ ok: boolean; attachmentId: string }>(`/projects/${payload.projectId}/attachments`, {
    method: 'POST',
    body: formData
  });

  return { attachmentId: result.attachmentId };
}

export async function removeAttachment(projectId: string, attachmentId: string): Promise<void> {
  await request<{ ok: boolean }>(`/projects/${projectId}/attachments/${attachmentId}`, {
    method: 'DELETE'
  });
}

export function attachmentViewUrl(projectId: string, attachmentId: string): string {
  return `${API_BASE}/projects/${projectId}/attachments/${attachmentId}/view`;
}

export async function submitProjectToOperations(payload: { projectId: string; note?: string }): Promise<void> {
  await request<{ ok: boolean }>(`/projects/${payload.projectId}/submit-to-operations`, {
    method: 'POST',
    body: JSON.stringify({
      note: payload.note
    })
  });
}

export async function listCatalog(type: string): Promise<CatalogItem[]> {
  const result = await request<{ items: CatalogItem[] }>(`/catalogs/${type}`);
  return result.items;
}

export async function createCatalog(type: string, payload: Record<string, unknown>): Promise<void> {
  await request<{ ok: boolean }>(`/catalogs/${type}`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function updateCatalog(type: string, id: string, payload: Record<string, unknown>): Promise<void> {
  await request<{ ok: boolean }>(`/catalogs/${type}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export async function listGlobalSolarModules(): Promise<GlobalSolarModule[]> {
  const result = await request<{ items: GlobalSolarModule[] }>('/equipment/modules');
  return result.items;
}

export async function createGlobalSolarModule(payload: {
  model: string;
  brand: string;
  powerWp: number;
  widthM: number;
  heightM: number;
}): Promise<{ id: string }> {
  return request<{ ok: boolean; id: string }>('/equipment/modules', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function listGlobalSolarInverters(): Promise<GlobalSolarInverter[]> {
  const result = await request<{ items: GlobalSolarInverter[] }>('/equipment/inverters');
  return result.items;
}

export async function createGlobalSolarInverter(payload: {
  model: string;
  brand: string;
  nominalKw: number;
  peakA?: number;
  mpptConfig?: string;
}): Promise<{ id: string }> {
  return request<{ ok: boolean; id: string }>('/equipment/inverters', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function uploadEquipmentDatasheet(payload: {
  equipmentType: 'module' | 'inverter';
  equipmentId: string;
  documentKind?: 'datasheet' | 'inmetro';
  file: File;
}): Promise<{ id: string }> {
  const formData = new FormData();
  formData.append('file', payload.file);
  formData.append('documentKind', payload.documentKind ?? 'datasheet');

  const typePath = payload.equipmentType === 'module' ? 'modules' : 'inverters';
  return request<{ ok: boolean; id: string }>(`/equipment/${typePath}/${payload.equipmentId}/datasheets`, {
    method: 'POST',
    body: formData
  });
}

export function equipmentDatasheetViewUrl(
  equipmentType: 'module' | 'inverter',
  equipmentId: string,
  datasheetId: string
): string {
  const typePath = equipmentType === 'module' ? 'modules' : 'inverters';
  return `${API_BASE}/equipment/${typePath}/${equipmentId}/datasheets/${datasheetId}/view`;
}
