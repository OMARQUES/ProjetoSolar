<template>
  <label class="block space-y-1.5">
    <div class="flex items-center gap-2">
      <span class="text-sm font-medium text-foreground">{{ field.label }}</span>
      <Badge v-if="field.isCritical" variant="warning">Crítico</Badge>
    </div>

    <template v-if="field.type === 'textarea'">
      <Textarea
        :model-value="textValue"
        :disabled="disabled"
        :placeholder="field.placeholder ?? ''"
        @update:model-value="emitRaw"
      />
    </template>

    <template v-else-if="field.type === 'select'">
      <div class="flex items-center gap-2">
        <Select
          :model-value="stringValue"
          :disabled="disabled"
          @update:model-value="emitRaw"
        >
          <option value="">Selecione</option>
          <option v-for="option in options" :key="option.id" :value="option.id">{{ option.name }}</option>
        </Select>
        <UIButton type="button" variant="outline" size="icon" :disabled="disabled" @click="$emit('addCatalog', field.catalogType)">
          +
        </UIButton>
      </div>
    </template>

    <template v-else-if="field.type === 'checkbox'">
      <label class="flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground">
        <input
          type="checkbox"
          :checked="Boolean(modelValue)"
          :disabled="disabled"
          @change="emitRaw(($event.target as HTMLInputElement).checked)"
        />
        <span>Ativar</span>
      </label>
    </template>

    <template v-else>
      <Input
        :type="inputType"
        :model-value="stringValue"
        :disabled="disabled"
        :placeholder="field.placeholder ?? ''"
        @update:model-value="onInput"
      />
    </template>

    <p v-if="field.helperText" class="text-xs text-muted-foreground">{{ field.helperText }}</p>
  </label>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import Badge from '@client/components/ui/Badge.vue';
import UIButton from '@client/components/ui/Button.vue';
import Input from '@client/components/ui/Input.vue';
import Select from '@client/components/ui/Select.vue';
import Textarea from '@client/components/ui/Textarea.vue';
import type { CatalogItem, WizardField } from '@client/types/api';

const props = defineProps<{
  field: WizardField;
  modelValue: unknown;
  catalogs: Record<string, CatalogItem[]>;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: unknown];
  addCatalog: [catalogType: string | null];
}>();

const inputType = computed(() => {
  if (props.field.type === 'email') {
    return 'email';
  }

  if (props.field.type === 'date') {
    return 'date';
  }

  if (props.field.type === 'number' || props.field.type === 'currency') {
    return 'number';
  }

  return 'text';
});

const stringValue = computed(() => (props.modelValue === null || props.modelValue === undefined ? '' : String(props.modelValue)));
const textValue = computed(() => (props.modelValue === null || props.modelValue === undefined ? '' : String(props.modelValue)));

const options = computed(() => {
  if (!props.field.catalogType) {
    return [];
  }

  return props.catalogs[props.field.catalogType] ?? [];
});

function emitRaw(value: unknown): void {
  emit('update:modelValue', value);
}

function onInput(value: string): void {
  if (props.field.type === 'number' || props.field.type === 'currency') {
    if (value === '') {
      emitRaw(null);
      return;
    }

    emitRaw(Number(value));
    return;
  }

  emitRaw(value);
}
</script>
