<template>
  <section class="space-y-5 page-enter">
    <div class="flex justify-end">
      <UIButton @click="openCreateModal">Novo Projeto</UIButton>
    </div>

    <p v-if="errorMessage" class="text-sm text-destructive">{{ errorMessage }}</p>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="(project, index) in projects"
        :key="project.id"
        class="stagger-item flex h-full min-h-[230px] flex-col rounded-xl border border-border bg-card p-4 shadow-sm"
        :style="{ animationDelay: `${index * 40}ms` }"
      >
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <h2 class="truncate text-sm font-semibold text-foreground">{{ project.name }}</h2>
            <p class="text-xs text-muted-foreground">Atualizado em {{ formatDate(project.updatedAt) }}</p>
          </div>
          <StatusBadge :status="project.mainStatus" />
        </div>

        <p class="mt-3 min-h-[44px] rounded-md bg-warning/12 px-3 py-2 text-xs text-warning">
          {{ project.mainPendingAlert }}
        </p>

        <div class="mt-4 flex items-center justify-between rounded-md border border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          <span>Etapas</span>
          <span class="font-semibold text-foreground">{{ formatStepProgress(project) }}</span>
        </div>

        <div class="mt-auto pt-4 flex flex-wrap gap-2">
          <RouterLink :to="`/projects/${project.id}/wizard`">
            <UIButton variant="outline" size="sm">Cadastro</UIButton>
          </RouterLink>
          <RouterLink :to="`/projects/${project.id}`">
            <UIButton size="sm">Operação</UIButton>
          </RouterLink>
        </div>
      </article>

      <article
        v-if="projects.length === 0"
        class="rounded-xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground"
      >
        Nenhum projeto cadastrado. Crie o primeiro projeto para iniciar o fluxo operacional.
      </article>
    </div>

    <Modal :open="showCreateModal" title="Novo Projeto" @close="closeCreateModal">
      <form class="space-y-3" @submit.prevent="createFromModal">
        <label class="block space-y-1">
          <span class="text-sm font-medium text-foreground">Nome do projeto</span>
          <Input
            v-model="newProjectName"
            placeholder="Ex.: UFV Residencial - João Silva"
            maxlength="200"
            required
            autofocus
          />
        </label>
        <div class="flex justify-end gap-2">
          <UIButton type="button" variant="outline" @click="closeCreateModal">Cancelar</UIButton>
          <UIButton type="submit">Continuar</UIButton>
        </div>
      </form>
    </Modal>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';

import StatusBadge from '@client/components/StatusBadge.vue';
import UIButton from '@client/components/ui/Button.vue';
import Input from '@client/components/ui/Input.vue';
import Modal from '@client/components/ui/Modal.vue';
import { listProjects } from '@client/services/api';
import type { ProjectListItem } from '@client/types/api';
import { formatDateBr } from '@shared/date';

const router = useRouter();

const projects = ref<ProjectListItem[]>([]);
const errorMessage = ref('');
const showCreateModal = ref(false);
const newProjectName = ref('');
const WIZARD_TOTAL_STEPS = 5;

function formatDate(value: string): string {
  return formatDateBr(value);
}

function formatStepProgress(project: ProjectListItem): string {
  if (project.isSubmitted) {
    return `${WIZARD_TOTAL_STEPS}/${WIZARD_TOTAL_STEPS}`;
  }

  if (project.checklistTotalCount <= 0) {
    return `0/${WIZARD_TOTAL_STEPS}`;
  }

  const ratio = project.checklistDoneCount / project.checklistTotalCount;
  const normalizedDone = Math.round(Math.min(1, Math.max(0, ratio)) * WIZARD_TOTAL_STEPS);
  return `${normalizedDone}/${WIZARD_TOTAL_STEPS}`;
}

async function loadProjects(): Promise<void> {
  errorMessage.value = '';
  try {
    projects.value = await listProjects();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao listar projetos.';
  }
}

function openCreateModal(): void {
  showCreateModal.value = true;
  newProjectName.value = '';
}

function closeCreateModal(): void {
  showCreateModal.value = false;
}

async function createFromModal(): Promise<void> {
  const name = newProjectName.value.trim();
  if (!name) {
    return;
  }

  closeCreateModal();
  await router.push({
    path: '/projetos/novo',
    query: { name }
  });
}

onMounted(loadProjects);
</script>
