import { Link } from 'react-router-dom';
import { ArrowLeft, Link2, QrCode, Shield } from 'lucide-react';
import RiskCard from '../components/RiskCard';
import { useScanContext } from '../context/ScanContext';

export default function Results() {
  const { latestResult } = useScanContext();

  if (!latestResult) {
    return (
      <div className="max-w-2xl mx-auto pg-card p-8 sm:p-10 text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-guard-accent-soft text-guard-accent flex items-center justify-center">
          <Shield className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-guard-navy">No scan result selected</h1>
        <p className="text-sm text-guard-slate leading-relaxed">
          Run a URL check or upload a QR code image first to view its risk score, detection
          reasons, and safety recommendations.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link to="/scan/url" className="pg-btn-primary">
            <Link2 className="w-4 h-4" aria-hidden="true" />
            Check a URL
          </Link>
          <Link to="/scan/qr" className="pg-btn-secondary">
            <QrCode className="w-4 h-4 text-guard-accent" aria-hidden="true" />
            Check a QR Image
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-guard-navy">
            Detection Report
          </h1>
          <p className="text-sm text-guard-slate mt-0.5">
            Detailed explanation and recommended actions for your selected check.
          </p>
        </div>
        <Link to="/dashboard" className="pg-btn-secondary">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Overview
        </Link>
      </div>

      <RiskCard result={latestResult} />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap gap-2.5">
          <Link to="/scan/url" className="pg-btn-primary">
            Check Another URL
          </Link>
          <Link to="/scan/qr" className="pg-btn-secondary">
            Check Another QR
          </Link>
        </div>
        <Link to="/history" className="text-sm font-semibold text-guard-accent hover:underline">
          View Scan History
        </Link>
      </div>
    </div>
  );
}
