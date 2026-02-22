<template>
  <div class="space-y-2 rounded-xl border border-border bg-muted/55 p-3">
    <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mapa e busca de localização</p>

    <div class="grid gap-2 sm:grid-cols-[1fr_auto]">
      <input
        v-model="searchQuery"
        class="input-base"
        type="text"
        placeholder="Buscar cidade, bairro ou endereço"
        @keydown.enter.prevent="searchLocation"
      />
      <UIButton variant="outline" size="sm" :disabled="searching" @click="searchLocation">
        {{ searching ? 'Buscando...' : 'Buscar' }}
      </UIButton>
    </div>

    <div ref="mapEl" class="h-[26rem] w-full rounded-lg border border-border sm:h-[30rem]" />

    <p v-if="mapError" class="text-xs text-destructive">{{ mapError }}</p>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import L from 'leaflet';

import UIButton from '@client/components/ui/Button.vue';

const props = defineProps<{
  latitude: number | null;
  longitude: number | null;
}>();

const emit = defineEmits<{
  picked: [payload: { latitude: number; longitude: number }];
}>();

const mapEl = ref<HTMLDivElement | null>(null);
const searchQuery = ref('');
const searching = ref(false);
const mapError = ref('');

let map: L.Map | null = null;
let marker: L.Marker | null = null;

type NominatimResult = {
  lat: string;
  lon: string;
  display_name?: string;
  class?: string;
  type?: string;
  importance?: number;
  address?: {
    country_code?: string;
  };
};

function roundCoordinate(value: number): number {
  return Number(value.toFixed(6));
}

function emitPicked(latitude: number, longitude: number): void {
  emit('picked', {
    latitude: roundCoordinate(latitude),
    longitude: roundCoordinate(longitude)
  });
}

function updateMarker(latitude: number, longitude: number, shouldPan = true): void {
  if (!map) {
    return;
  }

  const position: L.LatLngExpression = [latitude, longitude];

  if (!marker) {
    marker = L.marker(position, { draggable: true }).addTo(map);
    marker.on('dragend', () => {
      const point = marker?.getLatLng();
      if (!point) {
        return;
      }
      emitPicked(point.lat, point.lng);
    });
  } else {
    marker.setLatLng(position);
  }

  if (shouldPan) {
    map.panTo(position);
  }
}

function initializeMap(): void {
  if (map || !mapEl.value) {
    return;
  }

  const initialLat = props.latitude ?? -14.235;
  const initialLng = props.longitude ?? -51.9253;

  map = L.map(mapEl.value, {
    zoomControl: true,
    zoomSnap: 0.25,
    zoomDelta: 0.25,
    wheelPxPerZoomLevel: 180
  }).setView([initialLat, initialLng], props.latitude !== null && props.longitude !== null ? 16 : 4);

  // Satellite base layer.
  L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
    maxZoom: 20,
    attribution: 'Google Maps'
  }).addTo(map);

  // Hybrid overlay (street and place labels).
  L.tileLayer('https://mt1.google.com/vt/lyrs=h&x={x}&y={y}&z={z}', {
    maxZoom: 20,
    attribution: 'Google Maps'
  }).addTo(map);

  updateMarker(initialLat, initialLng, false);

  map.on('click', (event: L.LeafletMouseEvent) => {
    const lat = event.latlng.lat;
    const lng = event.latlng.lng;
    updateMarker(lat, lng, true);
    emitPicked(lat, lng);
  });

  window.setTimeout(() => {
    map?.invalidateSize();
  }, 50);
}

function scoreNominatimResult(result: NominatimResult, normalizedQuery: string): number {
  const type = (result.type ?? '').toLowerCase();
  const klass = (result.class ?? '').toLowerCase();
  const displayName = (result.display_name ?? '').toLowerCase();
  const importance = typeof result.importance === 'number' ? result.importance : 0;

  let score = importance;

  if (result.address?.country_code === 'br') {
    score += 2;
  }

  if (displayName.includes(normalizedQuery)) {
    score += 1.5;
  }

  if (['city', 'town', 'municipality', 'administrative', 'village'].includes(type)) {
    score += 3;
  }

  if (klass === 'boundary' || klass === 'place') {
    score += 1;
  }

  if (['farm', 'allotments', 'hamlet'].includes(type)) {
    score -= 2;
  }

  return score;
}

async function searchWithNominatim(query: string): Promise<{ lat: number; lng: number }> {
  const normalizedQuery = query.toLowerCase().trim();
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=8&addressdetails=1&accept-language=pt-BR&countrycodes=br&q=${encodeURIComponent(`${query}, Brasil`)}`;
  const response = await fetch(url, {
    headers: {
      accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error('Não foi possível buscar o endereço.');
  }

  const data = (await response.json()) as NominatimResult[];
  if (!data[0]) {
    throw new Error('Nenhum resultado encontrado para essa busca.');
  }

  const sorted = [...data].sort((a, b) => scoreNominatimResult(b, normalizedQuery) - scoreNominatimResult(a, normalizedQuery));
  const best = sorted[0] ?? data[0];

  const lat = Number(best?.lat);
  const lng = Number(best?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error('Resultado de localização inválido.');
  }

  return { lat, lng };
}

async function searchLocation(): Promise<void> {
  const query = searchQuery.value.trim();
  if (!query) {
    return;
  }

  mapError.value = '';
  searching.value = true;

  try {
    const result = await searchWithNominatim(query);
    updateMarker(result.lat, result.lng, true);
    map?.setZoom(16);
    emitPicked(result.lat, result.lng);
  } catch (error) {
    mapError.value = error instanceof Error ? error.message : 'Falha ao buscar localização.';
  } finally {
    searching.value = false;
  }
}

watch(
  () => [props.latitude, props.longitude],
  ([latitude, longitude]) => {
    if (typeof latitude === 'number' && typeof longitude === 'number') {
      updateMarker(latitude, longitude, false);
    }
  }
);

onMounted(() => {
  initializeMap();
});

onBeforeUnmount(() => {
  if (map) {
    map.off();
    map.remove();
    map = null;
  }
  marker = null;
});
</script>

<style scoped>
:global(.leaflet-container) {
  outline: none;
  user-select: none;
  cursor: grab;
  z-index: 0;
}

:global(.leaflet-container.leaflet-dragging) {
  cursor: grabbing;
}

:global(.leaflet-interactive) {
  cursor: pointer;
}

:global(.leaflet-interactive:focus) {
  outline: none;
}
</style>
