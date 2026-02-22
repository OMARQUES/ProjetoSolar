<template>
  <div class="min-h-screen page-enter">
    <header class="border-b border-white/65 bg-white/80 backdrop-blur">
      <div class="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <RouterLink to="/" class="text-base font-semibold tracking-tight text-foreground">Operação Solar</RouterLink>
        <nav class="flex items-center gap-2 text-sm text-muted-foreground">
          <RouterLink to="/" class="rounded-md px-3 py-1.5 hover:bg-muted hover:text-foreground">Projetos</RouterLink>
        </nav>
      </div>
    </header>
    <main class="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
</script>
