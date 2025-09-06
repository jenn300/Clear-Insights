'use client'

import { KPISummary } from '@/lib/normalize'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, Area } from 'recharts'

interface ChartsProps {
  summary: KPISummary
}

export default function Charts({ summary }: ChartsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const formatMonth = (month: string) => {
    const date = new Date(month + '-01')
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
  }

  const chartData = summary.months.map((month, index) => ({
    month: formatMonth(month),
    revenue: summary.revenueByMonth[index],
    cogs: summary.cogsByMonth?.[index] ?? 0,
    ebitda: summary.ebitdaByMonth?.[index] ?? 0,
    mrr: summary.mrrByMonth[index] ?? 0,
    burn: summary.burnByMonth[index]
  }))

  return (
    <div className="space-y-8">
      {/* MRR Trend Line Chart */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Recurring Revenue Trend</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tickFormatter={formatCurrency} 
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              formatter={(value: number) => [formatCurrency(value), '']}
              labelFormatter={(label) => `Month: ${label}`}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="mrr" 
              stroke="#0ea5e9" 
              strokeWidth={3}
              name="MRR"
              dot={{ fill: '#0ea5e9', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#0ea5e9', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Burn Rate Line Chart */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Burn Rate</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tickFormatter={formatCurrency} 
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              formatter={(value: number) => [formatCurrency(value), '']}
              labelFormatter={(label) => `Month: ${label}`}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="burn" 
              stroke={chartData[chartData.length - 1]?.burn >= 0 ? "#ef4444" : "#22c55e"}
              strokeWidth={3}
              name="Burn Rate"
              dot={{ 
                fill: chartData[chartData.length - 1]?.burn >= 0 ? "#ef4444" : "#22c55e", 
                strokeWidth: 2, 
                r: 4 
              }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
} 