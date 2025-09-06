// src/lib/aggregate.ts
import type { IncomeStatement, MonthKey } from "@/types/financial";

export function aggregateIncomeStatements(
  byEntity: Record<string, IncomeStatement>
) {
  const entities = Object.keys(byEntity || {});
  if (!entities.length) return null;

  // union of months across entities (assumes YYYY-MM)
  const monthsSet = new Set<MonthKey>();
  for (const e of entities) (byEntity[e]?.monthsOrdered || []).forEach((m) => monthsSet.add(m));
  const monthsOrdered = Array.from(monthsSet).sort();

  // index by label, sum per month
  const rowMap = new Map<string, Record<MonthKey, number>>();
  for (const e of entities) {
    const rows = byEntity[e]?.rows || [];
    for (const r of rows) {
      const existing = rowMap.get(r.label) || {};
      for (const m of monthsOrdered) {
        const add = Number(r.values?.[m] || 0);
        existing[m] = (existing[m] || 0) + (Number.isFinite(add) ? add : 0);
      }
      rowMap.set(r.label, existing);
    }
  }

  const rows = Array.from(rowMap.entries()).map(([label, months]) => ({ 
    label, 
    values: months 
  }));
  return { monthsOrdered, rows };
} 