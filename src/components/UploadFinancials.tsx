// src/components/UploadFinancials.tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import { useEntities, type Entity } from "@/context/EntitiesProvider";

export default function UploadFinancials() {
  const { entities } = useEntities();
  const subsidiaries = useMemo(
    () => entities.filter(e => e.type === "subsidiary"),
    [entities]
  );

  const [selected, setSelected] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="space-y-4">
      {/* Inline debug — remove later */}
      <div className="text-xs text-gray-500">
        entities: {entities.length} | subs: {subsidiaries.length} — {subsidiaries.map(s => s.name).join(", ")}
      </div>

      <label className="block text-sm font-medium text-gray-700">Entity</label>
      <select
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className="w-full rounded-lg border px-3 py-2"
      >
        <option value="">Select an entity…</option>
        {subsidiaries.map(s => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      <input
        type="file"
        accept=".xlsx,.xls"
        disabled={!selected}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block w-full rounded-lg border px-3 py-2 disabled:opacity-50"
      />

      {selected && file && (
        <div className="text-sm text-green-700">
          ✓ Ready to upload <b>{file.name}</b> for{" "}
          <b>{subsidiaries.find(s => s.id === selected)?.name}</b>
        </div>
      )}
    </div>
  );
} 