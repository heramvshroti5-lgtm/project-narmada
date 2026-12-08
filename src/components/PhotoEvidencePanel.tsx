import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  ScanSearch,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  analyzePhotoWithServer,
  ResizedPhotoPayload,
  resizeImageForEvidence,
  runDemoFallbackAnalyzer,
} from '../utils/wasteVision';
import {
  IssueType,
  PhotoEvidence,
  SeverityLevel,
  WasteScanResult,
} from '../types/narmada';

const GHAT_DRAIN_TAGS = [
  'Gwarighat (Main Stretch)',
  'Khandari Nallah Outfall',
  'Tilwara Ghat',
  'Saraswati Ghat',
  'Bhedaghat (Marble Gorge)',
  'Lamheta Ghat (Upstream)',
  'Polipathar Link Sewer Gap',
  'Local Ward Nallah',
];

interface PhotoEvidencePanelProps {
  selectedZoneName: string;
  evidence: PhotoEvidence | null;
  wasteScan: WasteScanResult | null;
  onEvidenceChange: (evidence: PhotoEvidence | null) => void;
  onScanComplete: (
    scan: WasteScanResult | null,
    suggestedIssue?: IssueType,
    suggestedSeverity?: SeverityLevel,
    suggestedNotes?: string,
  ) => void;
  t: Translations;
}

function mapWasteTypeToIssue(wasteType: string): IssueType {
  const lower = wasteType.toLowerCase();
  if (lower.includes('foam') || lower.includes('effluent')) {
    return 'Untreated Drain Discharge';
  }
  if (lower.includes('plastic') || lower.includes('packaging')) {
    return 'Floating Waste';
  }
  if (lower.includes('silt') || lower.includes('construction')) {
    return 'Bank Dumping';
  }
  if (lower.includes('oil') || lower.includes('chemical')) {
    return 'Chemical / Oil Sheen';
  }
  return 'Floating Waste';
}

function mapScanSeverityToReportSeverity(
  sev: WasteScanResult['severity'],
): SeverityLevel {
  if (sev === 'High') return 'High';
  if (sev === 'Low') return 'Low';
  return 'Moderate';
}

export const PhotoEvidencePanel: React.FC<PhotoEvidencePanelProps> = ({
  selectedZoneName,
  evidence,
  wasteScan,
  onEvidenceChange,
  onScanComplete,
  t,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [resizedPhoto, setResizedPhoto] = useState<ResizedPhotoPayload | null>(
    null,
  );
  const [ghatTag, setGhatTag] = useState<string>(
    selectedZoneName || GHAT_DRAIN_TAGS[0],
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [scanNotice, setScanNotice] = useState<{
    type: 'info' | 'error';
    message: string;
  } | null>(null);

  const handleProcessFile = async (file: File) => {
    setUploadError(null);
    setScanNotice(null);
    setIsResizing(true);
    try {
      const processed = await resizeImageForEvidence(file);
      const nowTime = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });

      setResizedPhoto(processed);
      onScanComplete(null);
      onEvidenceChange({
        fileName: processed.fileName,
        thumbnailDataUrl: processed.thumbnailDataUrl,
        ghatTag,
        capturedAt: `Today, ${nowTime} IST`,
        dimensions: `${processed.width}x${processed.height}px`,
        sizeLabel: `${processed.resizedKb} KB (${processed.originalKb} KB)`,
      });
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to process image file.',
      );
    } finally {
      setIsResizing(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleProcessFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleProcessFile(file);
    }
  };

  const handleTagChange = (nextTag: string) => {
    setGhatTag(nextTag);
    if (evidence) {
      onEvidenceChange({
        ...evidence,
        ghatTag: nextTag,
      });
    }
  };

  const handleClearPhoto = () => {
    setResizedPhoto(null);
    setUploadError(null);
    setScanNotice(null);
    onEvidenceChange(null);
    onScanComplete(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const applyScanResult = (result: WasteScanResult) => {
    onScanComplete(
      result,
      mapWasteTypeToIssue(result.wasteType),
      mapScanSeverityToReportSeverity(result.severity),
      `${result.visualCues} Recommended: ${result.recommendedAction}`,
    );
  };

  const handleRunWasteScan = async () => {
    if (!resizedPhoto) {
      return;
    }
    setIsScanning(true);
    setScanNotice(null);

    const outcome = await analyzePhotoWithServer({
      base64Payload: resizedPhoto.base64Payload,
      mimeType: resizedPhoto.mimeType,
      ghatTag,
    });

    if (outcome.status === 'ok') {
      applyScanResult(outcome.result);
      setIsScanning(false);
      return;
    }

    if (outcome.status === 'no_api_key') {
      const demoResult = runDemoFallbackAnalyzer(resizedPhoto, ghatTag);
      applyScanResult(demoResult);
      setScanNotice({
        type: 'info',
        message:
          'No Gemini API key configured on server — showing transparent Local Visual Demo Analyzer results.',
      });
      setIsScanning(false);
      return;
    }

    setScanNotice({
      type: 'error',
      message: outcome.message,
    });
    setIsScanning(false);
  };

  const handleExplicitDemoFallback = () => {
    if (!resizedPhoto) return;
    const demoResult = runDemoFallbackAnalyzer(resizedPhoto, ghatTag);
    applyScanResult(demoResult);
    setScanNotice({
      type: 'info',
      message:
        'Local Visual Demo Analyzer executed on client pixel profile (not a Gemini API call).',
    });
  };

  const renderSeverityIndicator = (severity: WasteScanResult['severity']) => {
    if (severity === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>High Severity</span>
        </span>
      );
    }
    if (severity === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Medium Severity</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Low Severity</span>
      </span>
    );
  };

  return (
    <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 space-y-4 transition-colors">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-[#27272A]">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5]">
            {t.report.photoTitle}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-0.5">
            {t.report.photoSubtitle}
          </p>
        </div>
        {evidence && (
          <button
            type="button"
            onClick={handleClearPhoto}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-zinc-600 dark:text-[#A1A1AA] hover:text-red-600 dark:hover:text-red-400 bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.report.removePhoto}</span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Upload waste or drain discharge photo"
      />

      {!evidence ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`border border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
            isDragging
              ? 'border-emerald-500 bg-emerald-500/5'
              : 'border-zinc-300 dark:border-[#27272A] bg-zinc-50 dark:bg-[#09090B] hover:border-zinc-400 dark:hover:border-[#3F3F46]'
          }`}
        >
          <div className="w-10 h-10 mx-auto rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] flex items-center justify-center">
            {isResizing ? (
              <Loader2 className="w-5 h-5 text-emerald-600 dark:text-[#10B981] animate-spin" />
            ) : (
              <Camera className="w-5 h-5 text-emerald-600 dark:text-[#10B981]" />
            )}
          </div>
          <p className="mt-3 text-xs font-medium text-zinc-900 dark:text-[#F4F4F5]">
            {isResizing ? t.report.scanning : t.report.uploadPrompt}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500 dark:text-[#71717A]">
            {t.report.uploadHint}
          </p>
          <div className="mt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-900 dark:text-[#F4F4F5] bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-[#27272A] rounded-lg">
              <Upload className="w-3.5 h-3.5 text-teal-600 dark:text-[#14B8A6]" />
              <span>{t.report.selectPhoto}</span>
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            <div className="sm:col-span-5 bg-zinc-100 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg overflow-hidden flex items-center justify-center min-h-[156px]">
              <img
                src={resizedPhoto?.previewDataUrl || evidence.thumbnailDataUrl}
                alt={`Field evidence at ${evidence.ghatTag}`}
                referrerPolicy="no-referrer"
                className="w-full h-44 object-cover"
              />
            </div>

            <div className="sm:col-span-7 flex flex-col justify-between space-y-3">
              <div>
                <label
                  htmlFor="evidence-ghat-tag"
                  className="block text-xs font-medium text-zinc-700 dark:text-[#D4D4D8] mb-1.5"
                >
                  {t.report.ghatTagLabel}
                </label>
                <select
                  id="evidence-ghat-tag"
                  value={ghatTag}
                  onChange={(e) => handleTagChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] focus:outline-none focus:border-emerald-600 dark:focus:border-[#10B981]"
                >
                  {GHAT_DRAIN_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>

              <dl className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-zinc-200 dark:border-[#27272A]">
                <div>
                  <dt className="text-zinc-500 dark:text-[#71717A]">
                    {t.report.capturedLabel}
                  </dt>
                  <dd className="font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5] mt-0.5">
                    {evidence.capturedAt}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500 dark:text-[#71717A]">
                    {t.report.optimizedLabel}
                  </dt>
                  <dd className="font-mono tabular-nums text-teal-600 dark:text-[#14B8A6] mt-0.5">
                    {evidence.dimensions} · {evidence.sizeLabel}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handleRunWasteScan}
                disabled={isScanning || !resizedPhoto}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-teal-600 hover:bg-teal-700 dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] disabled:opacity-60 text-white dark:text-[#09090B] rounded-lg transition-colors cursor-pointer"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t.report.scanning}</span>
                  </>
                ) : (
                  <>
                    <ScanSearch className="w-3.5 h-3.5" />
                    <span>{t.report.runAiScan}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {scanNotice && (
            <div
              role="status"
              className={`px-3.5 py-2.5 text-xs rounded-lg border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
                scanNotice.type === 'error'
                  ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300'
                  : 'bg-zinc-50 dark:bg-[#09090B] border-zinc-200 dark:border-[#27272A] text-zinc-600 dark:text-[#A1A1AA]'
              }`}
            >
              <span>{scanNotice.message}</span>
              {scanNotice.type === 'error' && (
                <button
                  type="button"
                  onClick={handleExplicitDemoFallback}
                  className="px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-[#18181B] hover:bg-zinc-100 dark:hover:bg-[#27272A] text-zinc-900 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Run Demo Fallback
                </button>
              )}
            </div>
          )}

          {wasteScan && (
            <div className="pt-4 border-t border-zinc-200 dark:border-[#27272A] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                  {t.report.findingsTitle}
                </div>
                <div className="text-[11px] font-mono text-zinc-500 dark:text-[#71717A] tabular-nums">
                  {wasteScan.modelLabel} · {wasteScan.analyzedAt}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg p-3.5">
                <div>
                  <div className="text-[11px] text-zinc-500 dark:text-[#71717A]">
                    {t.report.wasteTypeLabel}
                  </div>
                  <div className="mt-1 font-semibold text-emerald-700 dark:text-[#10B981]">
                    {wasteScan.wasteType}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-zinc-500 dark:text-[#71717A]">
                    {t.report.severityConfidenceLabel}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    {renderSeverityIndicator(wasteScan.severity)}
                    <span className="text-zinc-400 dark:text-[#52525B]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                      {wasteScan.confidencePct}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-zinc-500 dark:text-[#71717A]">
                    {t.report.visualAssessmentLabel}:{' '}
                  </span>
                  <span className="text-zinc-800 dark:text-[#D4D4D8]">
                    {wasteScan.visualCues}
                  </span>
                </div>
                <div>
                  <span className="text-teal-700 dark:text-[#14B8A6] font-medium">
                    {t.report.recommendedActionLabel}:{' '}
                  </span>
                  <span className="text-zinc-900 dark:text-[#F4F4F5]">
                    {wasteScan.recommendedAction}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-[#71717A]">
                    {t.report.escalationLabel}:{' '}
                  </span>
                  <span className="text-zinc-600 dark:text-[#A1A1AA]">
                    {wasteScan.escalationNote}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {uploadError && (
        <div
          role="alert"
          className="px-3 py-2 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 rounded-lg"
        >
          {uploadError}
        </div>
      )}
    </div>
  );
};
