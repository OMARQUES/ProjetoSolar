<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      @click.self="emit('close')"
    >
      <section
        class="w-full max-w-lg rounded-xl border border-border bg-card shadow-card"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <header class="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 class="text-sm font-semibold text-foreground">{{ title }}</h3>
          <button
            type="button"
            class="rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            @click="emit('close')"
            aria-label="Fechar modal"
          >
            x
          </button>
        </header>
        <div class="p-4">
          <slot />
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{
  open: boolean;
  title: string;
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>
