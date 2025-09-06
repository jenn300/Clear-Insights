import { RawRow, KPISummary } from './types';

export function computeKPIs(rows: RawRow[]): KPISummary {
  // Normalize months and sort ascending
  const uniqueMonths = [...new Set(rows.map(row => row.Month))].sort();
  
  // Aggregate by month
  const monthlyData = uniqueMonths.map(month => {
    const monthRows = rows.filter(row => row.Month === month);
    
    const revenue = monthRows.reduce((sum, row) => sum + row.Revenue, 0);
    const marketingSpend = monthRows.reduce((sum, row) => sum + row.MarketingSpend, 0);
    const fixedCosts = monthRows.reduce((sum, row) => sum + row.FixedCosts, 0);
    const newCustomers = monthRows.reduce((sum, row) => sum + row.NewCustomers, 0);
    
    // Take latest employees count for the month (if any)
    const employees = monthRows.length > 0 ? monthRows[monthRows.length - 1].Employees : undefined;
    
    return {
      month,
      revenue,
      costs: marketingSpend + fixedCosts,
      mrr: revenue,
      arr: revenue * 12,
      burn: (marketingSpend + fixedCosts) - revenue,
      newCustomers,
      employees
    };
  });

  // Extract arrays for the summary
  const months = monthlyData.map(d => d.month);
  const revenueByMonth = monthlyData.map(d => d.revenue);
  const costsByMonth = monthlyData.map(d => d.costs);
  const mrrByMonth = monthlyData.map(d => d.mrr);
  const arrByMonth = monthlyData.map(d => d.arr);
  const burnByMonth = monthlyData.map(d => d.burn);

  // Calculate latest values
  const latestMRR = mrrByMonth[mrrByMonth.length - 1] || 0;
  const totalARR = latestMRR * 12;
  const latestBurn = burnByMonth[burnByMonth.length - 1] || 0;

  // Calculate latest CAC
  let latestCAC: number | null = null;
  if (monthlyData.length > 0) {
    const latestMonth = monthlyData[monthlyData.length - 1];
    if (latestMonth.newCustomers > 0) {
      const latestMarketingSpend = rows
        .filter(row => row.Month === latestMonth.month)
        .reduce((sum, row) => sum + row.MarketingSpend, 0);
      latestCAC = latestMarketingSpend / latestMonth.newCustomers;
    }
  }

  // Calculate ARR per Employee
  let arrPerEmployee: number | null = null;
  if (monthlyData.length > 0) {
    const latestMonth = monthlyData[monthlyData.length - 1];
    if (latestMonth.employees && latestMonth.employees > 0) {
      arrPerEmployee = totalARR / latestMonth.employees;
    }
  }

  // Calculate approximate NDR
  let approxNDR: number | null = null;
  if (monthlyData.length >= 2) {
    const latestMonth = monthlyData[monthlyData.length - 1];
    const prevMonth = monthlyData[monthlyData.length - 2];
    
    // Get customers present in both months
    const latestCustomers = rows.filter(row => row.Month === latestMonth.month);
    const prevCustomers = rows.filter(row => row.Month === prevMonth.month);
    
    const latestCustomerIds = new Set(latestCustomers.map(row => row.Customer));
    const prevCustomerIds = new Set(prevCustomers.map(row => row.Customer));
    
    // Find overlapping customers
    const overlappingCustomers = [...latestCustomerIds].filter(id => prevCustomerIds.has(id));
    
    if (overlappingCustomers.length > 0) {
      const latestRevenue = latestCustomers
        .filter(row => overlappingCustomers.includes(row.Customer))
        .reduce((sum, row) => sum + row.Revenue, 0);
      
      const prevRevenue = prevCustomers
        .filter(row => overlappingCustomers.includes(row.Customer))
        .reduce((sum, row) => sum + row.Revenue, 0);
      
      if (prevRevenue > 0) {
        approxNDR = (latestRevenue / prevRevenue) * 100;
      }
    }
  }

  return {
    months,
    revenueByMonth,
    costsByMonth,
    cogsByMonth: costsByMonth, // Map costs to cogs for compatibility
    ebitdaByMonth: months.map(() => 0), // Not available in CSV approach
    mrrByMonth,
    arrByMonth,
    burnByMonth,
    salesMarketingByMonth: months.map(() => 0), // Not available in CSV approach
    newCustomersByMonth: monthlyData.map(d => d.newCustomers),
    latestBurn,
    latestCAC,
    approxNDR,
    arrPerEmployee
  };
} 