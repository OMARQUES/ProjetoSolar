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

const classes = computed(() => cn('p-5 pt-0', props.className));
</script>
