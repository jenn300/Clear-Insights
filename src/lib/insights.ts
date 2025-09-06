import { KPISummary } from "./normalize";

export function generateInsights(summary: KPISummary | null) {
  if (!summary) {
    return {
      version: "1.0",
      bullets: ["No financial data available for analysis"],
      recommendations: ["Please upload financial data to generate insights"],
      note: "Data required for AI analysis"
    };
  }

  const { months, revenueByMonth, cogsByMonth, ebitdaByMonth, mrrByMonth } = summary;
  
  if (!months || months.length === 0) {
    return {
      version: "1.0",
      bullets: ["No monthly data available"],
      recommendations: ["Ensure your Excel files contain monthly columns"],
      note: "Monthly data required for trend analysis"
    };
  }

  // Calculate some basic insights
  const latestRevenue = revenueByMonth[revenueByMonth.length - 1] || 0;
  const latestCOGS = cogsByMonth[cogsByMonth.length - 1] || 0;
  const latestEBITDA = ebitdaByMonth[ebitdaByMonth.length - 1] || 0;
  
  const revenueGrowth = revenueByMonth.length > 1 
    ? ((latestRevenue - revenueByMonth[0]) / revenueByMonth[0] * 100).toFixed(1)
    : 0;

  const grossMargin = latestRevenue > 0 ? ((latestRevenue - latestCOGS) / latestRevenue * 100).toFixed(1) : 0;

  const insights = {
    version: "1.0",
    bullets: [
      `Latest monthly revenue: $${latestRevenue.toLocaleString()}`,
      `Revenue growth: ${revenueGrowth}%`,
      `Gross margin: ${grossMargin}%`,
      `Latest EBITDA: $${latestEBITDA.toLocaleString()}`,
      `Data covers ${months.length} months from ${months[0]} to ${months[months.length - 1]}`
    ],
    recommendations: [
      "Monitor revenue growth trends monthly",
      "Track gross margin improvements",
      "Analyze EBITDA trends for profitability",
      "Consider seasonal patterns in your data"
    ],
    note: "AI-generated insights based on uploaded financial data"
  };

  return insights;
}
