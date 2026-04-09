/**
 * Motor de Simulação — Orquestrador Principal
 *
 * Função pura: recebe estado atual + decisões → retorna novos resultados.
 * Zero side effects, zero dependência de frameworks.
 */

import type {
  DecisionData,
  EconomicParams,
  RoundResult,
  MarketState,
  BalanceSheet,
} from './types'
import { calculateMarket } from './market'
import { calculateFinancials } from './financial'
import { calculateScoring } from './scoring'

export interface EngineInput {
  round: number
  teamId: string
  decision: DecisionData
  previousBalance: BalanceSheet | null
  previousMarketState: MarketState | null
  allTeamDecisions: DecisionData[] // decisões de todas as equipes (para concorrência)
  economicParams: EconomicParams
}

/**
 * Processa uma rodada para uma equipe.
 * Pipeline: Mercado → Financeiro → Scoring
 */
export function processRound(input: EngineInput): RoundResult {
  const {
    round,
    teamId,
    decision,
    previousBalance,
    previousMarketState,
    allTeamDecisions,
    economicParams,
  } = input

  // 1. Calcular mercado (demanda, market share, alunos)
  const marketResult = calculateMarket({
    round,
    decision,
    allTeamDecisions,
    previousMarketState,
    economicParams,
  })

  // 2. Calcular financeiro (DRE, Balanço, Caixa)
  const financialResult = calculateFinancials({
    decision,
    marketResult,
    previousBalance,
    economicParams,
  })

  // 3. Calcular scoring (KPIs, ranking)
  const kpis = calculateScoring({
    decision,
    marketResult,
    financialResult,
    economicParams,
  })

  return {
    teamId,
    round,
    incomeStatement: financialResult.incomeStatement,
    balanceSheet: financialResult.balanceSheet,
    cashFlow: financialResult.cashFlow,
    kpis,
    marketData: {
      marketShare: marketResult.marketShare,
      studentsEad: marketResult.studentsEad,
      studentsGraduation: marketResult.studentsGraduation,
      studentsPostGrad: marketResult.studentsPostGrad,
      totalStudents: marketResult.totalStudents,
      newEnrollments: marketResult.newEnrollments,
      dropouts: marketResult.dropouts,
    },
  }
}

/**
 * Processa uma rodada completa para todas as equipes.
 */
export function processFullRound(
  round: number,
  teamDecisions: Array<{ teamId: string; decision: DecisionData; previousBalance: BalanceSheet | null }>,
  previousMarketState: MarketState | null,
  economicParams: EconomicParams,
): RoundResult[] {
  const allDecisions = teamDecisions.map((td) => td.decision)

  return teamDecisions.map((td) =>
    processRound({
      round,
      teamId: td.teamId,
      decision: td.decision,
      previousBalance: td.previousBalance,
      previousMarketState,
      allTeamDecisions: allDecisions,
      economicParams,
    }),
  )
}
