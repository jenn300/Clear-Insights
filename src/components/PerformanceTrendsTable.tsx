"use client";

import React from "react";

type PerformanceTrendsTableProps = {
  data: {
    months: string[];
    revenueByMonth: number[];
    cogsByMonth: number[];
    ebitdaByMonth: number[];
  };
  isConsolidated: boolean;
};

export function PerformanceTrendsTable({ data, isConsolidated }: PerformanceTrendsTableProps) {
  const { months, revenueByMonth, cogsByMonth, ebitdaByMonth } = data;

  function fmt(n: any) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 0 }) : "-";
  }

  return (
    <section className="rounded-2xl border bg-white p-4">
      <h3 className="text-lg font-semibold">
        Performance Trends {isConsolidated ? "(Consolidated)" : ""}
      </h3>
      <div className="overflow-x-auto text-xs mt-2">
        <table className="w-full text-center">
          <thead>
            <tr className="border-b">
              <th className="py-1 text-left min-w-[120px]">Metric</th>
              {months.map((month, index) => (
                <th key={index} className="py-1 px-2 min-w-[80px]">{month}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-2 text-left">Total Revenue</td>
              {revenueByMonth.map((value, index) => (
                <td key={index} className="py-2 px-2">{fmt(value)}</td>
              ))}
            </tr>
            <tr>
              <td className="py-2 text-left">COGS</td>
              {cogsByMonth.map((value, index) => (
                <td key={index} className="py-2 px-2">{fmt(value)}</td>
              ))}
            </tr>
            <tr>
              <td className="py-2 text-left">EBITDA</td>
              {ebitdaByMonth.map((value, index) => (
                <td key={index} className="py-2 px-2">{fmt(value)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
} 