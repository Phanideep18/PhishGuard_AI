import { useEffect, useState } from 'react';
import { Loader2, Shield } from 'lucide-react';

const STAGES = {
  URL: [
    'Validating URL syntax',
    'Sending request to inspection service',
    'Evaluating domain & lexical indicators',
  ],
  QR: [
    'Validating QR image upload',
    'Decoding QR payload safely',
    'Checking destination & payment signals',
  ],
};

function LoadingStages({ mode, message }) {
  const [stepIndex, setStepIndex] = useState(0);
  const steps = STAGES[mode] || STAGES.URL;

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 550);
    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pg-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5"
    >
      <div className="relative w-12 h-12 rounded-2xl bg-guard-accent-soft border border-guard-accent/25 flex items-center justify-center shrink-0">
        <Shield className="w-5 h-5 text-guard-accent" aria-hidden="true" />
        <Loader2
          className="w-10 h-10 text-guard-accent/40 animate-spin absolute"
          aria-hidden="true"
        />
      </div>

      <div className="flex-1 space-y-2.5 w-full">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-guard-navy">
            {message ||
              (mode === 'QR'
                ? 'Inspecting QR image safely...'
                : 'Analyzing URL threat signals...')}
          </p>
          <span className="text-xs font-mono text-guard-muted tabular-nums">
            Step {stepIndex + 1} / {steps.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {steps.map((label, idx) => {
            const active = idx <= stepIndex;
            return (
              <div
                key={label}
                className={`px-3 py-2 rounded-lg border text-xs transition-colors ${
                  active
                    ? 'bg-guard-accent-soft/70 border-guard-accent/30 text-guard-navy font-medium'
                    : 'bg-guard-subtle/60 border-guard-border text-guard-muted'
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Loading({ mode = 'URL', message = '' }) {
  return <LoadingStages key={mode} mode={mode} message={message} />;
}
