# Lightweight Web Version

## Recommendation

Build the first web version as a client-side single-page app using `Vite`, `Preact`, and `TypeScript`.

That gives us:

- A very small bundle
- Fast local iteration
- Enough component structure for a polished multi-step flow
- No backend requirement for the first release
- Easy deployment to Vercel, Netlify, or Cloudflare Pages

If we want the absolute lightest possible prototype, we could do it in plain HTML, CSS, and JavaScript. My recommendation is still Preact because it stays lightweight without making the form, state, and result rendering messy.

## Product Shape

The smallest useful version is a guided wizard that helps a consultant move from a finding to a client-ready argument.

Core experience:

1. Intro screen with a short promise and what the user will need
2. Eight-step interview flow
3. Results screen with the math, argument, slide summary, conclusion, and recommendation overview
4. Copy actions for email, Slack, and slide output
5. Local autosave so the user can leave and come back

Nice-to-have later:

- Preset audience modes like CEO, Product, Marketing, and Sales
- Export to Markdown or PDF
- Shareable URL with encoded inputs
- Saved project history
- A benchmark library by industry

## UX Direction

This should feel more like an executive tool than a generic calculator.

Design direction:

- Quiet, sharp interface with strong hierarchy
- One question per screen with a visible progress bar
- Large numeric result cards on the output screen
- Copy that feels confident and consultancy-grade
- Print-friendly result page for easy export to slides or PDF

Visual ingredients:

- Warm neutral base with one strong accent color
- Generous spacing and compact forms
- Subtle motion between steps
- Sticky summary rail on desktop, collapsed summary on mobile

## MVP Screens

### 1. Intro

Show:

- What the tool does
- Approximate time to complete
- The four things the user should know before starting: finding, rough traffic, rough conversion value, and audience

Primary CTA:

- `Start estimate`

### 2. Interview Wizard

One screen per question:

- Finding
- Method
- Exposure
- Revenue context
- Deadline
- Decision-maker
- Competitive context
- Client context

Each step should include:

- One concise prompt
- Helper text
- Validation that is forgiving but clear
- Back and next controls

### 3. Results

Sections:

- `The Math`
- `3-Sentence Argument`
- `Slide-Ready Summary`
- `Conclusion`
- `Recommendation Overview`

Actions:

- `Copy full output`
- `Copy argument only`
- `Copy slide summary`
- `Start new estimate`

## Data Model

```ts
type DiscoveryMethod =
  | "moderated-usability"
  | "unmoderated-testing"
  | "analytics"
  | "heuristic"
  | "customer-interviews"
  | "session-recordings";

type DecisionMaker =
  | "ceo-founder"
  | "product-leader"
  | "marketing-leader"
  | "sales-leader"
  | "cto-engineering"
  | "project-sponsor";

type DeadlineType =
  | "competitor-improved"
  | "peak-season"
  | "renewal"
  | "product-launch"
  | "ongoing-compounding"
  | "other";

type CompetitiveContext =
  | "yes-named-competitor"
  | "possibly-industry-standard-higher"
  | "no-common-problem"
  | "unknown";

type CompanySize =
  | "startup"
  | "scale-up"
  | "mid-market"
  | "enterprise";

type EstimateInput = {
  finding: string;
  method: DiscoveryMethod;
  usersExposed: number;
  pctAffected: number;
  revenuePerConversion: number;
  conversionRate: number;
  deadline: DeadlineType | string;
  decisionMaker: DecisionMaker;
  competitive: CompetitiveContext;
  industry: string;
  companySize: CompanySize;
  currency: "EUR" | "USD";
};
```

## Calculation Engine

Keep the math in one pure utility so the whole product uses the same logic.

```ts
type EstimateResult = {
  affectedUsers: number;
  lostConversions: number;
  monthlyLoss: number;
  annualLoss: number;
};

export function calculateEstimate(input: EstimateInput): EstimateResult {
  const affectedUsers = input.usersExposed * (input.pctAffected / 100);
  const lostConversions = affectedUsers * (input.conversionRate / 100);
  const monthlyLoss = lostConversions * input.revenuePerConversion;
  const annualLoss = monthlyLoss * 12;

  return {
    affectedUsers,
    lostConversions,
    monthlyLoss,
    annualLoss,
  };
}
```

## Content Engine

The web app has two kinds of logic:

1. Numeric logic
2. Language-generation logic

The language side should be template-driven first, not AI-dependent.

For the MVP, use deterministic content rules:

- Decision-maker-specific first sentence templates
- Deadline-specific urgency language
- Recommendation rules based on evidence strength and timing

This keeps the tool fast, cheap, and predictable.

Later, if we want more tailored writing, we can add an optional AI enhancement layer on top of structured inputs and base templates.

## Recommendation Rules

Start with simple rules:

- `Fix now` when monthly loss is material, evidence is direct, or timing pressure is active
- `Validate quickly then fix` when evidence is weaker or the estimate depends on major assumptions
- `Defer intentionally` only when loss is small and no timing pressure exists

Useful supporting signals:

- Increase urgency for competitors, launches, renewals, or peak season
- Increase urgency for mid-market and enterprise clients on high-value journeys
- Increase caution when the only evidence is heuristic evaluation

## Suggested File Structure

```text
src/
  app.tsx
  main.tsx
  styles.css
  components/
    progress-bar.tsx
    question-card.tsx
    result-card.tsx
    recommendation-table.tsx
  data/
    options.ts
    copy-rules.ts
  lib/
    calculate-estimate.ts
    format-currency.ts
    build-argument.ts
    build-summary.ts
    build-recommendation.ts
    storage.ts
  routes/
    intro.tsx
    wizard.tsx
    results.tsx
  types/
    estimate.ts
```

## Build Plan

### Phase 1

Ship a local prototype with:

- Intro
- Wizard
- Calculation engine
- Result screen
- Copy to clipboard
- Local storage

### Phase 2

Polish the consultant workflow:

- Better result formatting
- Print styles
- Mobile refinement
- Preset example scenarios

### Phase 3

Add leverage:

- URL sharing
- Export modes
- Optional AI rewriting
- Saved estimate history

## Why This Is A Good First Build

This version is lightweight because it avoids backend complexity, but it still gives us a real product:

- Fast enough to prototype in a day or two
- Polished enough to demo
- Structured enough to extend later
- Deterministic enough to trust with client-facing language

If you want, the next step after this is for me to scaffold the `Vite + Preact + TypeScript` app directly in this repo and build the first pass of the wizard.
