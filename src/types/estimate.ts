export type CurrencyCode = "USD" | "EUR";

export type DiscoveryMethod =
  | "moderated-usability"
  | "unmoderated-testing"
  | "analytics"
  | "heuristic"
  | "customer-interviews"
  | "session-recordings";

export type DecisionMaker =
  | "ceo-founder"
  | "product-leader"
  | "marketing-leader"
  | "sales-leader"
  | "cto-engineering"
  | "project-sponsor";

export type DeadlineType =
  | "competitor-improved"
  | "peak-season"
  | "renewal"
  | "product-launch"
  | "ongoing-compounding"
  | "other";

export type CompetitiveContext =
  | "yes-named-competitor"
  | "possibly-industry-standard-higher"
  | "no-common-problem"
  | "unknown";

export type CompanySize = "startup" | "scale-up" | "mid-market" | "enterprise";

export type StepKey =
  | "finding"
  | "method"
  | "exposure"
  | "revenue"
  | "deadline"
  | "decision-maker"
  | "competitive"
  | "client";

export type AppScreen = "intro" | "wizard" | "results";

export interface EstimateDraft {
  finding: string;
  method: DiscoveryMethod | "";
  usersExposed: string;
  pctAffected: string;
  revenuePerConversion: string;
  conversionRate: string;
  currency: CurrencyCode;
  deadlineType: DeadlineType | "";
  deadlineDetail: string;
  decisionMaker: DecisionMaker | "";
  competitive: CompetitiveContext | "";
  industry: string;
  companySize: CompanySize | "";
}

export interface EstimateInput {
  finding: string;
  method: DiscoveryMethod;
  usersExposed: number;
  pctAffected: number;
  revenuePerConversion: number;
  conversionRate: number;
  currency: CurrencyCode;
  deadlineType: DeadlineType;
  deadlineDetail: string;
  decisionMaker: DecisionMaker;
  competitive: CompetitiveContext;
  industry: string;
  companySize: CompanySize;
}

export interface EstimateResult {
  affectedUsers: number;
  lostConversions: number;
  monthlyLoss: number;
  annualLoss: number;
}

export type RecommendationAction =
  | "Fix now"
  | "Validate quickly then fix"
  | "Defer intentionally";

export type Priority = "Low" | "Medium" | "High" | "Urgent";
export type Severity = "Low" | "Moderate" | "High" | "Severe";

export interface MathRow {
  label: string;
  value: string;
  emphasize?: boolean;
}

export interface RecommendationOverview {
  recommendedAction: RecommendationAction;
  whyThisPathFits: string;
  priority: Priority;
  timeHorizon: "This week" | "This sprint" | "This quarter" | "Later";
  firstNextStep: string;
  successSignal: string;
  supportingBullets: string[];
  severity: Severity;
  evidenceLabel: string;
}

export interface ReportSummary {
  headline: string;
  subline: string;
  bullets: string[];
}

export interface GeneratedReport {
  estimate: EstimateResult;
  mathRows: MathRow[];
  mathNote: string;
  argument: string[];
  summary: ReportSummary;
  conclusion: string;
  recommendation: RecommendationOverview;
  markdown: string;
}

export function createDefaultDraft(): EstimateDraft {
  return {
    finding: "",
    method: "",
    usersExposed: "",
    pctAffected: "",
    revenuePerConversion: "",
    conversionRate: "",
    currency: "USD",
    deadlineType: "",
    deadlineDetail: "",
    decisionMaker: "",
    competitive: "",
    industry: "",
    companySize: "",
  };
}

