import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';

export default function StatusAlert({
  title = 'Unable to complete check',
  message,
  kind = 'error', // 'validation' | 'network' | 'service' | 'error'
  onRetry = null,
  onSwitchPreview = null,
}) {
  if (!message) return null;

  const isNetwork = kind === 'network' || kind === 'timeout';
  const Icon = isNetwork ? WifiOff : AlertCircle;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-risk-high-border bg-risk-high-bg p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-white border border-risk-high-border flex items-center justify-center shrink-0 mt-0.5">
          <Icon className="w-4 h-4 text-risk-high" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-risk-high">{title}</h3>
          <p className="text-sm text-guard-navy/90 leading-relaxed">{message}</p>
        </div>
      </div>

      {(onRetry || onSwitchPreview) && (
        <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="pg-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Retry
            </button>
          )}
          {onSwitchPreview && (
            <button
              type="button"
              onClick={onSwitchPreview}
              className="pg-btn-primary min-h-[38px] px-3.5 py-1.5 text-xs"
            >
              Use Preview Adapter
            </button>
          )}
        </div>
      )}
    </div>
  );
}
