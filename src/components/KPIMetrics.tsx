'use client'

import { ProcessedData } from '@/types'

interface KPIMetricsProps {
  data: ProcessedData
}

export default function KPIMetrics({ data }: KPIMetricsProps) {
  const { metrics, trends } = data

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  const getTrendIcon = (value: number) => {
    if (value > 0) {
      return (
        <div className="flex items-center text-success-600">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L12 10.586 14.586 8H12z" clipRule="evenodd" />
          </svg>
          <span className="text-sm font-medium">+{formatPercentage(value)}</span>
        </div>
      )
    } else if (value < 0) {
      return (
        <div className="flex items-center text-danger-600">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M12 13a1 1 0 100 2h5a1 1 0 001-1v-5a1 1 0 10-2 0v2.586l-4.293-4.293a1 1 0 00-1.414 0L8 9.586l-4.293-4.293a1 1 0 00-1.414 1.414l5 5a1 1 0 001.414 0L12 11.414 14.586 14H12z" clipRule="evenodd" />
          </svg>
          <span className="text-sm font-medium">{formatPercentage(value)}</span>
        </div>
      )
    }
    return (
      <div className="flex items-center text-gray-500">
        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
        </svg>
        <span className="text-sm font-medium">0%</span>
      </div>
    )
  }

  const metricCards = [
    {
      title: 'Annual Recurring Revenue',
      value: formatCurrency(metrics.arr),
      trend: getTrendIcon(trends.revenueGrowth),
      description: 'Projected annual revenue based on current MRR'
    },
    {
      title: 'Monthly Recurring Revenue',
      value: formatCurrency(metrics.mrr),
      trend: getTrendIcon(trends.revenueGrowth),
      description: 'Current monthly recurring revenue'
    },
    {
      title: 'Customer Acquisition Cost',
      value: formatCurrency(metrics.cac),
      trend: getTrendIcon(-trends.costGrowth), // Lower is better for CAC
      description: 'Marketing spend per new customer'
    },
    {
      title: 'Burn Rate',
      value: formatCurrency(Math.abs(metrics.burn)),
      trend: getTrendIcon(-trends.costGrowth), // Lower is better for burn
      description: 'Monthly cash burn (expenses - revenue)',
      isNegative: metrics.burn < 0
    },
    {
      title: 'Net Dollar Retention',
      value: `${metrics.netDollarRetention.toFixed(1)}%`,
      trend: getTrendIcon(0), // Placeholder
      description: 'Revenue retention from existing customers'
    }
  ]

  // Add ARR per Employee if available
  if (metrics.arrPerEmployee !== undefined) {
    metricCards.push({
      title: 'ARR per Employee',
      value: formatCurrency(metrics.arrPerEmployee),
      trend: getTrendIcon(trends.revenueGrowth),
      description: 'Annual recurring revenue per employee'
    })
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {metricCards.map((metric, index) => (
        <div key={index} className="metric-card">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">{metric.title}</h3>
            {metric.trend}
          </div>
          <div className="mb-1">
            <span className={`text-2xl font-bold ${metric.isNegative ? 'text-danger-600' : 'text-gray-900'}`}>
              {metric.value}
            </span>
          </div>
          <p className="text-xs text-gray-500">{metric.description}</p>
        </div>
      ))}
    </div>
  )
} 