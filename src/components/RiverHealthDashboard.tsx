import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Droplets,
  ShieldAlert,
} from 'lucide-react';
import { getHealthBandLabel } from '../data/narmadaData';
import { Translations } from '../i18n/translations';
import { CitizenReport, ComputedGhatStretch } from '../types/narmada';
import { GhatComparisonChart } from './GhatComparisonChart';

interface RiverHealthDashboardProps {
  stretches: ComputedGhatStretch[];
  reports: CitizenReport[];
  onScrollToSection: (sectionId: string, preselectZoneId?: string) => void;
  t: Translations;
  isDark: boolean;
}

export const RiverHealthDashboard: React.FC<RiverHealthDashboardProps> = ({
  stretches,
  reports,
  onScrollToSection,
  t,
  isDark,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('gwarighat');

  const avgScore = Math.round(
    stretches.reduce((sum, s) => sum + s.liveScore, 0) / stretches.length,
  );
  const avgDo = (
    stretches.reduce((sum, s) => sum + s.liveDoMgL, 0) / stretches.length
  ).toFixed(1);
  const avgBod = (
    stretches.reduce((sum, s) => sum + s.liveBodMgL, 0) / stretches.length
  ).toFixed(1);
  const avgPh = (
    stretches.reduce((sum, s) => sum + s.ph, 0) / stretches.length
  ).toFixed(1);
  const avgTurbidity = (
    stretches.reduce((sum, s) => sum + s.liveTurbidityNtu, 0) / stretches.length
  ).toFixed(1);

  const compositeBand = getHealthBandLabel(avgScore);
  const selectedStretch =
    stretches.find((s) => s.id === selectedZoneId) ?? stretches[0];
  const activeReportsForSelected = reports.filter(
    (r) => r.zoneId === selectedStretch.id && r.status !== 'Resolved',
  );

  const renderRiskIndicator = (risk: ComputedGhatStretch['effectiveRisk']) => {
    if (risk === 'High Untreated Risk') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>{t.riskLabels.high}</span>
        </span>
      );
    }
    if (risk === 'Moderate') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{t.riskLabels.moderate}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{t.riskLabels.monitored}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top 4-column KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-[#A1A1AA]">
            <span>{t.dashboard.kpiScoreTitle}</span>
            <span className="font-mono tabular-nums text-zinc-500 dark:text-[#71717A]">
              {t.dashboard.kpiScoreSub}
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-semibold font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
              {avgScore}
            </span>
            <span className="text-sm font-mono tabular-nums text-zinc-500 dark:text-[#71717A]">
              / 100
            </span>
          </div>
          <p
            className={`mt-2 text-xs font-medium ${
              compositeBand.tone === 'emerald'
                ? 'text-emerald-600 dark:text-emerald-400'
                : compositeBand.tone === 'amber'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {compositeBand.label}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-[#A1A1AA]">
            <span>{t.dashboard.kpiDoTitle}</span>
            <span className="font-mono tabular-nums text-zinc-500 dark:text-[#71717A]">
              {t.dashboard.kpiDoTarget}
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-semibold font-mono tabular-nums text-emerald-600 dark:text-[#10B981]">
              {avgDo}
            </span>
            <span className="text-sm font-mono text-zinc-500 dark:text-[#71717A]">
              mg/L
            </span>
          </div>
          <p className="mt-2 text-xs text-zinc-600 dark:text-[#A1A1AA]">
            {t.dashboard.kpiDoLowest}{' '}
            <span className="font-mono tabular-nums text-red-600 dark:text-red-400">
              {stretches.find((s) => s.id === 'gwarighat')?.liveDoMgL} mg/L
            </span>
          </p>
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-[#A1A1AA]">
            <span>{t.dashboard.kpiBodTitle}</span>
            <span className="font-mono tabular-nums text-zinc-500 dark:text-[#71717A]">
              {t.dashboard.kpiBodLimit}
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-semibold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {avgBod}
            </span>
            <span className="text-sm font-mono text-zinc-500 dark:text-[#71717A]">
              mg/L
            </span>
          </div>
          <p className="mt-2 text-xs text-zinc-600 dark:text-[#A1A1AA]">
            {t.dashboard.kpiBodNote}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-[#A1A1AA]">
            <span>{t.dashboard.kpiPhTitle}</span>
            <span className="font-mono tabular-nums text-zinc-500 dark:text-[#71717A]">
              6.5–8.5 pH
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-3">
            <span className="text-3xl font-semibold font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
              {avgPh}
            </span>
            <span className="text-sm font-mono text-zinc-500 dark:text-[#71717A]">
              pH
            </span>
            <span className="text-zinc-300 dark:text-[#27272A]">/</span>
            <span className="text-xl font-semibold font-mono tabular-nums text-teal-600 dark:text-[#14B8A6]">
              {avgTurbidity}
            </span>
            <span className="text-xs font-mono text-zinc-500 dark:text-[#71717A]">
              NTU
            </span>
          </div>
          <p className="mt-2 text-xs text-zinc-600 dark:text-[#A1A1AA]">
            {t.dashboard.kpiPhNote}
          </p>
        </div>
      </div>

      {/* Main Chart + Selected Stretch Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8">
          <GhatComparisonChart
            stretches={stretches}
            selectedZoneId={selectedZoneId}
            onSelectZone={setSelectedZoneId}
            t={t}
            isDark={isDark}
          />
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 flex flex-col justify-between transition-colors">
          <div>
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-[#27272A]">
              <div>
                <p className="text-xs font-mono text-teal-600 dark:text-[#14B8A6] tabular-nums">
                  {selectedStretch.riverKm} · {selectedStretch.lastSampled}
                </p>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5] mt-1">
                  {selectedStretch.name}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <span className="text-2xl font-semibold font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                  {selectedStretch.liveScore}
                </span>
                <span className="text-xs font-mono text-zinc-500 dark:text-[#71717A]">
                  /100
                </span>
              </div>
            </div>

            <div className="mt-3">{renderRiskIndicator(selectedStretch.effectiveRisk)}</div>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-xs border-t border-b border-zinc-200 dark:border-[#27272A] py-3.5">
              <div>
                <dt className="text-zinc-500 dark:text-[#71717A]">
                  {t.dashboard.metrics.liveDoMgL}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                  {selectedStretch.liveDoMgL} mg/L
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500 dark:text-[#71717A]">BOD</dt>
                <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                  {selectedStretch.liveBodMgL} mg/L
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500 dark:text-[#71717A]">
                  pH / {t.dashboard.metrics.liveTurbidityNtu}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                  {selectedStretch.ph} / {selectedStretch.liveTurbidityNtu} NTU
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500 dark:text-[#71717A]">
                  {t.dashboard.inspectorSewerTie}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                  {selectedStretch.sewerCoveragePct}%
                </dd>
              </div>
            </dl>

            <div className="mt-3.5 space-y-2 text-xs">
              <p className="text-zinc-500 dark:text-[#71717A]">
                {t.dashboard.inspectorPrimaryPressure}
              </p>
              <p className="text-zinc-700 dark:text-[#D4D4D8] leading-relaxed">
                {selectedStretch.primaryPressure}
              </p>
              <p className="text-zinc-600 dark:text-[#A1A1AA] pt-1 font-mono tabular-nums">
                {t.dashboard.inspectorActiveReports}: {activeReportsForSelected.length}
                {selectedStretch.scoreDelta !== 0
                  ? ` (${selectedStretch.scoreDelta})`
                  : ''}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-[#27272A] flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onScrollToSection('report-section', selectedStretch.id)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>{t.dashboard.inspectorReportBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('drains-section')}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#18181B] dark:hover:bg-[#27272A] text-zinc-900 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{t.dashboard.inspectorDrainsBtn}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Stretch Telemetry Table */}
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl overflow-hidden transition-colors">
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-[#27272A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
              {t.dashboard.tableTitle}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-0.5">
              {t.dashboard.tableSubtitle}
            </p>
          </div>
          <span className="text-xs font-mono text-zinc-500 dark:text-[#71717A] tabular-nums">
            CPCB Class B: DO &gt;= 5.0 · BOD &lt;= 3.0
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-[#27272A] text-[11px] font-medium text-zinc-500 dark:text-[#71717A]">
                <th className="py-3 px-5">{t.dashboard.tableCols.stretch}</th>
                <th className="py-3 px-4 text-right">{t.dashboard.tableCols.score}</th>
                <th className="py-3 px-4 text-right">{t.dashboard.tableCols.do}</th>
                <th className="py-3 px-4 text-right">{t.dashboard.tableCols.bod}</th>
                <th className="py-3 px-4 text-right">{t.dashboard.tableCols.ph}</th>
                <th className="py-3 px-4 text-right">{t.dashboard.tableCols.turbidity}</th>
                <th className="py-3 px-4 text-right">{t.dashboard.tableCols.sewer}</th>
                <th className="py-3 px-4 text-right">{t.dashboard.tableCols.reports}</th>
                <th className="py-3 px-5">{t.dashboard.tableCols.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-[#27272A] text-xs">
              {stretches.map((stretch) => {
                const isSelected = stretch.id === selectedZoneId;
                return (
                  <tr
                    key={stretch.id}
                    onClick={() => setSelectedZoneId(stretch.id)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-zinc-100/80 dark:bg-[#18181B]'
                        : 'hover:bg-zinc-50 dark:hover:bg-[#16161A]'
                    }`}
                  >
                    <td className="py-3 px-5">
                      <div className="font-medium text-zinc-900 dark:text-[#F4F4F5]">
                        {stretch.name}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-500 dark:text-[#71717A] tabular-nums">
                        {stretch.riverKm}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                      {stretch.liveScore}
                      <span className="text-zinc-400 dark:text-[#71717A] font-normal">
                        {' '}
                        / 100
                      </span>
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums ${
                        stretch.liveDoMgL < 5
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {stretch.liveDoMgL}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums ${
                        stretch.liveBodMgL > 3
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-zinc-900 dark:text-[#F4F4F5]'
                      }`}
                    >
                      {stretch.liveBodMgL}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-zinc-700 dark:text-[#D4D4D8]">
                      {stretch.ph}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-zinc-700 dark:text-[#D4D4D8]">
                      {stretch.liveTurbidityNtu}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-zinc-700 dark:text-[#D4D4D8]">
                      {stretch.sewerCoveragePct}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                      {stretch.activeReportCount}
                    </td>
                    <td className="py-3 px-5 whitespace-nowrap">
                      {renderRiskIndicator(stretch.effectiveRisk)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
