import type { ComponentChildren } from "preact";

interface QuestionCardProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ComponentChildren;
}

export function QuestionCard({
  eyebrow,
  title,
  description,
  children,
}: QuestionCardProps) {
  return (
    <section class="question-card">
      <div class="section-head">
        <p class="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p class="section-copy">{description}</p>
      </div>
      <div class="question-body">{children}</div>
    </section>
  );
}

