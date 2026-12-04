import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  QrCode,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import UrlAnatomyStrip from '../components/UrlAnatomyStrip';

const EXAMPLE_PHISHING_URL = 'https://bank-support.verify-session.account-update.xyz/login?id=482';

const SAFE_HABITS = [
  'Read the highlighted root domain right before the first slash—not the brand name tucked into a subdomain.',
  'Never scan a QR code or enter a UPI PIN to receive money, cashback, or refunds.',
  'Avoid clicking shortened links found on public stickers, posters, or unsolicited SMS messages.',
  'When an email or message creates artificial urgency, open a fresh browser tab and type the official site address yourself.',
];

export default function Awareness() {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-guard-navy">
            Phishing &amp; Quishing Awareness
          </h1>
          <p className="text-sm text-guard-slate leading-relaxed">
            Recognize how attackers disguise malicious links and tampered QR codes before entering
            passwords or approving digital payments.
          </p>
        </div>
        <Link to="/quiz" className="pg-btn-primary">
          <span>Test Your Knowledge</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Annotated URL Anatomy Lesson */}
      <section className="pg-card p-5 sm:p-7 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-guard-navy">
            1. Reading a Suspicious URL From the Domain Outward
          </h2>
          <p className="text-sm text-guard-slate leading-relaxed">
            Attackers frequently place a trusted brand phrase in a subdomain while registering a
            completely unrelated root domain. Always inspect the primary host domain first.
          </p>
        </div>

        <UrlAnatomyStrip
          url={EXAMPLE_PHISHING_URL}
          label="Example Lookalike URL Breakdown (non-clickable)"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
          <div className="rounded-xl bg-guard-canvas border border-guard-border p-3.5 space-y-1">
            <div className="font-semibold text-risk-review">Misleading Subdomain</div>
            <p className="text-guard-slate leading-relaxed">
              Phrases like <code className="font-mono">bank-support</code> can be created freely by
              anyone who owns the root domain.
            </p>
          </div>
          <div className="rounded-xl bg-guard-canvas border border-guard-border p-3.5 space-y-1">
            <div className="font-semibold text-guard-accent">True Destination</div>
            <p className="text-guard-slate leading-relaxed">
              The actual server you connect to is <code className="font-mono">account-update.xyz</code>,
              not a legitimate bank domain.
            </p>
          </div>
          <div className="rounded-xl bg-guard-canvas border border-guard-border p-3.5 space-y-1">
            <div className="font-semibold text-guard-navy">HTTPS Myth</div>
            <p className="text-guard-slate leading-relaxed">
              The padlock icon only encrypts traffic in transit; phishing sites routinely use valid
              HTTPS certificates.
            </p>
          </div>
        </div>
      </section>

      {/* Quishing & UPI Threats */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <article className="pg-card p-5 sm:p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-risk-high-bg text-risk-high border border-risk-high-border flex items-center justify-center">
            <QrCode className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-guard-navy">
            2. QR-Code Phishing (&ldquo;Quishing&rdquo;)
          </h2>
          <p className="text-sm text-guard-slate leading-relaxed">
            Unlike typed links, a QR matrix hides its destination until decoded. Threat actors paste
            fraudulent stickers over parking meters, restaurant menus, or utility notices, or send
            images leading to credential-harvesting pages.
          </p>
          <div className="rounded-xl bg-guard-canvas border border-guard-border p-3 text-xs text-guard-slate flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Check physical QR stickers for peeled edges or overlaid labels, and preview decoded
              links with PhishGuard AI before opening.
            </span>
          </div>
        </article>

        <article className="pg-card p-5 sm:p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-risk-review-bg text-risk-review border border-risk-review-border flex items-center justify-center">
            <Smartphone className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-guard-navy">
            3. UPI &amp; Payment QR Deception
          </h2>
          <p className="text-sm text-guard-slate leading-relaxed">
            Payment scams often claim you must scan a QR code and enter your UPI PIN to collect a
            prize, buyer deposit, or refund. In reality, <code className="font-mono">upi://pay</code>{' '}
            QR codes only authorize outgoing transfers from your account.
          </p>
          <div className="rounded-xl bg-guard-canvas border border-guard-border p-3 text-xs text-guard-slate flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-risk-review shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Confirm the payee name and VPA handle inside your payment app, and decline any QR
              asking for a PIN to &ldquo;receive&rdquo; funds.
            </span>
          </div>
        </article>
      </section>

      {/* Practical Verification Checklist */}
      <section className="pg-card p-5 sm:p-7 space-y-4">
        <h2 className="text-base font-semibold text-guard-navy">
          Safe Verification Checklist
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-guard-slate">
          {SAFE_HABITS.map((habit) => (
            <li
              key={habit}
              className="rounded-xl bg-guard-canvas border border-guard-border p-4 flex items-start gap-3"
            >
              <CheckCircle2
                className="w-4 h-4 text-guard-accent shrink-0 mt-1"
                aria-hidden="true"
              />
              <span className="leading-relaxed">{habit}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
