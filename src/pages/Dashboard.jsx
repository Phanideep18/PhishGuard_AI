import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Link2,
  QrCode,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useScanContext } from '../context/ScanContext';
import { fetchScanHistory } from '../services/api';
import { getRiskMeta } from '../utils/validators';

export default function Dashboard() {
  const { adapterMode, backendStatus, sessionHistory, selectResult } = useScanContext();
  const [remoteHistory, setRemoteHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setHistoryLoading(true);
      const res = await fetchScanHistory({ useMock: adapterMode === 'preview' });
      if (!cancelled) {
        setRemoteHistory(res.items || []);
        setHistoryLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [adapterMode]);

  const seenIds = new Set();
  const combinedScans = [...sessionHistory, ...remoteHistory].filter((item) => {
    if (!item || seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  });

  const stats = {
    total: combinedScans.length,
    high: combinedScans.filter((s) => s.riskLevel === 'High Risk').length,
    review: combinedScans.filter((s) => s.riskLevel === 'Review Needed').length,
    low: combinedScans.filter((s) => s.riskLevel === 'Lower Risk').length,
  };

  const recentScans = combinedScans.slice(0, 6);

  const openScanDetail = (scan) => {
    selectResult(scan);
    navigate('/results');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-guard-navy">Scan Overview</h1>
          <p className="text-sm text-guard-slate">
            Summary of URL and QR inspections from your current session and backend history.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/scan/url" className="pg-btn-primary">
            <Link2 className="w-4 h-4" aria-hidden="true" />
            Check URL
          </Link>
          <Link to="/scan/qr" className="pg-btn-secondary">
            <QrCode className="w-4 h-4 text-guard-accent" aria-hidden="true" />
            Check QR Image
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <section aria-label="Scan statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="pg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-guard-muted">
            <span>Total Scans</span>
            <Activity className="w-4 h-4 text-guard-accent" aria-hidden="true" />
          </div>
          <div className="text-3xl font-bold text-guard-navy tabular-nums">{stats.total}</div>
          <div className="text-xs text-guard-muted">URL and QR combined</div>
        </div>

        <div className="pg-card p-5 space-y-2 border-l-4 border-l-risk-high">
          <div className="flex items-center justify-between text-xs font-medium text-guard-muted">
            <span>High Risk</span>
            <ShieldAlert className="w-4 h-4 text-risk-high" aria-hidden="true" />
          </div>
          <div className="text-3xl font-bold text-risk-high tabular-nums">{stats.high}</div>
          <div className="text-xs text-guard-muted">Avoid opening or paying</div>
        </div>

        <div className="pg-card p-5 space-y-2 border-l-4 border-l-risk-review">
          <div className="flex items-center justify-between text-xs font-medium text-guard-muted">
            <span>Review Needed</span>
            <AlertTriangle className="w-4 h-4 text-risk-review" aria-hidden="true" />
          </div>
          <div className="text-3xl font-bold text-risk-review tabular-nums">{stats.review}</div>
          <div className="text-xs text-guard-muted">Manual check advised</div>
        </div>

        <div className="pg-card p-5 space-y-2 border-l-4 border-l-risk-low">
          <div className="flex items-center justify-between text-xs font-medium text-guard-muted">
            <span>Lower Risk</span>
            <ShieldCheck className="w-4 h-4 text-risk-low" aria-hidden="true" />
          </div>
          <div className="text-3xl font-bold text-risk-low tabular-nums">{stats.low}</div>
          <div className="text-xs text-guard-muted">No major flags found</div>
        </div>
      </section>

      {/* Activity + Service Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Activity List */}
        <section className="lg:col-span-8 pg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-guard-border flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-guard-navy">Recent Scans</h2>
              <p className="text-xs text-guard-muted mt-0.5">
                Targets are displayed as non-clickable text for safety.
              </p>
            </div>
            <Link
              to="/history"
              className="text-xs font-semibold text-guard-accent hover:underline inline-flex items-center gap-1"
            >
              Full History
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {historyLoading ? (
            <div className="p-6 text-sm text-guard-muted">Loading recent activity...</div>
          ) : recentScans.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-medium text-guard-navy">No scans recorded yet</p>
              <p className="text-xs text-guard-muted max-w-sm mx-auto leading-relaxed">
                Submit a URL or upload a QR code image to inspect risk indicators and populate your
                session overview.
              </p>
              <Link to="/" className="pg-btn-primary inline-flex">
                Run Your First Check
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-guard-border">
              {recentScans.map((scan) => {
                const meta = getRiskMeta(scan.riskLevel);
                return (
                  <li key={scan.id}>
                    <button
                      type="button"
                      onClick={() => openScanDetail(scan)}
                      className="w-full text-left px-5 py-4 hover:bg-guard-canvas transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-guard-subtle border border-guard-border text-[11px] font-mono font-semibold text-guard-navy">
                            {scan.scanType}
                          </span>
                          <span className="font-mono text-xs text-guard-navy truncate block max-w-md">
                            {scan.target || scan.fileName || 'Scanned item'}
                          </span>
                        </div>
                        <div className="text-xs text-guard-muted tabular-nums">
                          {new Date(scan.timestamp).toLocaleString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {typeof scan.riskScore === 'number' && (
                          <span className={`text-xs font-bold font-mono tabular-nums ${meta.textClass}`}>
                            {scan.riskScore}/100
                          </span>
                        )}
                        <span className={`pg-badge ${meta.badgeClass}`}>{meta.label}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Service & Guidance Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="pg-card p-5 space-y-3">
            <h2 className="text-sm font-semibold text-guard-navy">Inspection Service</h2>
            <div className="flex items-center justify-between text-xs py-2 border-b border-guard-border">
              <span className="text-guard-muted">Connection Mode</span>
              <span className="font-semibold text-guard-navy">
                {adapterMode === 'preview' ? 'Preview Adapter' : 'Live FastAPI'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-2 border-b border-guard-border">
              <span className="text-guard-muted">Service Status</span>
              <span className="font-semibold text-guard-navy">{backendStatus.message}</span>
            </div>
            <p className="text-xs text-guard-muted leading-relaxed pt-1">
              Scan history is kept only in memory for this browser session unless the backend
              provides persistent history via <code className="font-mono">/api/history</code>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
