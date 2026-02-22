<template>
  <div class="space-y-2 rounded-xl border border-border bg-muted/55 p-3">
    <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Seleção no mapa (simplificada)</p>
    <div class="relative h-36 cursor-crosshair overflow-hidden rounded-lg border border-border bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-100" @click="pick">
      <div class="absolute inset-0 opacity-25 [background-image:linear-gradient(to_right,#94a3b8_1px,transparent_1px),linear-gradient(to_bottom,#94a3b8_1px,transparent_1px)] [background-size:32px_32px]" />
      <div v-if="marker" class="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-destructive ring-2 ring-white" :style="{ left: `${marker.x}%`, top: `${marker.y}%` }" />
    </div>
    <p class="text-xs text-muted-foreground">Clique no quadro para preencher latitude/longitude em decimal. Ajuste manual depois se necessário.</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  latitude: number | null;
  longitude: number | null;
}>();

const emit = defineEmits<{
  picked: [payload: { latitude: number; longitude: number }];
}>();

const marker = computed(() => {
  if (props.latitude === null || props.longitude === null) {
    return null;
  }

  const x = ((props.longitude + 180) / 360) * 100;
  const y = ((90 - props.latitude) / 180) * 100;

  return {
    x: Math.min(100, Math.max(0, x)),
    y: Math.min(100, Math.max(0, y))
  };
});

function pick(event: MouseEvent): void {
  const target = event.currentTarget as HTMLDivElement;
  const rect = target.getBoundingClientRect();

  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;

  const longitude = Number((x * 360 - 180).toFixed(6));
  const latitude = Number((90 - y * 180).toFixed(6));

  emit('picked', {
    latitude,
    longitude
  });
}
</script>
