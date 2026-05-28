import type { ComponentChildren } from "preact";

interface ResultCardProps {
  title: string;
  kicker?: string;
  children: ComponentChildren;
}

export function ResultCard({ title, kicker, children }: ResultCardProps) {
  return (
    <section class="result-card">
      <div class="section-head">
        {kicker ? <p class="eyebrow">{kicker}</p> : null}
        <h3>{title}</h3>
      </div>
      <div class="result-card-body">{children}</div>
    </section>
  );
}

