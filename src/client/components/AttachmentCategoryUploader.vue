<template>
  <article class="rounded-xl border border-border bg-background p-4">
    <div class="flex items-start gap-3 border-b border-border pb-3">
      <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-muted/45">
        <CloudUpload class="h-5 w-5 text-muted-foreground" />
      </span>
      <div class="min-w-0">
        <p class="text-sm font-semibold text-foreground">{{ label }}</p>
        <p class="text-xs text-muted-foreground">Selecione ou arraste o arquivo</p>
      </div>
    </div>

    <div
      class="mt-4 rounded-xl border-2 border-dashed p-5 text-center transition"
      :class="isDragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/25'"
      role="button"
      tabindex="0"
      @click="openFileDialog"
      @keydown.enter.prevent="openFileDialog"
      @keydown.space.prevent="openFileDialog"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <CloudUpload class="mx-auto h-7 w-7 text-muted-foreground" />
      <p class="mt-3 text-sm font-semibold text-foreground">
        {{ selectedFileNames.length > 0 ? `${selectedFileNames.length} arquivo(s) pendente(s)` : 'Arraste e solte aqui' }}
      </p>
      <p class="mt-1 text-xs text-muted-foreground">
        {{ selectedNamesSummary }}
      </p>
    </div>

    <input ref="fileInputRef" class="hidden" type="file" multiple @change="onInputFileChange" />

    <div class="mt-3 space-y-2">
      <Input :model-value="note" placeholder="Observação (opcional)" @update:model-value="$emit('update:note', $event)" />
    </div>

    <p v-if="syncing" class="mt-2 text-xs text-muted-foreground">Sincronizando anexos...</p>
    <p v-if="errorMessage" class="text-xs text-destructive">{{ errorMessage }}</p>

    <div v-if="selectedFileNames.length > 0" class="mt-3 space-y-1">
      <p class="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Pendentes</p>
      <ul class="space-y-1">
        <li v-for="(name, index) in selectedFileNames" :key="`selected-${name}-${index}`" class="flex items-center justify-between gap-2 rounded-md bg-muted/35 px-2 py-1.5 text-xs">
          <span class="min-w-0 truncate text-foreground">{{ name }}</span>
          <button type="button" class="shrink-0 rounded px-1 text-muted-foreground hover:bg-muted hover:text-foreground" @click="$emit('remove-selected-file', index)">
            Remover
          </button>
        </li>
      </ul>
    </div>

    <div v-if="attachments.length > 0" class="mt-3 space-y-1">
      <p class="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Arquivos anexados</p>
      <ul class="space-y-1">
        <li
          v-for="attachment in attachments"
          :key="attachment.id"
          class="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs"
          :class="pendingDeleteAttachmentIds.includes(attachment.id) ? 'bg-destructive/10 text-destructive' : 'bg-muted/25 text-muted-foreground'"
        >
          <span class="min-w-0 truncate">{{ attachment.originalName }}</span>
          <button
            type="button"
            class="shrink-0 rounded px-1 hover:bg-muted hover:text-foreground"
            @click="$emit('toggle-delete-attachment', attachment.id)"
          >
            {{ pendingDeleteAttachmentIds.includes(attachment.id) ? 'Desfazer' : 'Remover' }}
          </button>
        </li>
      </ul>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { CloudUpload } from 'lucide-vue-next';

import Input from '@client/components/ui/Input.vue';
import type { ProjectAttachment } from '@client/types/api';

const emit = defineEmits<{
  'select-files': [files: File[]];
  'remove-selected-file': [index: number];
  'toggle-delete-attachment': [attachmentId: string];
  'update:note': [value: string];
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const props = defineProps<{
  label: string;
  note: string;
  selectedFileNames: string[];
  pendingDeleteAttachmentIds: string[];
  syncing: boolean;
  errorMessage: string;
  attachments: ProjectAttachment[];
}>();

const selectedNamesSummary = computed(() => {
  if (!props.selectedFileNames.length) {
    return 'Ou clique para selecionar do dispositivo';
  }

  if (props.selectedFileNames.length === 1) {
    return props.selectedFileNames[0] ?? '';
  }

  const preview = props.selectedFileNames.slice(0, 2).join(' • ');
  const remaining = props.selectedFileNames.length - 2;
  return remaining > 0 ? `${preview} • +${remaining}` : preview;
});

function openFileDialog(): void {
  fileInputRef.value?.click();
}

function onInputFileChange(event: Event): void {
  const files = Array.from((event.target as HTMLInputElement).files ?? []);
  emit('select-files', files);
}

function onDragOver(): void {
  isDragging.value = true;
}

function onDragLeave(): void {
  isDragging.value = false;
}

function onDrop(event: DragEvent): void {
  isDragging.value = false;
  const files = Array.from(event.dataTransfer?.files ?? []);
  emit('select-files', files);
}
</script>
