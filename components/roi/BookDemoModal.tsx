'use client';

import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Mail, X } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import type { RoiCalculationResult } from '@/lib/roiEngine';

interface BookDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: RoiCalculationResult;
  shareUrl: string;
}

const BOTTLENECK_OPTIONS = [
  'Manual Cross-Team Handoffs',
  'Disconnected Legacy ERP / CRM Silos',
  'High Rework & Compliance Error Rate',
  'Scaling Ops Without Adding Headcount',
] as const;

const TIMELINE_OPTIONS = [
  'Immediate (Next 30 Days)',
  'This Quarter (60–90 Days)',
  'Planning / Budget Cycle',
] as const;

export default function BookDemoModal({
  isOpen,
  onClose,
  result,
  shareUrl,
}: BookDemoModalProps) {
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [bottleneck, setBottleneck] = useState<string>(BOTTLENECK_OPTIONS[0]);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[0]);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { currency } = result.inputs;
  const formattedNetSavings = formatCurrency(result.projectedThreeYearNetSavingsUsd, currency);
  const formattedInaction = formatCurrency(result.threeYearCostOfInactionUsd, currency);

  const briefingText = [
    `INFINIRA ARCHITECTURE DEMO BRIEFING`,
    `Company: ${companyName.trim()}`,
    `Work Email: ${workEmail.trim()}`,
    `Industry Vertical: ${result.industry.label} (${result.industry.frictionMultiplier.toFixed(2)}x friction factor)`,
    `Team Size: ${result.inputs.teamSize} staff | Legacy Tools: ${result.inputs.numberOfTools}`,
    `Primary Bottleneck: ${bottleneck}`,
    `Target Timeline: ${timeline}`,
    `--- ROI Simulator Snapshot ---`,
    `3-Year Cost of Inaction: ${formattedInaction}`,
    `3-Year Projected Net Savings: ${formattedNetSavings} (${result.threeYearNetRoiMultiple}x Net ROI)`,
    `Payback Period: ${result.paybackPeriodWeeks} Weeks`,
    `Annual Hours Reclaimed: ${result.annualHoursReclaimed.toLocaleString('en-US')} hrs/yr`,
    `Scenario Link: ${shareUrl}`,
  ].join('\n');

  const mailtoHref = `mailto:hello@infinira.org?subject=${encodeURIComponent(
    `Infinira Architecture Demo — ${companyName.trim() || 'Modernization Briefing'} (${formattedNetSavings} Projected 3-Yr Savings)`
  )}&body=${encodeURIComponent(briefingText)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = workEmail.trim();
    const trimmedCompany = companyName.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }
    if (!trimmedCompany) {
      setErrorMsg('Please enter your company name.');
      return;
    }

    setErrorMsg('');
    setSubmitted(true);
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(briefingText);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2500);
    } catch {
      setCopiedBrief(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-demo-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm print:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-[#1E293B] bg-[#0B1120] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="book-demo-title" className="font-display text-lg font-bold text-slate-50">
              {submitted ? 'Architecture Briefing Ready' : 'Book Your Architecture Demo'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Pre-qualified directly from your operational simulation.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Calculated Value Summary Banner */}
        <div className="mt-4 rounded-lg border border-cyan-500/30 bg-cyan-950/20 px-4 py-3 text-xs">
          <p className="text-cyan-300 font-medium">
            {result.industry.label} · {result.inputs.teamSize.toLocaleString('en-US')} Staff
          </p>
          <p className="mt-1 font-mono text-sm font-bold text-slate-50 tabular-nums">
            {formattedNetSavings} Projected 3-Yr Net Savings · {result.paybackPeriodWeeks} Wks Payback
          </p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="demo-work-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                Work Email
              </label>
              <input
                id="demo-work-email"
                type="email"
                required
                placeholder="alex@company.com"
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="demo-company-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                Company Name
              </label>
              <input
                id="demo-company-name"
                type="text"
                required
                placeholder="Acme Logistics Group"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="demo-bottleneck" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Primary Bottleneck
                </label>
                <select
                  id="demo-bottleneck"
                  value={bottleneck}
                  onChange={(e) => setBottleneck(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none cursor-pointer"
                >
                  {BOTTLENECK_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0B1120]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="demo-timeline" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Target Timeline
                </label>
                <select
                  id="demo-timeline"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none cursor-pointer"
                >
                  {TIMELINE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0B1120]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs text-rose-400">
                {errorMsg}
              </p>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[42px] rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:from-cyan-400 hover:to-indigo-400 transition-all cursor-pointer"
              >
                Generate Architecture Briefing
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-2.5 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <p>
                Your pre-qualified architecture brief for{' '}
                <strong className="text-slate-100">{companyName}</strong> is ready. Send it directly
                to Infinira Engineering or copy it for your leadership team.
              </p>
            </div>

            <pre className="max-h-52 overflow-y-auto rounded-lg border border-slate-800 bg-[#060913] p-3.5 font-mono text-[11px] leading-relaxed text-slate-300 whitespace-pre-wrap">
              {briefingText}
            </pre>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#060913] px-4 py-2 text-xs font-medium text-slate-100 hover:border-cyan-500/60 transition-colors cursor-pointer"
              >
                {copiedBrief ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span>Briefing Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-cyan-400" />
                    <span>Copy Briefing Summary</span>
                  </>
                )}
              </button>

              <a
                href={mailtoHref}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                <span>Email hello@infinira.org</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
