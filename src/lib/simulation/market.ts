/**
 * Motor de Mercado — Cálculo de demanda, concorrência e alocação de alunos
 *
 * Implementa retornos decrescentes e elasticidade-preço.
 */

import Decimal from 'decimal.js'
import type { DecisionData, EconomicParams, MarketState } from './types'

export interface MarketInput {
  round: number
  decision: DecisionData
  allTeamDecisions: DecisionData[]
  previousMarketState: MarketState | null
  economicParams: EconomicParams
}

export interface MarketResult {
  marketShare: number
  studentsEad: number
  studentsGraduation: number
  studentsPostGrad: number
  totalStudents: number
  newEnrollments: number
  dropouts: number
  marketState: MarketState
}

/**
 * Retorno decrescente: impacto = max * (1 - e^(-k * investimento))
 */
function diminishingReturn(investment: number, maxEffect: number, k: number): number {
  return new Decimal(maxEffect)
    .mul(new Decimal(1).minus(new Decimal(-k * investment).exp()))
    .toNumber()
}

/**
 * Calcula atratividade de uma equipe baseada em suas decisões.
 * Quanto maior a atratividade, maior o market share.
 */
function calculateAttractiveness(
  decision: DecisionData,
  economicParams: EconomicParams,
): number {
  const marketingEffect = diminishingReturn(
    decision.marketing.advertisingBudget,
    100,
    0.00005,
  )

  const qualityEffect = diminishingReturn(
    decision.quality.rndBudget + decision.quality.didacticMaterialBudget,
    80,
    0.00008,
  )

  const scholarshipEffect = diminishingReturn(
    decision.scholarships.prouniSlots * 500 + decision.scholarships.institutionalDiscount * 100,
    40,
    0.0001,
  )

  // Preço mais baixo = mais atrativo (elasticidade)
  const avgTuition = (
    decision.pricing.tuitionEad +
    decision.pricing.tuitionGraduation +
    decision.pricing.tuitionPostGrad
  ) / 3
  const priceEffect = new Decimal(1000).div(new Decimal(avgTuition).plus(1)).toNumber()

  // Infraestrutura
  const infraEffect = diminishingReturn(
    decision.infrastructure.campusExpansion + decision.infrastructure.labInvestment,
    60,
    0.00003,
  )

  // Qualificação docente
  const facultyEffect = new Decimal(decision.faculty.targetMasterDoctorRatio)
    .mul(50)
    .toNumber()

  return marketingEffect + qualityEffect + scholarshipEffect + priceEffect + infraEffect + facultyEffect
}

/**
 * Calcula o mercado para uma rodada.
 */
export function calculateMarket(input: MarketInput): MarketResult {
  const { round, decision, allTeamDecisions, previousMarketState, economicParams } = input

  // Demanda total do mercado (cresce a cada rodada)
  const growthFactor = new Decimal(1 + economicParams.marketGrowthRate).pow(round).toNumber()
  const totalMarketDemand = Math.round(economicParams.initialMarketDemand * growthFactor)

  // Distribuição por segmento (EAD 40%, Graduação 40%, Pós 20%)
  const demandEad = Math.round(totalMarketDemand * 0.4)
  const demandGraduation = Math.round(totalMarketDemand * 0.4)
  const demandPostGrad = Math.round(totalMarketDemand * 0.2)

  // Calcular atratividade de todas as equipes
  const attractiveness = allTeamDecisions.map((d) =>
    calculateAttractiveness(d, economicParams),
  )
  const totalAttractiveness = attractiveness.reduce((sum, a) => sum + a, 0)

  // Market share desta equipe
  const teamAttractiveness = calculateAttractiveness(decision, economicParams)
  const marketShare = totalAttractiveness > 0
    ? teamAttractiveness / totalAttractiveness
    : 1 / allTeamDecisions.length

  // Alunos captados por segmento (limitados pela capacidade de vagas)
  const maxCapacityEad = decision.portfolio.eadCourses * 200 // 200 vagas por curso EAD
  const maxCapacityGrad = decision.portfolio.graduationCourses * 50 // 50 vagas por curso presencial
  const maxCapacityPost = decision.portfolio.postGradCourses * 30 // 30 vagas por curso pós

  const studentsEad = Math.min(Math.round(demandEad * marketShare), maxCapacityEad)
  const studentsGraduation = Math.min(Math.round(demandGraduation * marketShare), maxCapacityGrad)
  const studentsPostGrad = Math.min(Math.round(demandPostGrad * marketShare), maxCapacityPost)

  const totalStudents = studentsEad + studentsGraduation + studentsPostGrad

  // Evasão (influenciada por qualidade e preço)
  const qualityInvestment = decision.quality.rndBudget + decision.quality.didacticMaterialBudget
  const evasionReduction = diminishingReturn(qualityInvestment, 0.15, 0.00005)
  const baseDropoutRate = 0.25 // 25% base (média do mercado)
  const adjustedDropoutRate = Math.max(0.05, baseDropoutRate - evasionReduction)
  const dropouts = Math.round(totalStudents * adjustedDropoutRate)

  const newEnrollments = totalStudents
  const netStudents = totalStudents - dropouts

  // Novo estado do mercado
  const marketState: MarketState = {
    totalDemandEad: demandEad,
    totalDemandGraduation: demandGraduation,
    totalDemandPostGrad: demandPostGrad,
    averageTuitionEad: decision.pricing.tuitionEad,
    averageTuitionGraduation: decision.pricing.tuitionGraduation,
    averageTuitionPostGrad: decision.pricing.tuitionPostGrad,
    economicIndex: 100 * growthFactor,
    regulatoryPressure: decision.faculty.targetMasterDoctorRatio < economicParams.minMasterDoctorRatio ? 1.5 : 1.0,
    events: [], // TODO: eventos de mercado
  }

  return {
    marketShare,
    studentsEad,
    studentsGraduation,
    studentsPostGrad,
    totalStudents: netStudents,
    newEnrollments,
    dropouts,
    marketState,
  }
}
