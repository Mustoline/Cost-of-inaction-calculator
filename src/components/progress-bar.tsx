interface ProgressBarProps {
  value: number;
  total: number;
}

export function ProgressBar({ value, total }: ProgressBarProps) {
  const percent = Math.max(0, Math.min(100, (value / total) * 100));

  return (
    <div class="progress-block" aria-label={`Progress ${value} of ${total}`}>
      <div class="progress-meta">
        <span>Interview progress</span>
        <strong>
          {value}/{total}
        </strong>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

