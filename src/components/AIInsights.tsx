'use client'

import { useState, useEffect } from 'react'
import { ProcessedData, AIInsight } from '@/types'

interface AIInsightsProps {
  data: ProcessedData
  companyName: string
  isLoading: boolean
}

export default function AIInsights({ data, companyName, isLoading }: AIInsightsProps) {
  const [insights, setInsights] = useState<AIInsight | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (data && !insights && !isGenerating) {
      generateInsights()
    }
  }, [data, insights, isGenerating])

  const generateInsights = async () => {
    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data,
          companyName: companyName || 'Your Company'
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate insights')
      }

      const result = await response.json()
      setInsights(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate insights')
    } finally {
      setIsGenerating(false)
    }
  }

  if (isGenerating) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-white bg-primary-500 hover:bg-primary-400 transition ease-in-out duration-150 cursor-not-allowed">
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Generating AI insights...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
          <p className="text-danger-800 mb-4">{error}</p>
          <button
            onClick={generateInsights}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!insights) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Click the button below to generate AI-powered insights</p>
        <button
          onClick={generateInsights}
          className="btn-primary mt-4"
        >
          Generate Insights
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Executive Summary</h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <ul className="space-y-2">
            {insights.summary.map((point, index) => (
              <li key={index} className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                <span className="text-blue-900">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommendations */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Actionable Recommendations</h3>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <ul className="space-y-2">
            {insights.recommendations.map((recommendation, index) => (
              <li key={index} className="flex items-start">
                <span className="text-green-600 mr-2">→</span>
                <span className="text-green-900">{recommendation}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Regenerate Button */}
      <div className="text-center">
        <button
          onClick={generateInsights}
          className="btn-secondary"
        >
          Regenerate Insights
        </button>
      </div>
    </div>
  )
} 