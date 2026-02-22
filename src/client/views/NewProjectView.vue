<template>
  <section class="mx-auto w-full max-w-5xl space-y-4 page-enter">
    <article class="rounded-xl border border-border bg-card p-6 shadow-sm">
      <header class="space-y-2">
        <h1 class="text-lg font-semibold text-foreground">Cadastro do Projeto</h1>
        <p class="text-sm text-muted-foreground">
          Preparando estrutura inicial do projeto...
        </p>
      </header>

      <div class="mt-4 h-2 rounded-full bg-muted">
        <div class="h-full w-1/3 animate-pulse rounded-full bg-primary/60" />
      </div>
    </article>

    <article class="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
      <p v-if="!errorMessage">Criando no banco e abrindo o wizard em seguida.</p>
      <p v-if="pendingName" class="mt-1 text-xs text-muted-foreground">Projeto: {{ pendingName }}</p>
    <div v-else class="space-y-3">
      <p class="text-destructive">{{ errorMessage }}</p>
      <RouterLink to="/">
        <UIButton variant="outline">Voltar para lista</UIButton>
      </RouterLink>
    </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';

import UIButton from '@client/components/ui/Button.vue';
import { createProject } from '@client/services/api';

const route = useRoute();
const router = useRouter();
const errorMessage = ref('');
const pendingName = ref('');

onMounted(async () => {
  pendingName.value = typeof route.query.name === 'string' ? route.query.name.trim() : '';

  try {
    const detail = await createProject({
      name: pendingName.value || undefined
    });
    await router.replace(`/projects/${detail.project.id}/wizard`);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao criar projeto.';
  }
});
</script>
