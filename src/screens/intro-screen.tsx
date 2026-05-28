interface IntroScreenProps {
  onStart: () => void;
}

export function IntroScreen({ onStart }: IntroScreenProps) {
  return (
    <section class="intro-grid">
      <div class="hero-panel">
        <p class="eyebrow">Cost of inaction</p>
        <h1>Turn a UX finding into a boardroom number.</h1>
        <p class="hero-copy">
          This tool helps you move from qualitative friction to a clear
          commercial argument, without pretending rough inputs are precise
          forecasts.
        </p>
        <div class="hero-band">
          <div>
            <span>8 prompts</span>
            <strong>1 structured interview</strong>
          </div>
          <div>
            <span>5 outputs</span>
            <strong>Ready for slides, email, or Slack</strong>
          </div>
        </div>
        <div class="hero-actions">
          <button class="button button-primary" type="button" onClick={onStart}>
            Start estimate
          </button>
          <p class="micro-copy">Autosaves locally as you go.</p>
        </div>
      </div>

      <div class="intro-stack">
        <section class="signal-panel">
          <p class="eyebrow">What you leave with</p>
          <ul class="signal-list">
            <li>A rough monthly and annual revenue-at-risk estimate</li>
            <li>A 3-sentence executive argument tailored to the audience</li>
            <li>A recommendation overview with next-step guidance</li>
          </ul>
        </section>

        <section class="signal-panel signal-panel-dark">
          <p class="eyebrow">What to bring</p>
          <ul class="signal-list">
            <li>The friction point you observed</li>
            <li>A rough traffic estimate for that step</li>
            <li>Revenue per conversion and a likely conversion rate</li>
            <li>The stakeholder you need to convince</li>
          </ul>
        </section>
      </div>
    </section>
  );
}

