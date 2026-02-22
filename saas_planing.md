## Planejamento Completo (Roadmap) — Plataforma SaaS para Homologação, Vistoria e Operação Financeira de Projetos Fotovoltaicos

### 1. Objetivo do Planejamento

Estruturar um roadmap executável, incremental e com critérios de aceite claros para uma plataforma SaaS com operação gerenciada (“serviço + software”), capaz de suportar: entrada e gestão de dados do projeto, execução operacional (manual e posteriormente automatizada), geração e controle documental, registro de responsabilidade técnica (TRT/ART/RT), acompanhamento junto às concessionárias, solicitação de vistoria e evolução para monetização (pay-per-project, planos por uso) e, por fim, intermediação financeira complexa (marketplace) com compras, financiamento e repasses.

---

## 2. Premissas e Decisões Estruturantes (válidas desde o primeiro deploy)

1. **Multi-tenant desde a origem**

   * Isolamento de dados por organização (tenant) como requisito não negociável.
   * Proibição de “modo single-tenant” no MVP para evitar migrações futuras de alto risco.

2. **Criação automática de organização**

   * No primeiro cadastro, a organização é criada automaticamente.
   * O primeiro usuário recebe o papel **Owner**.
   * Convite de usuários e gestão de papéis fazem parte do core inicial.

3. **RBAC por organização**

   * Papéis mínimos: **Owner, Admin, Member, Viewer**.
   * Acesso orientado por organização; restrições por projeto podem ser previstas como extensão futura (não obrigatória no MVP).

4. **Console interno (Backoffice) com criticidade equivalente ao portal do integrador**

   * Backoffice tratado como produto operacional principal para garantir produtividade, rastreabilidade e padronização do serviço.
   * Operação manual no MVP sustentada por filas, checklists, auditoria e versionamento.

5. **Cobrança por uso (projetos)**

   * Planos recorrentes serão por franquia de projetos iniciados por período.
   * O custo variável do TRT/ART/RT e mão de obra inviabiliza oferta ilimitada com segurança.

6. **Pagamentos condicionam início do processo quando habilitados**

   * No MVP interno não há cobrança.
   * A partir da etapa de pagamentos, execução operacional inicia apenas após confirmação financeira.

7. **Sem split/repasses no início**

   * Integração de pagamento por projeto ocorre sem repasses para integradores.
   * Ledger e split entram apenas na fase marketplace (intermediação).

8. **Simular separado de contratar**

   * Integrações de orçamento e financiamento iniciam em modo “simulação e encaminhamento”.
   * Contratação e desembolso entram somente na fase marketplace.

---

## 3. Linhas de Trabalho (Workstreams) e Responsabilidades

### 3.1 Produto e UX

* Modelagem de fluxos (integrador, cliente final, operação).
* Templates e checklists por concessionária.
* Definição de pipeline de status e mensagens transacionais.
* Priorização por redução de pendência e tempo de ciclo.

### 3.2 Engenharia e Arquitetura

* Multi-tenant, RBAC, auditoria, storage e versionamento.
* Backoffice com filas e atribuição.
* Integrações (pagamento, simulação, marketplace).
* Observabilidade e confiabilidade (logs, métricas, rastreamento).

### 3.3 Operação (Serviço Gerenciado)

* Definição de filas, SLAs internos, papéis de operação.
* Padrões de documentação e processo por concessionária.
* Gestão de qualidade e re-trabalho (causas e prevenção).

### 3.4 Financeiro/Compliance (por fases)

* Etapa 2: cobrança simples por projeto, estornos controlados.
* Etapa 4: recorrência por uso (assinatura).
* Etapa 6: marketplace (ledger, repasses, chargeback, fiscal/contábil).

### 3.5 Parcerias (IP, fornecedor, financiamento)

* Contratos, SLAs de integração e responsabilidades.
* Catálogo e fluxo de simulação/retorno.
* Regras de repasse e cronogramas (somente fase marketplace).

---

## 4. Modelo Conceitual de Dados (alto nível)

**Entidades essenciais (desde o MVP):**

* Organização (tenant), Usuário, Papel, Convite.
* Projeto: tipo, concessionária, estágio, status, marcos, responsáveis.
* Intake: campos estruturados, validações, histórico.
* Anexos: obrigatórios e livres, categoria/tag, metadados, versão, autoria.
* Checklist: itens por concessionária/tipo, status, evidência vinculada.
* Tarefas/Pendências: responsável, prazo, motivo, comentários.
* Linha do tempo (eventos): mudança de status, uploads, decisões, contatos, reenvios.
* Documentos e versões: pacotes emitidos, aprovados, anexados, exportados.

**Entidades financeiras (introduzidas por fase):**

* Pagamento por projeto: checkout, evento, conciliação, estorno.
* Planos por uso: franquia, consumo, ciclo, bloqueios.
* Marketplace: pedido/carrinho por componentes, ledger, repasses, chargeback.

---

## 5. Roadmap por Etapas com Escopo, Não-Escopo, Critérios de Aceite e Dependências

### Etapa 0 — Fundação Operacional e Arquitetura (pré-MVP)

**Objetivo:** estabelecer base segura e auditável para operação e multi-organização.

**Entregáveis**

* Pipeline de status e eventos (timeline) padronizados.
* Multi-tenant e RBAC implementados e testados.
* Auditoria mínima (campos críticos, anexos, status).
* Storage de anexos com metadados e política de retenção.
* Estrutura de versionamento documental (mesmo sem geração automática).
* Primeiro conjunto de checklists por concessionária (versão 1).

**Não-escopo**

* Pagamentos.
* Automações.
* Simulações e marketplace.

**Critérios de aceite**

* Isolamento de dados por organização validado por testes automatizados.
* Auditoria presente em: alterações de campos críticos, upload/remoção de anexos, mudança de status e aprovação documental.

**Dependências**

* Definição operacional mínima por concessionária para orientar checklists.

---

### Etapa 1 — MVP Interno (Operação Manual + Backoffice Robusto, Sem Pagamentos)

**Objetivo:** operar projetos internos integralmente com rastreabilidade e produtividade, sem depender de planilhas e canais paralelos.

#### 1.1 Portal do Integrador (front)

**Escopo**

* Cadastro e gestão de projetos por organização.
* Formulários guiados conforme concessionária e tipo de projeto.
* Upload de obrigatórios (documentos e fotos) com validações básicas (completude).
* Anexos livres e customizáveis por organização:

  * criação de categorias,
  * tags,
  * descrição/metadados,
  * busca, filtros e histórico de versões.
* Visualização de status, pendências e solicitações.

#### 1.2 Console Interno (Backoffice)

**Escopo**

* Fila de trabalho por etapa: triagem, documentação, RT, protocolo, pendências, vistoria, encerramento.
* Atribuição, prioridade, prazos, responsáveis e comentários internos.
* Checklists internos por concessionária/tipo.
* Linha do tempo auditável (eventos e decisões).
* Gestão de versões de documentos (upload de PDFs gerados externamente; aprovação e carimbo de versão).
* Exportação de dossiê (ZIP/PDF) contendo anexos e histórico.

**Não-escopo**

* Automação de geração documental.
* Automação de protocolo em portais.
* Simulação de orçamento/financiamento.
* Pagamentos.

**Critérios de aceite**

* Execução de projetos internos do início ao encerramento sem depender de controles paralelos.
* Backoffice suportando múltiplos projetos em paralelo com fila, atribuição e histórico completo.
* Controle de acesso e auditoria funcionais para todos os módulos do MVP.

**Dependências**

* Etapa 0 concluída.

---

### Etapa 2 — Pagamento por Projeto (IP Parceira) sem Split

**Objetivo:** habilitar monetização simples e travar início do processo por confirmação de pagamento.

**Escopo**

* Checkout por projeto via IP parceira (PIX/boleto/cartão).
* Estados financeiros por projeto:

  * Aguardando pagamento
  * Pago
  * Cancelado
  * Estornado
  * Em disputa/Chargeback (quando aplicável)
* Regra operacional: iniciar triagem/documentação apenas após “Pago”.
* Motor de precificação por regra (mínimo viável):

  * concessionária,
  * residencial/comercial,
  * novo/incremento,
  * faixas de potência (se aplicável).
* Estornos/reembolsos controlados:

  * registro de motivo,
  * evidências,
  * aprovação interna (workflow simples).

**Não-escopo**

* Split/repasses para integrador.
* Ledger de marketplace.
* Pagamentos do cliente final com composição por componentes.

**Critérios de aceite**

* Idempotência e consistência via webhooks (sem duplicidades).
* Conciliação mínima (registro de eventos e reconciliação).
* Auditoria financeira vinculada ao projeto.

**Dependências**

* Etapa 1 estável (projeto, backoffice e auditoria).

---

### Etapa 3 — Templates e Automações Iniciais (ROI operacional)

**Objetivo:** reduzir retrabalho e pendências por padronização, validação e geração semi-automática.

**Escopo**

* Templates por concessionária/tipo:

  * campos obrigatórios,
  * anexos obrigatórios,
  * checklist,
  * validações determinísticas (consistência e completude).
* Pré-análise automatizada:

  * criação de pendências estruturadas,
  * atribuição de responsável (integrador/cliente/operador),
  * prazos internos.
* Geração semi-automática de documentação:

  * preenchimento por template,
  * montagem do pacote,
  * controle de versão e aprovação.
* Notificações transacionais (e-mail/WhatsApp):

  * pendência criada,
  * pendência resolvida,
  * mudança de status,
  * documentos aprovados.

**Não-escopo**

* Robôs de automação para portais (submissão automatizada completa).
* Simulação/financiamento.

**Critérios de aceite**

* Redução mensurável de pendências por falta de documentos/dados.
* Redução do tempo médio de triagem e documentação.
* Relatórios operacionais iniciais por etapa e motivo de pendência.

**Dependências**

* Base de dados consistente, checklists e status bem definidos.

---

### Etapa 4 — Automações Maturadas + Planos Recorrentes por Uso (Mensal/Anual)

**Objetivo:** habilitar escala comercial com assinatura por franquia de projetos e maior previsibilidade operacional.

**Escopo**

* Planos por uso (franquia de projetos iniciados por ciclo).
* Medição de consumo:

  * por organização,
  * por ciclo,
  * com bloqueio ao atingir limite.
* Cobrança recorrente:

  * renovação,
  * inadimplência,
  * upgrade/downgrade,
  * regras de acesso em falha de pagamento.
* Backoffice evoluído:

  * SLAs por etapa,
  * relatórios por organização e concessionária,
  * monitoramento de capacidade (fila e WIP).
* Consolidação de automações:

  * melhoria contínua de templates,
  * geração documental mais completa,
  * validações ampliadas.

**Não-escopo**

* Marketplace e repasses.
* Contratação de financiamento.

**Critérios de aceite**

* Controle de franquia confiável e auditável.
* Relatórios de consumo por ciclo.
* Custos operacionais por projeto rastreáveis (base para precificação e margem).

**Dependências**

* Etapa 3 com dados e métricas mínimas operacionais.

---

### Etapa 5 — Integrações Comerciais (Simulação de Orçamento e Simulação de Financiamento)

**Objetivo:** elevar conversão e previsibilidade sem assumir risco financeiro e compliance de contratação.

**Escopo**

* Simulação de orçamento com parceiro:

  * envio de dados mínimos,
  * retorno de condições,
  * anexação ao projeto.
* Simulação/encaminhamento de financiamento:

  * status (em análise/aprovado/reprovado/pendente),
  * registro de propostas e histórico.
* Separação explícita “simular” versus “contratar”.

**Não-escopo**

* Intermediação de compra.
* Desembolso e repasses.
* Split financeiro.

**Critérios de aceite**

* Simulações vinculadas ao projeto com histórico completo.
* Resiliência a indisponibilidade do parceiro (fila de reprocessamento e fallback).

**Dependências**

* Core estável (projeto/backoffice) e governança de dados.

---

### Etapa 6 — Marketplace: Compra de Materiais, Financiamento, Pagamentos Combinados e Repasses

**Objetivo:** habilitar o modelo completo com pagamentos do cliente final, composição por componentes, financiamento e repasses.

**Escopo**

* Carrinho por projeto com componentes segregados:

  * materiais,
  * mão de obra,
  * serviços da plataforma,
  * custos extras.
* Pagamentos combinados:

  * PIX/boleto/cartão (na plataforma) quando aplicável,
  * financiamento com desembolso do banco ao fornecedor (quando aplicável),
  * composição híbrida (parte à vista, parte financiada).
* Ledger por projeto:

  * eventos financeiros,
  * taxas,
  * valores a receber/pagar por parte,
  * conciliação.
* Split e repasses:

  * regras configuráveis,
  * bloqueios preventivos por risco (chargeback/contestações),
  * cronogramas de repasse.
* Gestão de exceções:

  * estornos parciais,
  * chargeback,
  * cancelamento parcial,
  * não continuidade.
* Camada fiscal/contábil conforme modelo jurídico-operacional.

**Critérios de aceite**

* Conciliação e repasses auditáveis ponta a ponta.
* Tratamento de exceções sem inconsistências financeiras.
* Regras e responsabilidades formalizadas em contratos e refletidas em sistema.

**Dependências**

* Etapas 2 e 4 maduras (cobrança estável e controle de uso), além de validação jurídica/contábil específica.

---

## 6. Critérios Globais de Qualidade (Quality Gates)

1. **Segurança e LGPD**

   * Controle de acesso por organização.
   * Log de auditoria obrigatório para itens críticos.
   * Política de retenção e exclusão de dados.
   * Proteção de anexos (URLs assinadas, permissão por tenant).

2. **Observabilidade**

   * Logs estruturados por projeto/organização.
   * Métricas de operação (tempo por etapa, backlog, WIP).
   * Métricas financeiras (taxa de falha, chargeback, estorno, conciliação).

3. **Confiabilidade**

   * Idempotência para webhooks e integrações.
   * Processamento assíncrono para eventos externos e fila de reprocessamento.
   * Feature flags para liberar módulos progressivamente.

---

## 7. Métricas e Indicadores (para orientar decisões do roadmap)

**Operacionais**

* Tempo médio até triagem, até protocolo, até aprovação, até vistoria.
* Taxa de pendência por projeto e por concessionária.
* Motivos de pendência (ranking) e percentual de causa (dados incompletos, inconsistência, execução divergente).
* Produtividade do backoffice (projetos por analista, tempo por etapa).

**Financeiros (a partir das etapas 2/4/6)**

* Conversão pagamento → início → conclusão.
* Estornos por motivo.
* Chargeback (cartão) e impacto em repasses (fase marketplace).
* Margem por tipo de projeto / concessionária (quando custos estiverem rastreados).

**Produto**

* Tempo de preenchimento do intake.
* Taxa de abandono no intake (quando o sistema estiver externo).
* Repetição de anexos faltantes por tipo (para evoluir templates).

---

## 8. Registro de Riscos e Mitigações (principais)

1. **Automação de portais frágil**

   * Mitigação: priorizar validação/templates e semi-automação antes de robôs; automação de portais apenas com base em volume e estabilidade.

2. **Custo variável de RT/TRT/ART/RT**

   * Mitigação: precificação por regra, controle de franquia por uso e rastreamento de custo por projeto desde cedo.

3. **Marketplace e repasses elevam risco jurídico/contábil**

   * Mitigação: tratar Etapa 6 como programa separado com validação jurídica/contábil e contratos; ledger robusto e auditoria financeira.

4. **Operação paralela fora do sistema**

   * Mitigação: backoffice robusto no MVP, com fila, checklist, comentários, timeline e exportação, reduzindo dependência de planilhas e chat.

---