<template>
  <section v-if="project && activeStep" class="mx-auto w-full max-w-5xl space-y-4 page-enter">
    <article class="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <header class="space-y-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h1 class="text-lg font-semibold text-foreground">Cadastro do Projeto</h1>
            <p class="text-sm text-muted-foreground">
              {{ project.project.name }} • Passo {{ activeStep.orderIndex }} de {{ steps.length }}
            </p>
          </div>
          <UIButton
            variant="ghost"
            size="icon"
            :disabled="submitting"
            aria-label="Fechar cadastro"
            @click="closeWizard"
          >
            <X class="h-4 w-4" />
          </UIButton>
        </div>

        <div class="space-y-1">
          <div class="h-2 rounded-full bg-muted">
            <div class="h-full rounded-full bg-primary transition-all" :style="{ width: `${progressPercent}%` }" />
          </div>
          <p class="text-xs text-muted-foreground">{{ progressPercent }}% concluído</p>
        </div>

        <WizardStepContext :steps="steps" :active-index="activeStepIndex" @navigate="onNavigateStep" />
      </header>

      <div class="mt-5 space-y-5">
        <section v-if="activeStep.key === 'configuracao_inicial'" class="space-y-4">
          <div class="grid gap-4 md:grid-cols-2">
            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Tipo de geração</span>
              <div class="flex items-center gap-2">
                <Select
                  :model-value="stringField('configuracao_inicial', 'generation_type_id')"
                  @update:model-value="onFieldInput('configuracao_inicial', 'generation_type_id', $event)"
                >
                  <option value="">Selecione</option>
                  <option v-for="item in catalogItems('generation_types')" :key="item.id" :value="item.id">
                    {{ item.name }}
                  </option>
                </Select>
                <UIButton variant="outline" size="icon" @click="openCatalogModal('generation_types')">+</UIButton>
              </div>
            </label>

            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Responsável técnico</span>
              <div class="flex items-center gap-2">
                <Select
                  :model-value="stringField('configuracao_inicial', 'technical_responsible_id')"
                  @update:model-value="onFieldInput('configuracao_inicial', 'technical_responsible_id', $event)"
                >
                  <option value="">Selecione</option>
                  <option v-for="item in catalogItems('technical_responsibles')" :key="item.id" :value="item.id">
                    {{ item.name }}
                  </option>
                </Select>
                <UIButton variant="outline" size="icon" @click="openCatalogModal('technical_responsibles')">+</UIButton>
              </div>
            </label>
          </div>

          <label class="flex items-center gap-2 rounded-lg border border-border bg-muted/45 px-3 py-2 text-sm text-foreground">
            <input type="checkbox" :checked="isContractorHolder" @change="onToggleContractorHolder(($event.target as HTMLInputElement).checked)" />
            <span>Contratante TRT é o titular</span>
          </label>

          <div class="grid gap-4 md:grid-cols-2">
            <label v-if="!isContractorHolder" class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Contratante TRT</span>
              <div class="flex items-center gap-2">
                <Select
                  :model-value="stringField('configuracao_inicial', 'trt_contratante_id')"
                  @update:model-value="onFieldInput('configuracao_inicial', 'trt_contratante_id', $event)"
                >
                  <option value="">Selecione</option>
                  <option v-for="item in catalogItems('trt_contractors')" :key="item.id" :value="item.id">{{ item.name }}</option>
                </Select>
                <UIButton variant="outline" size="icon" @click="openCatalogModal('trt_contractors')">+</UIButton>
              </div>
            </label>
            <p v-else class="rounded-lg border border-border bg-success/10 px-3 py-2 text-sm text-foreground md:col-span-2">
              O contratante será copiado do titular ao enviar para operação.
            </p>

            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Valor do contrato (BRL)</span>
              <Input
                type="text"
                inputmode="decimal"
                placeholder="R$ 0,00"
                :model-value="currencyField('configuracao_inicial', 'trt_valor_contrato')"
                @keydown="onDecimalPositiveKeydown"
                @update:model-value="onFieldInput('configuracao_inicial', 'trt_valor_contrato', $event)"
              />
            </label>

            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Data de início do projeto</span>
              <Input
                type="text"
                inputmode="numeric"
                maxlength="10"
                placeholder="dd/mm/aaaa"
                :model-value="dateField('configuracao_inicial', 'data_inicio_projeto')"
                @keydown="onDateKeydown"
                @update:model-value="onFieldInput('configuracao_inicial', 'data_inicio_projeto', $event)"
              />
            </label>

            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Data prevista de conclusão</span>
              <Input
                type="text"
                inputmode="numeric"
                maxlength="10"
                placeholder="dd/mm/aaaa"
                :model-value="dateField('configuracao_inicial', 'data_previsao_conclusao')"
                @keydown="onDateKeydown"
                @update:model-value="onFieldInput('configuracao_inicial', 'data_previsao_conclusao', $event)"
              />
            </label>
          </div>
        </section>

        <section v-else-if="activeStep.key === 'titular_contato'" class="space-y-4">
          <div class="grid gap-4 md:grid-cols-2">
            <label class="space-y-1.5 md:col-span-2">
              <span class="text-sm font-medium text-foreground">Nome completo</span>
              <Input :model-value="stringField('titular_contato', 'titular_nome')" @update:model-value="onFieldInput('titular_contato', 'titular_nome', $event)" />
            </label>
            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Telefone/Celular</span>
              <Input
                :model-value="stringField('titular_contato', 'titular_telefone')"
                inputmode="numeric"
                maxlength="15"
                @keydown="onDigitsOnlyKeydown"
                @update:model-value="onFieldInput('titular_contato', 'titular_telefone', $event)"
              />
            </label>
            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">E-mail</span>
              <Input type="email" :model-value="stringField('titular_contato', 'titular_email')" @update:model-value="onFieldInput('titular_contato', 'titular_email', $event)" />
            </label>
            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">CPF</span>
              <Input
                :model-value="stringField('titular_contato', 'titular_cpf')"
                inputmode="numeric"
                maxlength="14"
                @keydown="onDigitsOnlyKeydown"
                @update:model-value="onFieldInput('titular_contato', 'titular_cpf', $event)"
              />
            </label>
          </div>
        </section>

        <section v-else-if="activeStep.key === 'local_instalacao'" class="space-y-4">
          <div class="space-y-2">
            <p class="text-sm font-medium text-foreground">Modo de localização</p>
            <div class="flex flex-wrap gap-2">
              <UIButton size="sm" :variant="locationMode === 'link' ? 'default' : 'outline'" @click="locationMode = 'link'">
                Colar link
              </UIButton>
              <UIButton size="sm" :variant="locationMode === 'manual' ? 'default' : 'outline'" @click="locationMode = 'manual'">
                Latitude/Longitude
              </UIButton>
              <UIButton size="sm" :variant="locationMode === 'map' ? 'default' : 'outline'" @click="locationMode = 'map'">
                Selecionar no mapa
              </UIButton>
            </div>
          </div>

          <label v-if="locationMode === 'link'" class="space-y-1.5">
            <span class="text-sm font-medium text-foreground">Link compartilhado</span>
            <Input
              :model-value="stringField('local_instalacao', 'localizacao_link')"
              placeholder="Google Maps, Apple Maps ou similar"
              @update:model-value="onFieldInput('local_instalacao', 'localizacao_link', $event)"
            />
          </label>

          <div v-if="locationMode === 'manual'" class="grid gap-4 md:grid-cols-2">
            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Latitude decimal</span>
              <Input
                type="text"
                inputmode="decimal"
                :model-value="stringField('local_instalacao', 'latitude')"
                @keydown="onCoordinateKeydown"
                @update:model-value="onFieldInput('local_instalacao', 'latitude', $event)"
              />
            </label>
            <label class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">Longitude decimal</span>
              <Input
                type="text"
                inputmode="decimal"
                :model-value="stringField('local_instalacao', 'longitude')"
                @keydown="onCoordinateKeydown"
                @update:model-value="onFieldInput('local_instalacao', 'longitude', $event)"
              />
            </label>
          </div>

          <div v-if="locationMode === 'map'" class="space-y-3">
            <GoogleMapPicker
              :latitude="numberField('local_instalacao', 'latitude')"
              :longitude="numberField('local_instalacao', 'longitude')"
              @picked="onPickedLatLng"
            />
            <div class="grid gap-3 md:grid-cols-2">
              <p class="rounded-md bg-muted/55 px-3 py-2 text-xs text-muted-foreground">Latitude: {{ numberField('local_instalacao', 'latitude') ?? 'não informada' }}</p>
              <p class="rounded-md bg-muted/55 px-3 py-2 text-xs text-muted-foreground">Longitude: {{ numberField('local_instalacao', 'longitude') ?? 'não informada' }}</p>
            </div>
          </div>
        </section>

        <section v-else-if="activeStep.key === 'evidencias_tecnicas'" class="space-y-4">
          <p class="rounded-lg border border-border bg-muted/45 px-3 py-2 text-sm text-muted-foreground">
            Campos técnicos ficam ocultos no MVP e serão inferidos a partir dos anexos.
          </p>
        </section>

        <section v-else-if="activeStep.key === 'revisao_envio'" class="space-y-4">
          <div class="rounded-lg border border-border bg-background p-4">
            <h2 class="text-sm font-semibold text-foreground">Resumo do cadastro</h2>
            <dl class="mt-3 grid gap-3 md:grid-cols-2">
              <div v-for="row in reviewRows" :key="row.label" class="min-w-0 rounded-md bg-muted/50 px-3 py-2">
                <dt class="text-xs font-medium uppercase tracking-wide text-muted-foreground">{{ row.label }}</dt>
                <dd class="truncate text-sm text-foreground">{{ row.value }}</dd>
              </div>
            </dl>
          </div>

          <div class="rounded-lg border border-border bg-background p-4">
            <h3 class="text-sm font-semibold text-foreground">Checklist de anexos</h3>
            <ul class="mt-3 space-y-2">
              <li
                v-for="item in reviewAttachmentList"
                :key="item.key"
                class="flex items-center justify-between rounded-md px-3 py-2 text-sm"
                :class="item.missing ? 'bg-warning/12 text-warning' : 'bg-success/12 text-success'"
              >
                <span>{{ item.label }}</span>
                <span class="text-xs font-semibold">{{ item.missing ? 'Faltando' : 'OK' }}</span>
              </li>
            </ul>
            <p class="mt-3 text-xs text-muted-foreground">Pendências não bloqueiam envio; o backoffice pode avançar em paralelo.</p>
          </div>

          <label class="space-y-1.5">
            <span class="text-sm font-medium text-foreground">Observação de envio (opcional)</span>
            <Textarea v-model="submitNote" placeholder="Contexto para a fila de backoffice" />
          </label>
        </section>

        <div v-if="activeUploadCategories.length > 0" class="grid gap-4 md:grid-cols-2">
          <AttachmentCategoryUploader
            v-for="category in activeUploadCategories"
            :key="category"
            :label="attachmentLabel(category)"
            :note="uploadState(category).note"
            :selected-file-names="uploadState(category).files.map((file) => file.name)"
            :pending-delete-attachment-ids="uploadState(category).pendingDeleteIds"
            :syncing="uploadState(category).syncing"
            :error-message="uploadState(category).error"
            :attachments="attachmentsByCategory(category)"
            @select-files="onCategoryFilesSelected(category, $event)"
            @remove-selected-file="onCategorySelectedFileRemoved(category, $event)"
            @toggle-delete-attachment="onCategoryAttachmentDeleteToggled(category, $event)"
            @update:note="updateCategoryNote(category, $event)"
          />
        </div>
      </div>

      <p v-if="errorMessage" class="mt-4 text-sm text-destructive">{{ errorMessage }}</p>
      <p class="mt-3 text-xs text-muted-foreground">{{ isSyncing ? 'Sincronizando alterações...' : saveMessage }}</p>

      <footer class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
        <UIButton variant="outline" :disabled="activeStepIndex === 0 || submitting" @click="goPreviousStep">
          Voltar
        </UIButton>
        <div class="flex flex-wrap gap-2">
          <UIButton v-if="activeStep.key !== 'revisao_envio'" :disabled="submitting" @click="saveAndContinue">
            Proximo
          </UIButton>
          <UIButton v-else :disabled="submitting || project.project.isSubmitted || isSyncing" @click="submitToOperations">
            {{ project.project.isSubmitted ? 'Já enviado para operação' : submitting ? 'Enviando...' : 'Enviar para operação' }}
          </UIButton>
        </div>
      </footer>
    </article>

    <Modal :open="showCatalogModal" :title="catalogModalTitle" @close="closeCatalogModal">
      <form class="space-y-3" @submit.prevent="createCatalogItem">
        <Input v-model="catalogForm.name" placeholder="Nome" required />
        <Input
          v-if="catalogForm.type === 'technical_responsibles'"
          :model-value="catalogForm.cpf"
          inputmode="numeric"
          maxlength="14"
          placeholder="CPF"
          @keydown="onDigitsOnlyKeydown"
          @update:model-value="onCatalogCpfInput"
        />
        <Input v-if="catalogForm.type === 'technical_responsibles'" v-model="catalogForm.city" placeholder="Cidade-UF" />
        <Input
          v-if="catalogForm.type === 'technical_responsibles'"
          v-model="catalogForm.fullAddress"
          placeholder="Endereço completo"
        />
        <Input
          v-if="catalogForm.type === 'technical_responsibles'"
          v-model="catalogForm.professionalTitle"
          placeholder="Título profissional"
        />
        <Input
          v-if="catalogForm.type === 'technical_responsibles'"
          :model-value="catalogForm.phone"
          inputmode="numeric"
          maxlength="15"
          placeholder="Telefone"
          @keydown="onDigitsOnlyKeydown"
          @update:model-value="onCatalogPhoneInput"
        />
        <Input v-if="catalogForm.type === 'technical_responsibles'" v-model="catalogForm.email" placeholder="E-mail" />
        <Input
          v-if="catalogForm.type === 'trt_contractors'"
          :model-value="catalogForm.documentNumber"
          inputmode="numeric"
          maxlength="18"
          placeholder="CPF ou CNPJ"
          @keydown="onDigitsOnlyKeydown"
          @update:model-value="onCatalogDocumentInput"
        />
        <div class="flex justify-end gap-2">
          <UIButton type="button" variant="outline" @click="closeCatalogModal">Cancelar</UIButton>
          <UIButton type="submit">Salvar</UIButton>
        </div>
      </form>
    </Modal>
  </section>

  <section v-else-if="loading" class="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
    Carregando wizard...
  </section>
  <section v-else class="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
    {{ errorMessage }}
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { X } from 'lucide-vue-next';

import AttachmentCategoryUploader from '@client/components/AttachmentCategoryUploader.vue';
import GoogleMapPicker from '@client/components/GoogleMapPicker.vue';
import WizardStepContext from '@client/components/WizardStepContext.vue';
import UIButton from '@client/components/ui/Button.vue';
import Input from '@client/components/ui/Input.vue';
import Modal from '@client/components/ui/Modal.vue';
import Select from '@client/components/ui/Select.vue';
import Textarea from '@client/components/ui/Textarea.vue';
import { validateCatalogPayload, validateProjectFields } from '@client/lib/form-validation';
import {
  createCatalog,
  getProject,
  getWizard,
  listAttachments,
  listCatalog,
  patchWizardFields,
  removeAttachment,
  submitProjectToOperations,
  uploadAttachment
} from '@client/services/api';
import type { CatalogItem, ProjectAttachment, ProjectDetail, WizardField, WizardStep } from '@client/types/api';
import { maskCpf, maskCpfCnpj, maskCurrencyBr, maskPhoneBr, parseCurrencyBr } from '@shared/doc-utils';
import { formatIsoDateToBr, maskDateBr, parseDateBrToIsoDate } from '@shared/date';
import { ATTACHMENT_CATEGORIES } from '@shared/constants';

type UploadState = {
  files: File[];
  note: string;
  syncing: boolean;
  error: string;
  pendingDeleteIds: string[];
};

const ATTACHMENT_STEP_BY_CATEGORY: Record<string, 'titular_contato' | 'local_instalacao' | 'evidencias_tecnicas'> = {
  documento_titular: 'titular_contato',
  conta_energia: 'local_instalacao',
  foto_poste: 'evidencias_tecnicas',
  foto_medidor: 'evidencias_tecnicas',
  foto_disjuntor: 'evidencias_tecnicas',
  orcamento_pdf_foto: 'evidencias_tecnicas'
};

const route = useRoute();
const router = useRouter();
const projectId = computed(() => String(route.params.id));

const loading = ref(true);
const submitting = ref(false);
const syncingCount = ref(0);
const errorMessage = ref('');
const saveMessage = ref('As alterações serão salvas ao trocar de etapa ou ao fechar.');
const submitNote = ref('');

const project = ref<ProjectDetail | null>(null);
const steps = ref<WizardStep[]>([]);
const attachments = ref<ProjectAttachment[]>([]);
const catalogs = ref<Record<string, CatalogItem[]>>({});
const review = ref<{ requiredCategories: string[]; providedCategories: string[]; missingCategories: string[] }>({
  requiredCategories: [],
  providedCategories: [],
  missingCategories: []
});

const activeStepIndex = ref(0);
const hydrating = ref(false);
const locationMode = ref<'link' | 'manual' | 'map'>('link');
const uploadStates = reactive<Record<string, UploadState>>({});
const isViewActive = ref(true);

const showCatalogModal = ref(false);
const catalogForm = reactive({
  type: '',
  name: '',
  cpf: '',
  city: '',
  fullAddress: '',
  professionalTitle: '',
  phone: '',
  email: '',
  documentNumber: ''
});

const catalogModalTitle = computed(() => {
  if (catalogForm.type === 'generation_types') {
    return 'Novo tipo de geração';
  }

  if (catalogForm.type === 'technical_responsibles') {
    return 'Novo responsável técnico';
  }

  if (catalogForm.type === 'trt_contractors') {
    return 'Novo contratante TRT';
  }

  return 'Novo item de catálogo';
});

const activeStep = computed(() => steps.value[activeStepIndex.value] ?? null);
const isSyncing = computed(
  () => syncingCount.value > 0 || Object.values(uploadStates).some((state) => state.syncing)
);
const progressPercent = computed(() => Math.round(((activeStepIndex.value + 1) / Math.max(steps.value.length, 1)) * 100));
const isContractorHolder = computed(() => booleanField('configuracao_inicial', 'trt_contratante_eh_titular'));
const activeUploadCategories = computed(() => {
  if (!activeStep.value) return [];
  if (activeStep.value.key === 'titular_contato') return ['documento_titular'];
  if (activeStep.value.key === 'local_instalacao') return ['conta_energia'];
  if (activeStep.value.key === 'evidencias_tecnicas') return ['foto_poste', 'foto_medidor', 'foto_disjuntor', 'orcamento_pdf_foto'];
  return [];
});

function categoriesForStep(stepKey: string): string[] {
  return Object.entries(ATTACHMENT_STEP_BY_CATEGORY)
    .filter(([, mappedStepKey]) => mappedStepKey === stepKey)
    .map(([category]) => category);
}

const reviewRows = computed(() => [
  { label: 'Tipo de geração', value: displayFieldValue('configuracao_inicial', 'generation_type_id') },
  { label: 'Responsável técnico', value: displayFieldValue('configuracao_inicial', 'technical_responsible_id') },
  { label: 'Contratante TRT', value: isContractorHolder.value ? 'Mesmo titular' : displayFieldValue('configuracao_inicial', 'trt_contratante_id') },
  { label: 'Valor contrato', value: displayFieldValue('configuracao_inicial', 'trt_valor_contrato') },
  { label: 'Início do projeto', value: displayFieldValue('configuracao_inicial', 'data_inicio_projeto') },
  { label: 'Previsão conclusão', value: displayFieldValue('configuracao_inicial', 'data_previsao_conclusao') },
  { label: 'Titular', value: displayFieldValue('titular_contato', 'titular_nome') },
  { label: 'Telefone', value: displayFieldValue('titular_contato', 'titular_telefone') },
  { label: 'E-mail', value: displayFieldValue('titular_contato', 'titular_email') },
  { label: 'CPF', value: displayFieldValue('titular_contato', 'titular_cpf') },
  { label: 'Link localização', value: displayFieldValue('local_instalacao', 'localizacao_link') },
  { label: 'Latitude', value: displayFieldValue('local_instalacao', 'latitude') },
  { label: 'Longitude', value: displayFieldValue('local_instalacao', 'longitude') }
]);

const reviewAttachmentList = computed(() =>
  ATTACHMENT_CATEGORIES.map((item) => ({ key: item.key, label: item.label, missing: review.value.missingCategories.includes(item.key) }))
);

function getField(stepKey: string, fieldKey: string): WizardField | undefined {
  return steps.value.find((step) => step.key === stepKey)?.fields.find((field) => field.key === fieldKey);
}

function stringField(stepKey: string, fieldKey: string): string {
  const value = getField(stepKey, fieldKey)?.value;
  return value === null || value === undefined ? '' : String(value);
}

function currencyField(stepKey: string, fieldKey: string): string {
  const value = getField(stepKey, fieldKey)?.value;
  if (value === null || value === undefined || value === '') {
    return '';
  }

  if (typeof value === 'number') {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  return maskCurrencyBr(String(value));
}

function numberField(stepKey: string, fieldKey: string): number | null {
  const value = getField(stepKey, fieldKey)?.value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function dateField(stepKey: string, fieldKey: string): string {
  const value = getField(stepKey, fieldKey)?.value;
  if (value === null || value === undefined || value === '') return '';
  return formatIsoDateToBr(String(value));
}

function booleanField(stepKey: string, fieldKey: string): boolean {
  return getField(stepKey, fieldKey)?.value === true;
}

function setField(stepKey: string, fieldKey: string, value: unknown): void {
  const field = getField(stepKey, fieldKey);
  if (field) field.value = value;
}

function isFilledValue(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value as Record<string, unknown>).length > 0;
  return false;
}

function recomputeStepProgress(stepKey: string): void {
  const step = steps.value.find((item) => item.key === stepKey);
  if (!step) {
    return;
  }

  const missingCount = step.fields.filter((field) => {
    if (field.key === 'trt_contratante_id' && booleanField('configuracao_inicial', 'trt_contratante_eh_titular')) {
      return false;
    }

    return !isFilledValue(field.value);
  }).length;

  step.missingCount = missingCount;
  step.isComplete = missingCount === 0;
}

function displayFieldValue(stepKey: string, fieldKey: string): string {
  const field = getField(stepKey, fieldKey);
  if (!field || field.value === null || field.value === undefined || field.value === '') return 'Não informado';
  if (field.catalogType) return (catalogs.value[field.catalogType] ?? []).find((item) => item.id === String(field.value))?.name ?? 'Não informado';
  if (field.key === 'trt_valor_contrato') {
    const value = typeof field.value === 'number' ? field.value : parseCurrencyBr(String(field.value));
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  if (field.type === 'date') {
    return formatIsoDateToBr(String(field.value));
  }
  return String(field.value);
}

function normalizeDateFieldForPersist(value: unknown): string | null {
  const raw = String(value ?? '').trim();
  if (!raw) {
    return '';
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }

  return parseDateBrToIsoDate(raw);
}

function isControlKey(event: KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return true;
  return ['Backspace', 'Delete', 'Tab', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key);
}

function onDigitsOnlyKeydown(event: KeyboardEvent): void {
  if (isControlKey(event) || /^\d$/.test(event.key)) return;
  event.preventDefault();
}

function onDecimalPositiveKeydown(event: KeyboardEvent): void {
  if (isControlKey(event) || /^\d$/.test(event.key) || event.key === '.' || event.key === ',') return;
  event.preventDefault();
}

function onDateKeydown(event: KeyboardEvent): void {
  if (isControlKey(event) || /^\d$/.test(event.key) || event.key === '/') return;
  event.preventDefault();
}

function onCoordinateKeydown(event: KeyboardEvent): void {
  if (isControlKey(event) || /^\d$/.test(event.key) || event.key === '.' || event.key === ',' || event.key === '-') return;
  event.preventDefault();
}

function sanitizeNumericInput(raw: string, allowNegative: boolean): string {
  const normalized = (raw ?? '').replace(',', '.').replace(/[^\d.-]/g, '');
  const sign = allowNegative && normalized.startsWith('-') ? '-' : '';
  const unsigned = normalized.replace(/-/g, '');
  const [integerPart, ...decimalParts] = unsigned.split('.');
  const decimalPart = decimalParts.join('');
  if (decimalPart.length === 0) {
    return `${sign}${integerPart}`;
  }

  return `${sign}${integerPart}.${decimalPart}`;
}

function onFieldInput(stepKey: string, fieldKey: string, raw: string): void {
  const field = getField(stepKey, fieldKey);
  if (!field) return;

  if (fieldKey === 'titular_cpf') {
    setField(stepKey, fieldKey, maskCpf(raw));
  } else if (fieldKey === 'titular_telefone') {
    setField(stepKey, fieldKey, maskPhoneBr(raw));
  } else if (field.type === 'date') {
    setField(stepKey, fieldKey, maskDateBr(raw));
  } else if (fieldKey === 'trt_valor_contrato') {
    setField(stepKey, fieldKey, maskCurrencyBr(raw));
  } else if (field.type === 'number' || field.type === 'currency') {
    const numericValue = sanitizeNumericInput(raw, fieldKey === 'latitude' || fieldKey === 'longitude');
    setField(stepKey, fieldKey, numericValue);
  } else {
    setField(stepKey, fieldKey, raw);
  }
  recomputeStepProgress(stepKey);
  saveMessage.value = 'Há alterações não salvas nesta etapa.';
}

function onToggleContractorHolder(checked: boolean): void {
  setField('configuracao_inicial', 'trt_contratante_eh_titular', checked);
  if (checked) void syncTrtContractorWithTitular();
  recomputeStepProgress('configuracao_inicial');
  saveMessage.value = 'Há alterações não salvas nesta etapa.';
}

function onPickedLatLng(payload: { latitude: number; longitude: number }): void {
  setField('local_instalacao', 'latitude', payload.latitude);
  setField('local_instalacao', 'longitude', payload.longitude);
  recomputeStepProgress('local_instalacao');
  saveMessage.value = 'Há alterações não salvas nesta etapa.';
}

function onNavigateStep(index: number): void {
  void navigateToStep(index);
}

function goPreviousStep(): void {
  void navigateToStep(activeStepIndex.value - 1);
}

function detectLocationMode(): void {
  if (numberField('local_instalacao', 'latitude') !== null && numberField('local_instalacao', 'longitude') !== null) {
    locationMode.value = 'manual';
    return;
  }
  if (stringField('local_instalacao', 'localizacao_link').trim()) {
    locationMode.value = 'link';
    return;
  }
  locationMode.value = 'map';
}

async function loadCatalogs(): Promise<void> {
  const types = new Set<string>();
  for (const step of steps.value) for (const field of step.fields) if (field.catalogType) types.add(field.catalogType);
  const entries = await Promise.all(Array.from(types).map(async (type) => [type, await listCatalog(type)] as const));
  catalogs.value = Object.fromEntries(entries);
}

async function refreshData(): Promise<void> {
  hydrating.value = true;
  const [wizard, detail, files] = await Promise.all([getWizard(projectId.value), getProject(projectId.value), listAttachments(projectId.value)]);
  if (!isViewActive.value) {
    return;
  }
  steps.value = wizard.steps;
  review.value = wizard.review;
  project.value = detail;
  attachments.value = files;
  await loadCatalogs();
  detectLocationMode();
  hydrating.value = false;
}

async function syncAttachmentsForStep(stepKey: string): Promise<void> {
  const categories = categoriesForStep(stepKey);
  if (categories.length === 0) {
    return;
  }

  let hasAnySuccess = false;

  for (const category of categories) {
    const changed = await syncCategoryAttachments(category, stepKey);
    hasAnySuccess = hasAnySuccess || changed;
  }

  if (hasAnySuccess) {
    await refreshData();
    saveMessage.value = `Anexos sincronizados em ${new Date().toLocaleTimeString('pt-BR')}.`;
  }
}

async function syncAllPendingAttachments(): Promise<void> {
  const categories = Object.keys(ATTACHMENT_STEP_BY_CATEGORY);
  let hasAnySuccess = false;

  for (const category of categories) {
    const state = uploadState(category);
    const stepKey = ATTACHMENT_STEP_BY_CATEGORY[category];
    if (!stepKey) {
      continue;
    }

    if (state.files.length === 0 && state.pendingDeleteIds.length === 0) {
      continue;
    }

    const changed = await syncCategoryAttachments(category, stepKey);
    hasAnySuccess = hasAnySuccess || changed;
  }

  if (hasAnySuccess) {
    await refreshData();
  }
}

function hasAttachmentSyncErrors(): boolean {
  return Object.values(uploadStates).some((state) => state.error.trim().length > 0);
}

async function persistStep(stepKey: string): Promise<void> {
  const step = steps.value.find((item) => item.key === stepKey);
  if (!step) {
    return;
  }

  errorMessage.value = '';
  syncingCount.value += 1;

  try {
    if (stepKey === 'configuracao_inicial' && isContractorHolder.value) {
      await syncTrtContractorWithTitular();
    }

    let canPersistFields = true;

    if (step.fields.length > 0) {
      const fields = Object.fromEntries(
        step.fields.map((field) => {
          if (field.type === 'date') {
            const normalizedDate = normalizeDateFieldForPersist(field.value);
            if (normalizedDate === null) {
              throw new Error(`Data inválida no campo "${field.label}". Use dd/mm/aaaa.`);
            }
            return [field.key, normalizedDate];
          }

          if (field.key === 'trt_valor_contrato') {
            return [field.key, parseCurrencyBr(String(field.value ?? ''))];
          }

          return [field.key, field.value];
        })
      );
      const validation = validateProjectFields(fields);
      if (!validation.ok) {
        errorMessage.value = validation.error;
        saveMessage.value = 'Há campos inválidos. Corrija para sincronizar.';
        canPersistFields = false;
      }

      if (canPersistFields) {
        await patchWizardFields({ projectId: projectId.value, stepKey, fields });
      }
    }

    await syncAttachmentsForStep(stepKey);
    if (canPersistFields || step.fields.length === 0) {
      saveMessage.value = `Etapa salva em ${new Date().toLocaleTimeString('pt-BR')}.`;
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao salvar etapa.';
    saveMessage.value = 'Não foi possível salvar esta etapa. Tente novamente.';
  } finally {
    syncingCount.value = Math.max(0, syncingCount.value - 1);
  }
}

async function navigateToStep(targetIndex: number): Promise<void> {
  if (targetIndex < 0 || targetIndex >= steps.value.length || targetIndex === activeStepIndex.value) {
    return;
  }

  const previousStepKey = activeStep.value?.key;
  activeStepIndex.value = targetIndex;

  if (previousStepKey) {
    void persistStep(previousStepKey);
  }
}

async function saveAndContinue(): Promise<void> {
  await navigateToStep(activeStepIndex.value + 1);
}

async function closeWizard(): Promise<void> {
  const currentStepKey = activeStep.value?.key;
  if (currentStepKey) {
    void persistStep(currentStepKey);
  }

  await router.push(`/projects/${projectId.value}`);
}

async function syncTrtContractorWithTitular(): Promise<void> {
  const titular = stringField('titular_contato', 'titular_nome').trim();
  if (!titular) return;
  let list = catalogs.value.trt_contractors ?? [];
  let selected = list.find((item) => item.name.toLowerCase() === titular.toLowerCase());
  if (!selected) {
    await createCatalog('trt_contractors', { name: titular });
    list = await listCatalog('trt_contractors');
    catalogs.value.trt_contractors = list;
    selected = list.find((item) => item.name.toLowerCase() === titular.toLowerCase());
  }
  if (selected) {
    setField('configuracao_inicial', 'trt_contratante_id', selected.id);
    recomputeStepProgress('configuracao_inicial');
  }
}

function catalogItems(type: string): CatalogItem[] {
  return catalogs.value[type] ?? [];
}

function openCatalogModal(type: string): void {
  catalogForm.type = type;
  catalogForm.name = '';
  catalogForm.cpf = '';
  catalogForm.city = '';
  catalogForm.fullAddress = '';
  catalogForm.professionalTitle = '';
  catalogForm.phone = '';
  catalogForm.email = '';
  catalogForm.documentNumber = '';
  showCatalogModal.value = true;
}

function closeCatalogModal(): void {
  showCatalogModal.value = false;
}

async function createCatalogItem(): Promise<void> {
  if (!catalogForm.type || !catalogForm.name.trim()) return;
  const payload = {
    name: catalogForm.name.trim(),
    cpf: catalogForm.cpf.trim() || undefined,
    city: catalogForm.city.trim() || undefined,
    fullAddress: catalogForm.fullAddress.trim() || undefined,
    professionalTitle: catalogForm.professionalTitle.trim() || undefined,
    phone: catalogForm.phone.trim() || undefined,
    email: catalogForm.email.trim() || undefined,
    documentNumber: catalogForm.documentNumber.trim() || undefined
  };

  const validation = validateCatalogPayload(catalogForm.type, payload);
  if (!validation.ok) {
    errorMessage.value = validation.error;
    return;
  }

  await createCatalog(catalogForm.type, payload);
  catalogs.value[catalogForm.type] = await listCatalog(catalogForm.type);
  closeCatalogModal();
}

function onCatalogCpfInput(value: string): void {
  catalogForm.cpf = maskCpf(value ?? '');
}

function onCatalogPhoneInput(value: string): void {
  catalogForm.phone = maskPhoneBr(value ?? '');
}

function onCatalogDocumentInput(value: string): void {
  catalogForm.documentNumber = maskCpfCnpj(value ?? '');
}

function uploadState(category: string): UploadState {
  if (!uploadStates[category]) {
    uploadStates[category] = { files: [], note: '', syncing: false, error: '', pendingDeleteIds: [] };
  }
  return uploadStates[category];
}

function onCategoryFilesSelected(category: string, files: File[]): void {
  if (files.length === 0) {
    return;
  }

  const state = uploadState(category);
  state.files = files;
  state.error = '';
  saveMessage.value = 'Arquivos pendentes serão sincronizados ao avançar etapa.';
}

function onCategorySelectedFileRemoved(category: string, index: number): void {
  const state = uploadState(category);
  state.files = state.files.filter((_, currentIndex) => currentIndex !== index);
  saveMessage.value = 'Arquivos pendentes serão sincronizados ao avançar etapa.';
}

function onCategoryAttachmentDeleteToggled(category: string, attachmentId: string): void {
  const state = uploadState(category);
  if (state.pendingDeleteIds.includes(attachmentId)) {
    state.pendingDeleteIds = state.pendingDeleteIds.filter((id) => id !== attachmentId);
  } else {
    state.pendingDeleteIds = [...state.pendingDeleteIds, attachmentId];
  }
  state.error = '';
  saveMessage.value = 'Remoções pendentes serão sincronizadas ao avançar etapa.';
}

function updateCategoryNote(category: string, value: string): void {
  uploadState(category).note = value;
}

async function syncCategoryAttachments(category: string, stepKey: string): Promise<boolean> {
  const state = uploadState(category);
  const hasPendingChanges = state.files.length > 0 || state.pendingDeleteIds.length > 0;

  if (!hasPendingChanges) {
    return false;
  }

  state.syncing = true;
  state.error = '';

  try {
    for (const attachmentId of state.pendingDeleteIds) {
      await removeAttachment(projectId.value, attachmentId);
    }

    for (const file of state.files) {
      await uploadAttachment({
        projectId: projectId.value,
        file,
        stepKey,
        attachmentCategory: category,
        note: state.note || undefined
      });
    }

    state.files = [];
    state.pendingDeleteIds = [];
    state.note = '';
    return true;
  } catch (error) {
    state.error = error instanceof Error ? error.message : 'Falha ao enviar anexo.';
    return false;
  } finally {
    state.syncing = false;
  }
}

function attachmentLabel(category: string): string {
  return ATTACHMENT_CATEGORIES.find((item) => item.key === category)?.label ?? category;
}

function attachmentsByCategory(category: string): ProjectAttachment[] {
  return attachments.value.filter((item) => item.attachmentCategory === category);
}

async function submitToOperations(): Promise<void> {
  if (!project.value || project.value.project.isSubmitted) return;
  submitting.value = true;
  errorMessage.value = '';
  try {
    await syncAllPendingAttachments();
    if (hasAttachmentSyncErrors()) {
      throw new Error('Existem anexos com falha de sincronização. Revise antes de enviar para operação.');
    }

    await submitProjectToOperations({ projectId: projectId.value, note: submitNote.value || undefined });
    await refreshData();
    await router.push(`/projects/${projectId.value}`);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao enviar para operação.';
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await refreshData();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao carregar wizard.';
  } finally {
    loading.value = false;
  }
});

onBeforeUnmount(() => {
  isViewActive.value = false;
});
</script>
