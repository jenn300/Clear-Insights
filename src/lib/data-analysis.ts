import { buildSummary } from "@/lib/normalize";
import { generateInsights } from "@/lib/insights";

// This is the shape of the final data we expect for the dashboard
export type FinancialData = {
  summary: {
    months: string[];
    revenueByMonth: number[];
    cogsByMonth: number[];
    ebitdaByMonth: number[];
    mrrByMonth?: number[];
    arrByMonth?: number[];
    burnByMonth?: number[];
    salesMarketingByMonth?: number[];
    newCustomersByMonth?: number[];
    latestBurn?: number | null;
    latestCAC?: number | null;
    approxNDR?: number | null;
    arrPerEmployee?: number | null;
    costsByMonth?: number[];
  };
  insights: any;
  comparatives: any;
  isConsolidated?: boolean;
};

// This function processes the consolidated data and returns it in the final format
export async function getFinancialData(
  files: { [key: string]: any[][] },
  options: { isConsolidated: boolean }
): Promise<FinancialData> {
  return new Promise((resolve) => {
    // Simulate API call and processing time
    setTimeout(() => {
      console.log("🔍 [DEBUG] getFinancialData called with files:", files);
      console.log("🔍 [DEBUG] Files keys:", Object.keys(files));
      
      const incomeStatement = files.incomeStatement;
      console.log("🔍 [DEBUG] Income statement data:", incomeStatement);
      
      let summary = null;

      if (incomeStatement) {
        // The buildSummary function will process the income statement data
        // We need to convert the raw array format to the expected format
        const processedIncome = processIncomeStatementData(incomeStatement);
        console.log("🔍 [DEBUG] Processed income data:", processedIncome);
        
        if (processedIncome) {
          summary = buildSummary(processedIncome, null, null);
          console.log("🔍 [DEBUG] Built summary:", summary);
        } else {
          console.log("🔍 [DEBUG] Failed to process income statement data");
        }
      } else {
        console.log("🔍 [DEBUG] No income statement data found");
      }

      // Generate mock insights
      const insights = generateInsights(summary);

      resolve({
        summary,
        insights,
        comparatives: { peers: [] }, // Placeholder for now
        isConsolidated: options.isConsolidated,
      });
    }, 1000); // Simulate a network delay
  });
}

// Helper function to convert raw array data to the format expected by buildSummary
function processIncomeStatementData(rawData: any[][]): any {
  console.log("🔍 [DEBUG] processIncomeStatementData called with:", rawData);
  
  if (!rawData || rawData.length < 2) {
    console.log("🔍 [DEBUG] Raw data is null or too short:", rawData?.length);
    return null;
  }
  
  const headerRow = rawData[0];
  const monthKeys = headerRow.slice(1);
  console.log("🔍 [DEBUG] Header row:", headerRow);
  console.log("🔍 [DEBUG] Month keys:", monthKeys);
  
  // Convert to the format expected by buildSummary
  const byMonth: Record<string, any> = {};
  
  monthKeys.forEach((month: string) => {
    byMonth[month] = {};
  });
  
  console.log("🔍 [DEBUG] Processing rows:", rawData.slice(1).length);
  
  rawData.slice(1).forEach((row: any[], rowIndex: number) => {
    const lineItem = row[0];
    if (!lineItem) {
      console.log(`🔍 [DEBUG] Row ${rowIndex} has no line item:`, row);
      return;
    }
    
    console.log(`🔍 [DEBUG] Processing row ${rowIndex}:`, lineItem);
    
    monthKeys.forEach((month: string, index: number) => {
      const value = row[index + 1];
      console.log(`🔍 [DEBUG] Month ${month}, value:`, value, "type:", typeof value);
      
      if (typeof value === 'number') {
        // Map common line items to the expected format
        const lineItemLower = lineItem.toLowerCase();
        if (lineItemLower.includes('revenue') || lineItemLower.includes('sales')) {
          byMonth[month].totalRevenue = value;
          console.log(`🔍 [DEBUG] Set totalRevenue for ${month}:`, value);
        } else if (lineItemLower.includes('cogs') || lineItemLower.includes('cost of goods')) {
          byMonth[month].cogs = value;
          console.log(`🔍 [DEBUG] Set cogs for ${month}:`, value);
        } else if (lineItemLower.includes('ebitda')) {
          byMonth[month].ebitda = value;
          console.log(`🔍 [DEBUG] Set ebitda for ${month}:`, value);
        } else if (lineItemLower.includes('r&d') || lineItemLower.includes('research')) {
          byMonth[month].rnd = value;
        } else if (lineItemLower.includes('sales') && lineItemLower.includes('marketing')) {
          byMonth[month].snm = value;
        } else if (lineItemLower.includes('general') && lineItemLower.includes('administrative')) {
          byMonth[month].ga = value;
        } else if (lineItemLower.includes('hosting') || lineItemLower.includes('infrastructure')) {
          byMonth[month].hosting = value;
        }
      } else {
        console.log(`🔍 [DEBUG] Value for ${month} is not a number:`, value);
      }
    });
  });
  
  console.log("🔍 [DEBUG] Final byMonth structure:", byMonth);
  
  const result = {
    months: monthKeys,
    byMonth
  };
  
  console.log("🔍 [DEBUG] Returning processed data:", result);
  return result;
}
