// components/KpiTable.tsx
type KpiRow = { label: string; value: string | number; hint?: string };

type MonthItem = { month: string | Date };

function latestYYYYMM(months: MonthItem[]): string | undefined {
  if (!months?.length) return undefined;

  // Normalize to "YYYY-MM" strings
  const labels = months
    .map((m) => {
      if (m.month instanceof Date) {
        const y = m.month.getFullYear();
        const mm = String(m.month.getMonth() + 1).padStart(2, "0");
        return `${y}-${mm}`;
      }
      const s = String(m.month).trim();
      // Accept "YYYY-MM" only
      const match = s.match(/^(\d{4})-(\d{2})/);
      return match ? `${match[1]}-${match[2]}` : undefined;
    })
    .filter(Boolean) as string[];

  if (!labels.length) return undefined;

  // Since "YYYY-MM" compares lexicographically by date, max works
  return labels.reduce((a, b) => (a > b ? a : b));
}

function formatYYYYMMHuman(s?: string): string | undefined {
  if (!s) return undefined;
  const [y, m] = s.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toLocaleString("en-US", { month: "long", year: "numeric" }); // e.g., "August 2025"
}

export default function KpiTable({
  months,
  rows,
  title = "Key Performance Indicators",
}: {
  months: MonthItem[];
  rows: KpiRow[];
  title?: string;
}) {
  const latest = latestYYYYMM(months);
  const asOfText = formatYYYYMMHuman(latest);

  return (
    <div className="rounded-2xl border bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-xs text-gray-700">
          {asOfText ? `As of ${asOfText}` : "As of —"}
        </span>
      </div>

      <table className="w-full text-sm">
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b last:border-0">
              <td className="px-4 py-3 text-gray-600">{r.label}</td>
              <td className="px-4 py-3 text-right font-medium">
                {r.value}
                {r.hint ? (
                  <span className="ml-2 text-xs text-gray-400">{r.hint}</span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
} 