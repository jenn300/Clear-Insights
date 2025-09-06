import Papa from 'papaparse';
import { RawRow } from './types';

export async function parseCsv(file: File): Promise<RawRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data as any[];
          const validatedRows: RawRow[] = [];
          
          for (const row of rows) {
            // Validate required headers exist
            if (!row['Customer'] || !row['Month'] || !row['Revenue'] || 
                !row['Seats'] || !row['Marketing Spend'] || !row['Fixed Costs'] || 
                !row['New Customers']) {
              reject(new Error('Missing required columns. Please ensure your CSV has: Customer, Month, Revenue, Seats, Marketing Spend, Fixed Costs, New Customers, Employees (optional)'));
              return;
            }

            // Validate Month format (YYYY-MM)
            const monthRegex = /^\d{4}-\d{2}$/;
            if (!monthRegex.test(row['Month'])) {
              reject(new Error('Invalid Month format. Please use YYYY-MM format (e.g., 2024-01)'));
              return;
            }

            // Coerce numeric fields safely
            const revenue = Number(row['Revenue']);
            const seats = Number(row['Seats']);
            const marketingSpend = Number(row['Marketing Spend']);
            const fixedCosts = Number(row['Fixed Costs']);
            const newCustomers = Number(row['New Customers']);
            const employees = row['Employees'] ? Number(row['Employees']) : undefined;

            // Check if numeric fields are valid
            if (isNaN(revenue) || isNaN(seats) || isNaN(marketingSpend) || 
                isNaN(fixedCosts) || isNaN(newCustomers) || 
                (employees !== undefined && isNaN(employees))) {
              reject(new Error('Invalid numeric values found. Please check your data.'));
              return;
            }

            // Check for negative values where inappropriate
            if (revenue < 0 || seats < 0 || marketingSpend < 0 || 
                fixedCosts < 0 || newCustomers < 0 || 
                (employees !== undefined && employees < 0)) {
              reject(new Error('Negative values found where not allowed. Please check your data.'));
              return;
            }

            validatedRows.push({
              Customer: String(row['Customer']).trim(),
              Month: String(row['Month']).trim(),
              Revenue: revenue,
              Seats: seats,
              MarketingSpend: marketingSpend,
              FixedCosts: fixedCosts,
              NewCustomers: newCustomers,
              Employees: employees
            });
          }

          if (validatedRows.length === 0) {
            reject(new Error('No valid data rows found. Please check your CSV file.'));
            return;
          }

          resolve(validatedRows);
        } catch (error) {
          reject(new Error('Error parsing CSV file: ' + (error as Error).message));
        }
      },
      error: (error) => {
        reject(new Error('Error reading CSV file: ' + error.message));
      }
    });
  });
} 