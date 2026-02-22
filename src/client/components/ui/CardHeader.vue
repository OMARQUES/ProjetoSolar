<template>
  <div :class="classes">
    <slot />
  </div>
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

const classes = computed(() => cn('flex flex-col gap-1.5 p-5', props.className));
</script>
