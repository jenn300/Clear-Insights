import {
  ResponsiveContainer, ComposedChart, Bar, Line,
  XAxis, YAxis, Tooltip, Legend, CartesianGrid,
} from "recharts";
import { KPISummary } from '@/lib/normalize';

export default function PerformanceTrends({ summary }: { summary: KPISummary }) {
  const data = summary.months.map((m, i) => ({
    month: m, // you can format to "Aug 2025" for axis if you like
    revenue: Math.round(summary.revenueByMonth[i] ?? 0),
    cogs: Math.round(summary.cogsByMonth?.[i] ?? 0),
    ebitda: Math.round(summary.ebitdaByMonth?.[i] ?? 0),
  }));

  return (
    <div className="rounded-xl border bg-white p-4">
      <h3 className="text-lg font-semibold mb-3">Performance Trends — Revenue, COGS & EBITDA</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
            <Legend />
            {/* Bars */}
            <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" />   {/* blue */}
            <Bar dataKey="cogs"    name="COGS"    fill="#ef4444" />   {/* red  */}
            {/* EBITDA line (green) */}
            <Line
              type="monotone"
              dataKey="ebitda"
              name="EBITDA"
              stroke="#16a34a" // green-600 (explicit color OK here)
              strokeWidth={3}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
} 