import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { CitizenReport, SeverityLevel } from '../types/narmada';

interface AdminPanelViewProps {
  reports: CitizenReport[];
  onMarkSeen: (id: string, adminNote?: string) => void;
  onUpdateStatus: (
    id: string,
    status: CitizenReport['status'],
    adminNote?: string,
  ) => void;
  onSaveAdminNote: (id: string, adminNote: string) => void;
  onDeleteReport: (id: string) => void;
  t: Translations;
}

type AdminFilter = 'all' | 'unseen' | 'seen' | 'resolved';

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  reports,
  onMarkSeen,
  onUpdateStatus,
  onSaveAdminNote,
  onDeleteReport,
  t,
}) => {
  const [filter, setFilter] = useState<AdminFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(reports[0]?.id ?? '');
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filter === 'unseen') return !r.seenByAdmin && r.status !== 'Resolved';
      if (filter === 'seen') return Boolean(r.seenByAdmin);
      if (filter === 'resolved') return r.status === 'Resolved';
      return true;
    });
  }, [reports, filter]);

  const selectedReport =
    filteredReports.find((r) => r.id === selectedId) ??
    filteredReports[0] ??
    null;

  useEffect(() => {
    if (selectedReport) {
      setNoteDraft(selectedReport.adminNote ?? '');
    } else {
      setNoteDraft('');
    }
  }, [selectedReport?.id, selectedReport?.adminNote]);

  const totalCount = reports.length;
  const unseenCount = reports.filter(
    (r) => !r.seenByAdmin && r.status !== 'Resolved',
  ).length;
  const seenCount = reports.filter((r) => Boolean(r.seenByAdmin)).length;
  const resolvedCount = reports.filter((r) => r.status === 'Resolved').length;

  const triggerFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const renderSeverity = (level: SeverityLevel) => {
    if (level === 'Critical' || level === 'High') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>{level}</span>
        </span>
      );
    }
    if (level === 'Moderate') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{level}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{level}</span>
      </span>
    );
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Dedicated Admin Header Banner */}
      <div className="bg-zinc-900 dark:bg-[#111114] text-zinc-100 border border-zinc-800 dark:border-[#27272A] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-teal-400">
            <Shield className="w-4 h-4 shrink-0" />
            <span>{t.admin.badgeLabel}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {t.admin.consoleTitle}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
            {t.admin.consoleSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-3">
            <div className="text-[11px] text-zinc-400">{t.admin.kpiTotal}</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-white">
              {totalCount}
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-3">
            <div className="text-[11px] text-zinc-400">{t.admin.kpiUnseen}</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-amber-400">
              {unseenCount}
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-3">
            <div className="text-[11px] text-zinc-400">{t.admin.kpiSeen}</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-teal-400">
              {seenCount}
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-3">
            <div className="text-[11px] text-zinc-400">{t.admin.kpiResolved}</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-emerald-400">
              {resolvedCount}
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Pane Admin Triage Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Citizen Reports Queue */}
        <div className="lg:col-span-6 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-200 dark:border-[#27272A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                {t.admin.inboxTitle}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-0.5">
                {t.admin.inboxSubtitle}
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg self-start">
              {(
                [
                  { id: 'all', label: t.admin.filterAll },
                  { id: 'unseen', label: t.admin.filterUnseen },
                  { id: 'seen', label: t.admin.filterSeen },
                  { id: 'resolved', label: t.admin.filterResolved },
                ] as Array<{ id: AdminFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white dark:bg-[#18181B] text-teal-700 dark:text-[#14B8A6] border border-zinc-200 dark:border-[#27272A]'
                      : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-[#F4F4F5] border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.admin.emptyQueue}
            </div>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-[#27272A] max-h-[680px] overflow-y-auto">
              {filteredReports.map((item) => {
                const isSelected = selectedReport?.id === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left p-4 transition-colors cursor-pointer block ${
                        isSelected
                          ? 'bg-teal-50/70 dark:bg-[#18181B]'
                          : 'hover:bg-zinc-50 dark:hover:bg-[#151519]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                              {item.zoneName}
                            </span>
                            <span className="text-zinc-400 dark:text-[#52525B]" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-teal-700 dark:text-[#14B8A6] font-medium">
                              {item.issueType}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-zinc-500 dark:text-[#71717A]">
                            <span>{item.reporter}</span>
                            {item.reporterEmail && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{item.reporterEmail}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>{item.timestamp}</span>
                          </div>
                        </div>

                        <div className="shrink-0 text-right space-y-1">
                          {renderSeverity(item.severity)}
                          <div
                            className={`text-[11px] font-mono ${
                              item.seenByAdmin
                                ? 'text-teal-700 dark:text-[#14B8A6]'
                                : 'text-amber-600 dark:text-amber-400 font-semibold'
                            }`}
                          >
                            {item.seenByAdmin ? t.admin.seenDoneLabel : 'Unseen'}
                          </div>
                        </div>
                      </div>

                      <p className="mt-2 text-xs text-zinc-600 dark:text-[#A1A1AA] line-clamp-2">
                        {item.notes}
                      </p>

                      {item.evidence && (
                        <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 dark:text-[#10B981]">
                          <Camera className="w-3.5 h-3.5" />
                          <span>{t.admin.photoAttached}</span>
                        </div>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right: Selected Report Inspection & Seen/Notify Controls */}
        <div className="lg:col-span-6 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-6 space-y-5">
          {!selectedReport ? (
            <div className="py-12 text-center text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.admin.emptyQueue}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-[#27272A]">
                <div>
                  <div className="text-[11px] font-mono text-teal-700 dark:text-[#14B8A6]">
                    {t.admin.selectedDetailsTitle} · ID {selectedReport.id}
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-[#F4F4F5] mt-1">
                    {selectedReport.zoneName}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    <span>{selectedReport.issueType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedReport.reporter}</span>
                    {selectedReport.reporterEmail && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-teal-700 dark:text-[#14B8A6]">
                          {selectedReport.reporterEmail}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {selectedReport.timestamp}
                    </span>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  {renderSeverity(selectedReport.severity)}
                  <div className="text-xs font-mono text-zinc-500 dark:text-[#A1A1AA]">
                    Status: {selectedReport.status}
                  </div>
                </div>
              </div>

              {/* Citizen Notes */}
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-zinc-500 dark:text-[#71717A]">
                  Citizen Observation
                </div>
                <p className="text-sm text-zinc-800 dark:text-[#E4E4E7] leading-relaxed bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg p-3.5">
                  {selectedReport.notes}
                </p>
              </div>

              {/* Attached Photo & AI Waste Scan */}
              {selectedReport.evidence ? (
                <div className="bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-900 dark:text-[#F4F4F5] inline-flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-teal-600 dark:text-[#14B8A6]" />
                      <span>{t.admin.photoAttached}</span>
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500 dark:text-[#71717A] tabular-nums">
                      {selectedReport.evidence.ghatTag} ·{' '}
                      {selectedReport.evidence.capturedAt}
                    </span>
                  </div>

                  <img
                    src={selectedReport.evidence.thumbnailDataUrl}
                    alt={`Citizen evidence at ${selectedReport.evidence.ghatTag}`}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-64 object-cover rounded-lg border border-zinc-200 dark:border-[#27272A]"
                  />

                  {selectedReport.wasteScan && (
                    <div className="pt-2 border-t border-zinc-200 dark:border-[#27272A] text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-emerald-700 dark:text-[#10B981]">
                          {selectedReport.wasteScan.wasteType} (
                          {selectedReport.wasteScan.severity} ·{' '}
                          {selectedReport.wasteScan.confidencePct}%)
                        </div>
                        {selectedReport.wasteScan.isPolluted && (
                          <span className="font-mono text-[11px] text-teal-700 dark:text-[#14B8A6]">
                            AI Verified Polluted
                          </span>
                        )}
                      </div>
                      <p className="text-zinc-700 dark:text-[#D4D4D8]">
                        {selectedReport.wasteScan.recommendedAction}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-zinc-500 dark:text-[#71717A] font-mono">
                  {t.admin.noPhoto}
                </div>
              )}

              {/* Admin Note */}
              <div className="space-y-2">
                <label
                  htmlFor="admin-note-input"
                  className="block text-xs font-medium text-zinc-700 dark:text-[#D4D4D8]"
                >
                  Official Admin Dispatch Note (Included in User Notification)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="admin-note-input"
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={t.admin.adminNotePlaceholder}
                    className="flex-1 px-3 py-2 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] placeholder-zinc-400 dark:placeholder-[#71717A] focus:outline-none focus:border-teal-600 dark:focus:border-[#14B8A6]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSaveAdminNote(selectedReport.id, noteDraft);
                      triggerFeedback('Admin note saved.');
                    }}
                    className="px-3.5 py-2 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#18181B] dark:hover:bg-[#27272A] text-zinc-900 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    {t.admin.saveNoteBtn}
                  </button>
                </div>
              </div>

              {feedback && (
                <div
                  role="status"
                  className="px-3 py-2 text-xs bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 rounded-lg"
                >
                  {feedback}
                </div>
              )}

              {/* Admin Triage Action Buttons */}
              <div className="pt-4 border-t border-zinc-200 dark:border-[#27272A] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onMarkSeen(selectedReport.id, noteDraft);
                      triggerFeedback(
                        `Marked Seen — notification sent to ${selectedReport.reporter}.`,
                      );
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      selectedReport.seenByAdmin
                        ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-[#14B8A6] border border-teal-300 dark:border-[#14B8A6]/40'
                        : 'bg-teal-600 hover:bg-teal-700 dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] text-white dark:text-[#09090B]'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>
                      {selectedReport.seenByAdmin
                        ? `${t.admin.seenDoneLabel} (${selectedReport.seenAt || 'Today'})`
                        : t.admin.markSeenBtn}
                    </span>
                  </button>

                  {selectedReport.status !== 'Verified' && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(selectedReport.id, 'Verified', noteDraft);
                        triggerFeedback('Incident verified and user notified.');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#18181B] dark:hover:bg-[#27272A] text-zinc-900 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-[#14B8A6]" />
                      <span>{t.admin.verifyBtn}</span>
                    </button>
                  )}

                  {selectedReport.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(selectedReport.id, 'Resolved', noteDraft);
                        triggerFeedback('Incident resolved and user notified.');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] rounded-lg transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.admin.resolveBtn}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteReport(selectedReport.id)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.admin.deleteBtn}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
