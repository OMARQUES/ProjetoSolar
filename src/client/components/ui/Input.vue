<template>
  <input
    :type="type"
    :value="modelValue === null || modelValue === undefined ? '' : modelValue"
    :class="classes"
    v-bind="$attrs"
    @input="onInput"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { cn } from '@client/lib/utils';

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | null;
    type?: string;
    invalid?: boolean;
    className?: string;
  }>(),
  {
    modelValue: '',
    type: 'text',
    invalid: false,
    className: ''
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const classes = computed(() =>
  cn(
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
    props.invalid ? 'border-destructive focus-visible:ring-destructive' : '',
    props.className
  )
);

function onInput(event: Event): void {
  emit('update:modelValue', (event.target as HTMLInputElement).value);
}
</script>
