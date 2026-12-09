'use client';

import { Suspense, useMemo, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Check } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ControlPanel from '@/components/roi/ControlPanel';
import DashboardPanel from '@/components/roi/DashboardPanel';
import PrintBusinessCase from '@/components/roi/PrintBusinessCase';
import BookDemoModal from '@/components/roi/BookDemoModal';
import { formatCurrency } from '@/lib/currency';
import {
  DEFAULT_SIMULATOR_INPUTS,
  SCENARIO_PRESETS,
  type ScenarioPreset,
  type SimulatorInputs,
} from '@/lib/presets';
import {
  calculateRoi,
  matchActivePreset,
  parseInputsFromSearchParams,
  serializeInputsToQuery,
} from '@/lib/roiEngine';

function RoiSimulatorContent() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [inputs, setInputs] = useState<SimulatorInputs>(() =>
    parseInputsFromSearchParams(searchParams)
  );
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const result = useMemo(() => calculateRoi(inputs), [inputs]);
  const activePreset = useMemo(() => matchActivePreset(inputs), [inputs]);

  const syncUrl = (nextInputs: SimulatorInputs) => {
    if (typeof window !== 'undefined') {
      const query = serializeInputsToQuery(nextInputs);
      const targetPath = pathname || '/roi-simulator';
      window.history.replaceState(null, '', `${targetPath}?${query}`);
    }
  };

  const handleInputsChange = (nextInputs: SimulatorInputs) => {
    setInputs(nextInputs);
    syncUrl(nextInputs);
  };

  const handleApplyPreset = (preset: ScenarioPreset) => {
    const nextInputs: SimulatorInputs = {
      ...preset.inputs,
      currency: inputs.currency,
    };
    handleInputsChange(nextInputs);
  };

  const handleReset = () => {
    handleInputsChange({
      ...DEFAULT_SIMULATOR_INPUTS,
      currency: inputs.currency,
    });
  };

  const getShareUrl = (): string => {
    const query = serializeInputsToQuery(inputs);
    if (typeof window !== 'undefined') {
      const targetPath = pathname || '/roi-simulator';
      return `${window.location.origin}${targetPath}?${query}`;
    }
    return `https://infinira.org/roi-simulator?${query}`;
  };

  const handleCopyLink = async () => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 3000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onBookDemo={() => setDemoModalOpen(true)} />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-24 lg:pb-14 print:hidden">
        {/* Hero Header + One-Click LinkedIn Presets */}
        <section className="mb-8 space-y-5">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-medium text-cyan-400">
              Infinira Modernization Assessment <span aria-hidden="true">·</span> The Infinite Era
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 text-balance">
              Quantify the 3-Year Cost of Legacy Friction
            </h1>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Measure manual handoff waste, operational rework, and disconnected tool bloat in under
              60 seconds—then export a board-ready modernization business case.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-medium text-slate-400 mr-1">Quick Scenarios:</span>
            {SCENARIO_PRESETS.map((preset) => {
              const isSelected = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/50'
                      : 'bg-[#0B1120] text-slate-300 border border-[#1E293B] hover:border-slate-600 hover:text-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            {activePreset === 'custom' && (
              <span className="text-xs text-indigo-300 font-medium pl-1">
                · Custom Scenario Active
              </span>
            )}
          </div>
        </section>

        {/* 12-Column Enterprise Command Center Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <ControlPanel
              inputs={inputs}
              onChange={handleInputsChange}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-7">
            <DashboardPanel
              result={result}
              copiedLink={copiedLink}
              onCopyLink={handleCopyLink}
              onPrintPdf={handlePrintPdf}
              onBookDemo={() => setDemoModalOpen(true)}
            />
          </div>
        </div>
      </main>

      <Footer />

      {/* Compact Sticky Mobile Summary Bar (<= 15% viewport cap) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-800 bg-[#060913]/95 backdrop-blur-md px-4 py-2.5 flex items-center justify-between gap-3 print:hidden">
        <div className="min-w-0">
          <p className="text-[11px] text-slate-400 leading-none">3-Yr Projected Net Savings</p>
          <p className="font-mono text-sm font-bold text-emerald-400 tabular-nums mt-1 truncate">
            {formatCurrency(result.projectedThreeYearNetSavingsUsd, inputs.currency)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDemoModalOpen(true)}
          className="min-h-[40px] rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Book Demo
        </button>
      </div>

      {/* Share Link Copied Toast */}
      {copiedLink && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 lg:bottom-6 right-4 sm:right-6 z-40 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-[#0B1120] px-4 py-3 text-xs font-medium text-emerald-300 shadow-2xl print:hidden"
        >
          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>Scenario link copied — ready to paste into LinkedIn DM</span>
        </div>
      )}

      {/* Printable 1-Page Executive Business Case */}
      <PrintBusinessCase result={result} />

      {/* Context-Aware Demo Modal */}
      <BookDemoModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        result={result}
        shareUrl={getShareUrl()}
      />
    </div>
  );
}

export default function RoiSimulator() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#060913] text-slate-400 flex items-center justify-center text-sm">
          Loading Infinira ROI Simulator...
        </div>
      }
    >
      <RoiSimulatorContent />
    </Suspense>
  );
}
