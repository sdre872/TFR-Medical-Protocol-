import { getDrug } from '@/data/drugBox';
import type {
  ClinicalWarning,
  DoseAmount,
  DoseRule,
  DoseUnit,
  DosingEntry,
  Drug,
  PatientType,
  Route,
} from './types';
import { roundTo } from './units';

// ─────────────────────────── Weight guards ───────────────────────────

export const WEIGHT_LIMITS = {
  minKg: 0.5,
  maxKg: 350,
  pedsWarnAboveKg: 40,
  adultWarnBelowKg: 35,
} as const;

export interface WeightCheck {
  ok: boolean;
  error?: string;
  warnings: string[];
}

export function checkWeight(weightKg: number | null, type: PatientType): WeightCheck {
  if (weightKg === null || !Number.isFinite(weightKg)) {
    return { ok: false, error: 'Enter patient weight.', warnings: [] };
  }
  if (weightKg < WEIGHT_LIMITS.minKg) {
    return { ok: false, error: `Weight below ${WEIGHT_LIMITS.minKg} kg is not valid.`, warnings: [] };
  }
  if (weightKg > WEIGHT_LIMITS.maxKg) {
    return { ok: false, error: `Weight above ${WEIGHT_LIMITS.maxKg} kg is not valid — check units (kg vs lb).`, warnings: [] };
  }
  const warnings: string[] = [];
  if (type === 'peds' && weightKg > WEIGHT_LIMITS.pedsWarnAboveKg) {
    warnings.push(
      `Pediatric patient > ${WEIGHT_LIMITS.pedsWarnAboveKg} kg (beyond Broselow). Consider adult dosing; pediatric max caps are still enforced.`,
    );
  }
  if (type === 'adult' && weightKg < WEIGHT_LIMITS.adultWarnBelowKg) {
    warnings.push(`Adult weight < ${WEIGHT_LIMITS.adultWarnBelowKg} kg — confirm weight/units, consider pediatric dosing.`);
  }
  return { ok: true, warnings };
}

// ─────────────────────────── Dose engine ───────────────────────────

export interface Range {
  low: number;
  high: number;
}

export interface ScheduledDose {
  label: string;
  dose: number;
  volumeMl: number;
}

export interface RuleResult {
  route: Route;
  unit: DoseUnit;
  /** True when the rule is weight-based and no valid weight was supplied. */
  needsWeight: boolean;
  /** Final dose after caps (null when needsWeight). */
  dose: Range | null;
  /** Dose before any max-single cap was applied. */
  uncappedDose: Range | null;
  /** True if the max single dose reduced the calculated dose. */
  capped: boolean;
  volumeMl: Range | null;
  /** e.g. "0.3 mg/kg" or "Fixed dose". */
  basis: string;
  bandLabel?: string;
  schedule?: ScheduledDose[];
  frequency?: string;
  maxSingle?: number;
  maxCumulative?: number;
  maxNote?: string;
  notes: string[];
}

const toRange = (a: DoseAmount): Range => (typeof a === 'number' ? { low: a, high: a } : { low: a[0], high: a[1] });

function capRange(r: Range, maxSingle?: number): { range: Range; capped: boolean } {
  if (maxSingle === undefined) return { range: r, capped: false };
  const low = Math.min(r.low, maxSingle);
  const high = Math.min(r.high, maxSingle);
  return { range: { low, high }, capped: r.high > maxSingle };
}

/** Volume (mL) for a dose at the drug's stocked concentration, rounded to 0.01 mL. */
export function volumeFor(dose: number, drug: Drug): number {
  const perMl = drug.concentration.amount / drug.concentration.perMl;
  return roundTo(dose / perMl, 2);
}

const roundDose = (n: number) => roundTo(n, 3);
const roundRange = (r: Range): Range => ({ low: roundDose(r.low), high: roundDose(r.high) });

function fmtAmount(a: DoseAmount): string {
  return typeof a === 'number' ? `${a}` : `${a[0]}–${a[1]}`;
}

export function computeRule(rule: DoseRule, drug: Drug, weightKg: number | null): RuleResult {
  const base = {
    route: rule.route,
    unit: drug.unit,
    frequency: rule.frequency,
    maxSingle: rule.maxSingle,
    maxCumulative: rule.maxCumulative,
    maxNote: rule.maxNote,
    notes: [...(rule.notes ?? [])],
  };
  const weightValid = weightKg !== null && Number.isFinite(weightKg) && weightKg > 0;
  const empty = { dose: null, uncappedDose: null, capped: false, volumeMl: null };

  switch (rule.kind) {
    case 'perKg': {
      const basis = `${fmtAmount(rule.perKg)} ${drug.unit}/kg`;
      if (!weightValid) return { ...base, ...empty, needsWeight: true, basis };
      const per = toRange(rule.perKg);
      const raw = roundRange({ low: per.low * weightKg, high: per.high * weightKg });
      const { range, capped } = capRange(raw, rule.maxSingle);
      return {
        ...base,
        needsWeight: false,
        basis,
        dose: range,
        uncappedDose: raw,
        capped,
        volumeMl: { low: volumeFor(range.low, drug), high: volumeFor(range.high, drug) },
      };
    }
    case 'fixed': {
      const raw = toRange(rule.amount);
      const { range, capped } = capRange(raw, rule.maxSingle);
      return {
        ...base,
        needsWeight: false,
        basis: 'Fixed dose',
        dose: range,
        uncappedDose: raw,
        capped,
        volumeMl: { low: volumeFor(range.low, drug), high: volumeFor(range.high, drug) },
      };
    }
    case 'band': {
      const basis = 'Weight-banded fixed dose';
      if (!weightValid) return { ...base, ...empty, needsWeight: true, basis };
      const band = rule.bands.find((b) => b.aboveKg === undefined || weightKg > b.aboveKg);
      if (!band) return { ...base, ...empty, needsWeight: true, basis };
      const raw = toRange(band.amount);
      const { range, capped } = capRange(raw, rule.maxSingle);
      return {
        ...base,
        needsWeight: false,
        basis,
        bandLabel: band.label,
        dose: range,
        uncappedDose: raw,
        capped,
        volumeMl: { low: volumeFor(range.low, drug), high: volumeFor(range.high, drug) },
      };
    }
    case 'schedule': {
      const schedule = rule.doses.map((d) => ({ label: d.label, dose: d.amount, volumeMl: volumeFor(d.amount, drug) }));
      const first = schedule[0];
      const firstRange = first ? { low: first.dose, high: first.dose } : null;
      return {
        ...base,
        needsWeight: false,
        basis: 'Sequenced fixed doses',
        schedule,
        dose: firstRange,
        uncappedDose: firstRange,
        capped: false,
        volumeMl: first ? { low: first.volumeMl, high: first.volumeMl } : null,
      };
    }
  }
}

// ─────────────────────────── Entry evaluation ───────────────────────────

export interface EntryResult {
  entry: DosingEntry;
  drug: Drug;
  patientType: PatientType;
  /** Empty when the protocol has no dose for this patient type. */
  rules: RuleResult[];
  notInProtocol: boolean;
  /** Hard stop (e.g. SBP below the contraindication threshold). */
  contraindicated: boolean;
  warnings: ClinicalWarning[];
}

export interface PatientParams {
  patientType: PatientType;
  weightKg: number | null;
  sbp: number | null;
}

export function evaluateEntry(entry: DosingEntry, p: PatientParams): EntryResult {
  const drug = getDrug(entry.drugId);
  if (!drug) throw new Error(`Unknown drug "${entry.drugId}" in entry ${entry.id}`);

  const ruleSet = p.patientType === 'adult' ? entry.adult : entry.peds;
  const weight = p.weightKg !== null && checkWeight(p.weightKg, p.patientType).ok ? p.weightKg : null;
  const rules = ruleSet.map((r) => computeRule(r, drug, weight));

  const warnings: ClinicalWarning[] = [];
  let contraindicated = false;

  if (entry.minSbp !== undefined) {
    if (p.sbp === null) {
      warnings.push({ level: 'caution', text: `Obtain SBP before administering — contraindicated if SBP < ${entry.minSbp} mmHg.` });
    } else if (p.sbp < entry.minSbp) {
      contraindicated = true;
      warnings.push({ level: 'danger', text: `DO NOT GIVE — SBP ${p.sbp} mmHg is below the ${entry.minSbp} mmHg cutoff.` });
    }
  }
  for (const w of entry.warnings ?? []) warnings.push({ ...w, source: w.source ?? entry.source });
  if (entry.requiresEtco2) {
    warnings.push({ level: 'info', text: 'Continuous waveform EtCO2 monitoring required.' });
  }

  return {
    entry,
    drug,
    patientType: p.patientType,
    rules,
    notInProtocol: ruleSet.length === 0,
    contraindicated,
    warnings,
  };
}

// ─────────────────────────── Vasopressor drips ───────────────────────────

export type DripRateUnit = 'mcg/min' | 'mcg/kg/min';

export interface DripInput {
  rate: number;
  rateUnit: DripRateUnit;
  weightKg: number | null;
  drugMg: number;
  bagMl: number;
  /** Drops per mL of the administration set (60 = micro-drip). */
  dropFactor: number;
}

export interface DripResult {
  ok: boolean;
  error?: string;
  concentrationMcgPerMl: number;
  mcgPerMin: number;
  mlPerHr: number;
  gttPerMin: number;
}

export const ADULT_PRESSOR_RANGE_MCG_MIN = { low: 2, high: 12 } as const;

export function computeDrip(i: DripInput): DripResult {
  const fail = (error: string): DripResult => ({ ok: false, error, concentrationMcgPerMl: 0, mcgPerMin: 0, mlPerHr: 0, gttPerMin: 0 });
  if (!(i.drugMg > 0) || !(i.bagMl > 0)) return fail('Enter drug amount and bag volume.');
  if (!(i.rate > 0)) return fail('Enter a dose rate.');
  if (!(i.dropFactor > 0)) return fail('Select a drip set.');
  let mcgPerMin = i.rate;
  if (i.rateUnit === 'mcg/kg/min') {
    if (i.weightKg === null || !(i.weightKg > 0)) return fail('Weight required for mcg/kg/min.');
    mcgPerMin = i.rate * i.weightKg;
  }
  const conc = (i.drugMg * 1000) / i.bagMl;
  const mlPerHr = (mcgPerMin * 60) / conc;
  return {
    ok: true,
    concentrationMcgPerMl: roundTo(conc, 2),
    mcgPerMin: roundTo(mcgPerMin, 2),
    mlPerHr: roundTo(mlPerHr, 1),
    gttPerMin: roundTo((mlPerHr * i.dropFactor) / 60, 0),
  };
}
