import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  QrCode,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Link2,
} from 'lucide-react';
import { getRiskMeta, parseUpiPayload } from '../utils/validators';
import UrlAnatomyStrip from './UrlAnatomyStrip';
import UpiPayloadCard from './UpiPayloadCard';

function RiskMeter({ score, meta }) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 240 / 360;
  const arcLength = circumference * arcFraction;
  const safeScore = typeof score === 'number' ? Math.max(0, Math.min(100, score)) : 0;
  const filledLength = arcLength * (safeScore / 100);

  return (
    <div className="rounded-xl border border-guard-border bg-guard-canvas p-5 flex flex-col items-center justify-center text-center">
      <div className="relative w-32 h-28 flex items-center justify-center">
        <svg className="w-32 h-32 -rotate-[210deg]" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={meta.trackHex}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
          />
          {typeof score === 'number' && (
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={meta.strokeHex}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${filledLength} ${circumference}`}
              className="transition-all duration-700 ease-out"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-3">
          <span className="text-3xl font-bold text-guard-navy tabular-nums">
            {typeof score === 'number' ? score : '—'}
          </span>
          <span className="text-[11px] font-medium text-guard-muted uppercase tracking-wider">
            {typeof score === 'number' ? 'Risk / 100' : 'Score N/A'}
          </span>
        </div>
      </div>

      <span className={`pg-badge mt-1 ${meta.badgeClass}`}>{meta.label}</span>
    </div>
  );
}

export default function RiskCard({ result, onReset = null, showFullReportLink = false }) {
  if (!result) return null;

  const meta = getRiskMeta(result.riskLevel);
  const RiskIcon =
    meta.tone === 'high'
      ? ShieldAlert
      : meta.tone === 'review'
      ? AlertTriangle
      : ShieldCheck;

  const upi = parseUpiPayload(result.target, result.upiDetails);
  const isHttpUrl =
    typeof result.target === 'string' &&
    (result.target.startsWith('http://') || result.target.startsWith('https://'));

  return (
    <section
      aria-label="Scan analysis result"
      aria-live="polite"
      className={`pg-card overflow-hidden border ${meta.panelBorderClass}`}
    >
      {/* Top Semantic Accent Strip */}
      <div className={`h-1.5 w-full ${meta.accentBarClass}`} aria-hidden="true" />

      <div className="p-5 sm:p-7 space-y-6">
        {/* Header Metadata */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-guard-border">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`pg-badge ${meta.badgeClass}`}>
                <RiskIcon className="w-3.5 h-3.5" aria-hidden="true" />
                {meta.label}
              </span>

              <span className="pg-badge bg-guard-subtle text-guard-navy border-guard-border">
                {result.scanType === 'QR' ? (
                  <QrCode className="w-3.5 h-3.5 text-guard-accent" aria-hidden="true" />
                ) : (
                  <Link2 className="w-3.5 h-3.5 text-guard-accent" aria-hidden="true" />
                )}
                {result.scanType === 'QR' ? 'QR Image Check' : 'URL Check'}
              </span>

              {typeof result.isPhishing === 'boolean' && (
                <span
                  className={`pg-badge ${
                    result.isPhishing
                      ? 'bg-risk-high-bg text-risk-high border-risk-high-border'
                      : 'bg-guard-surface text-guard-slate border-guard-border'
                  }`}
                >
                  {result.isPhishing ? 'Phishing Flagged' : 'No Phishing Flag'}
                </span>
              )}

              {result.sourceMode === 'preview' && (
                <span className="pg-badge bg-guard-accent-soft text-guard-accent border-guard-accent/30">
                  Preview Adapter Sample
                </span>
              )}
            </div>

            <p className="text-sm text-guard-slate">{meta.summary}</p>
          </div>

          <div className="text-xs text-guard-muted tabular-nums">
            {result.fileName && <div className="font-medium text-guard-navy">{result.fileName}</div>}
            <div>{new Date(result.timestamp).toLocaleString()}</div>
          </div>
        </div>

        {/* Gauge + Target Payload */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-4">
            <RiskMeter score={result.riskScore} meta={meta} />
          </div>

          <div className="md:col-span-8 flex flex-col justify-center">
            {upi ? (
              <UpiPayloadCard upi={upi} rawText={result.target} />
            ) : isHttpUrl ? (
              <UrlAnatomyStrip
                url={result.target}
                label={
                  result.scanType === 'QR'
                    ? 'Extracted QR Destination (non-clickable)'
                    : 'Scanned URL Anatomy (non-clickable)'
                }
              />
            ) : (
              <div className="rounded-xl border border-guard-border bg-guard-canvas p-4 space-y-2">
                <div className="text-xs font-medium text-guard-slate">
                  Decoded QR Payload (inert text)
                </div>
                <code className="block font-mono text-xs sm:text-sm text-guard-navy break-all bg-guard-surface p-3 rounded-lg border border-guard-border">
                  {result.target || 'No payload string returned by service.'}
                </code>
              </div>
            )}
          </div>
        </div>

        {/* Explanations & Safety Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-guard-border bg-guard-canvas p-4 sm:p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-guard-navy">
              Reasons &amp; Indicators
            </h3>
            {result.reasons.length > 0 ? (
              <ul className="space-y-2.5 text-sm text-guard-slate">
                {result.reasons.map((reason, index) => (
                  <li key={`${index}-${reason.slice(0, 20)}`} className="flex items-start gap-2.5">
                    <span
                      className={`w-2 h-2 rounded-full mt-2 shrink-0 ${meta.accentBarClass}`}
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{reason}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-guard-muted">
                No specific explanation indicators were returned for this scan.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-guard-border bg-guard-canvas p-4 sm:p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-guard-accent">
              Safety Recommendations
            </h3>
            {result.recommendations.length > 0 ? (
              <ul className="space-y-2.5 text-sm text-guard-slate">
                {result.recommendations.map((rec, index) => (
                  <li key={`${index}-${rec.slice(0, 20)}`} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-guard-accent shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-guard-muted">
                Always verify the domain or payment recipient independently before proceeding.
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        {(onReset || showFullReportLink) && (
          <div className="pt-2 border-t border-guard-border flex flex-wrap items-center justify-between gap-3">
            {onReset ? (
              <button type="button" onClick={onReset} className="pg-btn-secondary">
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Start Another Scan
              </button>
            ) : (
              <span />
            )}

            {showFullReportLink && (
              <Link to="/results" className="pg-btn-primary">
                <span>View Full Report</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
