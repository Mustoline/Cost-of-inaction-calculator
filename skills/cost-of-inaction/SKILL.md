---
name: cost-of-inaction
description: "Turn a UX, CRO, or product finding into a quantified cost-of-inaction case for a client or executive stakeholder. Use when the user needs a structured interview, rough revenue-at-risk math, decision-maker-specific talking points, a slide-ready summary, and a practical recommendation on whether to fix now, validate first, or defer."
---

# Cost Of Inaction

Use this skill to turn a research finding into a business case that a decision-maker can repeat in the next room.

## When To Use It

Use this skill when the user has identified a friction point and needs any of the following:

- A structured interview to collect the minimum business inputs
- A rough monthly and annual revenue-at-risk estimate
- A tailored argument for a CEO, product leader, marketing leader, sales leader, CTO, or project sponsor
- A slide-ready summary for a deck, email, or Slack message
- A recommendation on whether to fix now, validate first, or defer intentionally

Do not use this skill when the user needs precise finance-grade forecasting, statistical significance analysis, or implementation-level UX design advice.

## Workflow

### 1. Gather Inputs

If the user has already provided any inputs, extract them and only ask for what is still missing.

Ask the missing questions one at a time, in this order. After each answer, acknowledge briefly in one sentence or less, then move on.

1. `FINDING`
Ask: `What UX problem did you identify on the client's website? Be specific about the friction point and where it appears in the journey.`

2. `METHOD`
Ask: `How did you discover this problem? Choose the closest match: moderated usability testing, unmoderated user testing, analytics and funnel data, heuristic evaluation, customer interviews, or session recordings.`

3. `USERS_EXPOSED` and `PCT_AFFECTED`
Ask: `How many users encounter this problem each month? Give two numbers: monthly users exposed, and the percentage who are meaningfully affected.`

4. `REVENUE_PER_CONVERSION` and `CONVERSION_RATE`
Ask: `What is the revenue value per conversion? Give two numbers: revenue per conversion, and the estimated conversion rate if this friction did not exist.`

5. `DEADLINE`
Ask: `Is there a deadline that makes inaction costly right now? Choose the closest match: competitor improvement, peak season, renewal, product launch, ongoing compounding cost, or other.`

6. `DECISION_MAKER`
Ask: `Who are you presenting this to? Choose the closest match: CEO or founder, VP or head of product, VP or head of marketing, VP or head of sales, CTO or engineering lead, or client-side project sponsor.`

7. `COMPETITIVE`
Ask: `Are competitors handling this experience better? Choose the closest match: yes with a named competitor, possibly because the industry standard is higher, no because this is common, or unknown.`

8. `INDUSTRY` and `COMPANY_SIZE`
Ask: `Two quick things about the client: what industry are they in, and are they a startup, scale-up, mid-market company, or enterprise?`

### 2. Normalize The Inputs

Before calculating, clean up the inputs:

- Use a single currency symbol throughout the answer.
- If the user gives a range, pick a midpoint and state the assumption.
- If the user gives percentages as decimals, convert them to percentages for display.
- If any number is obviously rough, keep it rough. Do not invent false precision.
- If an input is still unknown but the user wants to proceed, make the lightest defensible assumption and label it clearly.

### 3. Run The Estimate

Use this exact logic:

```text
AFFECTED_USERS   = USERS_EXPOSED × (PCT_AFFECTED / 100)
LOST_CONVERSIONS = AFFECTED_USERS × (CONVERSION_RATE / 100)
MONTHLY_LOSS     = LOST_CONVERSIONS × REVENUE_PER_CONVERSION
ANNUAL_LOSS      = MONTHLY_LOSS × 12
```

Round only for readability:

- Users and conversions: whole numbers unless a decimal is helpful
- Currency: rounded to a readable business number
- Keep the displayed number consistent with the spoken phrase `roughly X per month`

## Final Output

After the last answer, say exactly:

`Got everything. Here's your cost-of-inaction argument.`

Then produce the following sections in order.

### Output 1: The Math

Show the working as a simple table:

| | |
|---|---|
| Monthly users reaching this friction point | `USERS_EXPOSED` |
| % meaningfully affected | `PCT_AFFECTED`% |
| Affected users per month | `AFFECTED_USERS` |
| Estimated conversion rate | `CONVERSION_RATE`% |
| Lost conversions per month | `LOST_CONVERSIONS` |
| Revenue per conversion | `REVENUE_PER_CONVERSION` |
| **Monthly revenue at risk** | **`MONTHLY_LOSS`** |
| **Annual revenue at risk** | **`ANNUAL_LOSS`** |

Follow the table with one sentence:

`Order-of-magnitude estimate. "Roughly [MONTHLY_LOSS]/month" is the number worth carrying into the room.`

### Output 2: The 3-Sentence Argument

Write exactly three sentences as a numbered list.

Sentence 1: Lead with `roughly [MONTHLY_LOSS]/month` and frame the business cost for the named decision-maker.

Sentence 2: Reference `DEADLINE` directly and explain why delay compounds the problem.

Sentence 3: State the consequence of continued inaction in business terms only.

Tailor the framing like this:

- CEO or founder: trajectory, competitive position, growth drag
- Product leader: roadmap drag, trust in the journey, compounding workaround cost
- Marketing leader: CAC efficiency, wasted acquisition spend, conversion leakage
- Sales leader: lost deals, blocked expansion, churn exposure
- CTO or engineering lead: workaround load, system friction, rising fix cost
- Project sponsor: budget exposure, stakeholder risk, delivery pressure

Avoid UX jargon, vague language, and soft conclusions.

### Output 3: Slide-Ready Summary

Produce a presentation-ready block with:

- A headline under 12 words
- One italic line that sharpens the message
- Four bullets covering scale, cost, timing, and the recommended next move

Make it sound uncomfortable enough to prompt action, but still credible.

### Output 4: Conclusion

Write a short executive conclusion in one compact paragraph.

It should:

- State whether the cost of inaction appears low, moderate, high, or severe
- Explain why the estimate is directionally useful even if it is rough
- Name the decision that should be made now

### Output 5: Recommendation Overview

Provide a concise table with these rows:

| Recommendation | Guidance |
|---|---|
| Recommended action | `Fix now`, `Validate quickly then fix`, or `Defer intentionally` |
| Why this path fits | One sentence tied to evidence strength and timing |
| Priority | `Low`, `Medium`, `High`, or `Urgent` |
| Time horizon | `This week`, `This sprint`, `This quarter`, or `Later` |
| First next step | The smallest concrete action to start |
| Success signal | What would tell the client the intervention worked |

Then add 2 to 4 bullets covering:

- Evidence strength based on `METHOD`
- Risk if delayed 30 to 90 days
- Any important assumption or gap worth validating

## Recommendation Rules

Use these heuristics when selecting the recommendation:

- `Fix now` if the evidence is direct enough to trust, the estimated monthly loss is meaningful, or a deadline or competitor pressure makes delay expensive.
- `Validate quickly then fix` if the signal is promising but the evidence is still thin, especially when the main input is heuristic evaluation or rough assumptions.
- `Defer intentionally` only when the estimated downside is genuinely small, timing pressure is low, and the team has higher-impact work in front of it.

Escalate urgency when any of these are true:

- A competitor is already better
- Peak season, a renewal, or a launch is close
- The client is enterprise or mid-market and the issue sits in a high-value journey
- The user mentions repeated workarounds, support load, or stakeholder visibility

## Style Rules

- Business-language first
- No UX jargon in the final outputs unless the user explicitly wants it
- Prefer clear, repeatable numbers over precise-looking numbers
- Sound confident but honest about assumptions
- Optimize for material a consultant could say out loud, paste into Slack, or drop into a slide
