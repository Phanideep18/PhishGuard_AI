/**
 * Original PhishGuard AI emblem: protective shield + QR finder squares + phishing hook motif.
 */
export default function LogoMark({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 3L30 8.2V16.8C30 24.4 24.8 30.2 18 32.8C11.2 30.2 6 24.4 6 16.8V8.2L18 3Z"
        fill="#0F1D36"
        stroke="#0F766E"
        strokeWidth="2"
      />
      <rect x="11" y="11" width="5" height="5" rx="1" stroke="#5EEAD4" strokeWidth="1.6" />
      <rect x="20" y="11" width="5" height="5" rx="1" stroke="#5EEAD4" strokeWidth="1.6" />
      <rect x="11" y="20" width="5" height="5" rx="1" stroke="#5EEAD4" strokeWidth="1.6" />
      <path
        d="M22.5 19.5V22.8C22.5 24.2 21.4 25.2 20.1 25.2C18.9 25.2 18 24.3 18 23.2"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="19" r="1" fill="#5EEAD4" />
    </svg>
  );
}
