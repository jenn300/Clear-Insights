// src/components/EntitiesBox.tsx
"use client";
import { useEntities, type Entity } from "@/context/EntitiesProvider";
import { useState } from "react";

export default function EntitiesBox() {
  const { entities, addEntity, removeEntity } = useEntities();
  const [name, setName] = useState("");
  const [type, setType] = useState<"parent" | "subsidiary">("subsidiary");

  const onAdd = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const e: Entity = {
      id: crypto.randomUUID(),
      name: trimmed,
      type,
    };
    addEntity(e);
    setName("");
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <select
          className="rounded border px-2 py-1"
          value={type}
          onChange={e => setType(e.target.value as "parent" | "subsidiary")}
        >
          <option value="subsidiary">Subsidiary</option>
          <option value="parent">Parent</option>
        </select>
        <input
          className="flex-1 rounded border px-3 py-2"
          placeholder="Enter entity name and press Add"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") onAdd(); }}
        />
        <button onClick={onAdd} className="px-3 py-2 rounded bg-blue-600 text-white">
          Add
        </button>
      </div>

      <ul className="text-sm text-gray-700 list-disc pl-5">
        {entities.map(e => (
          <li key={e.id} className="flex items-center justify-between">
            <span>{e.name} <span className="text-gray-400">({e.type})</span></span>
            <button className="text-red-600 text-xs" onClick={() => removeEntity(e.id)}>remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
} 