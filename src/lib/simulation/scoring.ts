/**
 * Motor de Scoring — KPIs e ranking
 *
 * Calcula indicadores acadêmicos, financeiros, operacionais e ESG.
 */

import Decimal from 'decimal.js'
import type { DecisionData, EconomicParams, KPIs } from './types'
import type { MarketResult } from './market'
import type { FinancialResult } from './financial'
import { DEFAULT_SCORING_WEIGHTS } from './config'

function d(value: number): Decimal {
  return new Decimal(value)
}

function n(decimal: Decimal): number {
  return decimal.toDecimalPlaces(2).toNumber()
}

interface ScoringInput {
  decision: DecisionData
  marketResult: MarketResult
  financialResult: FinancialResult
  economicParams: EconomicParams
}

/**
 * Simula a nota MEC (Conceito de Curso) baseada nas decisões.
 * Escala 1-5, influenciada por qualificação docente, infraestrutura e qualidade.
 */
function calculateConceptScore(decision: DecisionData, economicParams: EconomicParams): number {
  let score = 2.0 // base

  // Qualificação docente (+1.5 máx)
  if (decision.faculty.targetMasterDoctorRatio >= economicParams.minMasterDoctorRatio) {
    score += Math.min(1.5, decision.faculty.targetMasterDoctorRatio * 2)
  }

  // Investimento em qualidade (+1.0 máx)
  const qualityInvestment = decision.quality.rndBudget + decision.quality.didacticMaterialBudget
  score += Math.min(1.0, qualityInvestment / 200000)

  // Infraestrutura (+0.5 máx)
  const infraInvestment = decision.infrastructure.campusExpansion + decision.infrastructure.labInvestment
  score += Math.min(0.5, infraInvestment / 500000)

  return Math.min(5, Math.max(1, Math.round(score * 10) / 10))
}

export function calculateScoring(input: ScoringInput): KPIs {
  const { decision, marketResult, financialResult, economicParams } = input
  const { incomeStatement, balanceSheet } = financialResult

  // === Indicadores Acadêmicos ===
  const conceptScore = calculateConceptScore(decision, economicParams)
  const enadeScore = Math.min(5, conceptScore * 0.8 + Math.random() * 1.0) // variação simulada
  const masterDoctorRatio = decision.faculty.targetMasterDoctorRatio
  const fullTimeRatio = Math.min(1, decision.faculty.trainingBudget / 100000) // proxy simplificado

  // === Indicadores Operacionais ===
  const totalCapacity =
    decision.portfolio.eadCourses * 200 +
    decision.portfolio.graduationCourses * 50 +
    decision.portfolio.postGradCourses * 30
  const enrollmentRate = totalCapacity > 0
    ? n(d(marketResult.totalStudents + marketResult.dropouts).div(totalCapacity))
    : 0
  const dropoutRate = (marketResult.totalStudents + marketResult.dropouts) > 0
    ? n(d(marketResult.dropouts).div(marketResult.totalStudents + marketResult.dropouts))
    : 0
  const totalFaculty = Math.max(1, Math.round(marketResult.totalStudents / 25))
  const studentFacultyRatio = n(d(marketResult.totalStudents).div(totalFaculty))
  const occupancyRate = enrollmentRate

  // === Indicadores Financeiros ===
  const revenuePerStudent = marketResult.totalStudents > 0
    ? n(d(incomeStatement.netRevenue).div(marketResult.totalStudents))
    : 0
  const costPerStudent = marketResult.totalStudents > 0
    ? n(d(incomeStatement.grossRevenue).minus(incomeStatement.grossProfit).div(marketResult.totalStudents))
    : 0
  const ebitdaMargin = incomeStatement.netRevenue > 0
    ? n(d(incomeStatement.ebitda).div(incomeStatement.netRevenue))
    : 0
  const netMargin = incomeStatement.netRevenue > 0
    ? n(d(incomeStatement.netIncome).div(incomeStatement.netRevenue))
    : 0
  const currentRatio = balanceSheet.liabilities.totalCurrentLiabilities > 0
    ? n(d(balanceSheet.assets.totalCurrentAssets).div(balanceSheet.liabilities.totalCurrentLiabilities))
    : 999
  const debtToEquityRatio = balanceSheet.equity.totalEquity > 0
    ? n(d(balanceSheet.liabilities.totalLiabilities).div(balanceSheet.equity.totalEquity))
    : 0
  const roe = balanceSheet.equity.totalEquity > 0
    ? n(d(incomeStatement.netIncome).div(balanceSheet.equity.totalEquity))
    : 0
  const defaultRate = economicParams.defaultRateBase
  const cac = marketResult.newEnrollments > 0
    ? n(d(incomeStatement.marketingExpenses).div(marketResult.newEnrollments))
    : 0
  const avgSemestersRetention = Math.max(1, Math.round((1 - dropoutRate) * 8))
  const avgTicket = marketResult.totalStudents > 0
    ? n(d(incomeStatement.grossRevenue).div(marketResult.totalStudents).div(6))
    : 0
  const ltv = n(d(avgTicket).mul(avgSemestersRetention).mul(6))

  // === ESG Score ===
  const esgInvestment = decision.esg.extensionPrograms + decision.esg.accessibilityBudget
  const esgScore = Math.min(100, n(d(esgInvestment).div(1000).plus(decision.scholarships.prouniSlots * 0.5)))

  // === Score Composto ===
  const weights = DEFAULT_SCORING_WEIGHTS

  const financialScore = Math.min(100, Math.max(0,
    (ebitdaMargin > 0 ? 40 : 0) +
    (roe > 0 ? Math.min(30, roe * 100) : 0) +
    (currentRatio > 1 ? Math.min(30, currentRatio * 15) : 0)
  ))

  const marketScore = Math.min(100,
    marketResult.marketShare * 200 +
    (1 - dropoutRate) * 50
  )

  const operationalScore = Math.min(100,
    occupancyRate * 50 +
    (conceptScore / 5) * 50
  )

  const cashScore = Math.min(100,
    (balanceSheet.assets.cash > 0 ? 50 : 0) +
    (currentRatio > 1.5 ? 50 : currentRatio * 33)
  )

  const strategyScore = Math.min(100,
    (masterDoctorRatio >= economicParams.minMasterDoctorRatio ? 50 : 0) +
    (conceptScore >= economicParams.minConceptScore ? 50 : 0)
  )

  const overallScore = n(
    d(financialScore).mul(weights.financialPerformance)
      .plus(d(marketScore).mul(weights.marketPosition))
      .plus(d(operationalScore).mul(weights.operationalEfficiency))
      .plus(d(esgScore).mul(weights.esgScore).div(100))
      .plus(d(cashScore).mul(weights.cashManagement))
      .plus(d(strategyScore).mul(weights.strategicConsistency))
  )

  return {
    conceptScore,
    enadeScore: Math.round(enadeScore * 10) / 10,
    masterDoctorRatio,
    fullTimeRatio,
    enrollmentRate,
    dropoutRate,
    studentFacultyRatio,
    occupancyRate,
    revenuePerStudent,
    costPerStudent,
    ebitdaMargin,
    netMargin,
    currentRatio,
    debtToEquityRatio,
    roe,
    defaultRate,
    cac,
    ltv,
    esgScore,
    overallScore,
  }
}
