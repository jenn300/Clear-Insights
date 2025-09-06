// src/lib/peers/prompt.ts
export const peersSchema = {
  type: "object",
  additionalProperties: false,
  required: ["peers", "asOf"],
  properties: {
    asOf: { type: "string", description: "YYYY-MM-DD" },
    peers: {
      type: "array",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "ticker", "exchange"],
        properties: {
          name: { type: "string" },
          ticker: { type: "string" },   // e.g., NOW
          exchange: { type: "string" }, // e.g., NYSE, NASDAQ
          note: { type: "string" },
        },
      },
    },
  },
};

export function makePeersPrompt({
  industry,
  profile,
  region = "North America",
  stage = "Growth",
}: {
  industry: string;
  profile: string;
  region?: string;
  stage?: string;
}) {
  return `
You are a capital markets analyst. Select exactly FIVE PUBLIC peers (name/ticker/exchange) for a company.

Return STRICT JSON matching this schema:
${JSON.stringify(peersSchema, null, 2)}

Selection rules:
- Match industry: "${industry}"
- Consider ICP, ACV, GTM motion (SaaS vs hardware-enabled), price point, buyer persona.
- Prefer ${region} listings when possible.
- Stage context: ${stage}
- If unsure about a ticker, choose a better-known, liquid peer.

Context (company onboarding text):
"""${profile}"""

"asOf" = today's date (YYYY-MM-DD).
Return JSON only.
`;
} 