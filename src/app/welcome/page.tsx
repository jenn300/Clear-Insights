"use client";
import { useState } from "react";
import Link from "next/link";

export default function WelcomePage() {
  const [cleared, setCleared] = useState(false);

  const handleReset = () => {
    try {
      localStorage.removeItem("entities:v1");
      localStorage.removeItem("uploads:v1");
      window.location.href = "/";
    } catch {}
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="w-full px-8 py-20 text-center">
        {/* Logo/Brand */}
        <div className="mb-12">
          <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center">
            <svg
              width="96"
              height="96"
              viewBox="0 0 48 48"
              role="img"
              aria-label="ClearInsights logo"
              className="shrink-0"
            >
              <circle cx="24" cy="24" r="24" fill="#3B82F6" />
              <circle
                cx="20"
                cy="20"
                r="10"
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="28"
                y1="28"
                x2="35"
                y2="35"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect x="15" y="18" width="2" height="6" fill="#fff" />
              <rect x="19" y="16" width="2" height="8" fill="#fff" />
              <rect x="23" y="19" width="2" height="5" fill="#fff" />
            </svg>
          </div>

          <h1 className="text-6xl font-extrabold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            ClearInsights
          </h1>
          <p className="mt-6 text-xl text-gray-600 max-w-2xl mx-auto">
            Your financial story, unveiled — tailored KPIs, smart benchmarks, and AI insights,
            now in one clean dashboard.
          </p>
        </div>

        {/* Hero Preview Image */}
        <div className="mt-12 mb-16">
          <img
            src="/preview/dashboard-sample.png"
            alt="ClearInsights dashboard preview"
            className="mx-auto rounded-xl shadow-2xl border border-gray-200 w-full max-w-5xl"
          />
        </div>

        {/* Status Message */}
        {cleared && (
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200">
              <div className="w-2 h-2 rounded-full mr-2 bg-green-500"></div>
              Workspace cleared successfully
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          <Link
            href="/onboarding"
            className="group relative inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-10 py-5 text-lg text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
          >
            <span className="relative z-10">Start Onboarding</span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-blue-800 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
          </Link>

          <Link
            href="/dashboard"
            className="group relative inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-gray-800 to-gray-900 px-10 py-5 text-lg text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
          >
            <span className="relative z-10">Go to Dashboard</span>
            <div className="absolute inset-0 bg-gradient-to-r from-gray-900 to-black rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
          </Link>
        </div>

        {/* Reset Button */}
        <div className="mt-10">
          <button
            onClick={handleReset}
            className="inline-flex items-center px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            Reset Workspace
          </button>
        </div>

        {/* Footer */}
        <div className="mt-16 border-t border-gray-200 pt-6">
          <p className="text-sm text-gray-500">
            Use the Reset button above to clear all local data and start fresh.
          </p>
        </div>
      </div>
    </main>
  );
}
