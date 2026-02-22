<template>
  <section class="rounded-xl border border-border bg-card p-5 shadow-sm">
    <h3 class="text-sm font-semibold text-foreground">Observações</h3>

    <form class="mt-3 flex flex-col gap-2" @submit.prevent="submit">
      <Textarea v-model="newNote" placeholder="Registrar observação" />
      <UIButton class-name="self-start" type="submit" :disabled="!newNote.trim() || loading">
        {{ loading ? 'Salvando...' : 'Adicionar observação' }}
      </UIButton>
    </form>

    <ul class="mt-4 space-y-2">
      <li v-for="note in notes" :key="note.id" class="rounded-lg border border-border bg-background p-3">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span class="rounded-full bg-muted px-2 py-0.5">{{ note.noteType }}</span>
          <span>{{ formatDate(note.createdAt) }}</span>
        </div>
        <p class="mt-1 text-sm text-foreground">{{ note.note }}</p>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import UIButton from '@client/components/ui/Button.vue';
import Textarea from '@client/components/ui/Textarea.vue';
import { formatDateBr } from '@shared/date';

defineProps<{
  notes: {
    id: string;
    note: string;
    noteType: 'general' | 'status_change' | 'system';
    createdAt: string;
    createdBy: string;
  }[];
}>();

const emit = defineEmits<{
  create: [note: string];
}>();

const newNote = ref('');
const loading = ref(false);

function formatDate(dateIso: string): string {
  return formatDateBr(dateIso);
}

async function submit(): Promise<void> {
  if (!newNote.value.trim()) {
    return;
  }

  loading.value = true;
  emit('create', newNote.value.trim());
  newNote.value = '';
  loading.value = false;
}
</script>
