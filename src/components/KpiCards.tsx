'use client'

import { KPISummary } from '@/lib/normalize'

// helpers
function formatIsoMonthLong(iso?: string | null) {
  if (!iso) return "—";
  const [y, m] = iso.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" });
}
function sum(arr: number[], start: number, end: number) {
  let s = 0;
  for (let i = start; i < end; i++) s += Number(arr[i] ?? 0);
  return s;
}

export default function KpiCards({ summary }: { summary: KPISummary }) {
  const n = summary?.months?.length || 0;
  const latestIdx = Math.max(0, n - 1);
  const latestIso = summary?.months?.[latestIdx] ?? null;
  const latestLabel = formatIsoMonthLong(latestIso);

  // Latest MRR = latest subscription revenue (or MRR if provided)
  const latestMRR = Number(summary?.mrrByMonth?.[latestIdx] ?? 0);
  const totalARR = latestMRR > 0 ? latestMRR * 12 : 0;

  // CAC over trailing 12 months
  const lookback = Math.min(12, n);
  const startIdx = Math.max(0, n - lookback);
  const smSpendT12M = sum(summary?.salesMarketingByMonth || [], startIdx, n);
  const newCustT12M = sum(summary?.newCustomersByMonth || [], startIdx, n);
  const cacT12M = newCustT12M > 0 ? smSpendT12M / newCustT12M : null;

  return (
    <div className="rounded-xl border bg-white p-4">
      <h3 className="text-lg font-semibold mb-3">Key Performance Indicators</h3>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* Date */}
        <div className="rounded-lg border p-3">
          <div className="text-xs text-slate-500">Date</div>
          <div className="text-base font-semibold">{latestLabel}</div>
        </div>

        {/* Total ARR = latest MRR × 12 */}
        <div className="rounded-lg border p-3">
          <div className="text-xs text-slate-500">Total ARR</div>
          <div className="text-base font-semibold">
            {totalARR > 0 ? `$${Math.round(totalARR).toLocaleString()}` : "—"}
          </div>
        </div>

        {/* Latest MRR = latest subscription revenue */}
        <div className="rounded-lg border p-3">
          <div className="text-xs text-slate-500">Latest MRR</div>
          <div className="text-base font-semibold">
            {latestMRR > 0 ? `$${Math.round(latestMRR).toLocaleString()}` : "—"}
          </div>
        </div>

        {/* Latest Burn (blank per request) */}
        <div className="rounded-lg border p-3">
          <div className="text-xs text-slate-500">Latest Burn</div>
          <div className="text-base font-semibold">&nbsp;</div>
        </div>

        {/* CAC (T12M S&M / T12M new customers) */}
        <div className="rounded-lg border p-3">
          <div className="text-xs text-slate-500">CAC (T12M)</div>
          <div className="text-base font-semibold">
            {cacT12M != null ? `$${Math.round(cacT12M).toLocaleString()}` : "N/A"}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            = Σ(S&M last 12 mo) / # new customers last 12 mo
          </div>
        </div>
      </div>
    </div>
  );
} 