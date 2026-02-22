<template>
  <section v-if="detail" class="space-y-4 page-enter">
    <article class="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="min-w-0">
          <h1 class="truncate text-lg font-semibold text-foreground">{{ detail.project.name }}</h1>
          <p class="text-sm text-muted-foreground">ID {{ detail.project.id }}</p>
        </div>
        <div class="space-y-2 text-right">
          <StatusBadge :status="detail.project.mainStatus" />
          <p class="max-w-md rounded-md bg-warning/12 px-3 py-2 text-xs text-warning">{{ detail.project.mainPendingAlert }}</p>
        </div>
      </div>

      <div class="mt-4 grid gap-3 lg:grid-cols-[1fr_2fr_auto]">
        <Select v-model="nextStatus">
          <option v-for="status in statuses" :key="status" :value="status">{{ status }}</option>
        </Select>
        <Input v-model="statusNote" placeholder="Observação da mudança de status (opcional)" />
        <UIButton @click="saveStatus" :disabled="savingStatus">{{ savingStatus ? 'Salvando...' : 'Atualizar status' }}</UIButton>
      </div>
    </article>

    <article class="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm font-semibold text-foreground">Dados do Cadastro</h3>
        <div class="flex gap-2">
          <UIButton
            v-if="!editingCadastro"
            size="sm"
            variant="outline"
            @click="startCadastroEdit"
          >
            Editar
          </UIButton>
          <template v-else>
            <UIButton size="sm" variant="outline" :disabled="savingCadastro" @click="cancelCadastroEdit">Cancelar</UIButton>
            <UIButton size="sm" :disabled="savingCadastro" @click="saveCadastroEdit">
              {{ savingCadastro ? 'Salvando...' : 'Salvar alterações' }}
            </UIButton>
          </template>
        </div>
      </div>

      <div v-if="wizardFieldGroups.length === 0" class="mt-3 text-xs text-muted-foreground">
        Nenhum dado preenchido até o momento.
      </div>

      <div v-for="group in wizardFieldGroups" :key="group.stepKey" class="mt-3">
        <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ group.title }}</p>
        <div class="mt-2 grid gap-2 md:grid-cols-2">
          <div v-for="field in group.fields" :key="field.key" class="rounded-md bg-muted/35 px-2 py-1.5">
            <p class="text-[11px] font-semibold text-muted-foreground">{{ field.label }}</p>
            <template v-if="editingCadastro">
              <label v-if="field.type === 'checkbox'" class="mt-1 flex items-center gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  :checked="draftFieldValue(group.stepKey, field.key) === true"
                  @change="onCadastroCheckboxInput(group.stepKey, field.key, ($event.target as HTMLInputElement).checked)"
                />
                <span>{{ draftFieldValue(group.stepKey, field.key) === true ? 'Sim' : 'Não' }}</span>
              </label>
              <Select
                v-else-if="field.type === 'select' && field.catalogType"
                class="mt-1"
                :model-value="String(draftFieldValue(group.stepKey, field.key) || '')"
                @update:model-value="onCadastroFieldInput(group.stepKey, field, $event)"
              >
                <option value="">Selecione</option>
                <option v-for="item in (catalogs[field.catalogType] ?? [])" :key="item.id" :value="item.id">{{ item.name }}</option>
              </Select>
              <Textarea
                v-else-if="field.type === 'textarea'"
                class-name="mt-1 text-xs"
                :model-value="String(draftFieldValue(group.stepKey, field.key) || '')"
                @update:model-value="onCadastroFieldInput(group.stepKey, field, $event)"
              />
              <Input
                v-else
                class-name="mt-1 h-8 text-xs"
                :model-value="String(draftFieldValue(group.stepKey, field.key) || '')"
                @update:model-value="onCadastroFieldInput(group.stepKey, field, $event)"
              />
            </template>
            <p v-else class="mt-0.5 text-xs text-foreground">{{ field.value }}</p>
          </div>
        </div>
        <p
          v-if="editingCadastro && group.stepKey === 'configuracao_inicial' && contractorHolderValueForCadastro()"
          class="mt-2 rounded-md bg-success/10 px-2 py-1 text-xs text-foreground"
        >
          O contratante será copiado do titular ao enviar para operação.
        </p>
      </div>
      <p v-if="cadastroError" class="mt-2 text-xs text-destructive">{{ cadastroError }}</p>
    </article>

    <TechnicalDataEditor :project-id="projectId" :wizard="wizard" @changed="reloadAll" />

    <article class="rounded-xl border border-border bg-card p-4 shadow-sm">
      <h3 class="text-sm font-semibold text-foreground">Anexos do Cadastro Inicial</h3>

      <div class="mt-3 space-y-2">
        <div
          v-for="entry in wizardAttachmentGroups"
          :key="entry.key"
          class="rounded-md border border-border bg-background p-2"
        >
          <p class="text-xs font-semibold text-foreground">{{ entry.label }}</p>
          <ul v-if="entry.files.length > 0" class="mt-1 space-y-1">
            <li v-for="file in entry.files" :key="file.id" class="flex items-center justify-between gap-2 rounded bg-muted/20 px-2 py-1 text-xs">
              <span class="min-w-0 truncate text-muted-foreground">{{ file.originalName }}</span>
              <a
                :href="attachmentViewUrl(projectId, file.id)"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded px-1 text-primary hover:bg-primary/10"
              >
                Ver
              </a>
            </li>
          </ul>
          <p v-else class="mt-1 text-xs text-muted-foreground">Nenhum anexo.</p>
        </div>
      </div>
    </article>

    <AttachmentsManager :project-id="projectId" :attachments="attachments" @changed="reloadAll" />

    <div class="grid gap-4 xl:grid-cols-2">
      <ChecklistBar :items="detail.checklist" @changed="onChecklistChanged" />
      <NoteTimeline :notes="detail.notes" @create="onCreateNote" />
    </div>

    <p v-if="errorMessage" class="text-sm text-destructive">{{ errorMessage }}</p>
  </section>

  <section v-else-if="loading" class="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">Carregando detalhe...</section>
  <section v-else class="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">{{ errorMessage }}</section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import AttachmentsManager from '@client/components/AttachmentsManager.vue';
import ChecklistBar from '@client/components/ChecklistBar.vue';
import NoteTimeline from '@client/components/NoteTimeline.vue';
import StatusBadge from '@client/components/StatusBadge.vue';
import TechnicalDataEditor from '@client/components/TechnicalDataEditor.vue';
import UIButton from '@client/components/ui/Button.vue';
import Input from '@client/components/ui/Input.vue';
import Select from '@client/components/ui/Select.vue';
import Textarea from '@client/components/ui/Textarea.vue';
import {
  attachmentViewUrl,
  createNote,
  getProject,
  getWizard,
  listAttachments,
  listCatalog,
  patchWizardFields,
  updateChecklistItem,
  updateMainStatus
} from '@client/services/api';
import type { CatalogItem, MainStatus, ProjectAttachment, ProjectDetail, WizardResponse } from '@client/types/api';
import { ATTACHMENT_CATEGORIES } from '@shared/constants';
import { formatIsoDateToBr, maskDateBr, parseDateBrToIsoDate } from '@shared/date';
import { maskCpf, maskCurrencyBr, maskPhoneBr, parseCurrencyBr } from '@shared/doc-utils';

const statuses: MainStatus[] = [
  'Aguardando Complemento de Dados',
  'Em Triagem',
  'Em Preparação Técnica',
  'Aguardando Assinaturas',
  'Em Consolidação Técnica',
  'Pronto para Protocolo',
  'Protocolado',
  'Em Análise da Concessionária',
  'Com Pendência da Concessionária',
  'Aprovado pela Concessionária',
  'Aguardando Instalação',
  'Aguardando Vistoria',
  'Vistoria Aprovada',
  'Aguardando Ativação',
  'Finalizado',
  'Pausado',
  'Cancelado'
];

const route = useRoute();
const projectId = String(route.params.id);

const loading = ref(true);
const savingStatus = ref(false);
const savingCadastro = ref(false);
const errorMessage = ref('');
const applyingRules = ref(false);
const editingCadastro = ref(false);
const cadastroError = ref('');

const detail = ref<ProjectDetail | null>(null);
const attachments = ref<ProjectAttachment[]>([]);
const wizard = ref<WizardResponse | null>(null);
const catalogs = ref<Record<string, CatalogItem[]>>({});
const cadastroDraft = ref<Record<string, Record<string, string | boolean>>>({});

const nextStatus = ref<MainStatus>('Aguardando Complemento de Dados');
const statusNote = ref('');

const hiddenFieldKeys = new Set(['pv_module_catalog_json', 'pv_inverter_catalog_json', 'pv_arrays_json']);

function contractorHolderValueForCadastro(): boolean {
  if (editingCadastro.value) {
    return cadastroDraft.value.configuracao_inicial?.trt_contratante_eh_titular === true;
  }

  const rawValue = wizard.value?.steps
    .find((step) => step.key === 'configuracao_inicial')
    ?.fields.find((field) => field.key === 'trt_contratante_eh_titular')?.value;

  return rawValue === true;
}

function shouldDisplayCadastroField(stepKey: string, fieldKey: string): boolean {
  if (stepKey === 'configuracao_inicial' && fieldKey === 'trt_contratante_id') {
    return !contractorHolderValueForCadastro();
  }

  return true;
}

const wizardFieldGroups = computed(() => {
  if (!wizard.value) {
    return [];
  }

  const alwaysVisibleStepKeys = new Set(['evidencias_tecnicas']);

  return wizard.value.steps
    .map((step) => ({
      stepKey: step.key,
      title: step.title,
      fields: step.fields
        .filter((field) => !hiddenFieldKeys.has(field.key))
        .filter((field) => shouldDisplayCadastroField(step.key, field.key))
        .map((field) => ({
          key: field.key,
          label: field.label,
          type: field.type,
          catalogType: field.catalogType,
          rawValue: field.value,
          value: formatFieldValue(field.value, field.catalogType)
        }))
    }))
    .filter((step) => step.fields.length > 0)
    .map((step) => ({
      ...step,
      fields:
        editingCadastro.value || alwaysVisibleStepKeys.has(step.stepKey)
          ? step.fields
          : step.fields.filter((field) => isFilled(field.rawValue))
    }))
    .filter((step) => step.fields.length > 0);
});

const wizardAttachmentGroups = computed(() =>
  ATTACHMENT_CATEGORIES.map((category) => ({
    key: category.key,
    label: category.label,
    files: attachments.value.filter((item) => item.attachmentCategory === category.key)
  }))
);

function isFilled(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value as Record<string, unknown>).length > 0;
  return false;
}

function formatFieldValue(value: unknown, catalogType: string | null): string {
  if (value === null || value === undefined) {
    return 'Não informado';
  }

  if (typeof value === 'string' && value.trim().length === 0) {
    return 'Não informado';
  }

  if (catalogType && typeof value === 'string') {
    const catalog = catalogs.value[catalogType] ?? [];
    return catalog.find((item) => item.id === value)?.name ?? 'Não informado';
  }

  if (typeof value === 'boolean') {
    return value ? 'Sim' : 'Não';
  }

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return formatIsoDateToBr(value);
  }

  return String(value);
}

function buildDraftValue(type: string, value: unknown): string | boolean {
  if (type === 'checkbox') {
    return value === true;
  }

  if (type === 'currency') {
    if (typeof value === 'number') {
      return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    return maskCurrencyBr(String(value ?? ''));
  }

  if (type === 'date') {
    return formatIsoDateToBr(String(value ?? ''));
  }

  return value === null || value === undefined ? '' : String(value);
}

function rebuildCadastroDraft(): void {
  if (!wizard.value) {
    cadastroDraft.value = {};
    return;
  }

  const next: Record<string, Record<string, string | boolean>> = {};
  for (const step of wizard.value.steps) {
    const stepDraft: Record<string, string | boolean> = {};
    for (const field of step.fields) {
      if (hiddenFieldKeys.has(field.key)) continue;
      stepDraft[field.key] = buildDraftValue(field.type, field.value);
    }
    next[step.key] = stepDraft;
  }

  cadastroDraft.value = next;
}

function startCadastroEdit(): void {
  rebuildCadastroDraft();
  cadastroError.value = '';
  editingCadastro.value = true;
}

function cancelCadastroEdit(): void {
  editingCadastro.value = false;
  cadastroError.value = '';
}

function draftFieldValue(stepKey: string, fieldKey: string): string | boolean {
  return cadastroDraft.value[stepKey]?.[fieldKey] ?? '';
}

function onCadastroFieldInput(
  stepKey: string,
  field: { key: string; type: string },
  rawValue: string
): void {
  let nextValue = rawValue;

  if (field.key === 'titular_cpf') {
    nextValue = maskCpf(rawValue);
  } else if (field.key === 'titular_telefone') {
    nextValue = maskPhoneBr(rawValue);
  } else if (field.type === 'currency') {
    nextValue = maskCurrencyBr(rawValue);
  } else if (field.type === 'date') {
    nextValue = maskDateBr(rawValue);
  }

  if (!cadastroDraft.value[stepKey]) {
    cadastroDraft.value[stepKey] = {};
  }
  cadastroDraft.value[stepKey][field.key] = nextValue;
}

function onCadastroCheckboxInput(stepKey: string, fieldKey: string, checked: boolean): void {
  if (!cadastroDraft.value[stepKey]) {
    cadastroDraft.value[stepKey] = {};
  }
  cadastroDraft.value[stepKey][fieldKey] = checked;
}

function parseNumberInput(raw: string): number | '' | null {
  const normalized = (raw ?? '').trim();
  if (!normalized) return '';
  const parsed = Number(normalized.replace(',', '.'));
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

function normalizeFieldForPersist(field: { key: string; type: string }, value: string | boolean): unknown {
  if (field.type === 'checkbox') {
    return value === true;
  }

  if (field.type === 'currency') {
    return parseCurrencyBr(String(value));
  }

  if (field.type === 'date') {
    const raw = String(value).trim();
    if (!raw) return '';
    const iso = parseDateBrToIsoDate(raw);
    if (!iso) return null;
    return iso;
  }

  if (field.type === 'number') {
    return parseNumberInput(String(value));
  }

  return String(value ?? '').trim();
}

async function saveCadastroEdit(): Promise<void> {
  if (!wizard.value) return;
  savingCadastro.value = true;
  cadastroError.value = '';

  try {
    for (const step of wizard.value.steps) {
      const payload: Record<string, unknown> = {};
      for (const field of step.fields) {
        if (hiddenFieldKeys.has(field.key)) continue;
        const draftValue = draftFieldValue(step.key, field.key);
        const normalized = normalizeFieldForPersist(field, draftValue);

        if (normalized === null) {
          throw new Error(`Campo "${field.label}" inválido.`);
        }

        payload[field.key] = normalized;
      }

      await patchWizardFields({
        projectId,
        stepKey: step.key,
        fields: payload
      });
    }

    editingCadastro.value = false;
    await load();
  } catch (error) {
    cadastroError.value = error instanceof Error ? error.message : 'Falha ao salvar dados do cadastro.';
  } finally {
    savingCadastro.value = false;
  }
}

function hasSignedDocumentAttachments(): boolean {
  const requiredFamilies = ['procuracao', 'trt', 'anexo_e'];
  return requiredFamilies.every((familyKey) =>
    attachments.value.some((item) => item.familyKey === familyKey && item.fileType === 'assinado')
  );
}

function technicalDataCompleted(): boolean {
  const step = wizard.value?.steps.find((item) => item.key === 'evidencias_tecnicas');
  if (!step) return false;

  const findField = (key: string) => step.fields.find((field) => field.key === key)?.value;
  const ucCode = String(findField('uc_codigo') ?? '').trim();
  const trtNumber = String(findField('numero_trt') ?? '').trim();
  const address = String(findField('endereco_instalacao_completo') ?? '').trim();
  const entryPattern = String(findField('padrao_entrada_uc_dados') ?? '').trim();
  const moduleCatalog = findField('pv_module_catalog_json');
  const inverterCatalog = findField('pv_inverter_catalog_json');
  const arrays = findField('pv_arrays_json');

  const hasModule = Array.isArray(moduleCatalog) && moduleCatalog.length > 0;
  const hasInverter = Array.isArray(inverterCatalog) && inverterCatalog.length > 0;
  const hasArray = Array.isArray(arrays) && arrays.length > 0;
  const technicalFamilies = new Set(['procuracao', 'trt', 'anexo_e', 'anexo_f', 'unifilar', 'outros']);
  const hasTechnicalAttachment = attachments.value.some((item) => item.familyKey && technicalFamilies.has(item.familyKey));

  return Boolean(ucCode && trtNumber && address && entryPattern && hasModule && hasInverter && hasArray && hasTechnicalAttachment);
}

async function loadWizardCatalogs(data: WizardResponse): Promise<void> {
  const types = new Set<string>();
  for (const step of data.steps) {
    for (const field of step.fields) {
      if (field.catalogType) types.add(field.catalogType);
    }
  }

  const entries = await Promise.all(Array.from(types).map(async (type) => [type, await listCatalog(type)] as const));
  catalogs.value = Object.fromEntries(entries);
}

async function applyChecklistRulesIfNeeded(): Promise<void> {
  if (!detail.value || applyingRules.value) return;

  const byKey = new Map(detail.value.checklist.map((item) => [item.itemKey, item]));
  const updates: Array<{ itemKey: string; status: 'pending' | 'done' }> = [];

  const syncDoneOrPending = (key: string, shouldBeDone: boolean) => {
    const item = byKey.get(key);
    if (!item) return;
    const desiredStatus: 'pending' | 'done' = shouldBeDone ? 'done' : 'pending';
    if (item.status !== desiredStatus) {
      updates.push({ itemKey: key, status: desiredStatus });
    }
  };

  const maybeDone = (key: string, whenTrue: boolean) => {
    const item = byKey.get(key);
    if (!item) return;
    if (whenTrue && item.status !== 'done') {
      updates.push({ itemKey: key, status: 'done' });
    }
  };

  syncDoneOrPending('cadastro_base_completo', detail.value.project.isBaseComplete);
  syncDoneOrPending('documentos_tecnicos_gerados', technicalDataCompleted());
  syncDoneOrPending('documentos_assinados', hasSignedDocumentAttachments());

  const approved = byKey.get('parecer_concessionaria');
  const vistoria = byKey.get('vistoria_realizada');
  const activated = byKey.get('sistema_ativado');

  maybeDone('protocolado_concessionaria', approved?.status === 'done');
  maybeDone('parecer_concessionaria', vistoria?.status === 'done');
  maybeDone('vistoria_realizada', activated?.status === 'done');

  if (updates.length === 0) {
    return;
  }

  applyingRules.value = true;
  try {
    for (const item of updates) {
      await updateChecklistItem({
        projectId,
        itemKey: item.itemKey,
        status: item.status
      });
    }
  } finally {
    applyingRules.value = false;
  }
}

async function load(): Promise<void> {
  loading.value = true;
  errorMessage.value = '';

  try {
    const [projectDetail, projectAttachments, wizardData] = await Promise.all([
      getProject(projectId),
      listAttachments(projectId),
      getWizard(projectId)
    ]);

    detail.value = projectDetail;
    attachments.value = projectAttachments;
    wizard.value = wizardData;
    await loadWizardCatalogs(wizardData);
    await applyChecklistRulesIfNeeded();

    if (!applyingRules.value) {
      const latest = await getProject(projectId);
      detail.value = latest;
    }

    nextStatus.value = detail.value.project.mainStatus;
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao carregar detalhe.';
  } finally {
    loading.value = false;
  }
}

async function reloadAll(): Promise<void> {
  await load();
}

async function saveStatus(): Promise<void> {
  if (!detail.value) {
    return;
  }

  savingStatus.value = true;
  errorMessage.value = '';

  try {
    await updateMainStatus({
      projectId,
      nextStatus: nextStatus.value,
      note: statusNote.value || undefined
    });

    statusNote.value = '';
    await load();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao atualizar status.';
  } finally {
    savingStatus.value = false;
  }
}

async function onChecklistChanged(payload: { itemKey: string; status: 'pending' | 'done' | 'blocked' }): Promise<void> {
  try {
    await updateChecklistItem({
      projectId,
      itemKey: payload.itemKey,
      status: payload.status
    });
    await load();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao atualizar checklist.';
  }
}

async function onCreateNote(note: string): Promise<void> {
  try {
    await createNote({
      projectId,
      note
    });
    detail.value = await getProject(projectId);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao criar observação.';
  }
}

onMounted(load);
</script>
