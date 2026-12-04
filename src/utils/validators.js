export const MAX_QR_FILE_SIZE_BYTES = Number(
  import.meta.env.VITE_MAX_QR_FILE_BYTES || 5 * 1024 * 1024
);

export const ACCEPTED_QR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];
export const ACCEPTED_QR_EXTENSIONS = ['.png', '.jpg', '.jpeg'];

/**
 * Formats byte sizes into readable KB/MB strings.
 */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validates URL input before submitting to the FastAPI backend.
 * Keeps error messages specific and constructive.
 */
export function validateUrlInput(rawValue) {
  const trimmed = typeof rawValue === 'string' ? rawValue.trim() : '';

  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a URL to check (for example, https://example.com).',
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      normalized: trimmed,
      error: 'URLs cannot contain spaces. Check the pasted link and remove any extra whitespace.',
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalized: trimmed,
      error: 'Include the full scheme (http:// or https://) and a valid domain name.',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalized: trimmed,
      error: `Only http:// and https:// web links can be scanned (received "${parsed.protocol}").`,
    };
  }

  const host = parsed.hostname;
  const isIpv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host);
  const hasDomainLabel = host.includes('.') && !host.startsWith('.') && !host.endsWith('.');

  if (!host || (!hasDomainLabel && !isIpv4 && host !== 'localhost')) {
    return {
      valid: false,
      normalized: trimmed,
      error: 'The domain name appears incomplete. Verify the host (such as example.com).',
    };
  }

  return {
    valid: true,
    normalized: parsed.href,
    error: '',
  };
}

/**
 * Validates QR image file type and configurable size limit before upload.
 */
export function validateQrFile(file, maxBytes = MAX_QR_FILE_SIZE_BYTES) {
  if (!file) {
    return {
      valid: false,
      error: 'Select a PNG, JPG, or JPEG QR code image to scan.',
    };
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasValidExtension = ACCEPTED_QR_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = ACCEPTED_QR_MIME_TYPES.includes((file.type || '').toLowerCase());

  if (!hasValidExtension && !hasValidMime) {
    return {
      valid: false,
      error: `Unsupported file "${file.name}". Please upload a PNG, JPG, or JPEG image.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected image file appears to be empty (0 bytes).',
    };
  }

  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the ${formatFileSize(maxBytes)} upload limit.`,
    };
  }

  return {
    valid: true,
    error: '',
  };
}

/**
 * Purely presentational URL structural parser for the URL Anatomy Strip.
 * Does NOT alter or compute any risk classification (SRS FR-06).
 */
export function parseUrlAnatomy(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;

  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    const host = parsed.hostname;
    const isIp = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host);
    let subdomain = '';
    let rootDomain = host;

    if (!isIp && host.includes('.')) {
      const labels = host.split('.');
      if (labels.length > 2) {
        rootDomain = labels.slice(-2).join('.');
        subdomain = `${labels.slice(0, -2).join('.')}.`;
      }
    }

    const port = parsed.port ? `:${parsed.port}` : '';
    const pathAndQuery = `${parsed.pathname === '/' ? '' : parsed.pathname}${parsed.search}${parsed.hash}`;

    return {
      protocol: `${parsed.protocol}//`,
      subdomain,
      rootDomain,
      port,
      pathAndQuery,
      isIp,
    };
  } catch {
    return null;
  }
}

/**
 * Purely presentational parser for decoded UPI QR payment URIs (upi://pay?...).
 */
export function parseUpiPayload(decodedText, backendUpiDetails = null) {
  if (backendUpiDetails && typeof backendUpiDetails === 'object') {
    return {
      pa: backendUpiDetails.pa || backendUpiDetails.vpa || '',
      pn: backendUpiDetails.pn || backendUpiDetails.payee_name || '',
      am: backendUpiDetails.am || backendUpiDetails.amount || '',
      cu: backendUpiDetails.cu || backendUpiDetails.currency || 'INR',
      tn: backendUpiDetails.tn || backendUpiDetails.note || '',
    };
  }

  if (typeof decodedText !== 'string' || !decodedText.trim().toLowerCase().startsWith('upi://')) {
    return null;
  }

  try {
    const queryIndex = decodedText.indexOf('?');
    if (queryIndex === -1) return null;
    const params = new URLSearchParams(decodedText.slice(queryIndex + 1));
    return {
      pa: params.get('pa') || '',
      pn: params.get('pn') || '',
      am: params.get('am') || '',
      cu: params.get('cu') || 'INR',
      tn: params.get('tn') || '',
    };
  } catch {
    return null;
  }
}

/**
 * Maps exact backend risk labels to consistent UI color tokens & metadata.
 * Never invents or overrides backend risk classification (SRS FR-06).
 */
export function getRiskMeta(riskLevel) {
  switch (riskLevel) {
    case 'High Risk':
      return {
        label: 'High Risk',
        tone: 'high',
        badgeClass: 'bg-risk-high-bg text-risk-high border-risk-high-border',
        panelBorderClass: 'border-risk-high-border',
        accentBarClass: 'bg-risk-high',
        textClass: 'text-risk-high',
        strokeHex: '#B91C1C',
        trackHex: '#FEE2E2',
        summary: 'Strong phishing or malicious destination indicators detected.',
      };
    case 'Review Needed':
      return {
        label: 'Review Needed',
        tone: 'review',
        badgeClass: 'bg-risk-review-bg text-risk-review border-risk-review-border',
        panelBorderClass: 'border-risk-review-border',
        accentBarClass: 'bg-risk-review',
        textClass: 'text-risk-review',
        strokeHex: '#B45309',
        trackHex: '#FEF3C7',
        summary: 'Mixed or ambiguous signals found. Verify recipient and domain manually.',
      };
    case 'Lower Risk':
      return {
        label: 'Lower Risk',
        tone: 'low',
        badgeClass: 'bg-risk-low-bg text-risk-low border-risk-low-border',
        panelBorderClass: 'border-risk-low-border',
        accentBarClass: 'bg-risk-low',
        textClass: 'text-risk-low',
        strokeHex: '#047857',
        trackHex: '#D1FAE5',
        summary: 'No major phishing indicators flagged by the inspection service.',
      };
    default:
      return {
        label: riskLevel || 'Unclassified',
        tone: 'neutral',
        badgeClass: 'bg-guard-subtle text-guard-navy border-guard-border',
        panelBorderClass: 'border-guard-border',
        accentBarClass: 'bg-guard-slate',
        textClass: 'text-guard-navy',
        strokeHex: '#475569',
        trackHex: '#E2E8F0',
        summary: 'Inspection completed.',
      };
  }
}
