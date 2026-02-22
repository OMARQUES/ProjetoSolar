<template>
  <p :class="classes">
    <slot />
  </p>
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

const classes = computed(() => cn('text-sm text-muted-foreground', props.className));
</script>
