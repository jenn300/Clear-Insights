export type Industry =
  | "B2B SaaS" | "B2C SaaS" | "E-commerce" | "Fintech" | "Healthtech"
  | "Marketplace" | "Services" | "Other";

export type RevenueModel =
  | "Per-seat" | "Subscription flat" | "Usage-based" | "Transaction/Take-rate" | "Hybrid";

export type DealMotion =
  | "Self-serve (<$1k)" | "SMB ($1k–$20k)" | "Mid-market ($20k–$100k)" | "Enterprise (>$100k)";

export type KPI =
  | "ARR growth" | "MRR growth" | "Net Dollar Retention" | "CAC" | "Payback period"
  | "Gross margin" | "Churn" | "Burn" | "ARR/Employee";

export type Channel =
  | "Paid search" | "Paid social" | "Events" | "SDR outbound" | "Partnerships"
  | "App marketplaces" | "Content/SEO";

export type PricingModel =
  | "Per-seat" | "Tiered plans" | "Usage add-ons" | "Custom enterprise" | "Free→Paid conversion";

export type Cadence = "On upload" | "Weekly" | "Monthly";

export type OnboardingForm = {
  industry: Industry;
  industryOther?: string;
  revenueModels: RevenueModel[];      // >=1
  dealMotion: DealMotion;
  topKPIs: KPI[];                     // exactly 3, ordered
  knownEvents?: string;               // free text
  acquisitionChannels: Channel[];     // >=1
  pricingModels: PricingModel[];      // >=1
  website?: string;                   // company website URL
  companyDescription?: string;        // company description
  anomalyRules: {
    momChangePct?: number;            // default 15 if chosen
    crossesThreshold?: boolean;
    seasonalityAdjusted?: boolean;
  };
  cadence: Cadence;                   // default "On upload"
};

export const INDUSTRIES: Industry[] = ["B2B SaaS","B2C SaaS","E-commerce","Fintech","Healthtech","Marketplace","Services","Other"];
export const REVENUE_MODELS: RevenueModel[] = ["Per-seat","Subscription flat","Usage-based","Transaction/Take-rate","Hybrid"];
export const DEAL_MOTIONS: DealMotion[] = ["Self-serve (<$1k)","SMB ($1k–$20k)","Mid-market ($20k–$100k)","Enterprise (>$100k)"];
export const KPIS: KPI[] = ["ARR growth","MRR growth","Net Dollar Retention","CAC","Payback period","Gross margin","Churn","Burn","ARR/Employee"];
export const CHANNELS: Channel[] = ["Paid search","Paid social","Events","SDR outbound","Partnerships","App marketplaces","Content/SEO"];
export const PRICING: PricingModel[] = ["Per-seat","Tiered plans","Usage add-ons","Custom enterprise","Free→Paid conversion"];
export const CADENCES: Cadence[] = ["On upload","Weekly","Monthly"]; 