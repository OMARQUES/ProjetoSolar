import { createRouter, createWebHistory } from 'vue-router';

import ProjectDetailView from './views/ProjectDetailView.vue';
import ProjectListView from './views/ProjectListView.vue';
import NewProjectView from './views/NewProjectView.vue';
import ProjectWizardView from './views/ProjectWizardView.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'project-list',
      component: ProjectListView
    },
    {
      path: '/projects/:id',
      name: 'project-detail',
      component: ProjectDetailView
    },
    {
      path: '/projects/:id/wizard',
      name: 'project-wizard',
      component: ProjectWizardView
    },
    {
      path: '/projetos/novo',
      name: 'project-new',
      component: NewProjectView
    }
  ]
});
