import React, { useEffect, useState } from 'react';
import { Loader2, Lock, Send, ShieldX } from 'lucide-react';
import {
  INITIAL_GHAT_STRETCHES,
  ISSUE_TYPES,
  SEVERITY_LEVELS,
} from '../data/narmadaData';
import { Translations } from '../i18n/translations';
import {
  CitizenReport,
  IssueType,
  PhotoEvidence,
  SeverityLevel,
  WasteScanResult,
} from '../types/narmada';
import {
  analyzePhotoWithServer,
  ResizedPhotoPayload,
  runDemoFallbackAnalyzer,
} from '../utils/wasteVision';
import { PhotoEvidencePanel } from './PhotoEvidencePanel';

interface ReportPollutionViewProps {
  preselectedZoneId?: string;
  userDisplayName: string;
  userEmail: string;
  onAddReport: (
    report: Omit<CitizenReport, 'id' | 'timestamp' | 'status' | 'userId'>,
  ) => Promise<void> | void;
  t: Translations;
}

export const ReportPollutionView: React.FC<ReportPollutionViewProps> = ({
  preselectedZoneId,
  userDisplayName,
  userEmail,
  onAddReport,
  t,
}) => {
  const [zoneId, setZoneId] = useState<string>(preselectedZoneId || 'gwarighat');
  const [issueType, setIssueType] = useState<IssueType>('Untreated Drain Discharge');
  const [severity, setSeverity] = useState<SeverityLevel>('High');
  const [reporter, setReporter] = useState<string>(userDisplayName || '');
  const [notes, setNotes] = useState<string>('');
  const [evidence, setEvidence] = useState<PhotoEvidence | null>(null);
  const [resizedPhoto, setResizedPhoto] = useState<ResizedPhotoPayload | null>(
    null,
  );
  const [wasteScan, setWasteScan] = useState<WasteScanResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modelBusyAlert, setModelBusyAlert] = useState<string | null>(null);
  const [filterAlert, setFilterAlert] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedZoneId) {
      setZoneId(preselectedZoneId);
    }
  }, [preselectedZoneId]);

  useEffect(() => {
    if (userDisplayName && !reporter) {
      setReporter(userDisplayName);
    }
  }, [userDisplayName, reporter]);

  const currentZone =
    INITIAL_GHAT_STRETCHES.find((g) => g.id === zoneId) ?? INITIAL_GHAT_STRETCHES[0];

  const handleScanComplete = (
    scan: WasteScanResult | null,
    suggestedIssue?: IssueType,
    suggestedSeverity?: SeverityLevel,
    suggestedNotes?: string,
  ) => {
    setWasteScan(scan);
    setFilterAlert(null);
    if (scan) {
      if (!scan.isPolluted) {
        setFilterAlert(scan.rejectionReason || t.report.aiRejectedSubtitle);
        return;
      }
      if (suggestedIssue) setIssueType(suggestedIssue);
      if (suggestedSeverity) setSeverity(suggestedSeverity);
      if (suggestedNotes && !notes.trim()) {
        setNotes(suggestedNotes);
      }
    }
  };

  const finalizeWithScan = async (
    verifiedScan: WasteScanResult,
    cleanedName: string,
  ) => {
    setWasteScan(verifiedScan);

    // Filter out clean river photos — DO NOT send to Admin Panel
    if (!verifiedScan.isPolluted) {
      setFilterAlert(
        verifiedScan.rejectionReason || t.report.aiRejectedSubtitle,
      );
      return;
    }

    const resolvedNotes =
      notes.trim() || `${verifiedScan.wasteType}: ${verifiedScan.visualCues}`;

    const sanitizedScan: WasteScanResult = {
      source: verifiedScan.source,
      modelLabel: verifiedScan.modelLabel,
      isPolluted: true,
      wasteType: verifiedScan.wasteType,
      severity: verifiedScan.severity,
      confidencePct: verifiedScan.confidencePct,
      visualCues: verifiedScan.visualCues,
      recommendedAction: verifiedScan.recommendedAction,
      escalationNote: verifiedScan.escalationNote,
      analyzedAt: verifiedScan.analyzedAt,
    };

    await onAddReport({
      zoneId: currentZone.id,
      zoneName: currentZone.name,
      issueType,
      severity,
      reporter: cleanedName,
      reporterEmail: userEmail,
      notes: resolvedNotes,
      evidence: evidence!,
      wasteScan: sanitizedScan,
    });

    setNotes('');
    setEvidence(null);
    setResizedPhoto(null);
    setWasteScan(null);
    setModelBusyAlert(null);
    setSubmittedNotice(
      `AI verified visible pollution (${sanitizedScan.wasteType}). Report sent to Admin Panel for ${currentZone.shortName} (${userEmail}).`,
    );
    window.setTimeout(() => setSubmittedNotice(null), 6000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setFilterAlert(null);
    setModelBusyAlert(null);
    setSubmittedNotice(null);

    const cleanedName = reporter.trim();
    if (!cleanedName || !userEmail) {
      return;
    }

    // Step 1: Photo evidence is required so AI can verify real river pollution
    if (!evidence || !resizedPhoto) {
      setFilterAlert(t.report.photoRequiredError);
      return;
    }

    setSubmitting(true);
    try {
      let verifiedScan = wasteScan;

      if (!verifiedScan) {
        const outcome = await analyzePhotoWithServer({
          base64Payload: resizedPhoto.base64Payload,
          mimeType: resizedPhoto.mimeType,
          ghatTag: evidence.ghatTag || currentZone.name,
          issueType,
          notes: notes.trim(),
        });

        if (outcome.status === 'ok') {
          verifiedScan = outcome.result;
        } else if (outcome.status === 'no_api_key') {
          verifiedScan = runDemoFallbackAnalyzer(
            resizedPhoto,
            evidence.ghatTag || currentZone.name,
          );
        } else if (outcome.status === 'busy') {
          setModelBusyAlert(outcome.message);
          return;
        } else {
          setFilterAlert(outcome.message);
          return;
        }
      }

      await finalizeWithScan(verifiedScan, cleanedName);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLocalFallbackSubmit = async () => {
    if (submitting || !evidence || !resizedPhoto) return;
    const cleanedName = reporter.trim();
    if (!cleanedName || !userEmail) return;

    setSubmitting(true);
    setModelBusyAlert(null);
    setFilterAlert(null);
    try {
      const localScan = runDemoFallbackAnalyzer(
        resizedPhoto,
        evidence.ghatTag || currentZone.name,
      );
      await finalizeWithScan(localScan, cleanedName);
    } finally {
      setSubmitting(false);
    }
  };

  const isCleanRejected = Boolean(wasteScan && !wasteScan.isPolluted);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Photo Evidence (AI automatically checks on submit) */}
      <div className="lg:col-span-6">
        <PhotoEvidencePanel
          selectedZoneName={currentZone.name}
          evidence={evidence}
          wasteScan={wasteScan}
          isVerifying={submitting}
          onEvidenceChange={(next) => {
            setEvidence(next);
            setFilterAlert(null);
          }}
          onResizedPhotoChange={setResizedPhoto}
          onScanComplete={handleScanComplete}
          t={t}
        />
      </div>

      {/* Right Column: Incident Details & AI-Gated Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-6 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 space-y-4 transition-colors"
      >
        <div className="pb-3 border-b border-zinc-200 dark:border-[#27272A]">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5]">
            {t.report.formTitle}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-1">
            {evidence
              ? t.report.formSubtitleWithPhoto
              : t.report.formSubtitleDefault}
          </p>
        </div>

        {/* Name + Auto-filled Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="reporter-input"
              className="block text-xs font-medium text-zinc-700 dark:text-[#D4D4D8] mb-1.5"
            >
              {t.report.observerLabel}
            </label>
            <input
              id="reporter-input"
              type="text"
              required
              maxLength={120}
              value={reporter}
              onChange={(e) => setReporter(e.target.value)}
              placeholder={t.report.observerPlaceholder}
              className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] placeholder-zinc-400 dark:placeholder-[#71717A] focus:outline-none focus:border-emerald-600 dark:focus:border-[#10B981]"
            />
          </div>

          <div>
            <label
              htmlFor="reporter-email-input"
              className="block text-xs font-medium text-zinc-700 dark:text-[#D4D4D8] mb-1.5"
            >
              {t.report.emailLabel}
            </label>
            <div className="relative">
              <input
                id="reporter-email-input"
                type="email"
                readOnly
                value={userEmail}
                className="w-full pl-3 pr-8 py-2 text-xs font-mono bg-zinc-100 dark:bg-[#18181B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-700 dark:text-[#D4D4D8] cursor-not-allowed focus:outline-none"
              />
              <Lock
                className="w-3.5 h-3.5 text-emerald-600 dark:text-[#10B981] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-[#71717A]">
              {t.report.emailAutoNote}
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="zone-select"
            className="block text-xs font-medium text-zinc-700 dark:text-[#D4D4D8] mb-1.5"
          >
            {t.report.zoneLabel}
          </label>
          <select
            id="zone-select"
            value={zoneId}
            onChange={(e) => {
              setZoneId(e.target.value);
              if (wasteScan && !wasteScan.isPolluted) {
                setWasteScan(null);
                setFilterAlert(null);
              }
            }}
            className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] focus:outline-none focus:border-emerald-600 dark:focus:border-[#10B981]"
          >
            {INITIAL_GHAT_STRETCHES.map((ghat) => (
              <option key={ghat.id} value={ghat.id}>
                {ghat.name} ({ghat.riverKm})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="issue-select"
              className="block text-xs font-medium text-zinc-700 dark:text-[#D4D4D8] mb-1.5"
            >
              {t.report.issueLabel}
            </label>
            <select
              id="issue-select"
              value={issueType}
              onChange={(e) => {
                setIssueType(e.target.value as IssueType);
                if (wasteScan && !wasteScan.isPolluted) {
                  setWasteScan(null);
                  setFilterAlert(null);
                }
              }}
              className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] focus:outline-none focus:border-emerald-600 dark:focus:border-[#10B981]"
            >
              {ISSUE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="severity-select"
              className="block text-xs font-medium text-zinc-700 dark:text-[#D4D4D8] mb-1.5"
            >
              {t.report.severityLabel}
            </label>
            <select
              id="severity-select"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
              className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] focus:outline-none focus:border-emerald-600 dark:focus:border-[#10B981]"
            >
              {SEVERITY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="notes-textarea"
            className="block text-xs font-medium text-zinc-700 dark:text-[#D4D4D8] mb-1.5"
          >
            {t.report.notesLabel}
          </label>
          <textarea
            id="notes-textarea"
            required={!wasteScan?.isPolluted}
            maxLength={2000}
            rows={4}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              if (wasteScan && !wasteScan.isPolluted) {
                setWasteScan(null);
                setFilterAlert(null);
              }
            }}
            placeholder={t.report.notesPlaceholder}
            className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] placeholder-zinc-400 dark:placeholder-[#71717A] focus:outline-none focus:border-emerald-600 dark:focus:border-[#10B981] resize-none"
          />
        </div>

        {modelBusyAlert && (
          <div
            role="status"
            className="px-3.5 py-3 text-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-amber-800 dark:text-amber-200 rounded-lg space-y-2.5"
          >
            <p className="leading-relaxed">{modelBusyAlert}</p>
            <button
              type="button"
              onClick={handleLocalFallbackSubmit}
              className="px-3 py-1.5 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-md transition-colors cursor-pointer"
            >
              Verify with Local Visual Analyzer & Submit
            </button>
          </div>
        )}

        {filterAlert && (
          <div
            role="alert"
            className="px-3.5 py-3 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-red-800 dark:text-red-200 rounded-lg space-y-1"
          >
            {isCleanRejected && (
              <div className="font-semibold inline-flex items-center gap-1.5">
                <ShieldX className="w-4 h-4 shrink-0" />
                <span>{t.report.aiRejectedTitle}</span>
              </div>
            )}
            <p className="leading-relaxed">{filterAlert}</p>
          </div>
        )}

        {submittedNotice && (
          <div
            role="status"
            className="px-3 py-2.5 text-xs bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 rounded-lg"
          >
            {submittedNotice}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || isCleanRejected}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
            isCleanRejected
              ? 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/70 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] cursor-pointer'
          }`}
        >
          {submitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{t.report.verifyingBeforeSubmit}</span>
            </>
          ) : isCleanRejected ? (
            <>
              <ShieldX className="w-3.5 h-3.5" />
              <span>{t.report.aiRejectedTitle}</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>
                {evidence ? t.report.submitWithPhoto : t.report.submitDefault}
              </span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
