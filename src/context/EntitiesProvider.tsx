// src/context/EntitiesProvider.tsx
"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Entity = {
  id: string;
  name: string;
  type: "parent" | "subsidiary";
};

type Ctx = {
  entities: Entity[];
  addEntity: (e: Entity) => void;
  removeEntity: (id: string) => void;
  clearAll: () => void;
};

const EntitiesContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "entities:v1";

export function EntitiesProvider({ children }: { children: React.ReactNode }) {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Entity[];
        if (Array.isArray(parsed)) {
          setEntities(parsed);
        }
      }
    } catch (e) {
      console.warn("[EntitiesProvider] Failed to parse local entities:", e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entities));
    } catch {}
  }, [entities]);

  useEffect(() => {
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue) as Entity[];
          if (Array.isArray(parsed)) setEntities(parsed);
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo<Ctx>(() => ({
    entities,
    addEntity: (e) => {
      setEntities((prev) => {
        const exists = prev.some(p => p.name.trim().toLowerCase() === e.name.trim().toLowerCase() && p.type === e.type);
        return exists ? prev : [...prev, e];
      });
    },
    removeEntity: (id) => setEntities((prev) => prev.filter((e) => e.id !== id)),
    clearAll: () => setEntities([]),
  }), [entities]);

  if (!isHydrated) {
    // Return a loading state instead of null to prevent navigation issues
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return <EntitiesContext.Provider value={value}>{children}</EntitiesContext.Provider>;
}

export function useEntities() {
  const ctx = useContext(EntitiesContext);
  if (!ctx) throw new Error("useEntities must be used within EntitiesProvider");
  return ctx;
} 