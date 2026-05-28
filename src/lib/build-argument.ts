import {
  competitiveOptions,
  deadlineOptions,
  decisionMakerOptions,
  getOptionLabel,
} from "../data/options";
import { formatCurrency } from "./format-currency";
import type {
  EstimateInput,
  EstimateResult,
  RecommendationOverview,
} from "../types/estimate";

const decisionMakerFraming = {
  "ceo-founder":
    "is enough to drag growth and leave a visible opening for competitors",
  "product-leader":
    "turns a known journey issue into roadmap drag and undermines trust in the experience",
  "marketing-leader":
    "means paid and organic acquisition are working harder than they should for weaker returns",
  "sales-leader":
    "can quietly suppress deal flow, reduce confidence, and block expansion at the wrong moment",
  "cto-engineering":
    "compounds workaround pressure and increases the eventual cost of fixing the journey cleanly",
  "project-sponsor":
    "makes the issue harder to defend in front of stakeholders and weakens the case for current spend",
} as const;

function getDeadlineNarrative(input: EstimateInput): string {
  if (input.deadlineType === "other") {
    return input.deadlineDetail.trim();
  }

  const label = getOptionLabel(deadlineOptions, input.deadlineType);

  switch (input.deadlineType) {
    case "competitor-improved":
      return `${label.toLowerCase()}, so waiting now means accepting a lower standard in public`;
    case "peak-season":
      return `${label.toLowerCase()}, which means the same leak will hit more qualified traffic very soon`;
    case "renewal":
      return `${label.toLowerCase()}, making this issue part of an upcoming commercial conversation`;
    case "product-launch":
      return `${label.toLowerCase()}, so new demand will be pushed into a journey we already know is underperforming`;
    case "ongoing-compounding":
      return `${label.toLowerCase()}, which still turns every month of delay into a recurring financial choice`;
    default:
      return label;
  }
}

function getConsequenceNarrative(input: EstimateInput): string {
  switch (input.competitive) {
    case "yes-named-competitor":
      return "If this remains unresolved, the client keeps paying to send demand into friction while a competitor sets the better benchmark.";
    case "possibly-industry-standard-higher":
      return "If this remains unresolved, the client risks normalizing a subpar journey while the market quietly moves past it.";
    case "unknown":
      return "If this remains unresolved, the business keeps absorbing the leak while still lacking the competitive picture that might make the risk feel obvious.";
    default:
      return "If this remains unresolved, the business keeps carrying avoidable leakage and makes a later fix more expensive than a timely one.";
  }
}

export function buildThreeSentenceArgument(
  input: EstimateInput,
  estimate: EstimateResult,
  recommendation: RecommendationOverview,
): string[] {
  const monthlySpoken = formatCurrency(estimate.monthlyLoss, input.currency, {
    compact: true,
    maximumFractionDigits: 1,
  });

  const monthlyExact = formatCurrency(estimate.monthlyLoss, input.currency);
  const audienceLabel = getOptionLabel(
    decisionMakerOptions,
    input.decisionMaker,
  ).toLowerCase();
  const deadlineNarrative = getDeadlineNarrative(input);
  const consequenceNarrative = getConsequenceNarrative(input);

  return [
    `This friction is costing the business roughly ${monthlySpoken} a month (${monthlyExact}), which is material for a ${audienceLabel} because it ${decisionMakerFraming[input.decisionMaker]}.`,
    `${deadlineNarrative.charAt(0).toUpperCase()}${deadlineNarrative.slice(1)}, and that makes delay an active choice to keep carrying the leak rather than a neutral pause.`,
    `${consequenceNarrative} The correct posture now is ${recommendation.recommendedAction.toLowerCase()}.`,
  ];
}

export function getCompetitiveSignal(input: EstimateInput): string {
  return getOptionLabel(competitiveOptions, input.competitive);
}
