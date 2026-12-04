import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useScanContext } from '../context/ScanContext';
import { fetchScanHistory } from '../services/api';
import { getRiskMeta } from '../utils/validators';

const RISK_FILTERS = ['All', 'High Risk', 'Review Needed', 'Lower Risk'];

export default function History() {
  const { adapterMode, sessionHistory, selectResult } = useScanContext();
  const [backendHistory, setBackendHistory] = useState([]);
  const [backendSupported, setBackendSupported] = useState(false);
  const [loading, setLoading] = useState(true);
  const [riskFilter, setRiskFilter] = useState('All');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const res = await fetchScanHistory({ useMock: adapterMode === 'preview' });
      if (!cancelled) {
        setBackendSupported(res.supported);
        setBackendHistory(res.items || []);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [adapterMode]);

  const seen = new Set();
  const allItems = [...sessionHistory, ...backendHistory].filter((item) => {
    if (!item || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });

  const filtered = allItems.filter((item) => {
    const matchesRisk = riskFilter === 'All' || item.riskLevel === riskFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (item.target || '').toLowerCase().includes(q) ||
      (item.fileName || '').toLowerCase().includes(q);
    return matchesRisk && matchesQuery;
  });

  const handleOpen = (item) => {
    selectResult(item);
    navigate('/results');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-guard-navy">Scan History</h1>
          <p className="text-sm text-guard-slate">
            {backendSupported
              ? 'Showing backend scan records combined with your current session.'
              : 'Showing checks performed during this browser session (nothing is saved to browser storage).'}
          </p>
        </div>
        <Link to="/" className="pg-btn-primary">
          New Check
        </Link>
      </div>

      {/* Filters */}
      <div className="pg-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by risk category">
          {RISK_FILTERS.map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setRiskFilter(tier)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                riskFilter === tier
                  ? 'bg-guard-accent text-white'
                  : 'bg-guard-subtle text-guard-slate hover:text-guard-navy'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search
            className="w-4 h-4 text-guard-muted absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by URL or file name..."
            aria-label="Filter scan history"
            className="pg-input min-h-[40px] pl-9 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Results List */}
      <div className="pg-card overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-guard-muted">Loading scan history...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-guard-navy">No matching scans found</p>
            <p className="text-xs text-guard-muted">
              {allItems.length === 0
                ? 'Run a URL or QR check to see results listed here.'
                : 'Adjust your filter or search phrase to view recorded items.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-guard-border">
            {filtered.map((item) => {
              const meta = getRiskMeta(item.riskLevel);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleOpen(item)}
                    className="w-full text-left px-5 py-4 hover:bg-guard-canvas transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-guard-subtle border border-guard-border font-mono text-[11px] font-semibold text-guard-navy">
                          {item.scanType}
                        </span>
                        <span className="font-mono text-xs text-guard-navy truncate block max-w-xl">
                          {item.target || item.fileName || 'Scanned entry'}
                        </span>
                      </div>
                      <p className="text-xs text-guard-muted truncate max-w-xl">
                        {item.reasons[0] || meta.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {typeof item.riskScore === 'number' && (
                        <span className={`text-xs font-bold font-mono tabular-nums ${meta.textClass}`}>
                          {item.riskScore}/100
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
      </div>
    </div>
  );
}
