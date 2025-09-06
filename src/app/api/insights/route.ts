import { NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType, type Schema } from "@google/generative-ai";

export const runtime = "nodejs";
const ROUTE_VERSION = "insights:v4-json-schema";

// --- keep your existing ruleBased(summary) here (optional) ---

function buildPrompt(summary: any, context: any) {
  // Minimal instruction because schema will enforce the shape
  return `
Be concise, executive-facing. If months <= 2, give level-based takeaways; if >=3, include MoM deltas with month names and %.
CONTEXT=${JSON.stringify(context || {})}
SUMMARY=${JSON.stringify(summary || {})}
`.trim();
}

// Strict response schema
const responseSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    bullets: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "4–5 concise executive bullets",
    },
    recommendations: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "2–3 prioritized recommendations",
    },
  },
  required: ["bullets", "recommendations"],
};

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    let payload: any = {};
    try { payload = raw ? JSON.parse(raw) : {}; } catch { payload = {}; }

    const summary = payload?.summary || {};
    const context = payload?.context || {};

    // Diagnostic log (server)
    console.log("[AI] months:", Array.isArray(summary?.months) ? summary.months.length : 0, summary?.months);

    // Fallback if no key
    if (!process.env.GEMINI_API_KEY) {
      const fallback = { bullets: ["No GEMINI_API_KEY set."], recommendations: ["Set GEMINI_API_KEY in .env.local"] };
      return NextResponse.json({ ...fallback, version: ROUTE_VERSION });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema,           // <- typed as Schema
        temperature: 0.3,
      },
    });

    const result = await model.generateContent(buildPrompt(summary, context));
    const text = result.response.text() || "{}";

    // text should already be valid JSON because of responseSchema
    let parsed: any;
    try { parsed = JSON.parse(text); } catch { parsed = null; }

    if (!parsed) {
      // ultra-safe fallback; should rarely trigger with schema on
      parsed = { bullets: ["Could not parse JSON."], recommendations: ["Try again."] };
    }

    return NextResponse.json({ ...parsed, version: ROUTE_VERSION });
  } catch (e: any) {
    console.error("Insights error:", e);
    // Last-resort fallback response
    return NextResponse.json({
      bullets: ["Server error while generating insights."],
      recommendations: ["Retry shortly."],
      version: ROUTE_VERSION,
    }, { status: 500 });
  }
}
