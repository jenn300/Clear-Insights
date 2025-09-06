import { askGemini } from './gemini';

export interface AIProvider {
  generateInsights: (prompt: string) => Promise<string>;
}

export class GeminiProvider implements AIProvider {
  async generateInsights(prompt: string): Promise<string> {
    try {
      return await askGemini(prompt);
    } catch (error) {
      console.error('Gemini AI error:', error);
      throw new Error('Failed to generate insights with Gemini AI');
    }
  }
}

// Factory function to get the appropriate AI provider
export function getAIProvider(): AIProvider {
  if (process.env.GEMINI_API_KEY) {
    return new GeminiProvider();
  }
  
  // Fallback to a mock provider if no API keys are configured
  return {
    generateInsights: async (prompt: string) => {
      console.log('Mock AI provider - no API keys configured');
      return 'AI insights are not available. Please configure your API keys.';
    }
  };
}

// Helper function to create business context-aware prompts
export function createBusinessPrompt(
  kpiData: any,
  businessContext: any,
  companyName: string = 'Your Company'
): string {
  return `You are a business analyst providing executive insights for ${companyName}.

Business Context:
- Industry: ${businessContext.industry}${businessContext.industryOther ? ` (${businessContext.industryOther})` : ''}
- Revenue Models: ${businessContext.revenueModels.join(', ')}
- Deal Motion: ${businessContext.dealMotion}
- Top KPIs: ${businessContext.topKPIs.join(', ')}
- Acquisition Channels: ${businessContext.acquisitionChannels.join(', ')}
- Pricing Models: ${businessContext.pricingModels.join(', ')}

Based on the following KPI data, provide a concise executive summary and actionable recommendations:

**Current Metrics:**
- Annual Recurring Revenue (ARR): $${kpiData.totalARR?.toLocaleString() || 'N/A'}
- Monthly Recurring Revenue (MRR): $${kpiData.latestMRR?.toLocaleString() || 'N/A'}
- Customer Acquisition Cost (CAC): $${kpiData.latestCAC?.toLocaleString() || 'N/A'}
- Burn Rate: $${Math.abs(kpiData.latestBurn || 0).toLocaleString()} ${(kpiData.latestBurn || 0) < 0 ? 'profit' : 'loss'}
- Net Dollar Retention: ${kpiData.approxNDR?.toFixed(1) || 'N/A'}%

**Monthly Data Points:** ${kpiData.months?.length || 0} months of data

Please provide:

1. A 5-bullet executive summary highlighting key trends and insights
2. 2-3 actionable recommendations for improvement

Format your response as JSON with this structure:
{
  "summary": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"]
}

Keep each point concise and executive-friendly. Focus on business impact and actionable insights.`;
} 