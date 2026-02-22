<template>
  <Badge :variant="variant" class-name="whitespace-nowrap">
    {{ status }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import Badge from '@client/components/ui/Badge.vue';

const props = defineProps<{
  status: string;
}>();

const variant = computed(() => {
  if (props.status === 'Finalizado' || props.status === 'Vistoria Aprovada') {
    return 'success';
  }

  if (props.status.includes('Pendência') || props.status === 'Cancelado') {
    return 'danger';
  }

  if (props.status.includes('Aguardando')) {
    return 'warning';
  }

  return 'secondary';
});
</script>
