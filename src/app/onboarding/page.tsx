"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import EntitiesBox from "@/components/EntitiesBox";
import { useRouter } from "next/navigation";
// If you have NOT added the uploads store yet, comment this next line out for now:
// import { useUploadsStore } from "@/store/uploadsStore";

import {
  INDUSTRIES,
  REVENUE_MODELS,
  DEAL_MOTIONS,
  KPIS,
  CHANNELS,
  PRICING,
  CADENCES,
  type OnboardingForm,
  type Industry,
  type RevenueModel,
  type DealMotion,
  type KPI,
  type Channel,
  type PricingModel,
  type Cadence,
} from "@/lib/onboarding";

// Reset button component
function ResetAppButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      className="text-sm px-3 py-1.5 rounded-md border hover:bg-gray-50"
      title="Clear entities, onboarding and uploads"
      onClick={async () => {
        // flag so onboarding doesn't reload prior form
        sessionStorage.setItem("app:reset", "1");

        // If you later add the uploads store, uncomment these lines:
        // try { await useUploadsStore.getState().clearAll(); } catch {}

        // clear saved onboarding + entities
        try {
          localStorage.removeItem("entities:v1");
          localStorage.removeItem("onboarding:v1");
        } catch {}

        router.push("/welcome");
      }}
    >
      Reset workspace
    </button>
  );
}



export default function OnboardingPage() {
  const [form, setForm] = useState<OnboardingForm>({
    industry: "B2B SaaS",
    industryOther: "",
    revenueModels: ["Per-seat"],
    dealMotion: "Mid-market ($20k–$100k)",
    topKPIs: ["ARR growth", "MRR growth", "Net Dollar Retention"],
    knownEvents: "",
    acquisitionChannels: ["Paid search"],
    pricingModels: ["Per-seat"],
    website: "",
    companyDescription: "",
    anomalyRules: {
      momChangePct: 15,
      crossesThreshold: true,
      seasonalityAdjusted: false,
    },
    cadence: "On upload",
  });

  // Load saved data from localStorage unless a reset was requested
  useEffect(() => {
    const wasReset = sessionStorage.getItem("app:reset") === "1";
    if (wasReset) {
      // let the provider consume and remove this flag;
      // we intentionally don't load saved onboarding form now
      return;
    }
    const saved = localStorage.getItem("onboarding:v1");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setForm((prev) => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error("Failed to parse saved onboarding data:", e);
      }
    }
  }, []);

  // Save to localStorage whenever form changes
  useEffect(() => {
    localStorage.setItem("onboarding:v1", JSON.stringify(form));
  }, [form]);

  const handleMultiSelect = (
    field: keyof Pick<OnboardingForm, 'revenueModels' | 'topKPIs' | 'acquisitionChannels' | 'pricingModels'>,
    value: RevenueModel | KPI | Channel | PricingModel
  ) => {
    setForm(prev => {
      const current = prev[field] as any[];
      const newValue = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      
      // Special handling for topKPIs (exactly 3)
      if (field === 'topKPIs' && newValue.length > 3) {
        newValue.shift(); // Remove oldest selection
      }
      
      return { ...prev, [field]: newValue };
    });
  };

return (
  <div className="min-h-screen bg-slate-50">
    {/* Top band / hero */}
    <header className="bg-sky-50 border-b border-sky-100">
      <div className="mx-auto max-w-6xl px-6 py-8 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs tracking-wider uppercase text-sky-700/70 font-medium">
            ClearInsights
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900">
            Business Context Setup
          </h1>
          <p className="mt-2 text-slate-600">
            Help us tailor AI insights to your specific business model and industry.
          </p>
        </div>
        <div className="shrink-0">
          <ResetAppButton />
        </div>
      </div>
    </header>

    <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
      {/* Helper: consistent section styling */}
      {/* Use these class strings on all cards */}
      {/* titleClass: adds a calm left accent + tidy spacing */}
      {/* cardClass: soft border + subtle elevation */}
      {(() => {
        const titleClass =
          "text-[15px] font-semibold text-slate-900 pl-3 border-l-4 border-sky-500";
        const cardClass =
          "rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow p-6";

        return (
          <>
            {/* Company Context */}
            <section className={cardClass}>
              <h2 className={titleClass}>Company Context</h2>
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Industry */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Industry
                  </label>
                  <select
                    value={form.industry}
                    onChange={(e) =>
                      setForm({ ...form, industry: e.target.value as Industry })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-sky-500"
                  >
                    {INDUSTRIES.map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                  </select>
                  {form.industry === "Other" && (
                    <input
                      type="text"
                      placeholder="Specify industry"
                      value={form.industryOther}
                      onChange={(e) =>
                        setForm({ ...form, industryOther: e.target.value })
                      }
                      className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-sky-500"
                    />
                  )}
                </div>

                {/* Deal Motion */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Deal Motion
                  </label>
                  <select
                    value={form.dealMotion}
                    onChange={(e) =>
                      setForm({ ...form, dealMotion: e.target.value as any })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-sky-500"
                  >
                    {DEAL_MOTIONS.map((motion) => (
                      <option key={motion} value={motion}>
                        {motion}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Company Website URL */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Company Website URL
                  </label>
                  <input
                    type="url"
                    name="website"
                    placeholder="https://example.com"
                    value={form.website || ""}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-sky-500"
                  />
                </div>

                {/* Cadence */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Update Cadence
                  </label>
                  <select
                    value={form.cadence}
                    onChange={(e) =>
                      setForm({ ...form, cadence: e.target.value as Cadence })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-sky-500"
                  >
                    {CADENCES.map((cadence) => (
                      <option key={cadence} value={cadence}>
                        {cadence}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Company Description
                </label>
                <textarea
                  name="companyDescription"
                  rows={3}
                  placeholder="What the company does, ICP, products, pricing posture, etc."
                  value={form.companyDescription || ""}
                  onChange={(e) =>
                    setForm({ ...form, companyDescription: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-sky-500"
                />
              </div>
            </section>

            {/* Business Model */}
            <section className={cardClass}>
              <h2 className={titleClass}>Business Model</h2>
              <div className="mt-5 space-y-6">
                {/* Revenue Models */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Revenue Models (select all that apply)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {REVENUE_MODELS.map((model) => (
                      <label key={model} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={form.revenueModels.includes(model)}
                          onChange={() => handleMultiSelect("revenueModels", model)}
                          className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                        />
                        <span className="ml-2 text-sm text-slate-700">{model}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Pricing Models */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Pricing Models (select all that apply)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {PRICING.map((model) => (
                      <label key={model} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={form.pricingModels.includes(model)}
                          onChange={() => handleMultiSelect("pricingModels", model)}
                          className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                        />
                        <span className="ml-2 text-sm text-slate-700">{model}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Acquisition Channels */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Acquisition Channels (select all that apply)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {CHANNELS.map((channel) => (
                      <label key={channel} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={form.acquisitionChannels.includes(channel)}
                          onChange={() => handleMultiSelect("acquisitionChannels", channel)}
                          className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                        />
                        <span className="ml-2 text-sm text-slate-700">{channel}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* KPIs & Monitoring */}
            <section className={cardClass}>
              <h2 className={titleClass}>KPIs & Monitoring</h2>
              <div className="mt-5 space-y-6">
                {/* Top KPIs */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Top 3 KPIs to Monitor (exactly 3, in order of priority)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {KPIS.map((kpi) => (
                      <label key={kpi} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={form.topKPIs.includes(kpi)}
                          onChange={() => handleMultiSelect("topKPIs", kpi)}
                          className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                        />
                        <span className="ml-2 text-sm text-slate-700">{kpi}</span>
                      </label>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Selected: {form.topKPIs.length}/3
                  </p>
                </div>

                {/* Known Events */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Known Events or Seasonality
                  </label>
                  <textarea
                    name="knownEvents"
                    rows={2}
                    placeholder="e.g., Q4 holiday season, annual conference, fiscal year end"
                    value={form.knownEvents || ""}
                    onChange={(e) =>
                      setForm({ ...form, knownEvents: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-sky-500"
                  />
                </div>

                {/* Anomaly Rules */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Anomaly Detection Rules
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={form.anomalyRules.crossesThreshold}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            anomalyRules: {
                              ...form.anomalyRules,
                              crossesThreshold: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                      <span className="ml-2 text-sm text-slate-700">
                        Alert on threshold crossings
                      </span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={form.anomalyRules.seasonalityAdjusted}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            anomalyRules: {
                              ...form.anomalyRules,
                              seasonalityAdjusted: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                      <span className="ml-2 text-sm text-slate-700">
                        Adjust for seasonality
                      </span>
                    </label>

                    <div className="flex items-center gap-3">
                      <label className="text-sm text-slate-700">
                        MoM change threshold:
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={form.anomalyRules.momChangePct || 15}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            anomalyRules: {
                              ...form.anomalyRules,
                              momChangePct: Number(e.target.value),
                            },
                          })
                        }
                        className="w-20 rounded border border-slate-300 px-2 py-1 text-center focus:border-sky-500 focus:ring-sky-500"
                      />
                      <span className="text-sm text-slate-500">%</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Parent & Subsidiaries */}
            <section className={cardClass}>
              <h2 className={titleClass}>Parent & Subsidiaries</h2>
              <p className="mt-4 text-sm text-slate-600">
                Add the companies you'll be uploading financial data for. This helps
                organize multi-entity data.
              </p>
              <div className="mt-5">
                <EntitiesBox />
              </div>
            </section>

            {/* Footer actions */}
            <section className="flex items-center justify-between pt-2">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-emerald-50 text-emerald-800 text-sm">
                <svg
                  className="w-4 h-4 mr-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Settings saved automatically
              </div>

              <Link
                href="/dashboard"
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 shadow-sm"
              >
                <span>Continue to KPI Dashboard</span>
                <svg
                  className="w-5 h-5 ml-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </section>
          </>
        );
      })()}
    </main>
  </div>
);


} 