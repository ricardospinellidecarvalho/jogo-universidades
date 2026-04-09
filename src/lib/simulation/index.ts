/**
 * Motor de Simulação — Jogo Universidades
 *
 * Exporta todas as funções e tipos do motor.
 * Este módulo é 100% independente de React/Next.js.
 */

export { processRound, processFullRound } from './engine'
export { calculateMarket } from './market'
export { calculateFinancials } from './financial'
export { calculateScoring } from './scoring'
export { DEFAULT_ECONOMIC_PARAMS, DEFAULT_SCORING_WEIGHTS } from './config'
export type {
  EconomicParams,
  DecisionData,
  IncomeStatement,
  BalanceSheet,
  CashFlowStatement,
  KPIs,
  MarketState,
  MarketEvent,
  RoundResult,
  ScoringWeights,
} from './types'
