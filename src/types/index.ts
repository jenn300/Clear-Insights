export interface KPIData {
  Customer: string
  Month: string
  Revenue: number
  Seats: number
  MarketingSpend: number
  FixedCosts: number
  NewCustomers: number
  Employees?: number
}

export interface ProcessedData {
  rawData: KPIData[]
  metrics: {
    arr: number
    mrr: number
    netDollarRetention: number
    cac: number
    burn: number
    arrPerEmployee?: number
  }
  monthlyData: {
    month: string
    revenue: number
    costs: number
    mrr: number
  }[]
  trends: {
    revenueGrowth: number
    costGrowth: number
    customerGrowth: number
  }
}

export interface AIInsight {
  summary: string[]
  recommendations: string[]
} 