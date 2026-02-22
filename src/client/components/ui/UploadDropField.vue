<template>
  <article class="rounded-lg border border-border bg-background p-3">
    <div class="flex items-center gap-2 border-b border-border pb-2">
      <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted/45">
        <CloudUpload class="h-4 w-4 text-muted-foreground" />
      </span>
      <div class="min-w-0">
        <p class="text-xs font-semibold text-foreground">{{ label }}</p>
        <p class="text-[11px] text-muted-foreground">Selecione ou arraste arquivo(s)</p>
      </div>
    </div>

    <div
      class="mt-2 rounded-md border-2 border-dashed p-4 text-center transition"
      :class="dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/25'"
      role="button"
      tabindex="0"
      @click="openPicker"
      @keydown.enter.prevent="openPicker"
      @keydown.space.prevent="openPicker"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <CloudUpload class="mx-auto h-5 w-5 text-muted-foreground" />
      <p class="mt-1 text-xs font-medium text-foreground">
        {{ selectedFileNames.length > 0 ? `${selectedFileNames.length} arquivo(s)` : 'Arraste e solte aqui' }}
      </p>
      <p class="mt-0.5 text-[11px] text-muted-foreground">Ou clique para selecionar</p>
    </div>

    <input ref="inputRef" class="hidden" type="file" multiple @change="onInputChange" />

    <ul v-if="selectedFileNames.length > 0" class="mt-2 space-y-1">
      <li
        v-for="(fileName, index) in selectedFileNames"
        :key="`${fileName}-${index}`"
        class="flex items-center justify-between gap-2 rounded bg-muted/30 px-2 py-1 text-[11px]"
      >
        <span class="min-w-0 truncate text-foreground">{{ fileName }}</span>
        <button
          type="button"
          class="shrink-0 rounded px-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          @click="$emit('remove-file', index)"
        >
          Remover
        </button>
      </li>
    </ul>
  </article>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { CloudUpload } from 'lucide-vue-next';

const props = defineProps<{
  label: string;
  selectedFileNames: string[];
}>();

const emit = defineEmits<{
  'select-files': [files: File[]];
  'remove-file': [index: number];
}>();

const inputRef = ref<HTMLInputElement | null>(null);
const dragging = ref(false);

function openPicker(): void {
  inputRef.value?.click();
}

function onInputChange(event: Event): void {
  const files = Array.from((event.target as HTMLInputElement).files ?? []);
  if (!files.length) return;
  emit('select-files', files);
}

function onDragOver(): void {
  dragging.value = true;
}

function onDragLeave(): void {
  dragging.value = false;
}

function onDrop(event: DragEvent): void {
  dragging.value = false;
  const files = Array.from(event.dataTransfer?.files ?? []);
  if (!files.length) return;
  emit('select-files', files);
}
</script>
