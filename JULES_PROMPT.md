<instruction>You are an expert software engineer. You are working on a WIP branch. Please run `git status` and `git diff` to understand the changes and the current state of the code. Analyze the workspace context and complete the mission brief.</instruction>
<workspace_context>
<artifacts>
--- CURRENT TASK CHECKLIST ---
# Lista de Tarefas: Ecossistema de Marketplace B2B

- `[ ]` **1. Atualizar Entidades da Base de Dados**
  - `[ ]` Adicionar `marketplaceVisivel`, `categoriaMarketplace`, `descricaoCurta` em `Empresa`.
  - `[ ]` Adicionar `publicoEmMarketplace` em `Artigo`.
  - `[ ]` Adicionar `CotacaoStatus.SOLICITADA` no fluxo documental.

- `[ ]` **2. Criar Módulo Marketplace**
  - `[ ]` Criar `marketplace.module.ts`, `marketplace.controller.ts`, `marketplace.service.ts`.
  - `[ ]` Endpoint: Listar Empresas Públicas por categorias.
  - `[ ]` Endpoint: Listar Catálogo Público (Artigos) de uma Empresa específica pelo NUIT/ID.

- `[x]` **3. Atualizar Workflow de Cotações (B2B Request)**
  - `[x]` Substituir terminologia `VENDEDOR` por `GESTOR` nos controllers/módulos, ou adaptar o fluxo.
  - `[x]` Criar Endpoint `POST /cotacoes/solicitar`: Para quando a "Empresa A" (Cliente) pede cotação à "Empresa B" (Fornecedor).
  - `[x]` Ligar Notificações (WebSocket): `NOVA_COTAÇÃO_SOLICITADA` para o Gestor do Fornecedor alvo.

- `[x]` **4. Mapear Dados Realistas (Sem simuladores estéreis)**
  - `[x]` Atualizar scripts de migração/seed.
  - `[x]` Inserir "Construções Maputo, Lda" e "Tecnologia Sul, SA" na montra digital e torná-las comunicáveis pelo seu verdadeiro NUIT.

--- IMPLEMENTATION PLAN ---
# Plano de Implementação: Ecossistema de Marketplace B2B (Compras e Vendas)

Entendido! O objetivo é sair da perspetiva "vendedor-cliente" unilateral e ir para um verdadeiro ecossistema ERP onde **as empresas registadas podem agir tanto como fornecedores (publicar os seus produtos) quanto como clientes (pesquisar no marketplace e solicitar cotações)**.

## Alterações de Arquitetura Propostas

### 1. Novo Domínio: Marketplace (`MarketplaceModule`)
Um novo módulo focado exclusivamente na exposição pública das empresas registadas na plataforma para fomentar negócios.

#### [NEW] `backend-nestjs/src/modules/marketplace/marketplace.controller.ts`
- `GET /v1/marketplace/empresas` -> Lista todas as empresas aderentes ao marketplace organizadas por categoria (Ex: Construção, TI, Comércio).
- `GET /v1/marketplace/empresas/:id/catalogo` -> Exibe os produtos e serviços que essa empresa marcou como "públicos".

### 2. Modificações na Base de Dados (Entidades)

#### [MODIFY] `backend-nestjs/src/modules/empresas/entities/empresa.entity.ts`
- Adicionar `marketplaceVisivel: boolean` (para decidir se a empresa quer ser encontrada).
- Adicionar `categoriaMarketplace: string` (ex: Serviços de TI, Materiais de Construção).
- Adicionar `descricaoCurta: string` (resumo da empresa para o perfil público).

#### [MODIFY] `backend-nestjs/src/modules/artigos/entities/artigo.entity.ts`
- Adicionar `publicoEmMarketplace: boolean` (permite que a empresa escolha quais produtos são expostos na montra B2B).

#### [MODIFY] `backend-nestjs/src/modules/cotacoes/entities/cotacao.entity.ts`
- Adicionar o estado `CotacaoStatus.SOLICITADA`. (Isto inverterá o fluxo normal: será o Comprador a iniciar o documento, e não o Vendedor).

### 3. Integrações de Fluxo e Funcionalidades

- **Endpoint de Solicitação (`POST /v1/cotacoes/solicitar`)**: Permite que uma Empresa "A" adicione itens do catálogo da Empresa "B" ao seu carrinho e clique em "Solicitar Cotação".
- **Alteração de Papel**: Os `UserRole.VENDEDOR` passarão a atuar verbalmente como `GESTOR`, refletindo que uma conta pode comprar matérias-primas no marketplace e vender o produto final simultaneamente.
- **Notificações em Tempo Real (WebSocket)**: Quando a Empresa B receber uma solicitação, o sistema emitirá a notificação `NOVA_SOLICITACAO_B2B`, garantindo o dinamismo e tempo real absoluto (sem cliques recíprocos).
- **Sem Dados Fictícios (Mocks Isolados)**: Atualizaremos a migração (seed) para colocar empresas reais baseadas no *NUIT* do estado, com catálogos verídicos e as flags do marketplace ativas, abolindo ferramentas simuladoras externas. Será o código da plataforma em total funcionamento de ponta a ponta.

---

> [!IMPORTANT]
> **Revisão Necessária:** Concorda com a introdução do módulo `Marketplace` para expor o catálogo e o estado `SOLICITADA` no documento de cotações para acomodar esta dinâmica "self-service" entre as empresas conectadas?
</artifacts>
</workspace_context>
<mission_brief>[Describe your task here...]</mission_brief>