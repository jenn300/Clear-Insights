"use client";
import { useEffect, useState } from "react";
import ComparativeMetrics from "./ComparativeMetrics";

type Onboarding = {
  industry?: string;
  companyDescription?: string; // this was your “companyProfile”
  region?: string;
  stage?: string;
  website?: string;
  companyName?: string;
};

export default function ComparativesContainer() {
  const [ob, setOb] = useState<Onboarding | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("onboarding:v1");
      setOb(raw ? JSON.parse(raw) : {});
    } catch {
      setOb({});
    }
  }, []);

  if (!ob) return null;

  return (
    <ComparativeMetrics
      industry={ob.industry || "B2B SaaS"}
      companyProfile={ob.companyDescription || "Software company"}
      region={ob.region || "North America"}
      stage={ob.stage || "Growth"}
    />
  );
}
