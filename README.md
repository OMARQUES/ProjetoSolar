# MVP Interno - Gestão de Projetos Solares

MVP full-stack para operação interna de homologação solar com:
- wizard linear de cadastro sem bloqueio,
- status principal + checklist paralelo,
- timeline de observações,
- anexos e versionamento documental,
- persistência em Cloudflare D1 e arquivos em R2.

UI em português-BR.

## Stack

- Frontend: Vue 3 + Vite + TypeScript + Composition API (`<script setup>`)
- UI: Tailwind CSS
- Backend: Hono (Cloudflare Worker)
- Banco: Cloudflare D1 (SQLite)
- Arquivos: Cloudflare R2
- Testes: Vitest + Vue Test Utils

## O que foi implementado

- Wizard linear com 5 passos (Opção 1) renderizado por schema vindo de `step_definitions` + `field_definitions`
- Autosave por etapa
- Ações `Salvar e continuar` e `Salvar e sair`
- Passo final de revisão com checklist de anexos faltantes e envio para operação
- Lista de projetos com:
  - status principal,
  - pendência principal,
  - resumo de progresso de checklist
- Tela de detalhe operacional com:
  - checklist horizontal editável,
  - timeline de observações,
  - gestão de anexos por família documental,
  - edição de status principal
- Regras de operação essenciais:
  - criação com dados parciais
  - sem bloqueio por anexo ausente
  - envio para operação altera status para `Em Triagem`
  - mudança de status com observação incentivada (não obrigatória)
  - `Finalizado` não pode ser reaberto
  - alteração de dado-base após assinatura marca revisão necessária e força status para `Em Preparação Técnica`
- Anexos por categoria no wizard:
  - `documento_titular`
  - `conta_energia`
  - `foto_poste`
  - `foto_medidor`
  - `foto_disjuntor`
  - `orcamento_pdf_foto`
- Versionamento documental por família no detalhe operacional, com coexistência de rascunho/assinado/final
- Auditoria (`audit_events`) para mudanças críticas
- Logs estruturados no backend

## Estrutura

```txt
migrations/
  0001_init.sql
  0002_seed.sql
src/
  client/
    components/
    services/
    views/
  server/
    routes/
    services/
    validation/
    worker.ts
  shared/
    constants.ts
    types.ts
docs/plans/
  2026-02-21-mvp-interno-solar.md
```

## Banco D1 (schema mínimo)

Tabelas implementadas:
- organizations
- projects
- project_status_history
- step_definitions
- field_definitions
- project_fields
- project_step_progress
- project_checklist_items
- project_attachments
- document_families
- project_document_versions
- project_inference_status
- project_notes_timeline
- generation_types
- technical_responsibles
- trt_contractors
- audit_events

## API Hono (implementada)

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PATCH /api/projects/:id/fields`
- `GET /api/projects/:id/wizard`
- `PATCH /api/projects/:id/main-status`
- `POST /api/projects/:id/submit-to-operations`
- `POST /api/projects/:id/notes`
- `GET /api/projects/:id/notes`
- `GET /api/projects/:id/checklist`
- `PATCH /api/projects/:id/checklist/:itemKey`
- `POST /api/projects/:id/attachments`
- `GET /api/projects/:id/attachments`
- `DELETE /api/projects/:id/attachments/:attachmentId`
- `GET /api/catalogs/:type`
- `POST /api/catalogs/:type`
- `PATCH /api/catalogs/:type/:id`

## Requisitos

- Node.js 20+
- npm 10+
- Wrangler 4+

## Setup local

1. Instalar dependências:

```bash
npm install
```

2. Configurar `wrangler.toml`:
- Substitua `database_id` por um ID real do D1.
- Ajuste `bucket_name` e `preview_bucket_name` do R2.

2.1. Mapa de localização:
- O passo de localização usa Leaflet com o mesmo padrão visual/técnico do LandWatch.
- Base de tiles: `https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}`.
- Busca textual (cidade/endereço) via geocodificação para posicionar no mapa.

3. Criar recursos Cloudflare (se ainda não existirem):

```bash
wrangler d1 create solar_projects_db
wrangler r2 bucket create solar-projects-files
wrangler r2 bucket create solar-projects-files-preview
```

4. Aplicar migrations no D1 local:

```bash
npm run db:migrate:local
```

5. Rodar localmente (duas opções):

Opção A - 2 terminais:

```bash
npm run dev:server
npm run dev:client
```

Opção B - comando único:

```bash
npm run dev
```

Frontend: `http://localhost:5173`
API Worker: `http://127.0.0.1:8787/api`

Rotas de UI:
- Lista: `/`
- Novo cadastro: `/projetos/novo`
- Wizard: `/projects/:id/wizard`
- Detalhe operacional: `/projects/:id`

## Testes e validações

```bash
npm run test
npm run typecheck
npm run build
```

## Deploy Cloudflare

1. Build:

```bash
npm run build
```

2. Deploy do Worker + assets estáticos:

```bash
wrangler deploy
```

3. Aplicar migrations em produção:

```bash
npm run db:migrate:remote
```

## Observações de produto implementadas

- Sem autenticação no MVP (qualquer usuário com acesso ao sistema pode alterar dados)
- Organização padrão `org_default`, preparada para multi-tenant futuro
- Regras de mapeamento/inferência isoladas em camada própria (`rule-engine`)
- Modelagem orientada a evolução para fluxo dinâmico por templates/regras

## Limitações atuais (MVP)

- Seleção no mapa é simplificada (picker visual para latitude/longitude)
- Sem automações externas de geração documental/protocolo
- Sem autenticação/RBAC habilitados neste MVP
