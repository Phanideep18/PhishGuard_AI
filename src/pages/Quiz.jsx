import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import UrlAnatomyStrip from '../components/UrlAnatomyStrip';

const QUESTIONS = [
  {
    id: 'q1',
    category: 'URL Anatomy',
    prompt:
      'An email warns that your payroll portal will lock in 2 hours and links to the URL below. Which part is the actual website host you will connect to?',
    sampleUrl: 'https://payroll-portal.mycorp-hr.verify-now-support.info/signin',
    options: [
      'payroll-portal.com',
      'mycorp-hr.com',
      'verify-now-support.info',
      'signin.payroll-portal.com',
    ],
    correctIndex: 2,
    explanation:
      'The true registered host domain sits directly before the first path slash ("/"). Here, "verify-now-support.info" is the destination while "payroll-portal.mycorp-hr" is just a subdomain.',
  },
  {
    id: 'q2',
    category: 'UPI QR Safety',
    prompt:
      'A buyer on a classifieds site sends a QR image and asks you to scan it and enter your UPI PIN so they can send your payment. What is happening?',
    sampleText: 'upi://pay?pa=quickbuyer88@okicici&pn=Buyer%20Settlement&am=3500&cu=INR',
    options: [
      'Your bank needs a PIN to verify incoming deposits',
      'Scanning a upi://pay QR code initiates an outgoing debit from your account, not a receipt',
      'The amount of 3,500 INR will be credited once scanned twice',
      'It is safe as long as the payee name says Buyer Settlement',
    ],
    correctIndex: 1,
    explanation:
      'Receiving money through UPI never requires scanning a QR code or entering your UPI PIN. Any upi://pay QR authorizes money leaving your account.',
  },
  {
    id: 'q3',
    category: 'HTTPS Misconception',
    prompt:
      'You open a link from a text message and notice it starts with "https://" and shows a padlock icon in the address bar. Does that mean the site is legitimate?',
    options: [
      'Yes, HTTPS certificates are only issued to verified banks and companies',
      'Yes, if the URL also includes the company name',
      'No—HTTPS only encrypts traffic; phishing sites routinely obtain valid SSL certificates',
      'No, unless the URL ends in .net or .org',
    ],
    correctIndex: 2,
    explanation:
      'HTTPS protects the connection from eavesdropping, not from who owns the site. Attackers easily provision automated TLS certificates for lookalike domains.',
  },
  {
    id: 'q4',
    category: 'Quishing',
    prompt:
      'At a public EV charging station, you notice a glossy QR sticker placed slightly crookedly over the printed sign. What is the safest action?',
    options: [
      'Scan it quickly to see where it goes',
      'Use the official charging provider app directly or inspect the QR before visiting any link',
      'Disable Wi-Fi first and then enter your card details',
      'Trust it if the sticker includes a brand logo',
    ],
    correctIndex: 1,
    explanation:
      'Physical sticker overlays are a classic quishing attack. Brand logos on stickers are trivial to copy; navigating via the official app avoids tampered redirects.',
  },
  {
    id: 'q5',
    category: 'Lookalike Domains',
    prompt:
      'Which domain below uses character substitution (typosquatting) rather than an official domain pattern?',
    options: [
      'https://accounts.example.com/security',
      'https://support.example.com/help',
      'https://examp1e-security.com/login',
      'https://docs.example.com/v2/guide',
    ],
    correctIndex: 2,
    explanation:
      'Replacing the letter "l" with the digit "1" ("examp1e-security.com") creates a completely separate domain unrelated to example.com.',
  },
  {
    id: 'q6',
    category: 'IP-Based URLs',
    prompt:
      'Why do phishing detectors flag login URLs that use raw IP addresses instead of a domain name (such as http://198.51.100.42/webmail)?',
    options: [
      'IP addresses cannot load CSS stylesheets',
      'Legitimate public consumer services rarely ask users to sign in via raw numeric IP hosts',
      'Browsers block all IP addresses automatically',
      'Raw IP addresses are slower than domain names',
    ],
    correctIndex: 1,
    explanation:
      'Using a raw numeric IP avoids domain registration checks and hides brand identity, which is uncommon for genuine login portals.',
  },
  {
    id: 'q7',
    category: 'Shortened QR Links',
    prompt:
      'A QR code on an emailed PDF invoice decodes to a URL shortener (e.g., bit.ly) rather than the vendor domain. Why is this risky?',
    options: [
      'Shortened URLs expire after 10 seconds',
      'It stacks a hidden redirect inside an already opaque QR code, masking the true final host',
      'URL shorteners automatically download malware files',
      'PDF files cannot legally contain QR codes',
    ],
    correctIndex: 1,
    explanation:
      'Shorteners conceal the real destination host behind an opaque alias, making it impossible to verify legitimacy before opening.',
  },
  {
    id: 'q8',
    category: 'Safe Response',
    prompt:
      'PhishGuard AI marks a link you received as "High Risk" with a phishing flag. What should you do next?',
    options: [
      'Open it in an incognito window to see what it looks like',
      'Reply to the sender asking if the link is real',
      'Do not open it; access the service independently via a known bookmark or official domain',
      'Share the link with coworkers so they can test it too',
    ],
    correctIndex: 2,
    explanation:
      'Incognito mode does not protect against credential phishing or malicious payloads. Always navigate independently using an official address.',
  },
];

export default function Quiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const currentQuestion = QUESTIONS[currentIndex];
  const selectedOption = answers[currentQuestion.id];
  const hasAnsweredCurrent = typeof selectedOption === 'number';

  const score = QUESTIONS.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleSelect = (optionIndex) => {
    if (hasAnsweredCurrent) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);
  };

  if (finished) {
    const percent = Math.round((score / QUESTIONS.length) * 100);
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <section className="pg-card p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-guard-accent-soft text-guard-accent flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-guard-accent">
            Assessment Complete
          </div>
          <h1 className="text-3xl font-bold text-guard-navy tabular-nums">
            {score} / {QUESTIONS.length} ({percent}%)
          </h1>
          <p className="text-sm text-guard-slate max-w-md mx-auto leading-relaxed">
            {percent >= 75
              ? 'Strong instincts—you spotted key domain spoofing, quishing, and UPI deception signals.'
              : 'Good practice—review the explanations below and revisit the Awareness guide to sharpen your checks.'}
          </p>

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={handleReset} className="pg-btn-primary">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Retake Quiz
            </button>
            <Link to="/awareness" className="pg-btn-secondary">
              Review Awareness Guide
            </Link>
          </div>
        </section>

        {/* Answer Review List */}
        <section className="space-y-3" aria-label="Quiz answer review">
          <h2 className="text-base font-semibold text-guard-navy">Answer Review</h2>
          {QUESTIONS.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div key={q.id} className="pg-card p-5 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-semibold text-guard-navy">
                    {idx + 1}. {q.prompt}
                  </div>
                  <span
                    className={`pg-badge shrink-0 ${
                      isCorrect
                        ? 'bg-risk-low-bg text-risk-low border-risk-low-border'
                        : 'bg-risk-high-bg text-risk-high border-risk-high-border'
                    }`}
                  >
                    {isCorrect ? 'Correct' : 'Missed'}
                  </span>
                </div>
                <p className="text-xs text-guard-navy">
                  <strong>Correct answer:</strong> {q.options[q.correctIndex]}
                </p>
                <p className="text-xs text-guard-slate leading-relaxed">{q.explanation}</p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-guard-navy">
          Phishing &amp; QR Awareness Quiz
        </h1>
        <p className="text-sm text-guard-slate">
          Test how well you can recognize suspicious links, QR traps, and payment scams.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-guard-muted tabular-nums">
          <span>
            Question {currentIndex + 1} of {QUESTIONS.length} • {currentQuestion.category}
          </span>
          <span>Score: {score}</span>
        </div>
        <div className="h-2 rounded-full bg-guard-subtle overflow-hidden">
          <div
            className="h-full bg-guard-accent transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Active Question Card */}
      <section className="pg-card p-5 sm:p-7 space-y-5">
        <h2 className="text-base sm:text-lg font-semibold text-guard-navy leading-snug">
          {currentQuestion.prompt}
        </h2>

        {currentQuestion.sampleUrl && (
          <UrlAnatomyStrip
            url={currentQuestion.sampleUrl}
            label="Scenario URL (non-clickable)"
          />
        )}

        {currentQuestion.sampleText && (
          <code className="block font-mono text-xs text-guard-navy bg-guard-canvas border border-guard-border rounded-xl p-3.5 break-all">
            {currentQuestion.sampleText}
          </code>
        )}

        <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
          {currentQuestion.options.map((option, idx) => {
            const isPicked = selectedOption === idx;
            const isCorrect = idx === currentQuestion.correctIndex;

            let optionStyle =
              'bg-guard-surface border-guard-border text-guard-navy hover:border-guard-accent/60 hover:bg-guard-canvas';
            if (hasAnsweredCurrent) {
              if (isCorrect) {
                optionStyle = 'bg-risk-low-bg border-risk-low-border text-risk-low font-medium';
              } else if (isPicked) {
                optionStyle = 'bg-risk-high-bg border-risk-high-border text-risk-high';
              } else {
                optionStyle = 'bg-guard-canvas border-guard-border text-guard-muted';
              }
            }

            return (
              <button
                key={option}
                type="button"
                disabled={hasAnsweredCurrent}
                onClick={() => handleSelect(idx)}
                className={`w-full min-h-[46px] text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${optionStyle}`}
              >
                <span>{option}</span>
                {hasAnsweredCurrent && isCorrect && (
                  <CheckCircle2 className="w-4 h-4 text-risk-low shrink-0" aria-hidden="true" />
                )}
                {hasAnsweredCurrent && isPicked && !isCorrect && (
                  <XCircle className="w-4 h-4 text-risk-high shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {hasAnsweredCurrent && (
          <div
            aria-live="polite"
            className="rounded-xl bg-guard-canvas border border-guard-border p-4 space-y-3"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-guard-accent">
              Explanation
            </div>
            <p className="text-sm text-guard-slate leading-relaxed">
              {currentQuestion.explanation}
            </p>
            <button type="button" onClick={handleNext} className="pg-btn-primary">
              <span>
                {currentIndex + 1 < QUESTIONS.length ? 'Next Question' : 'View Final Score'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
