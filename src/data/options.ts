import type {
  CompanySize,
  CompetitiveContext,
  CurrencyCode,
  DeadlineType,
  DecisionMaker,
  DiscoveryMethod,
  StepKey,
} from "../types/estimate";

export interface Option<T extends string> {
  value: T;
  label: string;
  hint: string;
}

export const methodOptions: Option<DiscoveryMethod>[] = [
  {
    value: "moderated-usability",
    label: "Moderated usability testing",
    hint: "Direct observation of where people hesitate, fail, or abandon.",
  },
  {
    value: "unmoderated-testing",
    label: "Unmoderated user testing",
    hint: "Task evidence at a bit more distance and scale.",
  },
  {
    value: "analytics",
    label: "Analytics and funnel data",
    hint: "Behavioral drop-off data tied to a real step in the journey.",
  },
  {
    value: "heuristic",
    label: "Heuristic evaluation",
    hint: "Expert diagnosis with less direct user evidence.",
  },
  {
    value: "customer-interviews",
    label: "Customer interviews",
    hint: "Qualitative signal from customers describing the friction.",
  },
  {
    value: "session-recordings",
    label: "Session recordings",
    hint: "Observed struggle in live behavior, but without direct prompting.",
  },
];

export const decisionMakerOptions: Option<DecisionMaker>[] = [
  {
    value: "ceo-founder",
    label: "CEO or founder",
    hint: "Frame the issue as growth drag and competitive exposure.",
  },
  {
    value: "product-leader",
    label: "Product leader",
    hint: "Frame the issue as roadmap drag and trust erosion.",
  },
  {
    value: "marketing-leader",
    label: "Marketing leader",
    hint: "Frame the issue as wasted spend and conversion leakage.",
  },
  {
    value: "sales-leader",
    label: "Sales leader",
    hint: "Frame the issue as lost deals and blocked expansion.",
  },
  {
    value: "cto-engineering",
    label: "CTO or engineering lead",
    hint: "Frame the issue as compounding workaround cost.",
  },
  {
    value: "project-sponsor",
    label: "Client-side project sponsor",
    hint: "Frame the issue as stakeholder and budget exposure.",
  },
];

export const deadlineOptions: Option<DeadlineType>[] = [
  {
    value: "competitor-improved",
    label: "A competitor has already improved this experience",
    hint: "Waiting now means choosing to trail a rising standard.",
  },
  {
    value: "peak-season",
    label: "Peak season or a high-traffic moment is approaching",
    hint: "The same friction will hit a larger audience very soon.",
  },
  {
    value: "renewal",
    label: "A key client renewal or account review is coming up",
    hint: "The issue may surface in a high-stakes commercial conversation.",
  },
  {
    value: "product-launch",
    label: "A product launch is planned",
    hint: "Shipping traffic into known friction makes the launch less efficient.",
  },
  {
    value: "ongoing-compounding",
    label: "No single deadline, but the cost compounds every month",
    hint: "Delay still has a price even without a fixed event date.",
  },
  {
    value: "other",
    label: "Other",
    hint: "Use your own wording for the timing pressure.",
  },
];

export const competitiveOptions: Option<CompetitiveContext>[] = [
  {
    value: "yes-named-competitor",
    label: "Yes - a competitor handles this better",
    hint: "Competitive pressure is explicit, not theoretical.",
  },
  {
    value: "possibly-industry-standard-higher",
    label: "Possibly - the market standard is higher",
    hint: "The client may be falling behind even without a named rival.",
  },
  {
    value: "no-common-problem",
    label: "No - this is common across the category",
    hint: "The issue is still real, but urgency is less competitive.",
  },
  {
    value: "unknown",
    label: "Unknown",
    hint: "A competitive gap may exist, but it has not been checked yet.",
  },
];

export const companySizeOptions: Option<CompanySize>[] = [
  {
    value: "startup",
    label: "Startup",
    hint: "Fewer than 50 people.",
  },
  {
    value: "scale-up",
    label: "Scale-up",
    hint: "Roughly 50 to 250 people.",
  },
  {
    value: "mid-market",
    label: "Mid-market",
    hint: "Roughly 250 to 1000 people.",
  },
  {
    value: "enterprise",
    label: "Enterprise",
    hint: "More than 1000 people.",
  },
];

export const currencyOptions: Option<CurrencyCode>[] = [
  {
    value: "USD",
    label: "USD",
    hint: "Use dollars for the estimate.",
  },
  {
    value: "EUR",
    label: "EUR",
    hint: "Use euros for the estimate.",
  },
];

export const stepOrder: StepKey[] = [
  "finding",
  "method",
  "exposure",
  "revenue",
  "deadline",
  "decision-maker",
  "competitive",
  "client",
];

export const stepContent: Record<
  StepKey,
  { eyebrow: string; title: string; description: string }
> = {
  finding: {
    eyebrow: "Step 1",
    title: "Name the friction clearly.",
    description:
      "Describe the exact point in the journey where users slow down, hesitate, fail, or abandon.",
  },
  method: {
    eyebrow: "Step 2",
    title: "State how the evidence was found.",
    description:
      "The method shapes how forcefully you can recommend action later.",
  },
  exposure: {
    eyebrow: "Step 3",
    title: "Quantify how many people feel the problem.",
    description:
      "A rough volume estimate is enough. We only need an order-of-magnitude number.",
  },
  revenue: {
    eyebrow: "Step 4",
    title: "Set the commercial context.",
    description:
      "Revenue per conversion and the likely conversion rate let us estimate what the friction is costing.",
  },
  deadline: {
    eyebrow: "Step 5",
    title: "Put a clock on the decision.",
    description:
      "Urgency becomes more credible when there is an explicit commercial reason not to wait.",
  },
  "decision-maker": {
    eyebrow: "Step 6",
    title: "Choose the audience.",
    description:
      "The same issue lands differently with a CEO, marketer, product leader, or sponsor.",
  },
  competitive: {
    eyebrow: "Step 7",
    title: "Add the market context.",
    description:
      "Competitive framing can move an issue from interesting to uncomfortable.",
  },
  client: {
    eyebrow: "Step 8",
    title: "Anchor the client context.",
    description:
      "Industry and company size help tune urgency, language, and next steps.",
  },
};

export function getOptionLabel<T extends string>(
  options: Option<T>[],
  value: T | "",
): string {
  return options.find((option) => option.value === value)?.label ?? "Not set";
}

