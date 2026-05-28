import { useEffect, useState } from "preact/hooks";
import { buildReport } from "./lib/build-report";
import { calculateEstimate } from "./lib/calculate-estimate";
import { clearSavedState, loadSavedState, saveState } from "./lib/storage";
import { IntroScreen } from "./screens/intro-screen";
import { ResultsScreen } from "./screens/results-screen";
import { WizardScreen } from "./screens/wizard-screen";
import { stepOrder } from "./data/options";
import {
  createDefaultDraft,
  type AppScreen,
  type EstimateDraft,
  type EstimateInput,
  type StepKey,
} from "./types/estimate";

function parseNumber(value: string): number | null {
  const normalized = value.replace(/,/g, "").trim();

  if (!normalized) {
    return null;
  }

  const parsed = Number(normalized);

  return Number.isFinite(parsed) ? parsed : null;
}

function toEstimateInput(draft: EstimateDraft): EstimateInput | null {
  const usersExposed = parseNumber(draft.usersExposed);
  const pctAffected = parseNumber(draft.pctAffected);
  const revenuePerConversion = parseNumber(draft.revenuePerConversion);
  const conversionRate = parseNumber(draft.conversionRate);

  if (
    !draft.method ||
    !draft.deadlineType ||
    !draft.decisionMaker ||
    !draft.competitive ||
    !draft.companySize ||
    !draft.finding.trim() ||
    !draft.industry.trim() ||
    usersExposed === null ||
    pctAffected === null ||
    revenuePerConversion === null ||
    conversionRate === null
  ) {
    return null;
  }

  return {
    finding: draft.finding.trim(),
    method: draft.method,
    usersExposed,
    pctAffected,
    revenuePerConversion,
    conversionRate,
    currency: draft.currency,
    deadlineType: draft.deadlineType,
    deadlineDetail: draft.deadlineDetail.trim(),
    decisionMaker: draft.decisionMaker,
    competitive: draft.competitive,
    industry: draft.industry.trim(),
    companySize: draft.companySize,
  };
}

function getPartialEstimate(draft: EstimateDraft) {
  const usersExposed = parseNumber(draft.usersExposed);
  const pctAffected = parseNumber(draft.pctAffected);
  const revenuePerConversion = parseNumber(draft.revenuePerConversion);
  const conversionRate = parseNumber(draft.conversionRate);

  if (
    usersExposed === null ||
    pctAffected === null ||
    revenuePerConversion === null ||
    conversionRate === null
  ) {
    return null;
  }

  return calculateEstimate({
    finding: draft.finding || "Partial estimate",
    method: "analytics",
    usersExposed,
    pctAffected,
    revenuePerConversion,
    conversionRate,
    currency: draft.currency,
    deadlineType: "ongoing-compounding",
    deadlineDetail: "",
    decisionMaker: "ceo-founder",
    competitive: "unknown",
    industry: draft.industry || "Unknown",
    companySize: "startup",
  });
}

function getStepError(step: StepKey, draft: EstimateDraft): string {
  switch (step) {
    case "finding":
      return draft.finding.trim().length >= 24
        ? ""
        : "Write a specific friction point so the later argument has something concrete to stand on.";

    case "method":
      return draft.method ? "" : "Choose the method that produced the finding.";

    case "exposure": {
      const usersExposed = parseNumber(draft.usersExposed);
      const pctAffected = parseNumber(draft.pctAffected);

      if (usersExposed === null || usersExposed <= 0) {
        return "Add a monthly exposure estimate greater than zero.";
      }

      if (pctAffected === null || pctAffected < 0 || pctAffected > 100) {
        return "Add a percentage affected between 0 and 100.";
      }

      return "";
    }

    case "revenue": {
      const revenuePerConversion = parseNumber(draft.revenuePerConversion);
      const conversionRate = parseNumber(draft.conversionRate);

      if (revenuePerConversion === null || revenuePerConversion <= 0) {
        return "Add a revenue value per conversion greater than zero.";
      }

      if (
        conversionRate === null ||
        conversionRate <= 0 ||
        conversionRate > 100
      ) {
        return "Add a conversion rate between 0 and 100.";
      }

      return "";
    }

    case "deadline":
      if (!draft.deadlineType) {
        return "Choose the timing pressure that makes delay costly.";
      }

      if (
        draft.deadlineType === "other" &&
        draft.deadlineDetail.trim().length < 12
      ) {
        return "Describe the timing pressure in a little more detail.";
      }

      return "";

    case "decision-maker":
      return draft.decisionMaker
        ? ""
        : "Choose who this argument needs to persuade.";

    case "competitive":
      return draft.competitive
        ? ""
        : "Choose the best available competitive framing.";

    case "client":
      if (!draft.industry.trim()) {
        return "Add the client industry so the output feels grounded.";
      }

      return draft.companySize
        ? ""
        : "Choose the approximate company size.";
  }
}

function isStepComplete(step: StepKey, draft: EstimateDraft): boolean {
  return getStepError(step, draft) === "";
}

export function App() {
  const savedState = loadSavedState();
  const [draft, setDraft] = useState<EstimateDraft>(
    savedState?.draft ?? createDefaultDraft(),
  );
  const [screen, setScreen] = useState<AppScreen>(savedState?.screen ?? "intro");
  const [stepIndex, setStepIndex] = useState(savedState?.stepIndex ?? 0);
  const [error, setError] = useState("");

  useEffect(() => {
    saveState({
      draft,
      screen,
      stepIndex,
    });
  }, [draft, screen, stepIndex]);

  const currentStep = stepOrder[stepIndex];
  const partialEstimate = getPartialEstimate(draft);
  const parsedInput = toEstimateInput(draft);
  const report = parsedInput ? buildReport(parsedInput) : null;
  const completionCount = stepOrder.filter((step) => isStepComplete(step, draft))
    .length;

  function updateField(field: keyof EstimateDraft, value: string) {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
    setError("");
  }

  function startWizard() {
    setScreen("wizard");
  }

  function nextStep() {
    const validationError = getStepError(currentStep, draft);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (stepIndex === stepOrder.length - 1) {
      if (!parsedInput || !report) {
        setError("The estimate is still missing one or more required inputs.");
        return;
      }

      setScreen("results");
      setError("");
      return;
    }

    setStepIndex((current) => current + 1);
    setError("");
  }

  function previousStep() {
    if (stepIndex === 0) {
      return;
    }

    setStepIndex((current) => current - 1);
    setError("");
  }

  function resetFlow() {
    setDraft(createDefaultDraft());
    setScreen("intro");
    setStepIndex(0);
    setError("");
    clearSavedState();
  }

  function returnToIntro() {
    setScreen("intro");
    setError("");
  }

  return (
    <div class="app-shell">
      <header class="masthead">
        <div class="masthead-mark">
          <span class="masthead-kicker">Advisory tool</span>
          <strong>Cost of Inaction</strong>
        </div>
        <p class="masthead-note">Sharp, boardroom-ready commercial framing.</p>
      </header>

      <main class="page-frame">
        {screen === "intro" ? <IntroScreen onStart={startWizard} /> : null}

        {screen === "wizard" ? (
          <WizardScreen
            draft={draft}
            step={currentStep}
            stepIndex={stepIndex}
            error={error}
            partialEstimate={partialEstimate}
            completionCount={completionCount}
            onTextChange={updateField}
            onNext={nextStep}
            onBack={previousStep}
            onExit={returnToIntro}
          />
        ) : null}

        {screen === "results" && parsedInput && report ? (
          <ResultsScreen
            input={parsedInput}
            report={report}
            onRestart={resetFlow}
            onEdit={() => setScreen("wizard")}
          />
        ) : null}
      </main>
    </div>
  );
}

