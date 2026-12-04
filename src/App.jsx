import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { ScanProvider } from './context/ScanContext';
import About from './pages/About';
import Awareness from './pages/Awareness';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Home from './pages/Home';
import QRScanner from './pages/QRScanner';
import Quiz from './pages/Quiz';
import Results from './pages/Results';
import URLScanner from './pages/URLScanner';

function NotFound() {
  return (
    <div className="max-w-lg mx-auto pg-card p-8 text-center space-y-4">
      <h1 className="text-2xl font-bold text-guard-navy">Page not found</h1>
      <p className="text-sm text-guard-slate">
        The page you requested does not exist in PhishGuard AI.
      </p>
      <Link to="/" className="pg-btn-primary inline-flex">
        Return to Scanner
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScanProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/scan/url" element={<URLScanner />} />
            <Route path="/scan/qr" element={<QRScanner />} />
            <Route path="/results" element={<Results />} />
            <Route path="/history" element={<History />} />
            <Route path="/awareness" element={<Awareness />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </ScanProvider>
    </BrowserRouter>
  );
}
