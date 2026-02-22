<template>
  <section class="rounded-xl border border-border bg-card p-4 shadow-sm">
    <header class="mb-3">
      <h3 class="text-sm font-semibold text-foreground">Kanban</h3>
    </header>
    <div class="grid gap-3 md:grid-cols-2">
      <article
        v-for="column in columns"
        :key="column.key"
        class="rounded-lg border border-border bg-background p-2"
        @dragover.prevent
        @drop.prevent="onDrop(column.key)"
      >
        <header class="mb-2 flex items-center justify-between">
          <h3 class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ column.label }}</h3>
          <span class="rounded-full bg-muted px-2 py-0.5 text-[11px] text-foreground">{{ grouped[column.key].length }}</span>
        </header>

        <ul class="space-y-2">
          <li
            v-for="item in grouped[column.key]"
            :key="item.itemKey"
            draggable="true"
            class="rounded-md border border-border bg-card p-2"
            @dragstart="onDragStart(item.itemKey)"
          >
            <p class="text-xs font-medium text-foreground">{{ item.label }}</p>
            <p class="mt-1 text-[11px] text-muted-foreground">{{ formatDate(item.updatedAt) }}</p>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import type { ChecklistStatus, ProjectDetail } from '@client/types/api';
import { formatDateBr } from '@shared/date';

type BoardStatus = 'pending' | 'done';

const props = withDefaults(
  defineProps<{
    items: ProjectDetail['checklist'];
    editable?: boolean;
  }>(),
  {
    editable: true
  }
);

const emit = defineEmits<{
  changed: [payload: { itemKey: string; status: ChecklistStatus }];
}>();

const columns: Array<{ key: BoardStatus; label: string }> = [
  { key: 'pending', label: 'Pendente' },
  { key: 'done', label: 'Finalizado' }
];

const draggingItemKey = ref<string | null>(null);

const normalizedItems = computed(() =>
  props.items
    .filter((item) => item.itemKey !== 'pacote_tecnico_final')
    .map((item) => ({
      ...item,
      label: item.itemKey === 'parecer_concessionaria' ? 'Aprovado na Concessionária' : item.label,
      boardStatus: toBoardStatus(item.status)
    }))
);

const grouped = computed<Record<BoardStatus, Array<(typeof normalizedItems.value)[number]>>>(() => ({
  pending: normalizedItems.value.filter((item) => item.boardStatus === 'pending'),
  done: normalizedItems.value.filter((item) => item.boardStatus === 'done')
}));

function formatDate(value: string): string {
  return formatDateBr(value);
}

function toBoardStatus(status: ChecklistStatus): BoardStatus {
  if (status === 'done') return 'done';
  return 'pending';
}

function toChecklistStatus(status: BoardStatus): ChecklistStatus {
  if (status === 'done') return 'done';
  return 'pending';
}

function onDragStart(itemKey: string): void {
  if (!props.editable) return;
  draggingItemKey.value = itemKey;
}

function onDrop(targetStatus: BoardStatus): void {
  if (!props.editable) return;
  if (!draggingItemKey.value) return;

  emit('changed', {
    itemKey: draggingItemKey.value,
    status: toChecklistStatus(targetStatus)
  });
  draggingItemKey.value = null;
}
</script>
