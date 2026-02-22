<template>
  <h3 :class="classes">
    <slot />
  </h3>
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

const classes = computed(() => cn('text-base font-semibold tracking-tight', props.className));
</script>
