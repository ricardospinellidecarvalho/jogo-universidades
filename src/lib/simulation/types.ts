/**
 * Tipos do Motor de Simulação — Jogo Universidades
 *
 * Todas as interfaces que definem o modelo de dados do motor.
 * O motor é 100% independente de React/Next.js/Prisma.
 */

// === PARÂMETROS ECONÔMICOS DO JOGO ===

export interface EconomicParams {
  // Mercado
  initialMarketDemand: number
  marketGrowthRate: number
  priceElasticity: number
  marketingEfficiency: number // coeficiente de retorno decrescente

  // Financeiro
  interestRateLoan: number
  interestRateInvestment: number
  taxRate: number // IR/CSLL
  inflationRate: number

  // Operacional
  baseSalaryProfessor: number
  baseSalaryAdmin: number
  maintenanceCostPerSqm: number
  defaultRateBase: number // inadimplência base

  // Regulação (MEC)
  minMasterDoctorRatio: number // mínimo 1/3
  minFullTimeRatio: number // mínimo 1/3
  minConceptScore: number // nota mínima pra funcionar
}

// === DECISÕES DA EQUIPE ===

export interface DecisionData {
  // 1. Precificação
  pricing: {
    tuitionEad: number        // mensalidade EAD/Tecnológico
    tuitionGraduation: number // mensalidade graduação presencial
    tuitionPostGrad: number   // mensalidade pós/MBA
  }

  // 2. Marketing e Captação
  marketing: {
    advertisingBudget: number
    admissionsInvestment: number // investimento no vestibular
  }

  // 3. Corpo Docente
  faculty: {
    hiringCount: number
    firingCount: number
    averageSalary: number
    trainingBudget: number
    targetMasterDoctorRatio: number // % mestres/doutores
  }

  // 4. Infraestrutura
  infrastructure: {
    campusExpansion: number  // investimento em expansão (salas, labs)
    maintenanceBudget: number
    labInvestment: number    // labs especializados
  }

  // 5. Portfólio de Cursos
  portfolio: {
    eadCourses: number        // quantidade de cursos EAD
    graduationCourses: number // graduação presencial
    postGradCourses: number   // pós/MBA
  }

  // 6. Qualidade Acadêmica
  quality: {
    rndBudget: number          // P&D e inovação pedagógica
    didacticMaterialBudget: number
  }

  // 7. Bolsas e Descontos
  scholarships: {
    prouniSlots: number        // vagas PROUNI
    institutionalDiscount: number // % desconto institucional
  }

  // 8. Financeiro
  finance: {
    loanAmount: number
    investmentAmount: number
    dividends: number
  }

  // 9. EAD
  ead: {
    platformInvestment: number  // investimento em plataforma digital
  }

  // 10. ESG / Social
  esg: {
    extensionPrograms: number   // programas de extensão
    accessibilityBudget: number
  }
}

// === DRE (Demonstração do Resultado) ===

export interface IncomeStatement {
  // Receita
  grossRevenue: number
  revenueEad: number
  revenueGraduation: number
  revenuePostGrad: number
  revenueExtension: number
  revenueFees: number

  // Deduções
  scholarshipsGranted: number
  commercialDiscounts: number
  defaultProvision: number // PDD (inadimplência)
  taxesOnRevenue: number   // PIS/COFINS

  netRevenue: number

  // Custos dos Serviços Educacionais
  facultyPayroll: number
  didacticMaterial: number
  labMaintenance: number
  softwareLicenses: number
  eadPlatformCost: number

  grossProfit: number

  // Despesas Operacionais
  adminPayroll: number
  marketingExpenses: number
  infrastructureMaintenance: number
  technologyExpenses: number
  libraryExpenses: number
  depreciation: number
  rndExpenses: number
  esgExpenses: number

  ebitda: number
  operatingIncome: number // EBIT

  // Resultado Financeiro
  financialIncome: number
  financialExpense: number

  earningsBeforeTax: number
  incomeTax: number
  netIncome: number
}

// === BALANÇO PATRIMONIAL ===

export interface BalanceSheet {
  assets: {
    cash: number
    accountsReceivable: number // mensalidades a receber
    totalCurrentAssets: number
    propertyPlantEquipment: number // campus, labs
    accumulatedDepreciation: number
    intangibleAssets: number // marca, credenciamentos MEC
    totalAssets: number
  }
  liabilities: {
    salariesPayable: number
    prepaidTuition: number // mensalidades antecipadas
    shortTermDebt: number
    totalCurrentLiabilities: number
    longTermDebt: number
    totalLiabilities: number
  }
  equity: {
    commonStock: number
    retainedEarnings: number
    totalEquity: number
  }
}

// === FLUXO DE CAIXA ===

export interface CashFlowStatement {
  operating: {
    netIncome: number
    depreciation: number
    workingCapitalChange: number
    defaultLosses: number // perdas com inadimplência
    totalOperating: number
  }
  investing: {
    campusExpansion: number
    labInvestment: number
    platformInvestment: number
    totalInvesting: number
  }
  financing: {
    loanProceeds: number
    loanRepayments: number
    dividendsPaid: number
    totalFinancing: number
  }
  netCashChange: number
  beginningCash: number
  endingCash: number
}

// === KPIs ===

export interface KPIs {
  // Acadêmicos (MEC)
  conceptScore: number        // Conceito de Curso simulado (1-5)
  enadeScore: number          // ENADE simulado
  masterDoctorRatio: number   // % mestres/doutores
  fullTimeRatio: number       // % tempo integral

  // Operacionais
  enrollmentRate: number      // matriculados / vagas
  dropoutRate: number         // evasão
  studentFacultyRatio: number // alunos por professor
  occupancyRate: number       // taxa de ocupação

  // Financeiros
  revenuePerStudent: number
  costPerStudent: number
  ebitdaMargin: number
  netMargin: number
  currentRatio: number        // liquidez corrente
  debtToEquityRatio: number
  roe: number                 // retorno sobre PL
  defaultRate: number         // taxa de inadimplência
  cac: number                 // custo de aquisição de aluno
  ltv: number                 // lifetime value

  // ESG
  esgScore: number

  // Score composto (ranking)
  overallScore: number
}

// === ESTADO DO MERCADO ===

export interface MarketState {
  totalDemandEad: number
  totalDemandGraduation: number
  totalDemandPostGrad: number
  averageTuitionEad: number
  averageTuitionGraduation: number
  averageTuitionPostGrad: number
  economicIndex: number // cenário macroeconômico (PIB)
  regulatoryPressure: number // pressão regulatória MEC
  events: MarketEvent[]
}

export interface MarketEvent {
  type: 'regulation' | 'crisis' | 'opportunity' | 'trend'
  title: string
  description: string
  impact: Partial<Record<string, number>>
  duration: number // rodadas de duração
}

// === RESULTADO DA RODADA ===

export interface RoundResult {
  teamId: string
  round: number
  incomeStatement: IncomeStatement
  balanceSheet: BalanceSheet
  cashFlow: CashFlowStatement
  kpis: KPIs
  marketData: {
    marketShare: number
    studentsEad: number
    studentsGraduation: number
    studentsPostGrad: number
    totalStudents: number
    newEnrollments: number
    dropouts: number
  }
}

// === SCORING ===

export interface ScoringWeights {
  financialPerformance: number  // 0.30
  marketPosition: number        // 0.20
  operationalEfficiency: number // 0.15
  esgScore: number              // 0.15
  cashManagement: number        // 0.10
  strategicConsistency: number  // 0.10
}
