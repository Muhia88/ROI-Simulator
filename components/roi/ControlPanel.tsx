'use client';

import { useState } from 'react';
import { HelpCircle, RotateCcw } from 'lucide-react';
import {
  convertFromUsd,
  convertToUsd,
  CURRENCIES,
  CURRENCY_LIST,
  type CurrencyCode,
} from '@/lib/currency';
import {
  INDUSTRY_VERTICAL_LIST,
  INDUSTRY_VERTICALS,
  type IndustryVerticalId,
  type SimulatorInputs,
} from '@/lib/presets';
import { clampValue, INPUT_BOUNDS } from '@/lib/roiEngine';

interface ControlPanelProps {
  inputs: SimulatorInputs;
  onChange: (next: SimulatorInputs) => void;
  onReset: () => void;
}

interface MetricSliderFieldProps {
  id: string;
  label: string;
  tooltip: string;
  value: number;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  minLabel: string;
  maxLabel: string;
  onCommit: (nextValue: number) => void;
}

function MetricSliderField({
  id,
  label,
  tooltip,
  value,
  min,
  max,
  step,
  prefix,
  suffix,
  minLabel,
  maxLabel,
  onCommit,
}: MetricSliderFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);

  const displayedInputValue = draft !== null ? draft : String(value);

  const handleNumericChange = (raw: string) => {
    setDraft(raw);
    const parsed = Number(raw.replace(/,/g, ''));
    if (raw.trim() !== '' && Number.isFinite(parsed)) {
      const clamped = clampValue(parsed, min, max, value);
      onCommit(clamped);
    }
  };

  const handleNumericBlur = () => {
    if (draft !== null) {
      const parsed = Number(draft.replace(/,/g, ''));
      const clamped = clampValue(parsed, min, max, value);
      onCommit(clamped);
      setDraft(null);
    }
  };

  return (
    <div className="space-y-2.5 py-3.5 border-b border-slate-800/70 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="relative flex items-center gap-1.5 min-w-0 pt-1">
          <label htmlFor={id} className="text-xs sm:text-sm font-medium text-slate-200 leading-snug">
            {label}
          </label>
          <button
            type="button"
            aria-label={`More info about ${label}`}
            aria-expanded={tooltipOpen}
            onClick={() => setTooltipOpen((prev) => !prev)}
            onMouseEnter={() => setTooltipOpen(true)}
            onMouseLeave={() => setTooltipOpen(false)}
            onBlur={() => setTooltipOpen(false)}
            className="text-slate-500 hover:text-cyan-400 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded-full"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>

          {tooltipOpen && (
            <div
              role="tooltip"
              className="absolute left-0 top-7 z-30 w-64 rounded-lg border border-slate-700 bg-[#0F172A] p-2.5 text-xs leading-relaxed text-slate-300 shadow-xl"
            >
              {tooltip}
            </div>
          )}
        </div>

        <div className="flex items-center rounded-lg border border-slate-700/80 bg-[#060913] px-2.5 py-1.5 focus-within:border-cyan-500/80 shrink-0">
          {prefix && (
            <span className="font-mono text-xs text-slate-400 mr-1 select-none">{prefix}</span>
          )}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={displayedInputValue}
            onChange={(e) => handleNumericChange(e.target.value)}
            onBlur={handleNumericBlur}
            className="w-20 bg-transparent text-right font-mono text-xs sm:text-sm font-semibold text-slate-50 tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {suffix && (
            <span className="font-mono text-xs text-slate-400 ml-1 select-none">{suffix}</span>
          )}
        </div>
      </div>

      <input
        aria-label={`${label} slider`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          setDraft(null);
          onCommit(Number(e.target.value));
        }}
        className="roi-slider"
      />

      <div className="flex items-center justify-between font-mono text-[11px] text-slate-500 tabular-nums">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

export default function ControlPanel({ inputs, onChange, onReset }: ControlPanelProps) {
  const currencyCfg = CURRENCIES[inputs.currency];
  const currencyPrefix = inputs.currency === 'KES' ? 'KSh' : currencyCfg.symbol;
  const activeVertical = INDUSTRY_VERTICALS[inputs.vertical];

  // Dynamic currency-scaled bounds for Hourly Cost & Legacy Spend
  const hourlyMin = Math.round(convertFromUsd(INPUT_BOUNDS.hourlyCostUsd.min, inputs.currency));
  const hourlyMax = Math.round(convertFromUsd(INPUT_BOUNDS.hourlyCostUsd.max, inputs.currency));
  const hourlyDisplay = Math.round(convertFromUsd(inputs.hourlyCostUsd, inputs.currency));
  const hourlyStep = inputs.currency === 'KES' ? 100 : 1;

  const spendMin = Math.round(convertFromUsd(INPUT_BOUNDS.legacySpendUsd.min, inputs.currency));
  const spendMax = Math.round(convertFromUsd(INPUT_BOUNDS.legacySpendUsd.max, inputs.currency));
  const spendDisplay = Math.round(convertFromUsd(inputs.legacySpendUsd, inputs.currency));
  const spendStep = inputs.currency === 'KES' ? 100000 : 1000;

  const formatCompactBound = (val: number) => {
    const formatted = new Intl.NumberFormat(currencyCfg.locale, {
      maximumFractionDigits: 0,
    }).format(val);
    return inputs.currency === 'KES' ? `KSh ${formatted}` : `${currencyCfg.symbol}${formatted}`;
  };

  return (
    <section
      aria-label="Operational Inputs"
      className="rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-5 sm:p-6 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-slate-50">
            Operational Parameters
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Adjust sliders or type exact metrics — outputs update instantaneously.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#060913] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Currency Selector */}
      <div className="py-4 border-b border-slate-800/70">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-medium text-slate-300">Reporting Currency</span>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            1 USD = {currencyCfg.rate} {currencyCfg.code}
          </span>
        </div>
        <div
          role="group"
          aria-label="Select Currency"
          className="grid grid-cols-4 gap-1 rounded-lg bg-[#060913] p-1 border border-slate-800"
        >
          {CURRENCY_LIST.map((c) => {
            const active = inputs.currency === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => onChange({ ...inputs, currency: c.code as CurrencyCode })}
                className={`min-h-[38px] rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Industry Vertical Selector */}
      <div className="py-4 border-b border-slate-800/70 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="industry-vertical" className="text-xs sm:text-sm font-medium text-slate-200">
            Industry Vertical
          </label>
          <span className="font-mono text-xs text-cyan-400 tabular-nums">
            {activeVertical.frictionMultiplier.toFixed(2)}x friction factor
          </span>
        </div>
        <select
          id="industry-vertical"
          value={inputs.vertical}
          onChange={(e) =>
            onChange({ ...inputs, vertical: e.target.value as IndustryVerticalId })
          }
          className="w-full min-h-[42px] rounded-lg border border-slate-700/80 bg-[#060913] px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none cursor-pointer"
        >
          {INDUSTRY_VERTICAL_LIST.map((v) => (
            <option key={v.id} value={v.id} className="bg-[#0B1120] text-slate-100">
              {v.label} ({v.frictionMultiplier.toFixed(2)}x)
            </option>
          ))}
        </select>
        <p className="text-xs text-slate-400 leading-relaxed">{activeVertical.description}</p>
      </div>

      {/* Synchronized Sliders + Numeric Inputs */}
      <div>
        <MetricSliderField
          id="team-size"
          label="Operations Team Size"
          tooltip="Total headcount touching operational workflows, approvals, reporting, or manual data entry."
          value={inputs.teamSize}
          min={INPUT_BOUNDS.teamSize.min}
          max={INPUT_BOUNDS.teamSize.max}
          step={INPUT_BOUNDS.teamSize.step}
          suffix="staff"
          minLabel="5 staff"
          maxLabel="2,000 staff"
          onCommit={(val) => onChange({ ...inputs, teamSize: Math.round(val) })}
        />

        <MetricSliderField
          id="hourly-cost"
          label="Average Fully-Loaded Hourly Cost"
          tooltip="Base wage plus benefits, payroll taxes, and overhead per operational employee."
          value={hourlyDisplay}
          min={hourlyMin}
          max={hourlyMax}
          step={hourlyStep}
          prefix={currencyPrefix}
          suffix="/hr"
          minLabel={`${formatCompactBound(hourlyMin)}/hr`}
          maxLabel={`${formatCompactBound(hourlyMax)}/hr`}
          onCommit={(valInCurrency) => {
            const usdVal = clampValue(
              convertToUsd(valInCurrency, inputs.currency),
              INPUT_BOUNDS.hourlyCostUsd.min,
              INPUT_BOUNDS.hourlyCostUsd.max,
              inputs.hourlyCostUsd
            );
            onChange({ ...inputs, hourlyCostUsd: usdVal });
          }}
        />

        <MetricSliderField
          id="manual-hours"
          label="Manual Workflow & Handoff Hours / Week"
          tooltip="Weekly hours per employee spent copy-pasting between apps, chasing approvals, or fixing spreadsheet exports."
          value={inputs.manualHoursPerWeek}
          min={INPUT_BOUNDS.manualHoursPerWeek.min}
          max={INPUT_BOUNDS.manualHoursPerWeek.max}
          step={INPUT_BOUNDS.manualHoursPerWeek.step}
          suffix="hrs/wk"
          minLabel="1 hr/wk"
          maxLabel="25 hrs/wk"
          onCommit={(val) => onChange({ ...inputs, manualHoursPerWeek: val })}
        />

        <MetricSliderField
          id="legacy-tools"
          label="Disconnected Legacy Tools / Apps"
          tooltip="Distinct ERPs, spreadsheets, CRMs, ticketing systems, and scripts operating without unified real-time sync."
          value={inputs.numberOfTools}
          min={INPUT_BOUNDS.numberOfTools.min}
          max={INPUT_BOUNDS.numberOfTools.max}
          step={INPUT_BOUNDS.numberOfTools.step}
          suffix="tools"
          minLabel="2 tools"
          maxLabel="30 tools"
          onCommit={(val) => onChange({ ...inputs, numberOfTools: Math.round(val) })}
        />

        <MetricSliderField
          id="legacy-spend"
          label="Annual Legacy Software & Maintenance Spend"
          tooltip="Combined annual SaaS/legacy licenses, middleware connectors, IT support, and contractor maintenance."
          value={spendDisplay}
          min={spendMin}
          max={spendMax}
          step={spendStep}
          prefix={currencyPrefix}
          suffix="/yr"
          minLabel={formatCompactBound(spendMin)}
          maxLabel={formatCompactBound(spendMax)}
          onCommit={(valInCurrency) => {
            const usdVal = clampValue(
              convertToUsd(valInCurrency, inputs.currency),
              INPUT_BOUNDS.legacySpendUsd.min,
              INPUT_BOUNDS.legacySpendUsd.max,
              inputs.legacySpendUsd
            );
            onChange({ ...inputs, legacySpendUsd: usdVal });
          }}
        />

        <MetricSliderField
          id="error-rate"
          label="Manual Error & Rework Rate"
          tooltip="Estimated percentage of manual workflows requiring correction, re-entry, dispute resolution, or SLA remediation."
          value={inputs.errorRatePercent}
          min={INPUT_BOUNDS.errorRatePercent.min}
          max={INPUT_BOUNDS.errorRatePercent.max}
          step={INPUT_BOUNDS.errorRatePercent.step}
          suffix="%"
          minLabel="1%"
          maxLabel="25%"
          onCommit={(val) => onChange({ ...inputs, errorRatePercent: val })}
        />
      </div>
    </section>
  );
}
