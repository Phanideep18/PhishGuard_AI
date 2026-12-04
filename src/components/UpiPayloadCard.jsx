import { AlertTriangle, IndianRupee, UserCheck } from 'lucide-react';

export default function UpiPayloadCard({ upi, rawText }) {
  if (!upi) return null;

  return (
    <div className="rounded-xl border border-risk-review-border bg-risk-review-bg/45 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-guard-navy uppercase tracking-wide">
          <UserCheck className="w-4 h-4 text-risk-review" aria-hidden="true" />
          <span>Decoded UPI Payment Payload</span>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-guard-surface border border-guard-border font-mono text-[11px] text-guard-slate">
          upi://pay
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="bg-guard-surface border border-guard-border rounded-xl p-3">
          <div className="text-guard-muted">Payee Name</div>
          <div className="text-sm font-semibold text-guard-navy mt-0.5">
            {upi.pn || 'Not specified'}
          </div>
        </div>
        <div className="bg-guard-surface border border-guard-border rounded-xl p-3">
          <div className="text-guard-muted">UPI ID / VPA</div>
          <div className="text-sm font-mono text-guard-accent font-semibold mt-0.5 break-all">
            {upi.pa || 'Unknown'}
          </div>
        </div>
        <div className="bg-guard-surface border border-guard-border rounded-xl p-3">
          <div className="text-guard-muted">Requested Amount</div>
          <div className="text-sm font-semibold text-guard-navy tabular-nums mt-0.5 flex items-center gap-1">
            {upi.am ? (
              <>
                <IndianRupee className="w-3.5 h-3.5 text-guard-muted" aria-hidden="true" />
                <span>
                  {upi.am} {upi.cu || 'INR'}
                </span>
              </>
            ) : (
              'Not fixed in QR'
            )}
          </div>
        </div>
        <div className="bg-guard-surface border border-guard-border rounded-xl p-3">
          <div className="text-guard-muted">Transaction Note</div>
          <div className="text-sm text-guard-navy mt-0.5">{upi.tn || 'None'}</div>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-guard-surface border border-risk-review-border p-3 text-xs text-guard-navy">
        <AlertTriangle className="w-4 h-4 text-risk-review shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Payment safety reminder:</strong> Scanning a UPI QR code initiates an outgoing
          payment. You never need to scan a QR code or enter a UPI PIN to receive money.
        </p>
      </div>

      {rawText && (
        <code className="block font-mono text-[11px] text-guard-slate break-all bg-guard-surface p-2.5 rounded-lg border border-guard-border">
          {rawText}
        </code>
      )}
    </div>
  );
}
