import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { JABALPUR_DRAINS } from '../data/narmadaData';
import { Translations } from '../i18n/translations';
import { DrainSource, RiskLevel } from '../types/narmada';

interface DrainSourcesViewProps {
  onReportDrainZone: (zoneId: string) => void;
  t: Translations;
}

type RiskFilter = 'All' | RiskLevel;

export const DrainSourcesView: React.FC<DrainSourcesViewProps> = ({
  onReportDrainZone,
  t,
}) => {
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDrainId, setSelectedDrainId] = useState<string>(
    JABALPUR_DRAINS[0].id,
  );

  const filteredDrains = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JABALPUR_DRAINS.filter((drain) => {
      const matchesRisk = riskFilter === 'All' || drain.riskLevel === riskFilter;
      const matchesSearch =
        !q ||
        drain.name.toLowerCase().includes(q) ||
        drain.zoneName.toLowerCase().includes(q) ||
        drain.wardArea.toLowerCase().includes(q) ||
        drain.primaryContaminant.toLowerCase().includes(q);
      return matchesRisk && matchesSearch;
    });
  }, [riskFilter, searchQuery]);

  const totalFlowMld = JABALPUR_DRAINS.reduce((acc, d) => acc + d.flowMld, 0).toFixed(1);
  const highRiskCount = JABALPUR_DRAINS.filter(
    (d) => d.riskLevel === 'High Untreated Risk',
  ).length;
  const sewerGapCount = JABALPUR_DRAINS.filter(
    (d) => d.sewerConnection !== 'Diverted to STP',
  ).length;

  const selectedDrain: DrainSource =
    filteredDrains.find((d) => d.id === selectedDrainId) ??
    filteredDrains[0] ??
    JABALPUR_DRAINS[0];

  const getTranslatedRisk = (risk: RiskLevel) => {
    if (risk === 'High Untreated Risk') return t.riskLabels.high;
    if (risk === 'Moderate') return t.riskLabels.moderate;
    return t.riskLabels.monitored;
  };

  const renderRiskLabel = (risk: RiskLevel) => {
    if (risk === 'High Untreated Risk') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>{getTranslatedRisk(risk)}</span>
        </span>
      );
    }
    if (risk === 'Moderate') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{getTranslatedRisk(risk)}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{getTranslatedRisk(risk)}</span>
      </span>
    );
  };

  const filterOptions: Array<{ value: RiskFilter; label: string }> = [
    { value: 'All', label: t.drains.allSources },
    { value: 'High Untreated Risk', label: t.riskLabels.high },
    { value: 'Moderate', label: t.riskLabels.moderate },
    { value: 'Monitored', label: t.riskLabels.monitored },
  ];

  return (
    <div className="space-y-6">
      {/* Top summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
            {t.drains.mappedOutfalls}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
            {JABALPUR_DRAINS.length}
            <span className="text-xs font-normal text-zinc-500 dark:text-[#71717A] ml-2">
              {totalFlowMld} MLD
            </span>
          </p>
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
            {t.drains.highRiskPoints}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-red-600 dark:text-red-400">
            {highRiskCount}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
            {t.drains.openSewerGaps}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {sewerGapCount}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 transition-colors">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg">
          {filterOptions.map((option) => {
            const active = riskFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setRiskFilter(option.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] border border-zinc-200 dark:border-[#27272A] shadow-xs'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-[#F4F4F5] border border-transparent'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-zinc-400 dark:text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.drains.searchPlaceholder}
            aria-label="Filter drain sources"
            className="w-full pl-9 pr-3 py-2 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] placeholder-zinc-400 dark:placeholder-[#71717A] focus:outline-none focus:border-emerald-600 dark:focus:border-[#10B981]"
          />
        </div>
      </div>

      {/* Main Table + Detail Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl overflow-hidden transition-colors">
          {filteredDrains.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-zinc-900 dark:text-[#F4F4F5]">
                {t.drains.noMatches}
              </p>
              <button
                type="button"
                onClick={() => {
                  setRiskFilter('All');
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#18181B] dark:hover:bg-[#27272A] text-zinc-900 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors cursor-pointer"
              >
                {t.drains.resetFilters}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-[#27272A] text-[11px] font-medium text-zinc-500 dark:text-[#71717A]">
                    <th className="py-3 px-5">{t.drains.cols.drain}</th>
                    <th className="py-3 px-4">{t.drains.cols.confluence}</th>
                    <th className="py-3 px-4 text-right">{t.drains.cols.flow}</th>
                    <th className="py-3 px-4">{t.drains.cols.sewerStatus}</th>
                    <th className="py-3 px-4 text-right">{t.drains.cols.cod}</th>
                    <th className="py-3 px-5">{t.drains.cols.risk}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-[#27272A] text-xs">
                  {filteredDrains.map((drain) => {
                    const isSelected = drain.id === selectedDrain.id;
                    return (
                      <tr
                        key={drain.id}
                        onClick={() => setSelectedDrainId(drain.id)}
                        className={`transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-100/80 dark:bg-[#18181B]'
                            : 'hover:bg-zinc-50 dark:hover:bg-[#16161A]'
                        }`}
                      >
                        <td className="py-3.5 px-5">
                          <div className="font-medium text-zinc-900 dark:text-[#F4F4F5]">
                            {drain.name}
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-[#71717A] mt-0.5">
                            {drain.wardArea}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-zinc-700 dark:text-[#D4D4D8] whitespace-nowrap">
                          {drain.zoneName}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                          {drain.flowMld.toFixed(1)}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-700 dark:text-[#D4D4D8] whitespace-nowrap">
                          {drain.sewerConnection}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-zinc-700 dark:text-[#D4D4D8]">
                          {drain.codMgL}
                        </td>
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          {renderRiskLabel(drain.riskLevel)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Drain Detail Card */}
        <div className="xl:col-span-4 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 flex flex-col justify-between transition-colors">
          <div>
            <div className="pb-3 border-b border-zinc-200 dark:border-[#27272A]">
              <p className="text-xs font-mono text-teal-600 dark:text-[#14B8A6]">
                {selectedDrain.wardArea} · {selectedDrain.lastInspected}
              </p>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5] mt-1">
                {selectedDrain.name}
              </h3>
            </div>

            <div className="mt-3">{renderRiskLabel(selectedDrain.riskLevel)}</div>

            <dl className="mt-4 space-y-3 text-xs border-t border-b border-zinc-200 dark:border-[#27272A] py-4">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500 dark:text-[#71717A]">
                  {t.drains.detailConfluence}
                </dt>
                <dd className="text-zinc-900 dark:text-[#F4F4F5] font-medium text-right">
                  {selectedDrain.zoneName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500 dark:text-[#71717A]">
                  {t.drains.detailDischarge}
                </dt>
                <dd className="text-zinc-900 dark:text-[#F4F4F5] font-mono tabular-nums">
                  {selectedDrain.flowMld.toFixed(1)} MLD
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500 dark:text-[#71717A]">
                  {t.drains.detailConnection}
                </dt>
                <dd className="text-zinc-900 dark:text-[#F4F4F5]">
                  {selectedDrain.sewerConnection}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500 dark:text-[#71717A]">
                  {t.drains.detailStp}
                </dt>
                <dd className="text-emerald-600 dark:text-[#10B981] font-medium text-right">
                  {selectedDrain.stpTarget}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500 dark:text-[#71717A]">
                  {t.drains.detailCod}
                </dt>
                <dd className="text-zinc-900 dark:text-[#F4F4F5] font-mono tabular-nums">
                  {selectedDrain.codMgL} mg/L
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <p className="text-zinc-500 dark:text-[#71717A]">
                  {t.drains.detailContaminant}
                </p>
                <p className="text-zinc-900 dark:text-[#F4F4F5] mt-1 leading-relaxed">
                  {selectedDrain.primaryContaminant}
                </p>
              </div>
              <div>
                <p className="text-zinc-500 dark:text-[#71717A]">
                  {t.drains.detailMitigation}
                </p>
                <p className="text-zinc-700 dark:text-[#D4D4D8] mt-1 leading-relaxed">
                  {selectedDrain.mitigationNote}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onReportDrainZone(selectedDrain.zoneId)}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] rounded-lg transition-colors cursor-pointer"
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>{t.drains.logHereBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
