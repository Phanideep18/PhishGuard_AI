import { Link } from 'react-router-dom';
import { Lock, Server, ShieldCheck, Users } from 'lucide-react';

const TEAM = [
  {
    name: 'Phanideep',
    role: 'Frontend Interface & API Integration',
    scope:
      'React user interface, navigation, URL & QR scan workflows, risk visualization, awareness guide, quiz, and FastAPI client integration.',
  },
  {
    name: 'Dhanya',
    role: 'URL Classification & Feature Analysis',
    scope:
      'Random Forest phishing detection model and URL feature engineering exposed through the FastAPI backend.',
  },
  {
    name: 'Amrutha',
    role: 'QR Decoding & Brand Security',
    scope:
      'QR payload decoding, UPI payment information extraction, and brand impersonation analysis.',
  },
];

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <section className="pg-card p-6 sm:p-8 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-guard-accent">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>About PhishGuard AI</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-guard-navy">
          Explainable AI-Based Malicious QR Code &amp; Phishing URL Detection
        </h1>
        <p className="text-sm text-guard-slate leading-relaxed">
          PhishGuard AI helps internet users, students, and digital payment participants verify
          suspicious links and QR images before interacting with them. Instead of showing an opaque
          warning, the interface pairs backend risk classifications with clear reasons and practical
          next steps.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="pg-card p-5 sm:p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-guard-navy">
            <Server className="w-4 h-4 text-guard-accent" aria-hidden="true" />
            <span>Frontend–Backend Separation</span>
          </div>
          <p className="text-sm text-guard-slate leading-relaxed">
            The React frontend validates user inputs and renders backend verdicts via FastAPI
            endpoints (<code className="font-mono text-xs">/api/scan/url</code>,{' '}
            <code className="font-mono text-xs">/api/scan/qr</code>,{' '}
            <code className="font-mono text-xs">/api/health</code>). All machine learning, QR
            decoding, and risk scoring execute outside the browser.
          </p>
        </div>

        <div className="pg-card p-5 sm:p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-guard-navy">
            <Lock className="w-4 h-4 text-guard-accent" aria-hidden="true" />
            <span>Built-In Browser Safety</span>
          </div>
          <p className="text-sm text-guard-slate leading-relaxed">
            Submitted URLs and QR-decoded links are treated strictly as untrusted data. The UI never
            navigates to scanned addresses automatically and avoids persisting sensitive scan records
            in browser storage.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-guard-navy">
          <Users className="w-4 h-4 text-guard-accent" aria-hidden="true" />
          <span>Project Team</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TEAM.map((member) => (
            <div key={member.name} className="pg-card p-5 space-y-1.5">
              <div className="text-base font-bold text-guard-navy">{member.name}</div>
              <div className="text-xs font-semibold text-guard-accent">{member.role}</div>
              <p className="text-xs text-guard-slate leading-relaxed pt-1">{member.scope}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link to="/" className="pg-btn-primary">
          Open Scanner
        </Link>
        <Link to="/dashboard" className="pg-btn-secondary">
          View Dashboard
        </Link>
      </div>
    </div>
  );
}
