"use client";

import { useState } from "react";
import { useEntities } from "@/context/EntitiesProvider";

export function EntitySelector() {
  const { entities } = useEntities();
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);

  // Always render the same structure to prevent hydration mismatch
  return (
    <section className="rounded-2xl border bg-white p-4">
      <h3 className="text-lg font-semibold mb-2">Select Entity</h3>
      {entities.length === 0 ? (
        <p className="text-sm text-gray-500">
          No entities found. Please add entities on the Onboarding page.
        </p>
      ) : (
        <select
          value={selectedEntityId || ""}
          onChange={(e) => setSelectedEntityId(e.target.value)}
          className="w-full p-2 border rounded-md"
        >
          <option value="">-- Select an Entity --</option>
          {entities.map(entity => (
            <option key={entity.id} value={entity.id}>
              {entity.name} ({entity.type})
            </option>
          ))}
        </select>
      )}
    </section>
  );
} 