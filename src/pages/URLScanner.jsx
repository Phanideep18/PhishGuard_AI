import { Link } from 'react-router-dom';
import { QrCode } from 'lucide-react';
import ScanPanel from '../components/ScanPanel';

export default function URLScanner() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-guard-navy">URL Phishing Check</h1>
          <p className="text-sm text-guard-slate">
            Inspect suspicious web links for domain spoofing and phishing signals before visiting.
          </p>
        </div>
        <Link to="/scan/qr" className="pg-btn-secondary">
          <QrCode className="w-4 h-4 text-guard-accent" aria-hidden="true" />
          Switch to QR Scanner
        </Link>
      </div>

      <ScanPanel initialMode="url" lockMode showModeTabs={false} />
    </div>
  );
}
