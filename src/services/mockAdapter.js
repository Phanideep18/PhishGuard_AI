/**
 * Isolated Preview / Mock Adapter
 * ---------------------------------------------------------------------------
 * Provides deterministic sample payloads matching the proposed FastAPI
 * response contract so the UI can be demoed before the backend service is
 * connected. Contains NO machine-learning or scoring logic.
 */

const DELAY_MS = 650;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SAMPLE_URL_RESPONSES = {
  phishing: {
    success: true,
    risk_level: 'High Risk',
    risk_score: 91,
    is_phishing: true,
    reasons: [
      'A trusted brand keyword appears inside a subdomain while the registered root domain is unrelated.',
      'Domain uses a high-risk top-level suffix paired with urgent account-verification phrasing.',
      'Lexical structure shows multiple hyphenated tokens and an opaque session query parameter.',
    ],
    recommendations: [
      'Do not open this link or enter passwords, card details, or one-time codes.',
      'Visit the organization by typing its official domain directly in a new browser tab.',
      'Block or report the message sender if this arrived unexpectedly via SMS or email.',
    ],
  },
  suspicious: {
    success: true,
    risk_level: 'Review Needed',
    risk_score: 58,
    is_phishing: false,
    reasons: [
      'Link uses a URL shortener or redirect service, obscuring the final destination domain.',
      'Destination metadata could not be matched to an established verified publisher.',
    ],
    recommendations: [
      'Confirm who shared this link before interacting with login or payment forms.',
      'Prefer full, transparent URLs from official portals over shortened redirects.',
    ],
  },
  safe: {
    success: true,
    risk_level: 'Lower Risk',
    risk_score: 11,
    is_phishing: false,
    reasons: [
      'Registered domain matches a standard, well-formed host structure without spoofing subdomains.',
      'No IP-literal host, unusual character encoding, or credential-trap keywords detected.',
    ],
    recommendations: [
      'Lower risk does not guarantee absolute safety—still verify HTTPS in your browser.',
      'Only enter credentials when you initiated the sign-in flow yourself.',
    ],
  },
};

const SAMPLE_QR_RESPONSES = {
  upiReview: {
    success: true,
    decoded_text:
      'upi://pay?pa=refund-support24@okaxis&pn=Customer%20Cashback%20Desk&am=1499.00&cu=INR&tn=Claim%20Refund',
    upi_details: {
      pa: 'refund-support24@okaxis',
      pn: 'Customer Cashback Desk',
      am: '1499.00',
      cu: 'INR',
      tn: 'Claim Refund',
    },
    risk_level: 'Review Needed',
    risk_score: 67,
    is_phishing: false,
    reasons: [
      'Decoded QR encodes an outgoing payment request (upi://pay) claiming a refund or cashback.',
      'Payee handle appears unverified relative to official merchant naming conventions.',
      'Requested amount (1,499.00 INR) is pre-filled inside the QR payload.',
    ],
    recommendations: [
      'Verify the recipient name and UPI ID directly with the merchant before approving.',
      'Remember: scanning a QR code sends money—never scan a QR code to receive a refund.',
      'Decline the prompt immediately if you expected an incoming transfer.',
    ],
  },
  quishingHigh: {
    success: true,
    decoded_text: 'https://bit.ly/parking-fine-pay-now-verify',
    risk_level: 'High Risk',
    risk_score: 86,
    is_phishing: true,
    reasons: [
      'QR code resolves to a shortened URL concealing the actual destination host.',
      'Urgent payment wording in the path matches common public sticker quishing lures.',
    ],
    recommendations: [
      'Do not open the extracted link or submit payment card credentials.',
      'Inspect physical QR stickers for tampering and use the official service app instead.',
    ],
  },
  qrSafe: {
    success: true,
    decoded_text: 'https://www.python.org/doc/',
    risk_level: 'Lower Risk',
    risk_score: 9,
    is_phishing: false,
    reasons: [
      'Decoded QR points directly to an established domain with clean path structure.',
      'No obfuscated redirect, payment trap, or brand impersonation indicators found.',
    ],
    recommendations: [
      'Review the extracted destination above before navigating manually.',
    ],
  },
};

export async function mockCheckHealth() {
  await wait(200);
  return {
    status: 'preview',
    mode: 'preview',
    message: 'Preview Adapter Active (Simulated FastAPI Responses)',
  };
}

export async function mockScanUrl(url) {
  await wait(DELAY_MS);
  const lower = url.toLowerCase();

  if (
    lower.includes('login') ||
    lower.includes('verify') ||
    lower.includes('paypal') ||
    lower.includes('.xyz') ||
    lower.includes('secure-')
  ) {
    return { ...SAMPLE_URL_RESPONSES.phishing, target_url: url };
  }

  if (lower.includes('bit.ly') || lower.includes('tinyurl') || lower.includes('redirect')) {
    return { ...SAMPLE_URL_RESPONSES.suspicious, target_url: url };
  }

  return { ...SAMPLE_URL_RESPONSES.safe, target_url: url };
}

export async function mockScanQrImage(file, presetKey = null) {
  await wait(DELAY_MS);
  const name = (file?.name || '').toLowerCase();

  if (presetKey && SAMPLE_QR_RESPONSES[presetKey]) {
    return { ...SAMPLE_QR_RESPONSES[presetKey] };
  }

  if (name.includes('safe') || name.includes('docs') || name.includes('clean')) {
    return { ...SAMPLE_QR_RESPONSES.qrSafe };
  }

  if (name.includes('high') || name.includes('phish') || name.includes('parking')) {
    return { ...SAMPLE_QR_RESPONSES.quishingHigh };
  }

  return { ...SAMPLE_QR_RESPONSES.upiReview };
}

export const PREVIEW_SAMPLES = {
  urls: [
    {
      label: 'High Risk Lookalike',
      value: 'https://secure-login.paypal.verify-account-now.xyz/auth?session=98a1',
    },
    {
      label: 'Shortened Link',
      value: 'https://bit.ly/3xAccountReview',
    },
    {
      label: 'Clean Reference',
      value: 'https://docs.python.org/3/library/urllib.parse.html',
    },
  ],
  qrPresets: [
    {
      key: 'upiReview',
      label: 'UPI Refund QR (Review Needed)',
      filename: 'upi-refund-qr.png',
    },
    {
      key: 'quishingHigh',
      label: 'Parking Quishing QR (High Risk)',
      filename: 'parking-notice-qr.png',
    },
    {
      key: 'qrSafe',
      label: 'Docs QR (Lower Risk)',
      filename: 'python-docs-qr.png',
    },
  ],
};
