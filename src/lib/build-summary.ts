import { deadlineOptions, getOptionLabel } from "../data/options";
import { formatCurrency, formatWhole } from "./format-currency";
import type {
  EstimateInput,
  EstimateResult,
  RecommendationOverview,
  ReportSummary,
} from "../types/estimate";

function buildHeadline(recommendation: RecommendationOverview): string {
  switch (recommendation.priority) {
    case "Urgent":
      return "Delay Is Now The Expensive Option";
    case "High":
      return "This Journey Leak Is Material";
    case "Medium":
      return "The Leak Is Big Enough To Test";
    default:
      return "This Friction Still Has A Price";
  }
}

function buildDeadlineLine(input: EstimateInput): string {
  if (input.deadlineType === "other") {
    return input.deadlineDetail;
  }

  switch (input.deadlineType) {
    case "competitor-improved":
      return "A competitor has already raised the standard in this part of the journey";
    case "peak-season":
      return "A high-traffic or peak-season window is approaching";
    case "renewal":
      return "A key renewal or account review is approaching";
    case "product-launch":
      return "A product launch is approaching";
    case "ongoing-compounding":
      return "The downside compounds every month even without a single deadline";
    default:
      return getOptionLabel(deadlineOptions, input.deadlineType);
  }
}

export function buildSummary(
  input: EstimateInput,
  estimate: EstimateResult,
  recommendation: RecommendationOverview,
): ReportSummary {
  const monthly = formatCurrency(estimate.monthlyLoss, input.currency, {
    compact: true,
    maximumFractionDigits: 1,
  });
  const annual = formatCurrency(estimate.annualLoss, input.currency, {
    compact: true,
    maximumFractionDigits: 1,
  });

  return {
    headline: buildHeadline(recommendation),
    subline:
      "A rough but defensible estimate shows the business is carrying an avoidable commercial leak.",
    bullets: [
      `${formatWhole(estimate.affectedUsers)} people a month are likely feeling this friction, putting about ${formatWhole(estimate.lostConversions)} conversions at risk.`,
      `The downside is roughly ${monthly} per month, or about ${annual} per year if nothing changes.`,
      `${buildDeadlineLine(input)}. That is the timing pressure that makes delay harder to justify.`,
      `Recommended next move: ${recommendation.recommendedAction} with ${recommendation.priority.toLowerCase()} priority.`,
    ],
  };
}
