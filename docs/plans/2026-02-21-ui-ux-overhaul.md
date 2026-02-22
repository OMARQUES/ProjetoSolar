# UI UX Overhaul Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Revisar toda a interface do MVP para UX moderna, limpa e responsiva, removendo overflow horizontal e simplificando o wizard para contexto anterior/atual/próxima etapa.

**Architecture:** Aplicar um design system inspirado em shadcn (tokens semânticos + primitives `ui/*`) adaptado para Vue 3. Refatorar telas para layout responsivo com componentes reutilizáveis e reduzir complexidade visual do wizard via janela de navegação de etapas e painel de pendências opcional.

**Tech Stack:** Vue 3, TypeScript, Tailwind CSS, class-variance-authority, clsx, tailwind-merge, Vitest.

---

### Task 1: TDD para navegação do wizard

**Files:**
- Create: `src/client/composables/__tests__/step-window.test.ts`
- Create: `src/client/composables/step-window.ts`

**Step 1: Write the failing test**
- Criar testes para função que retorna somente etapa anterior/atual/próxima.

**Step 2: Run test to verify it fails**
- Run: `npm run test -- src/client/composables/__tests__/step-window.test.ts`
- Expected: FAIL por módulo ausente.

**Step 3: Write minimal implementation**
- Implementar `getStepWindow` com tipagem forte.

**Step 4: Run test to verify it passes**
- Run: `npm run test -- src/client/composables/__tests__/step-window.test.ts`
- Expected: PASS.

**Step 5: Commit**
- `feat: add wizard step window logic`

### Task 2: Design system estilo shadcn para Vue

**Files:**
- Create: `src/client/lib/utils.ts`
- Create: `src/client/components/ui/Button.vue`
- Create: `src/client/components/ui/Badge.vue`
- Create: `src/client/components/ui/Card.vue`
- Create: `src/client/components/ui/CardHeader.vue`
- Create: `src/client/components/ui/CardTitle.vue`
- Create: `src/client/components/ui/CardDescription.vue`
- Create: `src/client/components/ui/CardContent.vue`
- Create: `src/client/components/ui/Input.vue`
- Create: `src/client/components/ui/Textarea.vue`
- Create: `src/client/components/ui/Select.vue`
- Modify: `src/client/style.css`
- Modify: `package.json`

**Step 1: Write the failing test**
- Validar render de botão com variação de estilo.

**Step 2: Run test to verify it fails**
- Run: `npm run test -- src/client/components/__tests__/ui-button.test.ts`
- Expected: FAIL com componente ausente.

**Step 3: Write minimal implementation**
- Implementar primitives e tokens visuais.

**Step 4: Run test to verify it passes**
- Run: `npm run test -- src/client/components/__tests__/ui-button.test.ts`
- Expected: PASS.

**Step 5: Commit**
- `feat: add shadcn-inspired vue ui primitives`

### Task 3: Refactor completo das views e componentes operacionais

**Files:**
- Modify: `src/client/App.vue`
- Modify: `src/client/views/ProjectListView.vue`
- Modify: `src/client/views/ProjectWizardView.vue`
- Modify: `src/client/views/ProjectDetailView.vue`
- Modify: `src/client/components/WizardFieldInput.vue`
- Modify: `src/client/components/ChecklistBar.vue`
- Modify: `src/client/components/AttachmentsManager.vue`
- Modify: `src/client/components/NoteTimeline.vue`
- Modify: `src/client/components/StatusBadge.vue`
- Modify: `src/client/components/WizardPendingSummary.vue`

**Step 1: Write the failing test**
- Testar que wizard renderiza apenas janela de contexto de 3 etapas.

**Step 2: Run test to verify it fails**
- Run: `npm run test -- src/client/components/__tests__/wizard-step-context.test.ts`
- Expected: FAIL por UI antiga.

**Step 3: Write minimal implementation**
- Aplicar nova navegação, painel de pendências colapsável e layouts responsivos sem overflow.

**Step 4: Run test to verify it passes**
- Run: `npm run test -- src/client/components/__tests__/wizard-step-context.test.ts`
- Expected: PASS.

**Step 5: Commit**
- `feat: redesign ux flow across list wizard and detail`

### Task 4: Verificação final, docs e security review

**Files:**
- Modify: `README.md` (se necessário, seção UI)

**Step 1: Run full verification**
- Run: `npm run test && npm run typecheck && npm run build`
- Expected: PASS.

**Step 2: Security review**
- Run: `npm audit`, secret scan e varredura de padrões perigosos.

**Step 3: Commit**
- `chore: verify ui overhaul with tests and security checks`
