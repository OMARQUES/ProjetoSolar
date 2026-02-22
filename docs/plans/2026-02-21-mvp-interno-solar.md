# MVP Interno Solar Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Entregar um MVP interno funcional para cadastro e operação de projetos solares com wizard linear, persistência D1, anexos em R2, checklist paralelo, status principal e timeline.

**Architecture:** Monorepo TypeScript com frontend Vue 3 (Vite + Tailwind) e backend Hono (Cloudflare Worker). O backend expõe APIs REST e engine de regras de pendências/mapeamento desacoplada. D1 mantém modelo relacional orientado a schema de etapas/campos para evolução futura para fluxo dinâmico.

**Tech Stack:** Vue 3 + Vite + TypeScript + Tailwind CSS, Hono, Cloudflare Worker, D1, R2, Vitest.

---

### Task 1: Bootstrap do projeto

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `wrangler.toml`
- Create: `index.html`
- Create: `postcss.config.cjs`
- Create: `tailwind.config.ts`

**Step 1: Write the failing test**
- Criar teste de smoke para utilitário compartilhado inexistente.

**Step 2: Run test to verify it fails**
- Run: `npm run test -- src/shared/__tests__/smoke.test.ts`
- Expected: falha por módulo ausente.

**Step 3: Write minimal implementation**
- Criar utilitário compartilhado mínimo para inicializar suíte e estrutura.

**Step 4: Run test to verify it passes**
- Run: `npm run test -- src/shared/__tests__/smoke.test.ts`
- Expected: PASS.

**Step 5: Commit**
- `feat: bootstrap stack full cloudflare`

### Task 2: Modelagem D1 e seeds

**Files:**
- Create: `migrations/0001_init.sql`
- Create: `src/server/db/schema.ts`
- Create: `src/server/db/seed.ts`
- Test: `src/server/services/__tests__/pending-engine.test.ts`

**Step 1: Write the failing test**
- Testar cálculo de pendência principal e retorno de status para `Em Preparação Técnica` quando dado-base muda pós-assinatura.

**Step 2: Run test to verify it fails**
- Run: `npm run test -- src/server/services/__tests__/pending-engine.test.ts`
- Expected: FAIL com função não encontrada.

**Step 3: Write minimal implementation**
- Implementar engine de pendência, regras de mapeamento e schema SQL com tabelas do MVP.

**Step 4: Run test to verify it passes**
- Run: `npm run test -- src/server/services/__tests__/pending-engine.test.ts`
- Expected: PASS.

**Step 5: Commit**
- `feat: add d1 schema and domain rule engine`

### Task 3: API Hono

**Files:**
- Create: `src/server/app.ts`
- Create: `src/server/routes/projects.ts`
- Create: `src/server/routes/catalogs.ts`
- Create: `src/server/routes/attachments.ts`
- Create: `src/server/validation/*.ts`
- Create: `src/server/services/*.ts`
- Test: `src/server/routes/__tests__/api-projects.test.ts`

**Step 1: Write the failing test**
- Testar criação parcial de projeto e atualização de status/checklist sem bloqueio.

**Step 2: Run test to verify it fails**
- Run: `npm run test -- src/server/routes/__tests__/api-projects.test.ts`
- Expected: FAIL por rotas ausentes.

**Step 3: Write minimal implementation**
- Implementar endpoints mínimos do escopo + upload em R2 com metadados e auditoria.

**Step 4: Run test to verify it passes**
- Run: `npm run test -- src/server/routes/__tests__/api-projects.test.ts`
- Expected: PASS.

**Step 5: Commit**
- `feat: implement hono api for mvp flow`

### Task 4: Frontend Vue (Lista, Detalhe, Wizard)

**Files:**
- Create: `src/client/main.ts`
- Create: `src/client/App.vue`
- Create: `src/client/router.ts`
- Create: `src/client/views/*.vue`
- Create: `src/client/components/**/*.vue`
- Create: `src/client/composables/*.ts`
- Create: `src/client/types/*.ts`
- Test: `src/client/components/__tests__/wizard-pending-summary.test.ts`

**Step 1: Write the failing test**
- Testar resumo lateral de pendências e lógica de progresso de checklist.

**Step 2: Run test to verify it fails**
- Run: `npm run test -- src/client/components/__tests__/wizard-pending-summary.test.ts`
- Expected: FAIL com componente inexistente.

**Step 3: Write minimal implementation**
- Implementar UX operacional: wizard linear com autosave, lista com status/pendência/progresso, detalhe com checklist horizontal, timeline, anexos e edição de status.

**Step 4: Run test to verify it passes**
- Run: `npm run test -- src/client/components/__tests__/wizard-pending-summary.test.ts`
- Expected: PASS.

**Step 5: Commit**
- `feat: build vue operational mvp screens`

### Task 5: Qualidade, documentação e hardening

**Files:**
- Create: `README.md`
- Create: `src/server/lib/logger.ts`
- Create: `src/server/lib/audit.ts`
- Modify: `wrangler.toml`
- Test: `npm run test` / `npm run build`

**Step 1: Write the failing test**
- Testar audit event em mudança crítica de status.

**Step 2: Run test to verify it fails**
- Run: `npm run test -- src/server/services/__tests__/audit.test.ts`
- Expected: FAIL por logger/auditoria ausentes.

**Step 3: Write minimal implementation**
- Adicionar logs estruturados, trilha de auditoria e README com setup local/deploy Cloudflare.

**Step 4: Run test to verify it passes**
- Run: `npm run test && npm run build`
- Expected: PASS.

**Step 5: Commit**
- `docs: add local run and cloudflare deploy guide`
