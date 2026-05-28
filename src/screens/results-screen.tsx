import { useState } from "preact/hooks";
import {
  companySizeOptions,
  competitiveOptions,
  decisionMakerOptions,
  getOptionLabel,
  methodOptions,
} from "../data/options";
import { RecommendationTable } from "../components/recommendation-table";
import { ResultCard } from "../components/result-card";
import {
  exportMarkdown,
  exportPdf,
  exportPowerPoint,
} from "../lib/export-report";
import { formatCurrency } from "../lib/format-currency";
import type { EstimateInput, GeneratedReport } from "../types/estimate";

interface ResultsScreenProps {
  input: EstimateInput;
  report: GeneratedReport;
  onRestart: () => void;
  onEdit: () => void;
}

type CopyTarget = "full" | "argument" | "summary";
type ExportTarget = "markdown" | "pdf" | "pptx";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function ResultsScreen({
  input,
  report,
  onRestart,
  onEdit,
}: ResultsScreenProps) {
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const [exporting, setExporting] = useState<ExportTarget | null>(null);
  const [exported, setExported] = useState<ExportTarget | null>(null);
  const [exportError, setExportError] = useState("");

  async function handleCopy(target: CopyTarget, text: string) {
    const didCopy = await copyText(text);

    if (!didCopy) {
      return;
    }

    setCopied(target);
    window.setTimeout(() => setCopied(null), 1800);
  }

  async function handleExport(target: ExportTarget) {
    setExporting(target);
    setExportError("");

    try {
      if (target === "markdown") {
        exportMarkdown(input, report);
      } else if (target === "pdf") {
        await exportPdf(input, report);
      } else {
        await exportPowerPoint(input, report);
      }

      setExported(target);
      window.setTimeout(() => setExported(null), 2200);
    } catch (error) {
      console.error(error);
      setExportError("Export failed. Please try again.");
    } finally {
      setExporting(null);
    }
  }

  return (
    <section class="results-stack">
      <header class="results-hero">
        <div>
          <p class="eyebrow">Executive output</p>
          <h1>{report.summary.headline}</h1>
          <p class="hero-copy">{report.summary.subline}</p>
        </div>
        <div class="hero-actions hero-actions-tight">
          <button class="button button-secondary" type="button" onClick={onEdit}>
            Back to answers
          </button>
          <button class="button button-ghost" type="button" onClick={onRestart}>
            Start new estimate
          </button>
        </div>
      </header>

      <section class="metric-strip">
        <div>
          <span>Monthly risk</span>
          <strong>{report.mathRows[6]?.value}</strong>
        </div>
        <div>
          <span>Annual risk</span>
          <strong>{report.mathRows[7]?.value}</strong>
        </div>
        <div>
          <span>Recommendation</span>
          <strong>{report.recommendation.recommendedAction}</strong>
        </div>
        <div>
          <span>Priority</span>
          <strong>{report.recommendation.priority}</strong>
        </div>
      </section>

      <section class="signal-panel signal-panel-dark share-panel">
        <div class="share-toolbar">
          <div class="share-group">
            <p class="eyebrow">Copy outputs</p>
            <div class="button-pair wrap">
              <button
                class="button button-secondary"
                type="button"
                onClick={() => handleCopy("full", report.markdown)}
              >
                {copied === "full" ? "Copied full output" : "Copy full output"}
              </button>
              <button
                class="button button-secondary"
                type="button"
                onClick={() =>
                  handleCopy(
                    "argument",
                    report.argument
                      .map((line, index) => `${index + 1}. ${line}`)
                      .join("\n\n"),
                  )
                }
              >
                {copied === "argument" ? "Copied argument" : "Copy argument"}
              </button>
              <button
                class="button button-secondary"
                type="button"
                onClick={() =>
                  handleCopy(
                    "summary",
                    [
                      report.summary.headline,
                      report.summary.subline,
                      ...report.summary.bullets,
                    ].join("\n"),
                  )
                }
              >
                {copied === "summary" ? "Copied summary" : "Copy slide summary"}
              </button>
            </div>
          </div>

          <div class="share-group">
            <p class="eyebrow">Export outputs</p>
            <div class="button-pair wrap">
              <button
                class="button button-secondary"
                type="button"
                disabled={exporting !== null}
                onClick={() => handleExport("markdown")}
              >
                {exporting === "markdown"
                  ? "Exporting Markdown..."
                  : exported === "markdown"
                    ? "Markdown ready"
                    : "Export Markdown"}
              </button>
              <button
                class="button button-secondary"
                type="button"
                disabled={exporting !== null}
                onClick={() => handleExport("pdf")}
              >
                {exporting === "pdf"
                  ? "Exporting PDF..."
                  : exported === "pdf"
                    ? "PDF ready"
                    : "Export PDF"}
              </button>
              <button
                class="button button-secondary"
                type="button"
                disabled={exporting !== null}
                onClick={() => handleExport("pptx")}
              >
                {exporting === "pptx"
                  ? "Exporting PowerPoint..."
                  : exported === "pptx"
                    ? "PowerPoint ready"
                    : "Export PowerPoint"}
              </button>
            </div>
          </div>
        </div>
        {exportError ? <p class="export-error">{exportError}</p> : null}
      </section>

      <section class="results-grid">
        <ResultCard title="The Math" kicker="Output 1">
          <div class="table-shell">
            <table class="math-table">
              <tbody>
                {report.mathRows.map((row) => (
                  <tr key={row.label} class={row.emphasize ? "emphasize" : ""}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p class="callout-copy">{report.mathNote}</p>
        </ResultCard>

        <ResultCard title="The 3-Sentence Argument" kicker="Output 2">
          <ol class="argument-list">
            {report.argument.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </ResultCard>

        <ResultCard title="Slide-Ready Summary" kicker="Output 3">
          <div class="summary-block">
            <h4>{report.summary.headline}</h4>
            <p>{report.summary.subline}</p>
            <ul class="signal-list">
              {report.summary.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        </ResultCard>

        <ResultCard title="Conclusion" kicker="Output 4">
          <p class="section-copy">{report.conclusion}</p>
        </ResultCard>

        <ResultCard title="Recommendation Overview" kicker="Output 5">
          <RecommendationTable recommendation={report.recommendation} />
          <ul class="signal-list">
            {report.recommendation.supportingBullets.slice(0, 3).map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </ResultCard>

        <ResultCard title="Source Context" kicker="Reference">
          <div class="metadata-grid">
            <div>
              <span>Audience</span>
              <strong>
                {getOptionLabel(decisionMakerOptions, input.decisionMaker)}
              </strong>
            </div>
            <div>
              <span>Method</span>
              <strong>{getOptionLabel(methodOptions, input.method)}</strong>
            </div>
            <div>
              <span>Competitive context</span>
              <strong>
                {getOptionLabel(competitiveOptions, input.competitive)}
              </strong>
            </div>
            <div>
              <span>Client</span>
              <strong>
                {input.industry} /{" "}
                {getOptionLabel(companySizeOptions, input.companySize)}
              </strong>
            </div>
            <div>
              <span>Monthly risk</span>
              <strong>
                {formatCurrency(report.estimate.monthlyLoss, input.currency)}
              </strong>
            </div>
            <div>
              <span>Annual risk</span>
              <strong>
                {formatCurrency(report.estimate.annualLoss, input.currency)}
              </strong>
            </div>
          </div>
        </ResultCard>
      </section>
    </section>
  );
}
