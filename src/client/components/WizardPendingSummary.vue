<template>
  <aside class="rounded-xl border border-border bg-card p-4 shadow-sm">
    <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Pendências por etapa</p>
    <ol class="mt-3 space-y-2">
      <li
        v-for="step in orderedSteps"
        :key="step.key"
        class="flex items-center justify-between rounded-lg px-2 py-2 text-sm"
        :class="step.key === activeStepKey ? 'bg-primary/10 text-primary' : 'text-muted-foreground'"
      >
        <span class="truncate pr-2">{{ step.title }}</span>
        <span
          class="rounded-full px-2 py-0.5 text-xs font-semibold"
          :class="step.missingCount > 0 ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success'"
        >
          {{ step.missingCount > 0 ? `${step.missingCount} faltando` : 'OK' }}
        </span>
      </li>
    </ol>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { WizardStep } from '@client/types/api';

const props = defineProps<{
  steps: WizardStep[];
  activeStepKey: string;
}>();

const orderedSteps = computed(() => [...props.steps].sort((a, b) => a.orderIndex - b.orderIndex));
</script>
