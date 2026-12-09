import type { CurrencyCode } from './currency';

export type IndustryVerticalId = 'logistics' | 'financial' | 'healthcare' | 'retail' | 'saas';

export interface IndustryVertical {
  id: IndustryVerticalId;
  label: string;
  frictionMultiplier: number;
  description: string;
}

export const INDUSTRY_VERTICALS: Record<IndustryVerticalId, IndustryVertical> = {
  logistics: {
    id: 'logistics',
    label: 'Logistics & Supply Chain',
    frictionMultiplier: 1.15,
    description:
      'Multi-node dispatch, customs clearance, and warehouse inventory reconciliation overhead.',
  },
  financial: {
    id: 'financial',
    label: 'Financial Services',
    frictionMultiplier: 1.22,
    description:
      'Strict audit trails, manual compliance checks, and cross-ledger reconciliation drag.',
  },
  healthcare: {
    id: 'healthcare',
    label: 'Healthcare Ops',
    frictionMultiplier: 1.18,
    description:
      'EHR fragmentation, patient intake duplication, and claims exception rework.',
  },
  retail: {
    id: 'retail',
    label: 'Multi-Branch Retail',
    frictionMultiplier: 1.1,
    description:
      'POS-to-ERP inventory drift, supplier spreadsheet sync, and store-level reporting delays.',
  },
  saas: {
    id: 'saas',
    label: 'B2B Tech / SaaS',
    frictionMultiplier: 1.0,
    description:
      'Baseline revenue operations, billing handoffs, and disconnected internal tooling.',
  },
};

export const INDUSTRY_VERTICAL_LIST: IndustryVertical[] = [
  INDUSTRY_VERTICALS.logistics,
  INDUSTRY_VERTICALS.financial,
  INDUSTRY_VERTICALS.healthcare,
  INDUSTRY_VERTICALS.retail,
  INDUSTRY_VERTICALS.saas,
];

export function isValidVertical(value: string | null | undefined): value is IndustryVerticalId {
  return (
    value === 'logistics' ||
    value === 'financial' ||
    value === 'healthcare' ||
    value === 'retail' ||
    value === 'saas'
  );
}

export interface SimulatorInputs {
  vertical: IndustryVerticalId;
  teamSize: number;
  hourlyCostUsd: number;
  manualHoursPerWeek: number;
  numberOfTools: number;
  legacySpendUsd: number;
  errorRatePercent: number;
  currency: CurrencyCode;
}

export interface ScenarioPreset {
  id: 'growth-startup' | 'mid-market' | 'enterprise';
  label: string;
  shortLabel: string;
  inputs: Omit<SimulatorInputs, 'currency'>;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'growth-startup',
    label: 'Growth Startup (25 Staff)',
    shortLabel: 'Growth Startup (25 Staff)',
    inputs: {
      vertical: 'saas',
      teamSize: 25,
      hourlyCostUsd: 55,
      manualHoursPerWeek: 8,
      numberOfTools: 7,
      legacySpendUsd: 36000,
      errorRatePercent: 6,
    },
  },
  {
    id: 'mid-market',
    label: 'Mid-Market Ops (120 Staff)',
    shortLabel: 'Mid-Market Ops (120 Staff)',
    inputs: {
      vertical: 'logistics',
      teamSize: 120,
      hourlyCostUsd: 65,
      manualHoursPerWeek: 11,
      numberOfTools: 14,
      legacySpendUsd: 185000,
      errorRatePercent: 9,
    },
  },
  {
    id: 'enterprise',
    label: 'Enterprise Division (500+ Staff)',
    shortLabel: 'Enterprise Division (500+ Staff)',
    inputs: {
      vertical: 'financial',
      teamSize: 550,
      hourlyCostUsd: 85,
      manualHoursPerWeek: 14,
      numberOfTools: 24,
      legacySpendUsd: 640000,
      errorRatePercent: 12,
    },
  },
];

export const DEFAULT_SIMULATOR_INPUTS: SimulatorInputs = {
  ...SCENARIO_PRESETS[1].inputs,
  currency: 'USD',
};
