import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, HelpCircle, ShieldCheck } from 'lucide-react';
import ScanPanel from '../components/ScanPanel';

export default function Home() {
  const scannerSectionRef = useRef(null);

  const focusScanner = () => {
    scannerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const firstInput = scannerSectionRef.current?.querySelector('input, button[role="tab"]');
    firstInput?.focus({ preventScroll: true });
  };

  return (
    <div className="space-y-10">
      {/* Welcoming Hero */}
      <section className="rounded-3xl border border-guard-border bg-guard-surface px-6 py-8 sm:px-10 sm:py-11 pg-dot-grid shadow-card">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-guard-accent-soft text-guard-accent text-xs font-semibold border border-guard-accent/20">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Explainable Link &amp; QR Threat Check</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-guard-navy leading-tight">
            Check suspicious links and QR codes before you trust them.
          </h1>

          <p className="text-base text-guard-slate leading-relaxed">
            PhishGuard AI submits URLs and QR images to our security inspection service and returns
            clear risk ratings, plain-language reasons, and practical next steps without ever
            opening untrusted destinations.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button type="button" onClick={focusScanner} className="pg-btn-primary">
              <span>Start a Safety Check</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <Link to="/dashboard" className="pg-btn-secondary">
              View Scan Overview
            </Link>
          </div>
        </div>
      </section>

      {/* Prominent Dual-Mode Scan Workspace */}
      <section ref={scannerSectionRef} aria-label="URL and QR safety scanner">
        <ScanPanel initialMode="url" />
      </section>

      {/* Calm Educational Links */}
      <section
        aria-label="Learn and test your awareness"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <Link
          to="/awareness"
          className="pg-card p-5 flex items-center justify-between gap-4 hover:border-guard-accent/50 transition-colors group"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-guard-accent-soft text-guard-accent flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-guard-navy">Phishing &amp; Quishing Guide</h2>
              <p className="text-xs text-guard-muted mt-1 leading-relaxed">
                Learn how lookalike domains, QR stickers, and payment request traps work.
              </p>
            </div>
          </div>
          <ArrowRight
            className="w-4 h-4 text-guard-muted group-hover:text-guard-accent transition-colors shrink-0"
            aria-hidden="true"
          />
        </Link>

        <Link
          to="/quiz"
          className="pg-card p-5 flex items-center justify-between gap-4 hover:border-guard-accent/50 transition-colors group"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-guard-accent-soft text-guard-accent flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-guard-navy">Interactive Phishing Quiz</h2>
              <p className="text-xs text-guard-muted mt-1 leading-relaxed">
                Practice spotting unsafe URLs and payment QR codes across 8 real-world scenarios.
              </p>
            </div>
          </div>
          <ArrowRight
            className="w-4 h-4 text-guard-muted group-hover:text-guard-accent transition-colors shrink-0"
            aria-hidden="true"
          />
        </Link>
      </section>
    </div>
  );
}
