import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-guard-border bg-guard-surface mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-guard-muted">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-guard-accent shrink-0" aria-hidden="true" />
          <span>
            PhishGuard AI inspects links and QR payloads safely—extracted URLs are never opened
            automatically.
          </span>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <Link to="/awareness" className="hover:text-guard-navy transition-colors">
            Safety Guide
          </Link>
          <Link to="/quiz" className="hover:text-guard-navy transition-colors">
            Phishing Quiz
          </Link>
          <Link to="/about" className="hover:text-guard-navy transition-colors">
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}
