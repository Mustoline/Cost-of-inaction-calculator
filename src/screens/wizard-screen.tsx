import {
  companySizeOptions,
  competitiveOptions,
  currencyOptions,
  deadlineOptions,
  decisionMakerOptions,
  getOptionLabel,
  methodOptions,
  stepContent,
  stepOrder,
} from "../data/options";
import { formatCurrency } from "../lib/format-currency";
import { ProgressBar } from "../components/progress-bar";
import { QuestionCard } from "../components/question-card";
import type {
  EstimateDraft,
  EstimateResult,
  StepKey,
} from "../types/estimate";

interface WizardScreenProps {
  draft: EstimateDraft;
  step: StepKey;
  stepIndex: number;
  error: string;
  partialEstimate: EstimateResult | null;
  completionCount: number;
  onTextChange: (field: keyof EstimateDraft, value: string) => void;
  onNext: () => void;
  onBack: () => void;
  onExit: () => void;
}

interface OptionGroupProps<T extends string> {
  options: Array<{ value: T; label: string; hint: string }>;
  value: T | "";
  onSelect: (value: T) => void;
}

function OptionGroup<T extends string>({
  options,
  value,
  onSelect,
}: OptionGroupProps<T>) {
  return (
    <div class="option-grid">
      {options.map((option) => (
        <button
          key={option.value}
          class={`option-card ${value === option.value ? "selected" : ""}`}
          type="button"
          onClick={() => onSelect(option.value)}
          aria-pressed={value === option.value}
        >
          <strong>{option.label}</strong>
          <span>{option.hint}</span>
        </button>
      ))}
    </div>
  );
}

function renderStepFields(
  step: StepKey,
  draft: EstimateDraft,
  onTextChange: WizardScreenProps["onTextChange"],
) {
  switch (step) {
    case "finding":
      return (
        <label class="field field-block">
          <span class="field-label">Observed friction</span>
          <textarea
            rows={7}
            value={draft.finding}
            onInput={(event) =>
              onTextChange("finding", event.currentTarget.value)
            }
            placeholder="Example: Users reach pricing, hesitate over plan differences, and leave without starting checkout."
          />
        </label>
      );

    case "method":
      return (
        <OptionGroup
          options={methodOptions}
          value={draft.method}
          onSelect={(value) => onTextChange("method", value)}
        />
      );

    case "exposure":
      return (
        <div class="field-grid">
          <label class="field">
            <span class="field-label">Monthly users exposed</span>
            <input
              type="number"
              min="0"
              step="1"
              value={draft.usersExposed}
              onInput={(event) =>
                onTextChange("usersExposed", event.currentTarget.value)
              }
              placeholder="5000"
            />
          </label>
          <label class="field">
            <span class="field-label">% meaningfully affected</span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={draft.pctAffected}
              onInput={(event) =>
                onTextChange("pctAffected", event.currentTarget.value)
              }
              placeholder="35"
            />
          </label>
        </div>
      );

    case "revenue":
      return (
        <div class="stack-lg">
          <OptionGroup
            options={currencyOptions}
            value={draft.currency}
            onSelect={(value) => onTextChange("currency", value)}
          />
          <div class="field-grid">
            <label class="field">
              <span class="field-label">Revenue per conversion</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.revenuePerConversion}
                onInput={(event) =>
                  onTextChange("revenuePerConversion", event.currentTarget.value)
                }
                placeholder="1200"
              />
            </label>
            <label class="field">
              <span class="field-label">Conversion rate without friction</span>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={draft.conversionRate}
                onInput={(event) =>
                  onTextChange("conversionRate", event.currentTarget.value)
                }
                placeholder="4.8"
              />
            </label>
          </div>
        </div>
      );

    case "deadline":
      return (
        <div class="stack-lg">
          <OptionGroup
            options={deadlineOptions}
            value={draft.deadlineType}
            onSelect={(value) => onTextChange("deadlineType", value)}
          />
          {draft.deadlineType === "other" ? (
            <label class="field field-block">
              <span class="field-label">Describe the timing pressure</span>
              <textarea
                rows={3}
                value={draft.deadlineDetail}
                onInput={(event) =>
                  onTextChange("deadlineDetail", event.currentTarget.value)
                }
                placeholder="Example: The board will review conversion performance in six weeks."
              />
            </label>
          ) : null}
        </div>
      );

    case "decision-maker":
      return (
        <OptionGroup
          options={decisionMakerOptions}
          value={draft.decisionMaker}
          onSelect={(value) => onTextChange("decisionMaker", value)}
        />
      );

    case "competitive":
      return (
        <OptionGroup
          options={competitiveOptions}
          value={draft.competitive}
          onSelect={(value) => onTextChange("competitive", value)}
        />
      );

    case "client":
      return (
        <div class="stack-lg">
          <label class="field field-block">
            <span class="field-label">Industry or sector</span>
            <input
              type="text"
              value={draft.industry}
              onInput={(event) =>
                onTextChange("industry", event.currentTarget.value)
              }
              placeholder="SaaS, ecommerce, healthcare, fintech..."
            />
          </label>
          <OptionGroup
            options={companySizeOptions}
            value={draft.companySize}
            onSelect={(value) => onTextChange("companySize", value)}
          />
        </div>
      );
  }
}

export function WizardScreen({
  draft,
  step,
  stepIndex,
  error,
  partialEstimate,
  completionCount,
  onTextChange,
  onNext,
  onBack,
  onExit,
}: WizardScreenProps) {
  const isLastStep = stepIndex === stepOrder.length - 1;
  const content = stepContent[step];

  return (
    <section class="question-layout">
      <div class="question-main">
        <ProgressBar value={stepIndex + 1} total={stepOrder.length} />
        <QuestionCard
          eyebrow={content.eyebrow}
          title={content.title}
          description={content.description}
        >
          {renderStepFields(step, draft, onTextChange)}

          {error ? <p class="error-banner">{error}</p> : null}

          <div class="question-actions">
            <button class="button button-ghost" type="button" onClick={onExit}>
              Save and exit
            </button>
            <div class="button-pair">
              <button
                class="button button-secondary"
                type="button"
                onClick={onBack}
                disabled={stepIndex === 0}
              >
                Back
              </button>
              <button class="button button-primary" type="button" onClick={onNext}>
                {isLastStep ? "Generate argument" : "Next step"}
              </button>
            </div>
          </div>
        </QuestionCard>
      </div>

      <aside class="status-rail">
        <div class="status-panel status-panel-dark">
          <p class="eyebrow">Boardroom view</p>
          <h3>Keep the framing commercially sharp.</h3>
          <ul class="status-list">
            <li>{completionCount} of 8 sections complete</li>
            <li>
              Audience:{" "}
              {getOptionLabel(decisionMakerOptions, draft.decisionMaker)}
            </li>
            <li>
              Method: {getOptionLabel(methodOptions, draft.method)}
            </li>
          </ul>
        </div>

        <div class="status-panel">
          <p class="eyebrow">Live estimate</p>
          {partialEstimate ? (
            <div class="live-metrics">
              <div>
                <span>Monthly risk</span>
                <strong>
                  {formatCurrency(partialEstimate.monthlyLoss, draft.currency, {
                    compact: true,
                    maximumFractionDigits: 1,
                  })}
                </strong>
              </div>
              <div>
                <span>Annual risk</span>
                <strong>
                  {formatCurrency(partialEstimate.annualLoss, draft.currency, {
                    compact: true,
                    maximumFractionDigits: 1,
                  })}
                </strong>
              </div>
            </div>
          ) : (
            <p class="section-copy">
              Add exposure and revenue inputs to start shaping the estimate.
            </p>
          )}
        </div>

        <div class="status-panel">
          <p class="eyebrow">Client context</p>
          <ul class="status-list">
            <li>Industry: {draft.industry.trim() || "Not set"}</li>
            <li>
              Size: {getOptionLabel(companySizeOptions, draft.companySize)}
            </li>
            <li>
              Pressure:{" "}
              {draft.deadlineType === "other"
                ? draft.deadlineDetail.trim() || "Not set"
                : getOptionLabel(deadlineOptions, draft.deadlineType)}
            </li>
          </ul>
        </div>
      </aside>
    </section>
  );
}

