import { buildThreeSentenceArgument } from "./build-argument";
import { buildRecommendation } from "./build-recommendation";
import { buildSummary } from "./build-summary";
import { calculateEstimate } from "./calculate-estimate";
import {
  formatCurrency,
  formatPercent,
  formatWhole,
} from "./format-currency";
import type { EstimateInput, GeneratedReport, MathRow } from "../types/estimate";

function buildMathRows(input: EstimateInput): MathRow[] {
  const estimate = calculateEstimate(input);

  return [
    {
      label: "Monthly users reaching this friction point",
      value: formatWhole(input.usersExposed),
    },
    {
      label: "% meaningfully affected",
      value: `${formatPercent(input.pctAffected)}%`,
    },
    {
      label: "Affected users per month",
      value: formatWhole(estimate.affectedUsers),
    },
    {
      label: "Estimated conversion rate",
      value: `${formatPercent(input.conversionRate)}%`,
    },
    {
      label: "Lost conversions per month",
      value: formatWhole(estimate.lostConversions),
    },
    {
      label: "Revenue per conversion",
      value: formatCurrency(input.revenuePerConversion, input.currency),
    },
    {
      label: "Monthly revenue at risk",
      value: formatCurrency(estimate.monthlyLoss, input.currency),
      emphasize: true,
    },
    {
      label: "Annual revenue at risk",
      value: formatCurrency(estimate.annualLoss, input.currency),
      emphasize: true,
    },
  ];
}

function buildMarkdown(
  report: Omit<GeneratedReport, "markdown">,
  input: EstimateInput,
): string {
  const mathTable = [
    "| | |",
    "|---|---|",
    ...report.mathRows.map(
      (row) => `| ${row.label} | ${row.emphasize ? `**${row.value}**` : row.value} |`,
    ),
  ].join("\n");

  const recommendationRows = [
    "| Recommendation | Guidance |",
    "|---|---|",
    `| Recommended action | ${report.recommendation.recommendedAction} |`,
    `| Why this path fits | ${report.recommendation.whyThisPathFits} |`,
    `| Priority | ${report.recommendation.priority} |`,
    `| Time horizon | ${report.recommendation.timeHorizon} |`,
    `| First next step | ${report.recommendation.firstNextStep} |`,
    `| Success signal | ${report.recommendation.successSignal} |`,
  ].join("\n");

  const summaryBlock = [
    `**${report.summary.headline}**`,
    `*${report.summary.subline}*`,
    ...report.summary.bullets.map((bullet) => `- ${bullet}`),
  ].join("\n");

  return [
    "Got everything. Here's your cost-of-inaction argument.",
    "",
    "## The Math",
    mathTable,
    "",
    report.mathNote,
    "",
    "## The 3-Sentence Argument",
    ...report.argument.map((sentence, index) => `${index + 1}. ${sentence}`),
    "",
    "## Slide-Ready Summary",
    summaryBlock,
    "",
    "## Conclusion",
    report.conclusion,
    "",
    "## Recommendation Overview",
    recommendationRows,
    "",
    ...report.recommendation.supportingBullets
      .slice(0, 3)
      .map((bullet) => `- ${bullet}`),
    "",
    `Source context: ${input.industry} / ${input.companySize}.`,
  ].join("\n");
}

export function buildReport(input: EstimateInput): GeneratedReport {
  const estimate = calculateEstimate(input);
  const mathRows = buildMathRows(input);
  const { overview, conclusion } = buildRecommendation(input, estimate);
  const summary = buildSummary(input, estimate, overview);
  const argument = buildThreeSentenceArgument(input, estimate, overview);
  const monthlySpoken = formatCurrency(estimate.monthlyLoss, input.currency, {
    compact: true,
    maximumFractionDigits: 1,
  });

  const reportWithoutMarkdown = {
    estimate,
    mathRows,
    mathNote: `Order-of-magnitude estimate. "Roughly ${monthlySpoken}/month" is the number worth carrying into the room.`,
    argument,
    summary,
    conclusion,
    recommendation: overview,
  };

  return {
    ...reportWithoutMarkdown,
    markdown: buildMarkdown(reportWithoutMarkdown, input),
  };
}

