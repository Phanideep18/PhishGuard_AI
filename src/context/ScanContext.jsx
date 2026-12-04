import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { checkBackendHealth } from '../services/api';

const ScanContext = createContext(null);

export function ScanProvider({ children }) {
  const [latestResult, setLatestResult] = useState(null);
  // In-memory session history only (no localStorage persistence of sensitive URLs/QR payloads per NFR-09)
  const [sessionHistory, setSessionHistory] = useState([]);
  const [adapterMode, setAdapterMode] = useState('live'); // 'live' | 'preview'
  const [backendStatus, setBackendStatus] = useState({
    state: 'checking', // 'checking' | 'online' | 'offline' | 'preview'
    message: 'Checking FastAPI status...',
    checkedAt: null,
  });

  const refreshHealth = useCallback(
    async (modeOverride = null) => {
      const targetMode = modeOverride || adapterMode;
      if (targetMode === 'preview') {
        setBackendStatus({
          state: 'preview',
          message: 'Preview Adapter Active',
          checkedAt: new Date().toISOString(),
        });
        return;
      }

      setBackendStatus((prev) => ({
        ...prev,
        state: 'checking',
        message: 'Checking FastAPI...',
      }));

      try {
        await checkBackendHealth({ useMock: false });
        setBackendStatus({
          state: 'online',
          message: 'FastAPI Connected',
          checkedAt: new Date().toISOString(),
        });
      } catch {
        setBackendStatus({
          state: 'offline',
          message: 'FastAPI Offline',
          checkedAt: new Date().toISOString(),
        });
      }
    },
    [adapterMode]
  );

  useEffect(() => {
    let cancelled = false;

    async function syncHealth() {
      if (adapterMode === 'preview') {
        if (!cancelled) {
          setBackendStatus({
            state: 'preview',
            message: 'Preview Adapter Active',
            checkedAt: new Date().toISOString(),
          });
        }
        return;
      }

      try {
        await checkBackendHealth({ useMock: false });
        if (!cancelled) {
          setBackendStatus({
            state: 'online',
            message: 'FastAPI Connected',
            checkedAt: new Date().toISOString(),
          });
        }
      } catch {
        if (!cancelled) {
          setBackendStatus({
            state: 'offline',
            message: 'FastAPI Offline',
            checkedAt: new Date().toISOString(),
          });
        }
      }
    }

    syncHealth();
    return () => {
      cancelled = true;
    };
  }, [adapterMode]);

  const recordScanResult = useCallback((result) => {
    if (!result) return;
    setLatestResult(result);
    setSessionHistory((prev) => [result, ...prev].slice(0, 50));
  }, []);

  const selectResult = useCallback((result) => {
    setLatestResult(result);
  }, []);

  const toggleAdapterMode = useCallback((nextMode) => {
    setAdapterMode(nextMode);
  }, []);

  return (
    <ScanContext.Provider
      value={{
        latestResult,
        sessionHistory,
        adapterMode,
        backendStatus,
        recordScanResult,
        selectResult,
        refreshHealth,
        toggleAdapterMode,
      }}
    >
      {children}
    </ScanContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useScanContext() {
  const ctx = useContext(ScanContext);
  if (!ctx) {
    throw new Error('useScanContext must be used inside a ScanProvider');
  }
  return ctx;
}
