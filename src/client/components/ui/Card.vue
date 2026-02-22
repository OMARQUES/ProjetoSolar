<template>
  <article :class="classes">
    <slot />
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { cn } from '@client/lib/utils';

const props = withDefaults(
  defineProps<{
    className?: string;
  }>(),
  {
    className: ''
  }
);

const classes = computed(() => cn('rounded-xl border border-border bg-card text-card-foreground shadow-sm', props.className));
</script>
