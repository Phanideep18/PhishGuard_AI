import { mockCheckHealth, mockScanQrImage, mockScanUrl } from './mockAdapter';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const DEFAULT_TIMEOUT_MS = 15000;

export class ApiClientError extends Error {
  constructor(message, { kind = 'service', status = null, details = null } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.kind = kind; // 'network' | 'timeout' | 'service' | 'invalid_response'
    this.status = status;
    this.details = details;
  }
}

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function fetchWithTimeout(path, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(buildUrl(path), {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiClientError(
        'The analysis request timed out. Please verify the FastAPI backend is responsive and try again.',
        { kind: 'timeout' }
      );
    }
    throw new ApiClientError(
      'Unable to connect to the PhishGuard FastAPI service. Confirm the backend server is running or switch to the Preview Adapter.',
      { kind: 'network', details: err.message }
    );
  } finally {
    clearTimeout(timer);
  }
}

async function parseJsonSafe(response) {
  let payload;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw new ApiClientError(
        `Backend returned HTTP ${response.status} (${response.statusText || 'Service Error'}).`,
        { kind: 'service', status: response.status }
      );
    }
    throw new ApiClientError(
      'Received a non-JSON response from the backend service.',
      { kind: 'invalid_response', status: response.status }
    );
  }

  if (!response.ok) {
    const serverMsg =
      payload?.detail ||
      payload?.message ||
      payload?.error ||
      `Backend service returned HTTP ${response.status}.`;
    throw new ApiClientError(
      typeof serverMsg === 'string' ? serverMsg : JSON.stringify(serverMsg),
      { kind: 'service', status: response.status, details: payload }
    );
  }

  if (!payload || typeof payload !== 'object') {
    throw new ApiClientError('Backend returned an empty or invalid JSON payload.', {
      kind: 'invalid_response',
    });
  }

  if (payload.success === false) {
    throw new ApiClientError(
      payload.message || payload.error || 'The backend reported that the scan could not be completed.',
      { kind: 'service', details: payload }
    );
  }

  return payload;
}

/**
 * Normalizes backend scan payloads into a predictable UI shape
 * without altering the backend's risk_level, risk_score, or is_phishing values.
 */
export function normalizeScanResult(raw, meta = {}) {
  if (!raw || typeof raw !== 'object') {
    throw new ApiClientError('Scan response payload was empty.', { kind: 'invalid_response' });
  }

  const hasRiskLevel = typeof raw.risk_level === 'string' && raw.risk_level.trim().length > 0;
  if (!hasRiskLevel) {
    throw new ApiClientError(
      'Incomplete backend response: missing required "risk_level" field.',
      { kind: 'invalid_response', details: raw }
    );
  }

  const parsedScore =
    typeof raw.risk_score === 'number' && Number.isFinite(raw.risk_score)
      ? Math.max(0, Math.min(100, Math.round(raw.risk_score)))
      : null;

  const targetText =
    raw.decoded_text ||
    raw.extracted_url ||
    raw.target_url ||
    raw.url ||
    meta.submittedTarget ||
    '';

  return {
    id: raw.id || `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    scanType: meta.scanType || (raw.decoded_text ? 'QR' : 'URL'),
    target: targetText,
    fileName: meta.fileName || raw.file_name || null,
    riskLevel: raw.risk_level.trim(),
    riskScore: parsedScore,
    isPhishing: typeof raw.is_phishing === 'boolean' ? raw.is_phishing : null,
    reasons: Array.isArray(raw.reasons) ? raw.reasons.filter(Boolean).map(String) : [],
    recommendations: Array.isArray(raw.recommendations)
      ? raw.recommendations.filter(Boolean).map(String)
      : [],
    upiDetails: raw.upi_details || null,
    timestamp: raw.timestamp || new Date().toISOString(),
    sourceMode: meta.sourceMode || 'live',
  };
}

export async function checkBackendHealth({ useMock = false } = {}) {
  if (useMock) {
    return mockCheckHealth();
  }
  const res = await fetchWithTimeout('/api/health', { method: 'GET' }, 5000);
  const data = await parseJsonSafe(res);
  return { status: 'online', mode: 'live', data };
}

export async function scanUrl(url, { useMock = false } = {}) {
  if (useMock) {
    const raw = await mockScanUrl(url);
    return normalizeScanResult(raw, {
      scanType: 'URL',
      submittedTarget: url,
      sourceMode: 'preview',
    });
  }

  const res = await fetchWithTimeout('/api/scan/url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });

  const raw = await parseJsonSafe(res);
  return normalizeScanResult(raw, {
    scanType: 'URL',
    submittedTarget: url,
    sourceMode: 'live',
  });
}

export async function scanQrImage(file, { useMock = false, presetKey = null } = {}) {
  if (useMock) {
    const raw = await mockScanQrImage(file, presetKey);
    return normalizeScanResult(raw, {
      scanType: 'QR',
      fileName: file?.name || presetKey || 'sample-qr.png',
      sourceMode: 'preview',
    });
  }

  const formData = new FormData();
  formData.append('file', file);

  const res = await fetchWithTimeout('/api/scan/qr', {
    method: 'POST',
    body: formData,
  });

  const raw = await parseJsonSafe(res);
  return normalizeScanResult(raw, {
    scanType: 'QR',
    fileName: file?.name || 'qr-image',
    sourceMode: 'live',
  });
}

export async function fetchScanHistory({ useMock = false } = {}) {
  if (useMock) {
    return { supported: false, items: [] };
  }

  try {
    const res = await fetchWithTimeout('/api/history', { method: 'GET' }, 6000);
    if (res.status === 404 || res.status === 501) {
      return { supported: false, items: [] };
    }
    const payload = await parseJsonSafe(res);
    const list = Array.isArray(payload) ? payload : payload.items || payload.history || [];
    const normalized = list
      .map((item) => {
        try {
          return normalizeScanResult(item, { sourceMode: 'live' });
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    return { supported: true, items: normalized };
  } catch (err) {
    if (err instanceof ApiClientError && (err.kind === 'network' || err.kind === 'timeout')) {
      return { supported: false, items: [], error: err.message };
    }
    return { supported: false, items: [] };
  }
}
