import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  FileImage,
  Link2,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useScanContext } from '../context/ScanContext';
import { ApiClientError, scanQrImage, scanUrl } from '../services/api';
import { PREVIEW_SAMPLES } from '../services/mockAdapter';
import {
  formatFileSize,
  MAX_QR_FILE_SIZE_BYTES,
  validateQrFile,
  validateUrlInput,
} from '../utils/validators';
import Loading from './Loading';
import RiskCard from './RiskCard';
import StatusAlert from './StatusAlert';
import UrlAnatomyStrip from './UrlAnatomyStrip';

export default function ScanPanel({
  initialMode = 'url',
  lockMode = false,
  showModeTabs = true,
}) {
  const [selectedMode, setSelectedMode] = useState(initialMode);
  const mode = lockMode ? initialMode : selectedMode;
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [isScanning, setIsScanning] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [serviceError, setServiceError] = useState(null);
  const [activeResult, setActiveResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const fileInputRef = useRef(null);
  const urlInputId = useId();
  const qrInputId = useId();

  const { adapterMode, backendStatus, recordScanResult, toggleAdapterMode } = useScanContext();

  const connectionHint =
    adapterMode === 'preview'
      ? 'Using isolated Preview Adapter'
      : backendStatus.state === 'online'
      ? 'Connected to FastAPI endpoint'
      : backendStatus.state === 'offline'
      ? 'FastAPI offline (Preview Adapter available)'
      : 'Checking FastAPI endpoint...';

  const previewUrl = useMemo(
    () => (selectedFile ? URL.createObjectURL(selectedFile) : ''),
    [selectedFile]
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleModeChange = (nextMode) => {
    if (isScanning || lockMode) return;
    setSelectedMode(nextMode);
    setValidationError('');
    setServiceError(null);
  };

  const executeUrlCheck = async (targetRaw = urlInput, forcePreview = false) => {
    if (isScanning) return;
    const check = validateUrlInput(targetRaw);
    if (!check.valid) {
      setValidationError(check.error);
      setServiceError(null);
      return;
    }

    setValidationError('');
    setServiceError(null);
    setIsScanning(true);
    setStatusMessage('Analyzing URL with PhishGuard inspection service.');

    try {
      const result = await scanUrl(check.normalized, {
        useMock: forcePreview || adapterMode === 'preview',
      });
      setActiveResult(result);
      recordScanResult(result);
      setStatusMessage(`Scan complete: ${result.riskLevel}.`);
    } catch (err) {
      const isApiErr = err instanceof ApiClientError;
      setServiceError({
        kind: isApiErr ? err.kind : 'service',
        title:
          isApiErr && (err.kind === 'network' || err.kind === 'timeout')
            ? 'FastAPI Backend Unreachable'
            : 'URL Scan Error',
        message: err.message || 'Unable to scan this URL right now.',
      });
      setStatusMessage('Scan failed. Review the error notice.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleUrlSubmit = (e) => {
    e.preventDefault();
    executeUrlCheck();
  };

  const handleFileSelection = (file) => {
    if (!file || isScanning) return;
    const check = validateQrFile(file);
    if (!check.valid) {
      setValidationError(check.error);
      setServiceError(null);
      return;
    }
    setSelectedFile(file);
    setValidationError('');
    setServiceError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isScanning) return;
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) {
      handleFileSelection(dropped);
    }
  };

  const executeQrCheck = async ({ forcePreview = false, presetKey = null, presetName = '' } = {}) => {
    if (isScanning) return;

    if (!presetKey) {
      const check = validateQrFile(selectedFile);
      if (!check.valid) {
        setValidationError(check.error);
        setServiceError(null);
        return;
      }
    }

    setValidationError('');
    setServiceError(null);
    setIsScanning(true);
    setStatusMessage('Uploading and inspecting QR image safely.');

    try {
      const fileForScan = presetKey ? { name: presetName } : selectedFile;
      const result = await scanQrImage(fileForScan, {
        useMock: forcePreview || adapterMode === 'preview' || Boolean(presetKey),
        presetKey,
      });
      setActiveResult(result);
      recordScanResult(result);
      setStatusMessage(`QR scan complete: ${result.riskLevel}.`);
    } catch (err) {
      const isApiErr = err instanceof ApiClientError;
      setServiceError({
        kind: isApiErr ? err.kind : 'service',
        title:
          isApiErr && (err.kind === 'network' || err.kind === 'timeout')
            ? 'FastAPI Backend Unreachable'
            : 'QR Scan Error',
        message: err.message || 'Unable to inspect the selected QR image.',
      });
      setStatusMessage('QR scan failed. Review the error notice.');
    } finally {
      setIsScanning(false);
    }
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setValidationError('');
    setServiceError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartAnother = () => {
    setActiveResult(null);
    setValidationError('');
    setServiceError(null);
    if (mode === 'url') {
      setUrlInput('');
    } else {
      clearSelectedFile();
    }
    setStatusMessage('Ready for another check.');
  };

  const switchToPreviewAndRetry = () => {
    toggleAdapterMode('preview');
    if (mode === 'url') {
      executeUrlCheck(urlInput, true);
    } else {
      executeQrCheck({ forcePreview: true });
    }
  };

  const liveUrlPreviewCheck = validateUrlInput(urlInput);

  return (
    <div className="space-y-6">
      <div className="sr-only" aria-live="polite">
        {statusMessage}
      </div>

      {/* Main Dual-Mode Scan Card */}
      <div className="pg-card p-5 sm:p-7 space-y-6">
        {showModeTabs && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-guard-border pb-4">
            <div
              role="tablist"
              aria-label="Scan mode selector"
              className="inline-flex p-1 rounded-xl bg-guard-subtle border border-guard-border w-full sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'url'}
                onClick={() => handleModeChange('url')}
                disabled={isScanning}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  mode === 'url'
                    ? 'bg-guard-surface text-guard-navy shadow-card-sm'
                    : 'text-guard-slate hover:text-guard-navy'
                }`}
              >
                <Link2 className="w-4 h-4 text-guard-accent shrink-0" aria-hidden="true" />
                Check a URL
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={mode === 'qr'}
                onClick={() => handleModeChange('qr')}
                disabled={isScanning}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  mode === 'qr'
                    ? 'bg-guard-surface text-guard-navy shadow-card-sm'
                    : 'text-guard-slate hover:text-guard-navy'
                }`}
              >
                <QrCode className="w-4 h-4 text-guard-accent shrink-0" aria-hidden="true" />
                Check a QR image
              </button>
            </div>

            <div className="text-xs text-guard-muted flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-guard-accent shrink-0" aria-hidden="true" />
              <span>{connectionHint}</span>
            </div>
          </div>
        )}

        {/* URL Scanner Mode */}
        {mode === 'url' && (
          <form onSubmit={handleUrlSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <label htmlFor={urlInputId} className="block text-sm font-semibold text-guard-navy">
                Website URL to inspect
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id={urlInputId}
                  type="url"
                  inputMode="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (validationError) setValidationError('');
                    if (serviceError) setServiceError(null);
                  }}
                  placeholder="https://example.com/account-check"
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={validationError ? `${urlInputId}-err` : `${urlInputId}-hint`}
                  disabled={isScanning}
                  className={`pg-input font-mono ${
                    validationError ? 'border-risk-high focus:border-risk-high' : ''
                  }`}
                />
                <button type="submit" disabled={isScanning} className="pg-btn-primary shrink-0">
                  {isScanning ? 'Scanning...' : 'Check URL'}
                </button>
              </div>

              {validationError ? (
                <p id={`${urlInputId}-err`} role="alert" className="text-xs font-medium text-risk-high">
                  {validationError}
                </p>
              ) : (
                <p id={`${urlInputId}-hint`} className="text-xs text-guard-muted">
                  Include <code className="font-mono">https://</code> or{' '}
                  <code className="font-mono">http://</code>. Entered links are never opened.
                </p>
              )}
            </div>

            {/* Live Pre-Scan URL Anatomy Preview when valid */}
            {liveUrlPreviewCheck.valid && !activeResult && (
              <UrlAnatomyStrip
                url={liveUrlPreviewCheck.normalized}
                label="Live URL Structure Preview"
              />
            )}

            {/* Quick Samples in Preview Mode */}
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-guard-muted inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-guard-accent" aria-hidden="true" />
                {adapterMode === 'preview' ? 'Sample URLs:' : 'Test inputs:'}
              </span>
              {PREVIEW_SAMPLES.urls.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  disabled={isScanning}
                  onClick={() => {
                    setUrlInput(sample.value);
                    setValidationError('');
                    setServiceError(null);
                    if (adapterMode === 'preview') {
                      executeUrlCheck(sample.value, true);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-guard-subtle hover:bg-guard-border/70 text-guard-navy font-medium transition-colors cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </form>
        )}

        {/* QR Scanner Mode */}
        {mode === 'qr' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor={qrInputId} className="text-sm font-semibold text-guard-navy">
                QR code image upload
              </label>
              <span className="text-xs text-guard-muted">
                PNG, JPG, or JPEG • Max {formatFileSize(MAX_QR_FILE_SIZE_BYTES)}
              </span>
            </div>

            {!selectedFile ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isScanning) setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`relative rounded-2xl border-2 border-dashed p-7 sm:p-10 text-center transition-colors ${
                  isDragging
                    ? 'border-guard-accent bg-guard-accent-soft/50'
                    : validationError
                    ? 'border-risk-high bg-risk-high-bg/30'
                    : 'border-guard-border bg-guard-canvas hover:border-guard-accent/60'
                }`}
              >
                {/* Signature Corner Finder Brackets */}
                <span className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-guard-accent/60 rounded-tl" aria-hidden="true" />
                <span className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-guard-accent/60 rounded-tr" aria-hidden="true" />
                <span className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-guard-accent/60 rounded-bl" aria-hidden="true" />
                <span className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-guard-accent/60 rounded-br" aria-hidden="true" />

                <input
                  ref={fileInputRef}
                  id={qrInputId}
                  type="file"
                  accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                  onChange={(e) => handleFileSelection(e.target.files?.[0])}
                  disabled={isScanning}
                  className="sr-only"
                />

                <div className="mx-auto w-12 h-12 rounded-2xl bg-guard-surface border border-guard-border shadow-card-sm flex items-center justify-center mb-3">
                  <Upload className="w-5 h-5 text-guard-accent" aria-hidden="true" />
                </div>

                <p className="text-sm font-semibold text-guard-navy">
                  Drag and drop a QR image here, or{' '}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isScanning}
                    className="text-guard-accent underline underline-offset-2 hover:text-guard-accent-hover cursor-pointer"
                  >
                    browse from device
                  </button>
                </p>
                <p className="text-xs text-guard-muted mt-1.5 max-w-md mx-auto leading-relaxed">
                  Uploaded images are forwarded only to the inspection endpoint. Decoded URLs and
                  UPI payment requests are displayed safely and never auto-opened.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-guard-border bg-guard-canvas p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
                {/* Preview Thumbnail with Signature Scan-Beam Animation */}
                <div className="relative w-36 h-36 rounded-xl bg-guard-surface border border-guard-border overflow-hidden flex items-center justify-center shrink-0">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={`Preview of ${selectedFile.name}`}
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <FileImage className="w-8 h-8 text-guard-muted" aria-hidden="true" />
                  )}
                  {isScanning && (
                    <div
                      className="pg-scan-beam absolute inset-x-0 top-0 h-1 bg-guard-accent shadow-[0_0_10px_rgba(15,118,110,0.65)]"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="flex-1 w-full space-y-3 text-center sm:text-left">
                  <div>
                    <div className="text-sm font-semibold text-guard-navy break-all">
                      {selectedFile.name}
                    </div>
                    <div className="text-xs text-guard-muted mt-0.5 tabular-nums">
                      {formatFileSize(selectedFile.size)} • {selectedFile.type || 'Image file'}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <button
                      type="button"
                      disabled={isScanning}
                      onClick={() => executeQrCheck()}
                      className="pg-btn-primary"
                    >
                      {isScanning ? 'Inspecting QR...' : 'Scan QR Image'}
                    </button>
                    <button
                      type="button"
                      disabled={isScanning}
                      onClick={clearSelectedFile}
                      className="pg-btn-secondary"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}

            {validationError && (
              <p role="alert" className="text-xs font-medium text-risk-high">
                {validationError}
              </p>
            )}

            {/* Preview Sample QR Triggers */}
            {adapterMode === 'preview' && (
              <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-guard-muted inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-guard-accent" aria-hidden="true" />
                  Preview QR samples:
                </span>
                {PREVIEW_SAMPLES.qrPresets.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    disabled={isScanning}
                    onClick={() =>
                      executeQrCheck({
                        forcePreview: true,
                        presetKey: preset.key,
                        presetName: preset.filename,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-guard-subtle hover:bg-guard-border/70 text-guard-navy font-medium transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Loading State */}
      {isScanning && <Loading mode={mode === 'qr' ? 'QR' : 'URL'} />}

      {/* Network / Service Error State */}
      {!isScanning && serviceError && (
        <StatusAlert
          kind={serviceError.kind}
          title={serviceError.title}
          message={serviceError.message}
          onRetry={() => (mode === 'url' ? executeUrlCheck() : executeQrCheck())}
          onSwitchPreview={adapterMode === 'live' ? switchToPreviewAndRetry : null}
        />
      )}

      {/* Result Display */}
      {!isScanning && activeResult && (
        <RiskCard result={activeResult} onReset={handleStartAnother} showFullReportLink />
      )}
    </div>
  );
}
