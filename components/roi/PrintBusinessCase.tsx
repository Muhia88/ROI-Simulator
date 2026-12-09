'use client';

import { useSyncExternalStore } from 'react';
import { formatCurrency } from '@/lib/currency';
import type { RoiCalculationResult } from '@/lib/roiEngine';

interface PrintBusinessCaseProps {
  result: RoiCalculationResult;
}

const emptySubscribe = () => () => {};

function getFormattedClientDate(): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}

export default function PrintBusinessCase({ result }: PrintBusinessCaseProps) {
  const { inputs, industry, tier } = result;
  const { currency } = inputs;

  const generatedDate = useSyncExternalStore(
    emptySubscribe,
    getFormattedClientDate,
    () => ''
  );

  return (
    <article
      aria-label="Printable Board Business Case"
      className="hidden print:block bg-white text-slate-900 font-sans"
    >
      {/* Header */}
      <header className="flex items-start justify-between border-b-2 border-slate-900 pb-4 mb-5">
        <div>
          <p className="text-xs font-bold tracking-widest text-cyan-700 uppercase">INFINIRA</p>
          <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
            Infinira System Modernization Business Case
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            The Infinite Era — Digitalizing Systems. Innervating Worlds.
          </p>
        </div>

        <div className="text-right text-xs text-slate-600 space-y-0.5">
          {generatedDate && <p className="font-semibold text-slate-900">{generatedDate}</p>}
          <p>Industry: {industry.label}</p>
          <p>
            Currency: {currency} · Friction Factor: {industry.frictionMultiplier.toFixed(2)}x
          </p>
          <p>infinira.org · hello@infinira.org</p>
        </div>
      </header>

      {/* Executive KPI Summary */}
      <section className="mb-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
          Executive Financial Summary
        </h2>
        <div className="grid grid-cols-5 gap-2.5">
          <div className="border border-slate-300 rounded p-2.5 bg-slate-50">
            <p className="text-[10px] font-medium text-slate-600">3-Yr Cost of Inaction</p>
            <p className="font-mono text-sm font-bold text-rose-700 tabular-nums mt-1">
              {formatCurrency(result.threeYearCostOfInactionUsd, currency)}
            </p>
          </div>
          <div className="border border-slate-300 rounded p-2.5 bg-slate-50">
            <p className="text-[10px] font-medium text-slate-600">3-Yr Projected Net Savings</p>
            <p className="font-mono text-sm font-bold text-emerald-700 tabular-nums mt-1">
              {formatCurrency(result.projectedThreeYearNetSavingsUsd, currency)}
            </p>
          </div>
          <div className="border border-slate-300 rounded p-2.5 bg-slate-50">
            <p className="text-[10px] font-medium text-slate-600">Payback Period</p>
            <p className="font-mono text-sm font-bold text-slate-900 tabular-nums mt-1">
              {result.paybackPeriodWeeks} Weeks
            </p>
          </div>
          <div className="border border-slate-300 rounded p-2.5 bg-slate-50">
            <p className="text-[10px] font-medium text-slate-600">3-Yr Net ROI Multiple</p>
            <p className="font-mono text-sm font-bold text-slate-900 tabular-nums mt-1">
              {result.threeYearNetRoiMultiple}x
            </p>
          </div>
          <div className="border border-slate-300 rounded p-2.5 bg-slate-50">
            <p className="text-[10px] font-medium text-slate-600">Annual Hours Reclaimed</p>
            <p className="font-mono text-sm font-bold text-slate-900 tabular-nums mt-1">
              {result.annualHoursReclaimed.toLocaleString('en-US')} hrs
            </p>
          </div>
        </div>
      </section>

      {/* Prospect Operational Inputs */}
      <section className="mb-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
          Configured Operational Baseline
        </h2>
        <div className="grid grid-cols-2 gap-x-6 border border-slate-300 rounded p-3 text-xs">
          <div className="space-y-1.5">
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Industry Vertical</span>
              <span className="font-semibold text-slate-900">{industry.label}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Operations Team Size</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {inputs.teamSize.toLocaleString('en-US')} staff
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Fully-Loaded Hourly Cost</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatCurrency(inputs.hourlyCostUsd, currency)}/hr
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Manual Handoff Hours / Week</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {inputs.manualHoursPerWeek} hrs/person
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Disconnected Legacy Tools</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {inputs.numberOfTools} applications
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Annual Legacy Software Spend</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatCurrency(inputs.legacySpendUsd, currency)}/yr
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Manual Error & Rework Rate</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {inputs.errorRatePercent}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Infinira Deployment Tier</span>
              <span className="font-semibold text-slate-900">{tier.name}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Year Financial Impact Table */}
      <section className="mb-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
          3-Year Financial Comparison
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100 text-left text-slate-800">
              <th className="border border-slate-300 px-3 py-2 font-semibold">Period</th>
              <th className="border border-slate-300 px-3 py-2 font-semibold text-right">
                Status Quo Escalation
              </th>
              <th className="border border-slate-300 px-3 py-2 font-semibold text-right">
                Infinira Unified System
              </th>
              <th className="border border-slate-300 px-3 py-2 font-semibold text-right">
                Net Savings Delta
              </th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {result.yearlyTrajectory.map((row) => (
              <tr key={row.year}>
                <td className="border border-slate-300 px-3 py-2 font-sans font-medium text-slate-900">
                  {row.year}
                </td>
                <td className="border border-slate-300 px-3 py-2 text-right text-rose-700">
                  {formatCurrency(row.annualStatusQuoUsd, currency)}
                </td>
                <td className="border border-slate-300 px-3 py-2 text-right text-slate-800">
                  {formatCurrency(row.annualInfiniraUsd, currency)}
                </td>
                <td className="border border-slate-300 px-3 py-2 text-right font-semibold text-emerald-700">
                  {formatCurrency(row.annualNetSavingsUsd, currency)}
                </td>
              </tr>
            ))}
            <tr className="bg-slate-100 font-bold">
              <td className="border border-slate-300 px-3 py-2 font-sans text-slate-900">
                3-Year Cumulative Total
              </td>
              <td className="border border-slate-300 px-3 py-2 text-right text-rose-800">
                {formatCurrency(result.threeYearCostOfInactionUsd, currency)}
              </td>
              <td className="border border-slate-300 px-3 py-2 text-right text-slate-900">
                {formatCurrency(result.threeYearInfiniraTotalCostUsd, currency)}
              </td>
              <td className="border border-slate-300 px-3 py-2 text-right text-emerald-800">
                {formatCurrency(result.projectedThreeYearNetSavingsUsd, currency)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Cost Bleed & Methodology */}
      <section className="grid grid-cols-2 gap-4 border-t border-slate-300 pt-4 text-[11px] leading-relaxed text-slate-700">
        <div>
          <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[10px] mb-1">
            Year 1 Cost-Bleed Composition
          </h3>
          <ul className="space-y-1 font-mono tabular-nums">
            <li>
              Manual Labor Waste: {formatCurrency(result.annualManualLaborWasteUsd, currency)} (
              {result.laborWasteSharePct}%)
            </li>
            <li>
              Error & Rework Penalty: {formatCurrency(result.annualErrorReworkPenaltyUsd, currency)}{' '}
              ({result.reworkSharePct}%)
            </li>
            <li>
              Legacy Integration & Bloat:{' '}
              {formatCurrency(result.annualLegacyBloatTaxUsd, currency)} (
              {result.legacyBloatSharePct}%)
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[10px] mb-1">
            Methodology & Investment Assumptions
          </h3>
          <p>
            Models 12% compounded annual operational complexity drag under status quo, 72%
            elimination of manual labor & rework waste, and 40% consolidation of legacy tool
            integration bloat. Net savings deduct {formatCurrency(tier.deploymentFeeUsd, currency)}{' '}
            Year-1 deployment and {formatCurrency(tier.annualPlatformFeeUsd, currency)}/yr platform
            investment ({formatCurrency(tier.threeYearInvestmentUsd, currency)} 3-year total).
          </p>
        </div>
      </section>

      <footer className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
        <span>Prepared via Infinira ROI Simulator · https://infinira.org/roi-simulator</span>
        <span>Architecture & Modernization Inquiries: hello@infinira.org</span>
      </footer>
    </article>
  );
}
