<template>
  <section class="rounded-xl border border-border bg-card p-3 shadow-sm">
    <h3 class="text-sm font-semibold text-foreground">Anexos Técnicos</h3>
    <p v-if="globalError" class="mt-2 text-xs text-destructive">{{ globalError }}</p>

    <div class="mt-2 space-y-2">
      <article
        v-for="family in families"
        :key="family.key"
        class="rounded-md border border-border bg-background p-1.5"
      >
        <div
          :data-testid="`technical-family-row-${family.key}`"
          class="grid gap-1.5 lg:grid-cols-[145px_220px_minmax(220px,1fr)_auto] lg:items-center"
        >
          <div class="space-y-2">
            <p class="text-xs font-semibold text-foreground">{{ family.name }}</p>
            <label v-if="family.requiresSigned" class="flex items-center gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                :checked="stateFor(family.key).signed"
                @change="stateFor(family.key).signed = ($event.target as HTMLInputElement).checked"
              />
              <span>Versão assinada</span>
            </label>
          </div>

          <div
            class="rounded-md border border-dashed px-2 py-2 text-center transition"
            :class="stateFor(family.key).dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/20'"
            role="button"
            tabindex="0"
            @click="openFileDialog(family.key)"
            @keydown.enter.prevent="openFileDialog(family.key)"
            @keydown.space.prevent="openFileDialog(family.key)"
            @dragover.prevent="onDragOver(family.key)"
            @dragleave.prevent="onDragLeave(family.key)"
            @drop.prevent="onDropFiles(family.key, $event)"
          >
            <CloudUpload class="mx-auto h-4 w-4 text-muted-foreground" />
            <p class="mt-1 text-[11px] text-foreground">
              {{ stateFor(family.key).files.length > 0 ? `${stateFor(family.key).files.length} pendente(s)` : 'Arraste ou clique para selecionar' }}
            </p>
          </div>

          <input
            :ref="(element) => setFileInputRef(family.key, element)"
            class="hidden"
            type="file"
            multiple
            @change="onInputFileChange(family.key, $event)"
          />

          <Input
            :model-value="stateFor(family.key).note"
            class-name="h-7 text-xs"
            placeholder="Observação (opcional)"
            @update:model-value="onNoteChange(family.key, $event)"
          />

          <UIButton
            size="sm"
            class-name="h-7 text-xs px-2"
            :disabled="stateFor(family.key).syncing || stateFor(family.key).files.length === 0"
            @click="saveFamily(family.key)"
          >
            {{ stateFor(family.key).syncing ? 'Salvando...' : 'Salvar' }}
          </UIButton>
        </div>

        <p v-if="stateFor(family.key).error" class="mt-2 text-xs text-destructive">{{ stateFor(family.key).error }}</p>

        <ul v-if="stateFor(family.key).files.length > 0" class="mt-2 space-y-1">
          <li
            v-for="(file, index) in stateFor(family.key).files"
            :key="`${file.name}-${index}`"
            class="flex items-center justify-between gap-2 rounded bg-muted/30 px-2 py-1 text-[11px]"
          >
            <span class="min-w-0 truncate text-foreground">{{ file.name }}</span>
            <button
              type="button"
              class="rounded px-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              @click="removePendingFile(family.key, index)"
            >
              Remover
            </button>
          </li>
        </ul>

        <ul class="mt-1.5 space-y-1">
          <li
            v-for="attachment in attachmentsByFamily(family.key)"
            :key="attachment.id"
            class="flex items-center justify-between gap-2 rounded bg-muted/20 px-2 py-1 text-[11px]"
          >
            <span class="min-w-0 truncate text-muted-foreground">{{ attachment.originalName }}</span>
            <div class="flex items-center gap-1">
              <a
                :href="attachmentViewUrl(projectId, attachment.id)"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded px-1 text-primary hover:bg-primary/10"
              >
                Ver
              </a>
              <button
                type="button"
                class="rounded px-1 text-destructive hover:bg-destructive/10"
                @click="removeExistingAttachment(attachment.id)"
              >
                Excluir
              </button>
            </div>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { CloudUpload } from 'lucide-vue-next';

import UIButton from '@client/components/ui/Button.vue';
import Input from '@client/components/ui/Input.vue';
import { attachmentViewUrl, removeAttachment, uploadAttachment } from '@client/services/api';
import type { ProjectAttachment } from '@client/types/api';

type FamilyDef = {
  key: string;
  name: string;
  requiresSigned: boolean;
};

type UploadState = {
  files: File[];
  note: string;
  syncing: boolean;
  error: string;
  signed: boolean;
  dragging: boolean;
};

const families: FamilyDef[] = [
  { key: 'procuracao', name: 'Procuração', requiresSigned: true },
  { key: 'trt', name: 'TRT', requiresSigned: true },
  { key: 'anexo_e', name: 'Anexo E', requiresSigned: true },
  { key: 'anexo_f', name: 'Anexo F', requiresSigned: false },
  { key: 'unifilar', name: 'Unifilar', requiresSigned: false },
  { key: 'outros', name: 'Outros', requiresSigned: false }
];

const props = defineProps<{
  projectId: string;
  attachments: ProjectAttachment[];
}>();

const emit = defineEmits<{
  changed: [];
}>();

const states = reactive<Record<string, UploadState>>({});
const fileInputRefs = reactive<Record<string, HTMLInputElement | null>>({});
const globalError = computed(() =>
  Object.values(states)
    .map((item) => item.error)
    .find((message) => message.trim().length > 0) ?? ''
);

function stateFor(familyKey: string): UploadState {
  if (!states[familyKey]) {
    states[familyKey] = {
      files: [],
      note: '',
      syncing: false,
      error: '',
      signed: false,
      dragging: false
    };
  }

  return states[familyKey];
}

function setFileInputRef(familyKey: string, element: unknown): void {
  fileInputRefs[familyKey] = element instanceof HTMLInputElement ? element : null;
}

function openFileDialog(familyKey: string): void {
  fileInputRefs[familyKey]?.click();
}

function onInputFileChange(familyKey: string, event: Event): void {
  const files = Array.from((event.target as HTMLInputElement).files ?? []);
  if (!files.length) return;
  stateFor(familyKey).files = files;
  stateFor(familyKey).error = '';
}

function onDragOver(familyKey: string): void {
  stateFor(familyKey).dragging = true;
}

function onDragLeave(familyKey: string): void {
  stateFor(familyKey).dragging = false;
}

function onDropFiles(familyKey: string, event: DragEvent): void {
  const state = stateFor(familyKey);
  state.dragging = false;
  const files = Array.from(event.dataTransfer?.files ?? []);
  if (!files.length) return;
  state.files = files;
  state.error = '';
}

function onNoteChange(familyKey: string, value: string): void {
  stateFor(familyKey).note = value;
}

function removePendingFile(familyKey: string, index: number): void {
  const state = stateFor(familyKey);
  state.files = state.files.filter((_, currentIndex) => currentIndex !== index);
}

function resolveFileType(familyKey: string, signed: boolean): 'rascunho' | 'assinado' | 'final' | 'apoio' {
  if (familyKey === 'procuracao' || familyKey === 'trt' || familyKey === 'anexo_e') {
    return signed ? 'assinado' : 'rascunho';
  }
  if (familyKey === 'anexo_f' || familyKey === 'unifilar') {
    return 'final';
  }
  return 'apoio';
}

async function saveFamily(familyKey: string): Promise<void> {
  const state = stateFor(familyKey);
  if (!state.files.length) return;

  state.syncing = true;
  state.error = '';

  try {
    const fileType = resolveFileType(familyKey, state.signed);
    for (const file of state.files) {
      await uploadAttachment({
        projectId: props.projectId,
        file,
        familyKey,
        attachmentCategory: `document_family_${familyKey}`,
        fileType,
        note: state.note || undefined
      });
    }

    state.files = [];
    state.note = '';
    emit('changed');
  } catch (error) {
    state.error = error instanceof Error ? error.message : 'Falha ao salvar anexo(s).';
  } finally {
    state.syncing = false;
  }
}

function attachmentsByFamily(familyKey: string): ProjectAttachment[] {
  return props.attachments.filter((item) => item.familyKey === familyKey);
}

async function removeExistingAttachment(attachmentId: string): Promise<void> {
  try {
    await removeAttachment(props.projectId, attachmentId);
    emit('changed');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao remover anexo.';
    for (const key of Object.keys(states)) {
      stateFor(key).error = message;
      break;
    }
  }
}
</script>
