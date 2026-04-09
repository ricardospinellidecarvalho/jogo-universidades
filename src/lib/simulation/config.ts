/**
 * Configuração padrão do modelo econômico
 *
 * Estes valores servem como ponto de partida e devem ser
 * calibrados via playtesting e Monte Carlo.
 * O tutor pode ajustar por jogo.
 */

import type { EconomicParams, ScoringWeights } from './types'

export const DEFAULT_ECONOMIC_PARAMS: EconomicParams = {
  // Mercado
  initialMarketDemand: 10000,    // demanda total inicial do mercado
  marketGrowthRate: 0.03,        // 3% crescimento por rodada
  priceElasticity: 1.2,          // elasticidade-preço da demanda
  marketingEfficiency: 0.7,      // coeficiente de retorno decrescente

  // Financeiro
  interestRateLoan: 0.015,       // 1.5% ao mês (empréstimos)
  interestRateInvestment: 0.008, // 0.8% ao mês (aplicações)
  taxRate: 0.34,                 // IR + CSLL
  inflationRate: 0.005,          // 0.5% ao mês

  // Operacional
  baseSalaryProfessor: 8000,     // salário base professor (R$/mês)
  baseSalaryAdmin: 3500,         // salário base administrativo
  maintenanceCostPerSqm: 25,     // custo manutenção por m²
  defaultRateBase: 0.08,         // 8% inadimplência base

  // Regulação (MEC)
  minMasterDoctorRatio: 0.33,    // mínimo 1/3 mestres/doutores
  minFullTimeRatio: 0.33,        // mínimo 1/3 tempo integral
  minConceptScore: 3,            // nota mínima MEC
}

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  financialPerformance: 0.30,
  marketPosition: 0.20,
  operationalEfficiency: 0.15,
  esgScore: 0.15,
  cashManagement: 0.10,
  strategicConsistency: 0.10,
}
