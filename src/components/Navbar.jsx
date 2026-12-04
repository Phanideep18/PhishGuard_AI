import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, RefreshCw, X } from 'lucide-react';
import { useScanContext } from '../context/ScanContext';
import LogoMark from './LogoMark';

const NAV_ITEMS = [
  { to: '/', label: 'Scanner', end: true },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/history', label: 'History' },
  { to: '/awareness', label: 'Awareness' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { adapterMode, backendStatus, refreshHealth, toggleAdapterMode } = useScanContext();

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const statusConfig = {
    online: {
      dot: 'bg-risk-low',
      pill: 'bg-risk-low-bg text-risk-low border-risk-low-border',
      label: 'API Connected',
    },
    offline: {
      dot: 'bg-risk-high',
      pill: 'bg-risk-high-bg text-risk-high border-risk-high-border',
      label: 'API Offline',
    },
    preview: {
      dot: 'bg-guard-accent',
      pill: 'bg-guard-accent-soft text-guard-accent border-guard-accent/30',
      label: 'Preview Mode',
    },
    checking: {
      dot: 'bg-risk-review animate-pulse',
      pill: 'bg-risk-review-bg text-risk-review border-risk-review-border',
      label: 'Checking API',
    },
  }[backendStatus.state] || {
    dot: 'bg-guard-muted',
    pill: 'bg-guard-subtle text-guard-slate border-guard-border',
    label: 'API Status',
  };

  return (
    <header className="sticky top-0 z-30 bg-guard-surface/95 backdrop-blur-sm border-b border-guard-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-guard-navy hover:opacity-90 transition-opacity shrink-0"
        >
          <LogoMark className="w-8 h-8" />
          <div className="leading-tight">
            <span className="font-bold text-base tracking-tight block">PhishGuard AI</span>
            <span className="text-[11px] text-guard-muted hidden sm:block">
              URL &amp; QR Security Check
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-guard-accent-soft text-guard-accent font-semibold'
                    : 'text-guard-slate hover:text-guard-navy hover:bg-guard-subtle'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                toggleAdapterMode(adapterMode === 'live' ? 'preview' : 'live')
              }
              title={
                adapterMode === 'live'
                  ? 'Currently sending real requests to FastAPI. Click to switch to Preview Adapter.'
                  : 'Currently using Preview Adapter. Click to switch back to Live FastAPI.'
              }
              className={`pg-badge cursor-pointer transition-opacity hover:opacity-90 ${statusConfig.pill}`}
            >
              <span className={`w-2 h-2 rounded-full ${statusConfig.dot}`} aria-hidden="true" />
              <span>{statusConfig.label}</span>
            </button>
            {adapterMode === 'live' && (
              <button
                type="button"
                onClick={() => refreshHealth('live')}
                aria-label="Re-check backend health"
                title="Re-check FastAPI connection"
                className="p-2 rounded-lg text-guard-muted hover:text-guard-navy hover:bg-guard-subtle transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    backendStatus.state === 'checking' ? 'animate-spin' : ''
                  }`}
                />
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-guard-border text-guard-navy hover:bg-guard-subtle transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden border-t border-guard-border bg-guard-surface px-4 py-4 space-y-3"
        >
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-guard-accent-soft text-guard-accent font-semibold'
                      : 'text-guard-slate hover:bg-guard-subtle hover:text-guard-navy'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-2 border-t border-guard-border flex items-center justify-between gap-2">
            <span className={`pg-badge ${statusConfig.pill}`}>
              <span className={`w-2 h-2 rounded-full ${statusConfig.dot}`} aria-hidden="true" />
              {statusConfig.label}
            </span>
            <button
              type="button"
              onClick={() =>
                toggleAdapterMode(adapterMode === 'live' ? 'preview' : 'live')
              }
              className="text-xs font-semibold text-guard-accent hover:underline cursor-pointer py-1 px-2"
            >
              {adapterMode === 'live' ? 'Use Preview Adapter' : 'Use Live FastAPI'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
