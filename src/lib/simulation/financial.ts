/**
 * Motor Financeiro — DRE, Balanço Patrimonial, Fluxo de Caixa
 *
 * Usa decimal.js para precisão em cálculos monetários.
 */

import Decimal from 'decimal.js'
import type {
  DecisionData,
  EconomicParams,
  IncomeStatement,
  BalanceSheet,
  CashFlowStatement,
} from './types'
import type { MarketResult } from './market'

export interface FinancialInput {
  decision: DecisionData
  marketResult: MarketResult
  previousBalance: BalanceSheet | null
  economicParams: EconomicParams
}

export interface FinancialResult {
  incomeStatement: IncomeStatement
  balanceSheet: BalanceSheet
  cashFlow: CashFlowStatement
}

function d(value: number): Decimal {
  return new Decimal(value)
}

function n(decimal: Decimal): number {
  return decimal.toDecimalPlaces(2).toNumber()
}

/**
 * Calcula DRE, Balanço e Fluxo de Caixa para uma equipe/rodada.
 */
export function calculateFinancials(input: FinancialInput): FinancialResult {
  const { decision, marketResult, previousBalance, economicParams } = input

  // ========== DRE ==========

  // Receitas
  const revenueEad = n(d(marketResult.studentsEad).mul(decision.pricing.tuitionEad).mul(6)) // 6 meses
  const revenueGraduation = n(d(marketResult.studentsGraduation).mul(decision.pricing.tuitionGraduation).mul(6))
  const revenuePostGrad = n(d(marketResult.studentsPostGrad).mul(decision.pricing.tuitionPostGrad).mul(6))
  const revenueExtension = 0 // TODO: implementar
  const revenueFees = n(d(marketResult.totalStudents).mul(150)) // taxa média por aluno
  const grossRevenue = n(d(revenueEad).plus(revenueGraduation).plus(revenuePostGrad).plus(revenueExtension).plus(revenueFees))

  // Deduções
  const scholarshipsGranted = n(d(decision.scholarships.prouniSlots).mul(decision.pricing.tuitionGraduation).mul(6))
  const commercialDiscounts = n(d(grossRevenue).mul(decision.scholarships.institutionalDiscount).div(100))
  const defaultProvision = n(d(grossRevenue).mul(economicParams.defaultRateBase))
  const taxesOnRevenue = n(d(grossRevenue).minus(scholarshipsGranted).minus(commercialDiscounts).mul(0.0925)) // PIS + COFINS

  const netRevenue = n(d(grossRevenue).minus(scholarshipsGranted).minus(commercialDiscounts).minus(defaultProvision).minus(taxesOnRevenue))

  // Custos dos Serviços Educacionais
  const totalFaculty = Math.max(1, Math.round(marketResult.totalStudents / 25)) // 1 prof para cada 25 alunos
  const facultyPayroll = n(d(totalFaculty).mul(decision.faculty.averageSalary).mul(6).mul(1.7)) // salário x 6 meses x encargos
  const didacticMaterial = decision.quality.didacticMaterialBudget
  const labMaintenance = n(d(decision.infrastructure.labInvestment).mul(0.1)) // 10% do investimento como manutenção
  const softwareLicenses = n(d(marketResult.totalStudents).mul(50)) // R$50/aluno
  const eadPlatformCost = decision.ead.platformInvestment

  const totalCostOfServices = n(d(facultyPayroll).plus(didacticMaterial).plus(labMaintenance).plus(softwareLicenses).plus(eadPlatformCost))
  const grossProfit = n(d(netRevenue).minus(totalCostOfServices))

  // Despesas Operacionais
  const adminCount = Math.max(5, Math.round(marketResult.totalStudents / 100))
  const adminPayroll = n(d(adminCount).mul(economicParams.baseSalaryAdmin).mul(6).mul(1.7))
  const marketingExpenses = n(d(decision.marketing.advertisingBudget).plus(decision.marketing.admissionsInvestment))
  const infrastructureMaintenance = decision.infrastructure.maintenanceBudget
  const technologyExpenses = n(d(marketResult.totalStudents).mul(30)) // R$30/aluno
  const libraryExpenses = n(d(marketResult.totalStudents).mul(20))
  const depreciation = n(d(previousBalance?.assets.propertyPlantEquipment ?? 500000).mul(0.05)) // 5% depreciation
  const rndExpenses = decision.quality.rndBudget
  const esgExpenses = n(d(decision.esg.extensionPrograms).plus(decision.esg.accessibilityBudget))

  const totalOpex = n(d(adminPayroll).plus(marketingExpenses).plus(infrastructureMaintenance).plus(technologyExpenses).plus(libraryExpenses).plus(depreciation).plus(rndExpenses).plus(esgExpenses))

  const ebitda = n(d(grossProfit).minus(totalOpex).plus(depreciation))
  const operatingIncome = n(d(grossProfit).minus(totalOpex))

  // Resultado Financeiro
  const financialIncome = n(d(decision.finance.investmentAmount).mul(economicParams.interestRateInvestment).mul(6))
  const financialExpense = n(d(decision.finance.loanAmount).mul(economicParams.interestRateLoan).mul(6))

  const earningsBeforeTax = n(d(operatingIncome).plus(financialIncome).minus(financialExpense))
  const incomeTax = earningsBeforeTax > 0 ? n(d(earningsBeforeTax).mul(economicParams.taxRate)) : 0
  const netIncome = n(d(earningsBeforeTax).minus(incomeTax))

  const incomeStatement: IncomeStatement = {
    grossRevenue, revenueEad, revenueGraduation, revenuePostGrad, revenueExtension, revenueFees,
    scholarshipsGranted, commercialDiscounts, defaultProvision, taxesOnRevenue,
    netRevenue,
    facultyPayroll, didacticMaterial, labMaintenance, softwareLicenses, eadPlatformCost,
    grossProfit,
    adminPayroll, marketingExpenses, infrastructureMaintenance, technologyExpenses,
    libraryExpenses, depreciation, rndExpenses, esgExpenses,
    ebitda, operatingIncome,
    financialIncome, financialExpense,
    earningsBeforeTax, incomeTax, netIncome,
  }

  // ========== BALANÇO PATRIMONIAL ==========

  const prevAssets = previousBalance?.assets ?? {
    cash: 500000, accountsReceivable: 0, totalCurrentAssets: 500000,
    propertyPlantEquipment: 2000000, accumulatedDepreciation: 0,
    intangibleAssets: 100000, totalAssets: 2600000,
  }
  const prevLiabilities = previousBalance?.liabilities ?? {
    salariesPayable: 0, prepaidTuition: 0, shortTermDebt: 0,
    totalCurrentLiabilities: 0, longTermDebt: 0, totalLiabilities: 0,
  }
  const prevEquity = previousBalance?.equity ?? {
    commonStock: 2000000, retainedEarnings: 600000, totalEquity: 2600000,
  }

  const newPPE = n(d(prevAssets.propertyPlantEquipment).plus(decision.infrastructure.campusExpansion).plus(decision.infrastructure.labInvestment))
  const newAccDepreciation = n(d(prevAssets.accumulatedDepreciation).plus(depreciation))
  const accountsReceivable = n(d(grossRevenue).mul(economicParams.defaultRateBase).mul(0.5)) // 50% da PDD vira recebível

  // Fluxo de caixa simplificado para calcular novo caixa
  const cashFromOperations = n(d(netIncome).plus(depreciation).minus(d(accountsReceivable).minus(prevAssets.accountsReceivable)))
  const cashFromInvesting = n(d(0).minus(decision.infrastructure.campusExpansion).minus(decision.infrastructure.labInvestment).minus(decision.ead.platformInvestment))
  const cashFromFinancing = n(d(decision.finance.loanAmount).minus(d(prevLiabilities.shortTermDebt).mul(0.2)).minus(decision.finance.dividends))

  const newCash = n(d(prevAssets.cash).plus(cashFromOperations).plus(cashFromInvesting).plus(cashFromFinancing))

  const totalCurrentAssets = n(d(newCash).plus(accountsReceivable))
  const totalAssets = n(d(totalCurrentAssets).plus(newPPE).minus(newAccDepreciation).plus(prevAssets.intangibleAssets))

  const newShortTermDebt = n(d(prevLiabilities.shortTermDebt).mul(0.8).plus(d(decision.finance.loanAmount).mul(0.3)))
  const newLongTermDebt = n(d(prevLiabilities.longTermDebt).plus(d(decision.finance.loanAmount).mul(0.7)))
  const salariesPayable = n(d(facultyPayroll).plus(adminPayroll).div(6)) // 1 mês de folha
  const totalCurrentLiabilities = n(d(newShortTermDebt).plus(salariesPayable))
  const totalLiabilities = n(d(totalCurrentLiabilities).plus(newLongTermDebt))

  const retainedEarnings = n(d(prevEquity.retainedEarnings).plus(netIncome).minus(decision.finance.dividends))
  const totalEquity = n(d(prevEquity.commonStock).plus(retainedEarnings))

  const balanceSheet: BalanceSheet = {
    assets: {
      cash: newCash,
      accountsReceivable,
      totalCurrentAssets,
      propertyPlantEquipment: newPPE,
      accumulatedDepreciation: newAccDepreciation,
      intangibleAssets: prevAssets.intangibleAssets,
      totalAssets,
    },
    liabilities: {
      salariesPayable,
      prepaidTuition: 0,
      shortTermDebt: newShortTermDebt,
      totalCurrentLiabilities,
      longTermDebt: newLongTermDebt,
      totalLiabilities,
    },
    equity: {
      commonStock: prevEquity.commonStock,
      retainedEarnings,
      totalEquity,
    },
  }

  // ========== FLUXO DE CAIXA ==========

  const cashFlow: CashFlowStatement = {
    operating: {
      netIncome,
      depreciation,
      workingCapitalChange: n(d(accountsReceivable).minus(prevAssets.accountsReceivable)),
      defaultLosses: defaultProvision,
      totalOperating: cashFromOperations,
    },
    investing: {
      campusExpansion: decision.infrastructure.campusExpansion,
      labInvestment: decision.infrastructure.labInvestment,
      platformInvestment: decision.ead.platformInvestment,
      totalInvesting: cashFromInvesting,
    },
    financing: {
      loanProceeds: decision.finance.loanAmount,
      loanRepayments: n(d(prevLiabilities.shortTermDebt).mul(0.2)),
      dividendsPaid: decision.finance.dividends,
      totalFinancing: cashFromFinancing,
    },
    netCashChange: n(d(cashFromOperations).plus(cashFromInvesting).plus(cashFromFinancing)),
    beginningCash: prevAssets.cash,
    endingCash: newCash,
  }

  return { incomeStatement, balanceSheet, cashFlow }
}
