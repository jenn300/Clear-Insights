"use client";
import { useEntities } from "@/context/EntitiesProvider";

export default function EntitiesDebug() {
  const { entities, addEntity } = useEntities();

  return (
    <div className="mt-4 rounded-lg border p-3 text-xs space-y-2">
      <div><b>[DEBUG]</b> Provider entities count: {entities.length}</div>
      <div><b>[DEBUG]</b> Provider names: {entities.map(e => `${e.type}:${e.name}`).join(", ") || "(none)"}</div>
      <div className="flex gap-2">
        <button
          className="rounded border px-2 py-1"
          onClick={() => {
            addEntity({ id: crypto.randomUUID(), name: "Sub A", type: "subsidiary" });
          }}
        >Add TEST Sub A (via provider)</button>
        <button
          className="rounded border px-2 py-1"
          onClick={() => {
            addEntity({ id: crypto.randomUUID(), name: "ParentCo", type: "parent" });
          }}
        >Add TEST Parent (via provider)</button>
      </div>
      <div className="text-xs text-gray-500">
        <b>[DEBUG]</b> Provider now handles localStorage automatically
      </div>
    </div>
  );
} 