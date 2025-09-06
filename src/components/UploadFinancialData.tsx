// src/components/UploadFinancialData.tsx
"use client";

import { consolidateIncomeStatements } from "@/lib/consolidateIncomeStatements";
import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { useEntities } from "@/context/EntitiesProvider";

type FileType = "income" | "balance" | "customer";

type UploadBuckets = {
  income: Fle[];
  balance: File[];
  customer: File[];
};

type UploadState = Record<string, UploadBuckets>; // entityId -> buckets

const TYPE_LABEL: Record<FileType, string> = {
  income: "Income Statement",
  balance: "Balance Sheet",
  customer: "Customer Revenue",
};

function dedupe(existing: File[], incoming: File[]) {
  const key = (f: File) => `${f.name}::${f.size}::${f.lastModified}`;
  const seen = new Set(existing.map(key));
  const out = [...existing];
  for (const f of incoming) {
    const k = key(f);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(f);
    }
  }
  return out;
}

export default function UploadFinancialData({
  onAnalyzed,
}: {
  onAnalyzed: (data: any) => void;
}) {
  const { entities } = useEntities();
  const [selectedEntityId, setSelectedEntityId] = useState<string>("");
  const [selectedType, setSelectedType] = useState<FileType>("income");
  const [uploads, setUploads] = useState<UploadState>({});
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("");

  const entityOptions = useMemo(
    () => entities.map((e) => ({ id: e.id, name: e.name })),
    [entities]
  );

  const currentBuckets: UploadBuckets =
    uploads[selectedEntityId] ?? { income: [], balance: [], customer: [] };

  function ensureEntityBucket(entityId: string): UploadBuckets {
    return uploads[entityId] ?? { income: [], balance: [], customer: [] };
  }

  function handleFilesChosen(fileList: FileList | null) {
    if (!selectedEntityId) {
      setStatus("Please select an entity first.");
      return;
    }
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    setUploads((prev) => {
      const buckets = ensureEntityBucket(selectedEntityId);
      const updated: UploadBuckets = {
        ...buckets,
        [selectedType]: dedupe(buckets[selectedType], files),
      };
      return { ...prev, [selectedEntityId]: updated };
    });
    setStatus(
      `Added ${fileList.length} file(s) to ${TYPE_LABEL[selectedType]} for the selected entity.`
    );
  }

  function removeFile(entityId: string, type: FileType, fileIdx: number) {
    setUploads((prev) => {
      const buckets = ensureEntityBucket(entityId);
      const updatedTypeFiles = buckets[type].filter((_, i) => i !== fileIdx);
      const updated: UploadBuckets = { ...buckets, [type]: updatedTypeFiles };
      return { ...prev, [entityId]: updated };
    });
  }

  async function handleAnalyze() {
    setStatus("");
    setIsLoading(true);
    try {
      // 1) collect ONLY the Income Statement files across all entities
      const filesForConsolidation: Array<{ entityId: string; file: File }> = [];
      // If you're using the local uploads object from earlier:
      for (const [entityId, buckets] of Object.entries(uploads)) {
        for (const f of buckets.income) {
          filesForConsolidation.push({ entityId, file: f });
        }
      }
      // If you switched to the persistent uploads store (useUploadsStore), do this instead:
      // const filesForConsolidation = await useUploadsStore.getState().getIncomeFiles();

      if (filesForConsolidation.length === 0) {
        setStatus("No Income Statement files found. Select an entity, choose 'Income Statement', upload file(s), then run analysis.");
        return;
      }

      // 2) CONSOLIDATE
      const consolidated = await consolidateIncomeStatements(filesForConsolidation);

      // 3) Build the object your Dashboard expects, now including the vertical table
      const analysisResult = {
        summary: {
          months: consolidated.months,
          revenueByMonth: consolidated.revenueByMonth,
          subscriptionByMonth: consolidated.subscriptionByMonth, // 👈 NEW (for MRR)
          cogsByMonth: consolidated.cogsByMonth,
          ebitdaByMonth: consolidated.ebitdaByMonth,
          table: consolidated.table,                               // 👈 vertical table
        },
        insights: {
          version: "1.0",
          bullets: [
            `Income Statement files processed: ${filesForConsolidation.length}`,
            consolidated.months.length
              ? `Period: ${consolidated.months[0]} → ${consolidated.months[consolidated.months.length - 1]}`
              : "Period: n/a",
          ],
          recommendations: [
            "Monitor revenue & EBITDA trendlines monthly",
            "Track COGS efficiency and gross margin",
            "Investigate months with sudden variance",
          ],
          note: "Insights derived from consolidated Income Statement uploads.",
        },
        comparatives: { peers: [] },
        isConsolidated: filesForConsolidation.length > 1,
      };

      // 4) Send to the Dashboard (this is already in your code)
      onAnalyzed(analysisResult);

      setStatus(`Analysis complete. Processed ${filesForConsolidation.length} Income Statement file(s).`);
    } catch (err) {
      console.error(err);
      setStatus("Analysis failed. See console for details.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border bg-white p-4">
      <h3 className="text-lg font-semibold mb-2">Upload Financial Data</h3>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {/* Entity selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Entity
          </label>
          <select
            value={selectedEntityId}
            onChange={(e) => setSelectedEntityId(e.target.value)}
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="">Select an entity…</option>
            {entityOptions.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>

        {/* File type selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            File type
          </label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as FileType)}
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="income">Income Statement</option>
            <option value="balance">Balance Sheet</option>
            <option value="customer">Customer Revenue</option>
          </select>
        </div>

        {/* File picker */}
        <div className="flex items-end">
          <label
            htmlFor="file-upload"
            className={`w-full text-center px-4 py-2 rounded-md cursor-pointer transition-colors ${
              selectedEntityId
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-gray-300 text-gray-600 cursor-not-allowed"
            }`}
          >
            Select {TYPE_LABEL[selectedType]} Files
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".xlsx,.xls"
            multiple
            disabled={!selectedEntityId}
            onChange={(e) => handleFilesChosen(e.target.files)}
            className="hidden"
          />
        </div>
      </div>

      {/* Per-entity file lists */}
      <div className="space-y-4">
        {Object.entries(uploads).length === 0 ? (
          <p className="text-sm text-gray-500">
            No files uploaded yet. Select an entity, choose a file type, and
            pick one or more Excel files.
          </p>
        ) : (
          Object.entries(uploads).map(([entityId, buckets]) => {
            const entityName =
              entityOptions.find((e) => e.id === entityId)?.name || entityId;
            const sections: Array<[FileType, File[]]> = [
              ["income", buckets.income],
              ["balance", buckets.balance],
              ["customer", buckets.customer],
            ];
            return (
              <div key={entityId} className="border rounded-md p-3">
                <h4 className="font-medium mb-2">{entityName}</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {sections.map(([type, list]) => (
                    <div key={type} className="bg-gray-50 rounded p-2">
                      <div className="text-xs font-semibold mb-1">
                        {TYPE_LABEL[type]} ({list.length})
                      </div>
                      {list.length === 0 ? (
                        <div className="text-xs text-gray-500">
                          No files uploaded.
                        </div>
                      ) : (
                        <ul className="space-y-1">
                          {list.map((f, i) => (
                            <li
                              key={`${f.name}-${f.size}-${f.lastModified}-${i}`}
                              className="text-xs flex items-center justify-between"
                            >
                              <span className="truncate mr-2" title={f.name}>
                                {f.name}
                              </span>
                              <button
                                className="text-red-600 hover:underline"
                                onClick={() => removeFile(entityId, type, i)}
                                title="Remove file"
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 flex gap-3">
        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300"
        >
          {isLoading ? "Analyzing…" : "Run Analysis"}
        </button>
        {status && (
          <div className="text-sm text-gray-600 flex items-center">{status}</div>
        )}
      </div>
    </section>
  );
}
