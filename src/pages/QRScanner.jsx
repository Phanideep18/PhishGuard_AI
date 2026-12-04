import { Link } from 'react-router-dom';
import { Link2 } from 'lucide-react';
import ScanPanel from '../components/ScanPanel';

export default function QRScanner() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-guard-navy">
            QR Code &amp; UPI Check
          </h1>
          <p className="text-sm text-guard-slate">
            Upload a QR image to inspect extracted URLs or payment recipient details safely.
          </p>
        </div>
        <Link to="/scan/url" className="pg-btn-secondary">
          <Link2 className="w-4 h-4 text-guard-accent" aria-hidden="true" />
          Switch to URL Scanner
        </Link>
      </div>

      <ScanPanel initialMode="qr" lockMode showModeTabs={false} />
    </div>
  );
}
