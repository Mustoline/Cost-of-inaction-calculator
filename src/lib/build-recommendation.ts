import {
  competitiveOptions,
  deadlineOptions,
  getOptionLabel,
  methodOptions,
} from "../data/options";
import { formatCurrency } from "./format-currency";
import type {
  EstimateInput,
  EstimateResult,
  RecommendationOverview,
  RecommendationAction,
  Severity,
} from "../types/estimate";

const evidenceScores = {
  analytics: 4,
  "moderated-usability": 4,
  "session-recordings": 3,
  "customer-interviews": 3,
  "unmoderated-testing": 3,
  heuristic: 2,
} as const;

function getSeverity(totalScore: number, monthlyLoss: number): Severity {
  if (monthlyLoss >= 100000 || totalScore >= 10) {
    return "Severe";
  }

  if (monthlyLoss >= 25000 || totalScore >= 8) {
    return "High";
  }

  if (monthlyLoss >= 7500 || totalScore >= 5) {
    return "Moderate";
  }

  return "Low";
}

function getAction(
  totalScore: number,
  monthlyLoss: number,
  deadlineType: EstimateInput["deadlineType"],
  competitive: EstimateInput["competitive"],
): RecommendationAction {
  if (
    totalScore >= 9 ||
    (monthlyLoss >= 25000 &&
      (deadlineType !== "ongoing-compounding" ||
        competitive === "yes-named-competitor"))
  ) {
    return "Fix now";
  }

  if (totalScore >= 5 || monthlyLoss >= 5000) {
    return "Validate quickly then fix";
  }

  return "Defer intentionally";
}

function getMaterialityScore(monthlyLoss: number): number {
  if (monthlyLoss >= 100000) {
    return 4;
  }

  if (monthlyLoss >= 25000) {
    return 3;
  }

  if (monthlyLoss >= 7500) {
    return 2;
  }

  return 1;
}

function getTimingScore(deadlineType: EstimateInput["deadlineType"]): number {
  return deadlineType === "ongoing-compounding" ? 1 : 2;
}

function getCompetitiveScore(
  competitive: EstimateInput["competitive"],
): number {
  switch (competitive) {
    case "yes-named-competitor":
      return 2;
    case "possibly-industry-standard-higher":
      return 1;
    default:
      return 0;
  }
}

function getCompanyScore(size: EstimateInput["companySize"]): number {
  switch (size) {
    case "enterprise":
      return 2;
    case "mid-market":
      return 1;
    case "scale-up":
      return 1;
    default:
      return 0;
  }
}

function getPriority(
  action: RecommendationAction,
  severity: Severity,
  deadlineType: EstimateInput["deadlineType"],
): RecommendationOverview["priority"] {
  if (
    action === "Fix now" &&
    (severity === "Severe" || deadlineType !== "ongoing-compounding")
  ) {
    return "Urgent";
  }

  if (action === "Fix now" || severity === "High") {
    return "High";
  }

  if (action === "Validate quickly then fix") {
    return "Medium";
  }

  return "Low";
}

function getTimeHorizon(
  action: RecommendationAction,
  priority: RecommendationOverview["priority"],
): RecommendationOverview["timeHorizon"] {
  if (priority === "Urgent") {
    return "This week";
  }

  if (action === "Fix now" || action === "Validate quickly then fix") {
    return "This sprint";
  }

  if (priority === "Medium") {
    return "This quarter";
  }

  return "Later";
}

function buildWhyThisPathFits(
  action: RecommendationAction,
  evidenceLabel: string,
  severity: Severity,
): string {
  if (action === "Fix now") {
    return `${evidenceLabel} and a ${severity.toLowerCase()} level of exposure make the commercial case strong enough to move straight into delivery.`;
  }

  if (action === "Validate quickly then fix") {
    return `${evidenceLabel} suggests the issue is real, but a fast validation pass will tighten the case before effort is committed.`;
  }

  return `${evidenceLabel} points to a real issue, but the current downside is still modest enough to defer intentionally while higher-return work lands first.`;
}

function buildFirstNextStep(action: RecommendationAction): string {
  if (action === "Fix now") {
    return "Define the smallest corrective change at the failing step, attach measurement, and put it into delivery immediately.";
  }

  if (action === "Validate quickly then fix") {
    return "Run a fast validation loop on the failing step, choose the strongest correction, and move the winning version straight into implementation.";
  }

  return "Document the downside, keep the estimate visible in planning, and revisit it when the current priority stack changes.";
}

function buildSuccessSignal(
  input: EstimateInput,
  estimate: EstimateResult,
): string {
  const monthlyRecovered = formatCurrency(
    Math.max(estimate.monthlyLoss * 0.3, 1),
    input.currency,
    {
      compact: true,
      maximumFractionDigits: 1,
    },
  );

  return `A measurable drop in abandonment on this step and a visible recovery of at least ${monthlyRecovered} in monthly value over the next reporting cycle.`;
}

function buildDelayRisk(
  input: EstimateInput,
  estimate: EstimateResult,
): string {
  const ninetyDayLoss = formatCurrency(estimate.monthlyLoss * 3, input.currency, {
    compact: true,
    maximumFractionDigits: 1,
  });
  const deadlineLabel =
    input.deadlineType === "other"
      ? input.deadlineDetail
      : (() => {
          switch (input.deadlineType) {
            case "competitor-improved":
              return "a competitor with a better public standard";
            case "peak-season":
              return "the next high-traffic period";
            case "renewal":
              return "the upcoming renewal discussion";
            case "product-launch":
              return "the planned launch window";
            default:
              return getOptionLabel(deadlineOptions, input.deadlineType).toLowerCase();
          }
        })();

  if (input.deadlineType === "ongoing-compounding") {
    return `If delayed for 90 days, the business likely absorbs roughly ${ninetyDayLoss} more in avoidable downside with no new upside in return.`;
  }

  return `If delayed for 30 to 90 days, the business carries the current leak and reaches ${deadlineLabel} with the issue still unresolved.`;
}

function buildAssumptionGap(input: EstimateInput): string {
  if (input.method === "heuristic") {
    return "The biggest gap is evidence depth: this estimate is commercially useful, but stronger behavioral validation would remove more doubt.";
  }

  if (input.competitive === "unknown") {
    return "The main blind spot is competitive context, so a quick benchmark check could strengthen the urgency case further.";
  }

  return "The key assumption to keep visible is that the exposed traffic and conversion values are rough ranges, not finance-grade forecasts.";
}

export function buildRecommendation(
  input: EstimateInput,
  estimate: EstimateResult,
): {
  overview: RecommendationOverview;
  conclusion: string;
} {
  const evidenceScore = evidenceScores[input.method];
  const materialityScore = getMaterialityScore(estimate.monthlyLoss);
  const timingScore = getTimingScore(input.deadlineType);
  const competitiveScore = getCompetitiveScore(input.competitive);
  const companyScore = getCompanyScore(input.companySize);
  const totalScore =
    evidenceScore +
    materialityScore +
    timingScore +
    competitiveScore +
    companyScore;

  const severity = getSeverity(totalScore, estimate.monthlyLoss);
  const action = getAction(
    totalScore,
    estimate.monthlyLoss,
    input.deadlineType,
    input.competitive,
  );
  const priority = getPriority(action, severity, input.deadlineType);
  const evidenceLabel = getOptionLabel(methodOptions, input.method);
  const timeHorizon = getTimeHorizon(action, priority);
  const competitiveLabel = getOptionLabel(
    competitiveOptions,
    input.competitive,
  ).toLowerCase();
  const monthlySpoken = formatCurrency(estimate.monthlyLoss, input.currency, {
    compact: true,
    maximumFractionDigits: 1,
  });

  const overview: RecommendationOverview = {
    recommendedAction: action,
    whyThisPathFits: buildWhyThisPathFits(action, evidenceLabel, severity),
    priority,
    timeHorizon,
    firstNextStep: buildFirstNextStep(action),
    successSignal: buildSuccessSignal(input, estimate),
    supportingBullets: [
      `Evidence strength: ${evidenceLabel} provides the base signal for this case.`,
      `Delay risk: ${buildDelayRisk(input, estimate)}`,
      `Important assumption: ${buildAssumptionGap(input)}`,
      `Competitive context: ${competitiveLabel.charAt(0).toUpperCase()}${competitiveLabel.slice(1)}.`,
    ],
    severity,
    evidenceLabel,
  };

  const conclusion = `The cost of inaction appears ${severity.toLowerCase()}, and that is enough to support a decision now even if the estimate remains rough. With roughly ${monthlySpoken} at stake each month, the useful move is to ${action.toLowerCase()} rather than wait for a cleaner number that arrives after more value has already leaked away.`;

  return {
    overview,
    conclusion,
  };
}
