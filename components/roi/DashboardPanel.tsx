'use client';

import { useState, useSyncExternalStore } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  FileDown,
  Share2,
  TrendingUp,
} from 'lucide-react';
import { convertFromUsd, formatCurrency, type CurrencyCode } from '@/lib/currency';
import type { RoiCalculationResult } from '@/lib/roiEngine';

interface DashboardPanelProps {
  result: RoiCalculationResult;
  copiedLink: boolean;
  onCopyLink: () => void;
  onPrintPdf: () => void;
  onBookDemo: () => void;
}

type ChartMode = 'cumulative' | 'annual';

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
    payload?: {
      year: string;
      statusQuoDisplay: number;
      infiniraDisplay: number;
      statusQuoUsd: number;
      infiniraUsd: number;
      netSavingsUsd: number;
    };
  }>;
  currency: CurrencyCode;
  mode: ChartMode;
}

function ChartTooltip({ active, payload, currency, mode }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-[#1E293B] bg-[#0B1120]/95 p-3 shadow-2xl backdrop-blur-md">
      <p className="font-display text-xs font-semibold text-slate-200 mb-2">
        {point.year} ({mode === 'cumulative' ? 'Cumulative' : 'Annual'})
      </p>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-6">
          <span className="text-rose-400">Status Quo Escalation</span>
          <span className="font-mono font-semibold text-rose-300 tabular-nums">
            {formatCurrency(point.statusQuoUsd, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="text-cyan-400">Infinira Unified System</span>
          <span className="font-mono font-semibold text-cyan-300 tabular-nums">
            {formatCurrency(point.infiniraUsd, currency)}
          </span>
        </div>
        <div className="pt-1.5 mt-1.5 border-t border-slate-800 flex items-center justify-between gap-6">
          <span className="text-emerald-400 font-medium">Net Savings Delta</span>
          <span className="font-mono font-bold text-emerald-300 tabular-nums">
            {formatCurrency(point.netSavingsUsd, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPanel({
  result,
  copiedLink,
  onCopyLink,
  onPrintPdf,
  onBookDemo,
}: DashboardPanelProps) {
  const [chartMode, setChartMode] = useState<ChartMode>('cumulative');
  const isClient = useIsClient();
  const { currency } = result.inputs;

  const chartData = result.yearlyTrajectory.map((pt) => {
    const statusQuoUsd =
      chartMode === 'cumulative' ? pt.cumulativeStatusQuoUsd : pt.annualStatusQuoUsd;
    const infiniraUsd =
      chartMode === 'cumulative' ? pt.cumulativeInfiniraUsd : pt.annualInfiniraUsd;
    const netSavingsUsd =
      chartMode === 'cumulative' ? pt.cumulativeNetSavingsUsd : pt.annualNetSavingsUsd;

    return {
      year: pt.year,
      statusQuoDisplay: Math.round(convertFromUsd(statusQuoUsd, currency)),
      infiniraDisplay: Math.round(convertFromUsd(infiniraUsd, currency)),
      statusQuoUsd,
      infiniraUsd,
      netSavingsUsd,
    };
  });

  const formatYAxis = (valueInCurrency: number) => {
    const usdEquiv =
      valueInCurrency /
      (currency === 'USD' ? 1 : currency === 'EUR' ? 0.92 : currency === 'GBP' ? 0.79 : 129);
    return formatCurrency(usdEquiv, currency, { compact: true });
  };

  const netPositive = result.projectedThreeYearNetSavingsUsd >= 0;

  return (
    <div className="space-y-5">
      {/* 4 Hero KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* KPI 1: 3-Year Cost of Inaction */}
        <div className="rounded-xl border border-rose-500/35 bg-[#0B1120]/90 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-rose-300">3-Year Cost of Inaction</span>
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          </div>
          <p className="mt-2.5 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-rose-400 tabular-nums">
            {formatCurrency(result.threeYearCostOfInactionUsd, currency)}
          </p>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            +12%/yr complexity drag · {formatCurrency(result.effectiveAnnualStatusQuoCostUsd, currency)}/yr Year 1 bleed
          </p>
        </div>

        {/* KPI 2: 3-Year Projected Net Savings */}
        <div className="rounded-xl border border-emerald-500/35 bg-[#0B1120]/90 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-emerald-300">
              3-Year Projected Net Savings
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-400 shrink-0" />
          </div>
          <p
            className={`mt-2.5 font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${
              netPositive ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {formatCurrency(result.projectedThreeYearNetSavingsUsd, currency)}
          </p>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            <span className="font-semibold text-cyan-300">
              {result.threeYearNetRoiMultiple}x Net ROI
            </span>{' '}
            · Net of {formatCurrency(result.tier.threeYearInvestmentUsd, currency)} Infinira investment
          </p>
        </div>

        {/* KPI 3: Payback Period */}
        <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">Payback Period</span>
            <Clock className="h-4 w-4 text-cyan-400 shrink-0" />
          </div>
          <p className="mt-2.5 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-cyan-400 tabular-nums">
            {result.paybackPeriodWeeks} Weeks
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Rapid AI-native rollout vs. 18–24 mo legacy ERP projects
          </p>
        </div>

        {/* KPI 4: Annual Hours Reclaimed */}
        <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">Annual Hours Reclaimed</span>
            <span className="font-mono text-[11px] text-indigo-300 tabular-nums">72% automation</span>
          </div>
          <p className="mt-2.5 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 tabular-nums">
            {result.annualHoursReclaimed.toLocaleString('en-US')} hrs/yr
          </p>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            ≈ {result.fteEquivalentReclaimed} full-time operational capacity unlocked
          </p>
        </div>
      </div>

      {/* 3-Year Cumulative Cost Trajectory Chart */}
      <section
        aria-label="3-Year Cost Trajectory Chart"
        className="rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-5 sm:p-6 backdrop-blur-md"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-50">
              3-Year Cost Trajectory: Status Quo vs. Infinira
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Compounded operational friction against unified system cost including deployment & licensing.
            </p>
          </div>

          <div
            role="group"
            aria-label="Chart View Mode"
            className="inline-flex items-center rounded-lg border border-slate-800 bg-[#060913] p-1 self-start sm:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => setChartMode('cumulative')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                chartMode === 'cumulative'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Cumulative
            </button>
            <button
              type="button"
              onClick={() => setChartMode('annual')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                chartMode === 'annual'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Annual
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs mb-4">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-500" />
            <span>Status Quo Escalation</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-cyan-400" />
            <span>Infinira Unified System</span>
          </div>
        </div>

        <div className="h-[290px] sm:h-[320px] w-full">
          {isClient ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              {chartMode === 'cumulative' ? (
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="statusQuoGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="infiniraGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis
                    dataKey="year"
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                    axisLine={{ stroke: '#1E293B' }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748B"
                    tickFormatter={formatYAxis}
                    tick={{
                      fill: '#94A3B8',
                      fontSize: 11,
                      fontFamily: 'var(--font-jetbrains-mono)',
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={72}
                  />
                  <Tooltip content={<ChartTooltip currency={currency} mode={chartMode} />} />
                  <Area
                    type="monotone"
                    dataKey="statusQuoDisplay"
                    stroke="#F43F5E"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#statusQuoGrad)"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="infiniraDisplay"
                    stroke="#06B6D4"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#infiniraGrad)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              ) : (
                <BarChart data={chartData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis
                    dataKey="year"
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                    axisLine={{ stroke: '#1E293B' }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748B"
                    tickFormatter={formatYAxis}
                    tick={{
                      fill: '#94A3B8',
                      fontSize: 11,
                      fontFamily: 'var(--font-jetbrains-mono)',
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={72}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(30, 41, 59, 0.35)' }}
                    content={<ChartTooltip currency={currency} mode={chartMode} />}
                  />
                  <Bar
                    dataKey="statusQuoDisplay"
                    fill="#F43F5E"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={54}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="infiniraDisplay"
                    fill="#06B6D4"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={54}
                    isAnimationActive={false}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-lg border border-slate-800/60 bg-[#060913]/50" />
          )}
        </div>
      </section>

      {/* Annual Cost-Bleed Breakdown Bar */}
      <section
        aria-label="Annual Cost Bleed Breakdown"
        className="rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-5 sm:p-6 backdrop-blur-md"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h3 className="font-display text-sm sm:text-base font-semibold text-slate-50">
            Year 1 Cost-Bleed Breakdown
          </h3>
          <span className="font-mono text-xs text-slate-300 tabular-nums">
            Total: {formatCurrency(result.effectiveAnnualStatusQuoCostUsd, currency)} / yr
          </span>
        </div>

        <div
          aria-label="Proportional breakdown of annual operational waste"
          className="flex h-3.5 w-full overflow-hidden rounded-md bg-slate-900"
        >
          <div
            style={{ width: `${result.laborWasteSharePct}%` }}
            className="bg-rose-500 transition-all duration-200"
            title={`Manual Labor Waste: ${result.laborWasteSharePct}%`}
          />
          <div
            style={{ width: `${result.reworkSharePct}%` }}
            className="bg-amber-500 transition-all duration-200"
            title={`Rework & Errors: ${result.reworkSharePct}%`}
          />
          <div
            style={{ width: `${result.legacyBloatSharePct}%` }}
            className="bg-indigo-500 transition-all duration-200"
            title={`Legacy Tool Bloat: ${result.legacyBloatSharePct}%`}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-500 shrink-0" />
              <span>Manual Labor Waste</span>
            </div>
            <p className="font-mono text-sm font-semibold text-slate-50 tabular-nums">
              {formatCurrency(result.annualManualLaborWasteUsd, currency)}{' '}
              <span className="text-xs font-normal text-slate-400">
                ({result.laborWasteSharePct}%)
              </span>
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-500 shrink-0" />
              <span>Rework & Errors</span>
            </div>
            <p className="font-mono text-sm font-semibold text-slate-50 tabular-nums">
              {formatCurrency(result.annualErrorReworkPenaltyUsd, currency)}{' '}
              <span className="text-xs font-normal text-slate-400">
                ({result.reworkSharePct}%)
              </span>
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-indigo-500 shrink-0" />
              <span>Legacy Tool Bloat</span>
            </div>
            <p className="font-mono text-sm font-semibold text-slate-50 tabular-nums">
              {formatCurrency(result.annualLegacyBloatTaxUsd, currency)}{' '}
              <span className="text-xs font-normal text-slate-400">
                ({result.legacyBloatSharePct}%)
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Conversion & Viral Action Bar */}
      <section
        aria-label="Export and Demo Actions"
        className="rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-5 backdrop-blur-md space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
          <span>
            Applied Model: <strong className="text-slate-200">{result.tier.name}</strong>
          </span>
          <span className="font-mono tabular-nums">
            Deployment {formatCurrency(result.tier.deploymentFeeUsd, currency)} · Platform{' '}
            {formatCurrency(result.tier.annualPlatformFeeUsd, currency)}/yr
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#060913] px-4 py-2.5 text-xs font-medium text-slate-100 hover:border-cyan-500/60 hover:text-cyan-300 transition-colors whitespace-nowrap cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Scenario Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4 text-cyan-400 shrink-0" />
                <span>Copy Shareable Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#060913] px-4 py-2.5 text-xs font-medium text-slate-100 hover:border-indigo-400/60 hover:text-indigo-300 transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileDown className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>Download Board PDF</span>
          </button>

          <button
            type="button"
            onClick={onBookDemo}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:from-cyan-400 hover:to-indigo-400 transition-all whitespace-nowrap cursor-pointer"
          >
            <span>Book Architecture Demo</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>

        <p className="text-[11px] leading-relaxed text-slate-500">
          Methodology: Conservative 72% automation of manual workflow & rework waste, 40% consolidation of disconnected legacy tool bloat, and 12% compounded annual operational drag.
        </p>
      </section>
    </div>
  );
}
