import { isValidCurrency, type CurrencyCode } from './currency';
import {
  DEFAULT_SIMULATOR_INPUTS,
  INDUSTRY_VERTICALS,
  isValidVertical,
  SCENARIO_PRESETS,
  type IndustryVertical,
  type ScenarioPreset,
  type SimulatorInputs,
} from './presets';

export const INPUT_BOUNDS = {
  teamSize: { min: 5, max: 2000, step: 1 },
  hourlyCostUsd: { min: 20, max: 200, step: 1 },
  manualHoursPerWeek: { min: 1, max: 25, step: 0.5 },
  numberOfTools: { min: 2, max: 30, step: 1 },
  legacySpendUsd: { min: 5000, max: 1000000, step: 1000 },
  errorRatePercent: { min: 1, max: 25, step: 0.5 },
} as const;

export const ANNUAL_COMPLEXITY_DRAG = 0.12;
export const LABOR_REWORK_REDUCTION_RATE = 0.72;
export const LEGACY_BLOAT_CONSOLIDATION_RATE = 0.4;

export interface InvestmentTier {
  name: string;
  deploymentFeeUsd: number;
  annualPlatformFeeUsd: number;
  threeYearInvestmentUsd: number;
  year1TotalOutlayUsd: number;
}

export interface YearlyTrajectoryPoint {
  year: 'Year 1' | 'Year 2' | 'Year 3';
  yearIndex: 1 | 2 | 3;
  annualStatusQuoUsd: number;
  annualInfiniraUsd: number;
  annualNetSavingsUsd: number;
  cumulativeStatusQuoUsd: number;
  cumulativeInfiniraUsd: number;
  cumulativeNetSavingsUsd: number;
}

export interface RoiCalculationResult {
  inputs: SimulatorInputs;
  industry: IndustryVertical;
  tier: InvestmentTier;
  // Base annual components (already adjusted by industry multiplier for display breakdown)
  annualManualLaborWasteUsd: number;
  annualErrorReworkPenaltyUsd: number;
  annualLegacyBloatTaxUsd: number;
  effectiveAnnualStatusQuoCostUsd: number;
  // 3-year totals
  threeYearCostOfInactionUsd: number;
  threeYearGrossSavingsUsd: number;
  projectedThreeYearNetSavingsUsd: number;
  threeYearInfiniraTotalCostUsd: number;
  // KPI efficiency metrics
  paybackPeriodWeeks: number;
  threeYearNetRoiMultiple: number;
  annualHoursReclaimed: number;
  fteEquivalentReclaimed: number;
  // Cost-bleed shares (sum to 100)
  laborWasteSharePct: number;
  reworkSharePct: number;
  legacyBloatSharePct: number;
  // Year-by-year trajectory
  yearlyTrajectory: YearlyTrajectoryPoint[];
}

export function clampValue(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function sanitizeInputs(raw: Partial<SimulatorInputs>): SimulatorInputs {
  const vertical = isValidVertical(raw.vertical)
    ? raw.vertical
    : DEFAULT_SIMULATOR_INPUTS.vertical;
  const currency: CurrencyCode = isValidCurrency(raw.currency)
    ? raw.currency
    : DEFAULT_SIMULATOR_INPUTS.currency;

  return {
    vertical,
    currency,
    teamSize: Math.round(
      clampValue(
        Number(raw.teamSize),
        INPUT_BOUNDS.teamSize.min,
        INPUT_BOUNDS.teamSize.max,
        DEFAULT_SIMULATOR_INPUTS.teamSize
      )
    ),
    hourlyCostUsd:
      Math.round(
        clampValue(
          Number(raw.hourlyCostUsd),
          INPUT_BOUNDS.hourlyCostUsd.min,
          INPUT_BOUNDS.hourlyCostUsd.max,
          DEFAULT_SIMULATOR_INPUTS.hourlyCostUsd
        ) * 100
      ) / 100,
    manualHoursPerWeek:
      Math.round(
        clampValue(
          Number(raw.manualHoursPerWeek),
          INPUT_BOUNDS.manualHoursPerWeek.min,
          INPUT_BOUNDS.manualHoursPerWeek.max,
          DEFAULT_SIMULATOR_INPUTS.manualHoursPerWeek
        ) * 2
      ) / 2,
    numberOfTools: Math.round(
      clampValue(
        Number(raw.numberOfTools),
        INPUT_BOUNDS.numberOfTools.min,
        INPUT_BOUNDS.numberOfTools.max,
        DEFAULT_SIMULATOR_INPUTS.numberOfTools
      )
    ),
    legacySpendUsd: Math.round(
      clampValue(
        Number(raw.legacySpendUsd),
        INPUT_BOUNDS.legacySpendUsd.min,
        INPUT_BOUNDS.legacySpendUsd.max,
        DEFAULT_SIMULATOR_INPUTS.legacySpendUsd
      )
    ),
    errorRatePercent:
      Math.round(
        clampValue(
          Number(raw.errorRatePercent),
          INPUT_BOUNDS.errorRatePercent.min,
          INPUT_BOUNDS.errorRatePercent.max,
          DEFAULT_SIMULATOR_INPUTS.errorRatePercent
        ) * 2
      ) / 2,
  };
}

export function getInfiniraTier(teamSize: number): InvestmentTier {
  let name = 'Growth Tier (≤ 50 Staff)';
  let deploymentFeeUsd = 45000;
  let annualPlatformFeeUsd = 18000;

  if (teamSize > 750) {
    name = 'Global Enterprise Tier (750+ Staff)';
    deploymentFeeUsd = 250000;
    annualPlatformFeeUsd = 96000;
  } else if (teamSize > 250) {
    name = 'Enterprise Division Tier (251–750 Staff)';
    deploymentFeeUsd = 165000;
    annualPlatformFeeUsd = 64000;
  } else if (teamSize > 50) {
    name = 'Mid-Market Tier (51–250 Staff)';
    deploymentFeeUsd = 95000;
    annualPlatformFeeUsd = 36000;
  }

  return {
    name,
    deploymentFeeUsd,
    annualPlatformFeeUsd,
    threeYearInvestmentUsd: deploymentFeeUsd + annualPlatformFeeUsd * 3,
    year1TotalOutlayUsd: deploymentFeeUsd + annualPlatformFeeUsd,
  };
}

export function calculateRoi(rawInputs: SimulatorInputs): RoiCalculationResult {
  const inputs = sanitizeInputs(rawInputs);
  const industry = INDUSTRY_VERTICALS[inputs.vertical];
  const tier = getInfiniraTier(inputs.teamSize);

  // Core deterministic formulas
  const baseLaborWaste = inputs.teamSize * inputs.manualHoursPerWeek * 52 * inputs.hourlyCostUsd;
  const baseErrorPenalty = baseLaborWaste * (inputs.errorRatePercent / 100) * 1.5;
  const baseLegacyBloat = inputs.legacySpendUsd * (0.15 + 0.015 * inputs.numberOfTools);

  // Apply industry operational friction multiplier consistently across status quo components
  const annualManualLaborWasteUsd = baseLaborWaste * industry.frictionMultiplier;
  const annualErrorReworkPenaltyUsd = baseErrorPenalty * industry.frictionMultiplier;
  const annualLegacyBloatTaxUsd = baseLegacyBloat * industry.frictionMultiplier;

  const effectiveAnnualStatusQuoCostUsd =
    annualManualLaborWasteUsd + annualErrorReworkPenaltyUsd + annualLegacyBloatTaxUsd;

  // 3-Year compounded escalation factors: Year 1 = 1, Year 2 = 1.12, Year 3 = 1.12^2
  const f1 = 1;
  const f2 = 1 + ANNUAL_COMPLEXITY_DRAG;
  const f3 = Math.pow(1 + ANNUAL_COMPLEXITY_DRAG, 2);
  const threeYearFactor = f1 + f2 + f3; // 3.3744

  const threeYearCostOfInactionUsd = effectiveAnnualStatusQuoCostUsd * threeYearFactor;

  const annualLaborAndReworkUsd = annualManualLaborWasteUsd + annualErrorReworkPenaltyUsd;
  const annualGrossSavingsYear1Usd =
    annualLaborAndReworkUsd * LABOR_REWORK_REDUCTION_RATE +
    annualLegacyBloatTaxUsd * LEGACY_BLOAT_CONSOLIDATION_RATE;

  const threeYearGrossSavingsUsd = annualGrossSavingsYear1Usd * threeYearFactor;
  const projectedThreeYearNetSavingsUsd =
    threeYearGrossSavingsUsd - tier.threeYearInvestmentUsd;

  // Residual operational friction retained after 72% labor/rework & 40% bloat reduction
  const annualResidualWasteBaseUsd =
    annualLaborAndReworkUsd * (1 - LABOR_REWORK_REDUCTION_RATE) +
    annualLegacyBloatTaxUsd * (1 - LEGACY_BLOAT_CONSOLIDATION_RATE);

  const year1StatusQuoUsd = effectiveAnnualStatusQuoCostUsd * f1;
  const year2StatusQuoUsd = effectiveAnnualStatusQuoCostUsd * f2;
  const year3StatusQuoUsd = effectiveAnnualStatusQuoCostUsd * f3;

  const year1InfiniraUsd =
    annualResidualWasteBaseUsd * f1 + tier.deploymentFeeUsd + tier.annualPlatformFeeUsd;
  const year2InfiniraUsd = annualResidualWasteBaseUsd * f2 + tier.annualPlatformFeeUsd;
  const year3InfiniraUsd = annualResidualWasteBaseUsd * f3 + tier.annualPlatformFeeUsd;

  const yearlyTrajectory: YearlyTrajectoryPoint[] = [
    {
      year: 'Year 1',
      yearIndex: 1,
      annualStatusQuoUsd: year1StatusQuoUsd,
      annualInfiniraUsd: year1InfiniraUsd,
      annualNetSavingsUsd: year1StatusQuoUsd - year1InfiniraUsd,
      cumulativeStatusQuoUsd: year1StatusQuoUsd,
      cumulativeInfiniraUsd: year1InfiniraUsd,
      cumulativeNetSavingsUsd: year1StatusQuoUsd - year1InfiniraUsd,
    },
    {
      year: 'Year 2',
      yearIndex: 2,
      annualStatusQuoUsd: year2StatusQuoUsd,
      annualInfiniraUsd: year2InfiniraUsd,
      annualNetSavingsUsd: year2StatusQuoUsd - year2InfiniraUsd,
      cumulativeStatusQuoUsd: year1StatusQuoUsd + year2StatusQuoUsd,
      cumulativeInfiniraUsd: year1InfiniraUsd + year2InfiniraUsd,
      cumulativeNetSavingsUsd:
        year1StatusQuoUsd + year2StatusQuoUsd - (year1InfiniraUsd + year2InfiniraUsd),
    },
    {
      year: 'Year 3',
      yearIndex: 3,
      annualStatusQuoUsd: year3StatusQuoUsd,
      annualInfiniraUsd: year3InfiniraUsd,
      annualNetSavingsUsd: year3StatusQuoUsd - year3InfiniraUsd,
      cumulativeStatusQuoUsd: year1StatusQuoUsd + year2StatusQuoUsd + year3StatusQuoUsd,
      cumulativeInfiniraUsd: year1InfiniraUsd + year2InfiniraUsd + year3InfiniraUsd,
      cumulativeNetSavingsUsd:
        year1StatusQuoUsd +
        year2StatusQuoUsd +
        year3StatusQuoUsd -
        (year1InfiniraUsd + year2InfiniraUsd + year3InfiniraUsd),
    },
  ];

  const threeYearInfiniraTotalCostUsd = year1InfiniraUsd + year2InfiniraUsd + year3InfiniraUsd;

  const weeklyGrossSavingsUsd = annualGrossSavingsYear1Usd / 52;
  const paybackPeriodWeeks = Math.max(
    0.5,
    Math.round((tier.year1TotalOutlayUsd / Math.max(weeklyGrossSavingsUsd, 1)) * 10) / 10
  );

  const threeYearNetRoiMultiple =
    Math.round((projectedThreeYearNetSavingsUsd / Math.max(tier.threeYearInvestmentUsd, 1)) * 10) /
    10;

  const annualHoursReclaimed = Math.round(
    inputs.teamSize * inputs.manualHoursPerWeek * 52 * LABOR_REWORK_REDUCTION_RATE
  );
  const fteEquivalentReclaimed = Math.round((annualHoursReclaimed / 2080) * 10) / 10;

  const totalDenominator = Math.max(effectiveAnnualStatusQuoCostUsd, 1);
  const laborWasteSharePct =
    Math.round((annualManualLaborWasteUsd / totalDenominator) * 1000) / 10;
  const reworkSharePct =
    Math.round((annualErrorReworkPenaltyUsd / totalDenominator) * 1000) / 10;
  const legacyBloatSharePct = Math.max(
    0,
    Math.round((100 - laborWasteSharePct - reworkSharePct) * 10) / 10
  );

  return {
    inputs,
    industry,
    tier,
    annualManualLaborWasteUsd,
    annualErrorReworkPenaltyUsd,
    annualLegacyBloatTaxUsd,
    effectiveAnnualStatusQuoCostUsd,
    threeYearCostOfInactionUsd,
    threeYearGrossSavingsUsd,
    projectedThreeYearNetSavingsUsd,
    threeYearInfiniraTotalCostUsd,
    paybackPeriodWeeks,
    threeYearNetRoiMultiple,
    annualHoursReclaimed,
    fteEquivalentReclaimed,
    laborWasteSharePct,
    reworkSharePct,
    legacyBloatSharePct,
    yearlyTrajectory,
  };
}

export function matchActivePreset(inputs: SimulatorInputs): ScenarioPreset['id'] | 'custom' {
  for (const preset of SCENARIO_PRESETS) {
    const p = preset.inputs;
    if (
      p.vertical === inputs.vertical &&
      p.teamSize === inputs.teamSize &&
      Math.abs(p.hourlyCostUsd - inputs.hourlyCostUsd) < 0.01 &&
      Math.abs(p.manualHoursPerWeek - inputs.manualHoursPerWeek) < 0.01 &&
      p.numberOfTools === inputs.numberOfTools &&
      Math.abs(p.legacySpendUsd - inputs.legacySpendUsd) < 1 &&
      Math.abs(p.errorRatePercent - inputs.errorRatePercent) < 0.01
    ) {
      return preset.id;
    }
  }
  return 'custom';
}

export function serializeInputsToQuery(inputs: SimulatorInputs): string {
  const params = new URLSearchParams();
  params.set('vertical', inputs.vertical);
  params.set('team', String(inputs.teamSize));
  params.set('hourly', String(Math.round(inputs.hourlyCostUsd)));
  params.set('hours', String(inputs.manualHoursPerWeek));
  params.set('tools', String(inputs.numberOfTools));
  params.set('spend', String(Math.round(inputs.legacySpendUsd)));
  params.set('error', String(inputs.errorRatePercent));
  params.set('currency', inputs.currency);
  return params.toString();
}

export function parseInputsFromSearchParams(params: {
  get(name: string): string | null;
}): SimulatorInputs {
  const verticalParam = params.get('vertical');
  const currencyParam = params.get('currency');
  const teamParam = params.get('team');
  const hourlyParam = params.get('hourly');
  const hoursParam = params.get('hours');
  const toolsParam = params.get('tools');
  const spendParam = params.get('spend');
  const errorParam = params.get('error');

  return sanitizeInputs({
    vertical: isValidVertical(verticalParam) ? verticalParam : DEFAULT_SIMULATOR_INPUTS.vertical,
    currency: isValidCurrency(currencyParam) ? currencyParam : DEFAULT_SIMULATOR_INPUTS.currency,
    teamSize: teamParam !== null ? Number(teamParam) : DEFAULT_SIMULATOR_INPUTS.teamSize,
    hourlyCostUsd:
      hourlyParam !== null ? Number(hourlyParam) : DEFAULT_SIMULATOR_INPUTS.hourlyCostUsd,
    manualHoursPerWeek:
      hoursParam !== null ? Number(hoursParam) : DEFAULT_SIMULATOR_INPUTS.manualHoursPerWeek,
    numberOfTools:
      toolsParam !== null ? Number(toolsParam) : DEFAULT_SIMULATOR_INPUTS.numberOfTools,
    legacySpendUsd:
      spendParam !== null ? Number(spendParam) : DEFAULT_SIMULATOR_INPUTS.legacySpendUsd,
    errorRatePercent:
      errorParam !== null ? Number(errorParam) : DEFAULT_SIMULATOR_INPUTS.errorRatePercent,
  });
}
