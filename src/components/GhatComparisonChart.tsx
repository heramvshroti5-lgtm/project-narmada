import React, { useState } from 'react';
import { Translations } from '../i18n/translations';
import { ComputedGhatStretch } from '../types/narmada';

export type ChartMetricKey = 'liveScore' | 'liveBodMgL' | 'liveDoMgL' | 'liveTurbidityNtu';

interface MetricConfig {
  key: ChartMetricKey;
  unit: string;
  maxValue: number;
  safeThreshold: number;
  safeLabel: string;
  higherIsBetter: boolean;
}

const METRIC_CONFIGS: MetricConfig[] = [
  {
    key: 'liveScore',
    unit: '/ 100',
    maxValue: 100,
    safeThreshold: 70,
    safeLabel: 'Target >= 70',
    higherIsBetter: true,
  },
  {
    key: 'liveBodMgL',
    unit: 'mg/L',
    maxValue: 10,
    safeThreshold: 3,
    safeLabel: 'CPCB <= 3.0 mg/L',
    higherIsBetter: false,
  },
  {
    key: 'liveDoMgL',
    unit: 'mg/L',
    maxValue: 10,
    safeThreshold: 5,
    safeLabel: 'CPCB >= 5.0 mg/L',
    higherIsBetter: true,
  },
  {
    key: 'liveTurbidityNtu',
    unit: 'NTU',
    maxValue: 35,
    safeThreshold: 15,
    safeLabel: 'Clear <= 15 NTU',
    higherIsBetter: false,
  },
];

interface GhatComparisonChartProps {
  stretches: ComputedGhatStretch[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  t: Translations;
  isDark: boolean;
}

export const GhatComparisonChart: React.FC<GhatComparisonChartProps> = ({
  stretches,
  selectedZoneId,
  onSelectZone,
  t,
  isDark,
}) => {
  const [activeMetric, setActiveMetric] = useState<ChartMetricKey>('liveScore');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const config = METRIC_CONFIGS.find((m) => m.key === activeMetric) ?? METRIC_CONFIGS[0];

  const svgWidth = 680;
  const svgHeight = 264;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 42;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Number((config.maxValue * ratio).toFixed(config.maxValue <= 10 ? 1 : 0)),
    y: padTop + plotHeight * (1 - ratio),
  }));

  const thresholdRatio = Math.min(1, config.safeThreshold / config.maxValue);
  const thresholdY = padTop + plotHeight * (1 - thresholdRatio);

  const barSlotWidth = plotWidth / stretches.length;
  const barWidth = Math.min(54, barSlotWidth * 0.52);

  const getBarColor = (value: number) => {
    if (config.key === 'liveScore') {
      if (value >= 75) return '#10B981';
      if (value >= 58) return '#F59E0B';
      return '#EF4444';
    }
    if (config.higherIsBetter) {
      if (value >= config.safeThreshold + 1.2) return '#10B981';
      if (value >= config.safeThreshold) return '#14B8A6';
      return '#EF4444';
    }
    if (value <= config.safeThreshold) return '#10B981';
    if (value <= config.safeThreshold * 1.5) return '#F59E0B';
    return '#EF4444';
  };

  const activeInspect =
    stretches.find((s) => s.id === (hoveredId ?? selectedZoneId)) ?? stretches[0];

  const gridStroke = isDark ? '#27272A' : '#E4E4E7';
  const tickTextFill = isDark ? '#71717A' : '#71717A';
  const labelTextFill = isDark ? '#F4F4F5' : '#18181B';
  const mutedLabelFill = isDark ? '#A1A1AA' : '#52525B';
  const highlightFill = isDark ? '#27272A' : '#E4E4E7';

  return (
    <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 flex flex-col justify-between h-full transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-[#27272A]">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5] tracking-tight">
            {t.dashboard.chartTitle}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-0.5">
            {t.dashboard.chartSubtitle}
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-zinc-100 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg self-start sm:self-auto"
          role="tablist"
          aria-label="Select water quality metric"
        >
          {METRIC_CONFIGS.map((metric) => {
            const isActive = metric.key === activeMetric;
            return (
              <button
                key={metric.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveMetric(metric.key)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] border border-zinc-200 dark:border-[#27272A] shadow-xs'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-[#F4F4F5] border border-transparent'
                }`}
              >
                {t.dashboard.metrics[metric.key]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto min-w-[480px] select-none"
          role="img"
          aria-label={t.dashboard.chartTitle}
        >
          {yTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={padLeft}
                x2={svgWidth - padRight}
                y1={tick.y}
                y2={tick.y}
                stroke={gridStroke}
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                fill={tickTextFill}
                className="text-[10px] font-mono tabular-nums"
              >
                {tick.value}
              </text>
            </g>
          ))}

          <line
            x1={padLeft}
            x2={svgWidth - padRight}
            y1={thresholdY}
            y2={thresholdY}
            stroke="#0D9488"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            opacity="0.85"
          />
          <text
            x={svgWidth - padRight}
            y={thresholdY - 6}
            textAnchor="end"
            fill="#0D9488"
            className="text-[10px] font-mono tabular-nums"
          >
            {config.safeLabel}
          </text>

          {stretches.map((stretch, index) => {
            const rawVal = stretch[config.key];
            const clampedRatio = Math.min(1, Math.max(0.04, rawVal / config.maxValue));
            const barHeight = clampedRatio * plotHeight;
            const centerX = padLeft + barSlotWidth * index + barSlotWidth / 2;
            const barX = centerX - barWidth / 2;
            const barY = padTop + plotHeight - barHeight;
            const isSelected = stretch.id === selectedZoneId;
            const isHovered = stretch.id === hoveredId;
            const fillColor = getBarColor(rawVal);

            return (
              <g
                key={stretch.id}
                onClick={() => onSelectZone(stretch.id)}
                onMouseEnter={() => setHoveredId(stretch.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                {(isSelected || isHovered) && (
                  <rect
                    x={centerX - barWidth / 2 - 6}
                    y={padTop - 4}
                    width={barWidth + 12}
                    height={plotHeight + 8}
                    rx={6}
                    fill={highlightFill}
                    opacity={isSelected ? 0.55 : 0.35}
                  />
                )}

                <rect
                  x={barX}
                  y={barY}
                  width={barWidth}
                  height={barHeight}
                  rx={4}
                  fill={fillColor}
                  opacity={isSelected || isHovered ? 1 : 0.86}
                  className="transition-opacity duration-150"
                />

                <text
                  x={centerX}
                  y={barY - 6}
                  textAnchor="middle"
                  fill={labelTextFill}
                  className="text-[11px] font-mono font-medium tabular-nums"
                >
                  {rawVal}
                </text>

                <text
                  x={centerX}
                  y={svgHeight - 16}
                  textAnchor="middle"
                  fill={isSelected ? labelTextFill : mutedLabelFill}
                  className="text-[11px] font-medium"
                >
                  {stretch.shortName}
                </text>
                <text
                  x={centerX}
                  y={svgHeight - 3}
                  textAnchor="middle"
                  fill={tickTextFill}
                  className="text-[9.5px] font-mono tabular-nums"
                >
                  {stretch.riverKm}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-[#27272A] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-zinc-600 dark:text-[#A1A1AA]">
          <span className="text-zinc-900 dark:text-[#F4F4F5] font-medium">
            {activeInspect.name}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {t.dashboard.metrics[config.key]}: {activeInspect[config.key]} {config.unit}
          </span>
        </div>
        <div className="flex items-center gap-4 text-zinc-500 dark:text-[#71717A] font-mono tabular-nums">
          <span>Optimal: Emerald</span>
          <span>Watch: Amber</span>
          <span>Stress: Red</span>
        </div>
      </div>
    </div>
  );
};
