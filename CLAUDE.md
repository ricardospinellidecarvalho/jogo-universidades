# Jogo Universidades — Simulação Empresarial de Gestão Universitária

## Visão Geral
Jogo de simulação empresarial por turnos onde equipes gerenciam universidades.
Adaptado do jogo de Hospitais (Simulation), com stack moderna.

## Tech Stack
- **Framework**: Next.js 15 (App Router) + TypeScript (strict)
- **Styling**: Tailwind CSS + shadcn/ui
- **Gráficos**: Recharts
- **ORM**: Prisma
- **Banco**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Deploy**: Vercel (automático via GitHub)
- **Cálculos**: decimal.js (nunca float nativo para dinheiro)
- **Validação**: Zod
- **Testes**: Vitest

## Estrutura
- `src/lib/simulation/` — **Motor de simulação** (funções puras, zero dependência de framework)
- `src/lib/db/` — Acesso a dados (Prisma)
- `src/lib/auth/` — Autenticação (Supabase)
- `src/app/` — Páginas Next.js (App Router)
- `src/components/` — Componentes React
- `prisma/` — Schema do banco

## Motor de Simulação
O motor em `src/lib/simulation/` é o coração do projeto:
- `engine.ts` — Orquestrador: Decisões → Mercado → Financeiro → Scoring
- `market.ts` — Demanda, concorrência, alocação de alunos
- `financial.ts` — DRE, Balanço Patrimonial, Fluxo de Caixa
- `scoring.ts` — KPIs, nota MEC simulada, ranking
- `config.ts` — Parâmetros econômicos (calibráveis por jogo)
- `types.ts` — Interfaces TypeScript do modelo

## Regras Importantes
- Motor de simulação NUNCA importa React, Next.js ou Prisma
- Cálculos financeiros SEMPRE com decimal.js
- JSON tipado com Zod no PostgreSQL (não colunas individuais)
- Funções puras: mesma entrada = mesma saída (reprodutibilidade)
- Testes obrigatórios para qualquer alteração no motor

## Comandos
- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npx vitest` — rodar testes
- `npx prisma migrate dev` — aplicar migrations
- `npx prisma studio` — visualizar banco

## Projeto Original (referência)
- Backend Grails em `~/projetos/simulation/`
- Hospital.groovy e Jogo.groovy são as referências de modelagem
