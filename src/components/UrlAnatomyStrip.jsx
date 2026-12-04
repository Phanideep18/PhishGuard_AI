import { useState } from 'react';
import { Check, Copy, Lock } from 'lucide-react';
import { parseUrlAnatomy } from '../utils/validators';

/**
 * Renders a URL as strictly non-clickable, annotated structural segments
 * (Protocol | Subdomain | Registered Host | Path & Query).
 * Never renders an interactive anchor or opens the link (SRS NFR-04).
 */
export default function UrlAnatomyStrip({ url, label = 'Inspected URL (non-clickable)' }) {
  const [copied, setCopied] = useState(false);
  if (!url) return null;

  const segments = parseUrlAnatomy(url);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="rounded-xl border border-guard-border bg-guard-canvas p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-guard-slate">
          <Lock className="w-3.5 h-3.5 text-guard-accent" aria-hidden="true" />
          <span>{label}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-guard-surface border border-guard-border text-xs font-medium text-guard-navy hover:bg-guard-subtle transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-risk-low" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-guard-muted" aria-hidden="true" />
              <span>Copy Safely</span>
            </>
          )}
        </button>
      </div>

      {segments ? (
        <>
          <div
            className="font-mono text-xs sm:text-sm leading-relaxed break-all flex flex-wrap items-center gap-1.5"
            aria-label={`URL breakdown for ${url}`}
          >
            <span
              className="px-2 py-0.5 rounded-md bg-guard-surface border border-guard-border text-guard-muted"
              title="Protocol"
            >
              {segments.protocol}
            </span>
            {segments.subdomain && (
              <span
                className="px-2 py-0.5 rounded-md bg-risk-review-bg border border-risk-review-border text-risk-review font-medium"
                title="Subdomain — watch for trusted brand names placed here"
              >
                {segments.subdomain}
              </span>
            )}
            <span
              className="px-2.5 py-0.5 rounded-md bg-guard-accent-soft border border-guard-accent/35 text-guard-navy font-bold"
              title="Primary host domain"
            >
              {segments.rootDomain}
              {segments.port}
            </span>
            {segments.pathAndQuery && (
              <span
                className="px-2 py-0.5 rounded-md bg-guard-surface border border-guard-border text-guard-slate"
                title="Path and query parameters"
              >
                {segments.pathAndQuery}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-guard-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm bg-guard-border" aria-hidden="true" />
              Protocol
            </span>
            {segments.subdomain && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-risk-review" aria-hidden="true" />
                Subdomain
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 font-medium text-guard-navy">
              <span className="w-2 h-2 rounded-sm bg-guard-accent" aria-hidden="true" />
              True Host Domain
            </span>
            {segments.pathAndQuery && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-guard-slate/40" aria-hidden="true" />
                Path / Query
              </span>
            )}
          </div>
        </>
      ) : (
        <code className="block font-mono text-xs sm:text-sm text-guard-navy break-all bg-guard-surface p-3 rounded-lg border border-guard-border select-all">
          {url}
        </code>
      )}
    </div>
  );
}
