// Shared clinical data types. Everything here is plain data so it can be
// statically bundled and unit-tested without React Native.

export type PatientType = 'adult' | 'peds';
export type DoseUnit = 'mg' | 'mcg' | 'mEq' | 'g';
export type Route = 'IV' | 'IO' | 'IM' | 'IN' | 'IV/IO' | 'IV/IO/IM' | 'IV/IM/IN' | 'IN/IV' | 'Slow IV' | 'Slow IV/IO';

/**
 * Where a piece of clinical content came from.
 * - `tfr`: transcribed from the TFR Medical Protocols (Jan 2026, v1.0) parameters
 *   supplied for this build.
 * - `reference`: a general/national reference value (AHA, Florida 64J, etc.)
 *   included for convenience. MUST be verified against the TFR protocol book.
 */
export type ContentSource = 'tfr' | 'reference';

export type WarningLevel = 'danger' | 'caution' | 'info';

export interface ClinicalWarning {
  level: WarningLevel;
  text: string;
  /** Defaults to the parent entry's source. */
  source?: ContentSource;
}

/** A dose value: a single number, or an inclusive [low, high] range. */
export type DoseAmount = number | readonly [number, number];

interface RuleBase {
  route: Route;
  /** e.g. "q3-5 min" */
  frequency?: string;
  /** Hard cap on any single administration (same unit as the drug). */
  maxSingle?: number;
  /** Hard cap on total administered for this indication. */
  maxCumulative?: number;
  /** Free-text max wording when the protocol phrases it specially. */
  maxNote?: string;
  notes?: string[];
}

export interface PerKgRule extends RuleBase {
  kind: 'perKg';
  perKg: DoseAmount;
}

export interface FixedRule extends RuleBase {
  kind: 'fixed';
  amount: DoseAmount;
}

/**
 * Weight-banded fixed dose. Bands are evaluated in order; the first band whose
 * `aboveKg` is strictly less than the patient weight wins. A band with no
 * `aboveKg` is the fallback (lowest band). Boundary weights therefore fall to
 * the LOWER (more conservative) dose.
 */
export interface BandRule extends RuleBase {
  kind: 'band';
  bands: readonly { aboveKg?: number; amount: DoseAmount; label: string }[];
}

/** Sequenced fixed doses (e.g. amiodarone 300 mg then 150 mg). */
export interface ScheduleRule extends RuleBase {
  kind: 'schedule';
  doses: readonly { label: string; amount: number }[];
}

export type DoseRule = PerKgRule | FixedRule | BandRule | ScheduleRule;

export interface Concentration {
  /** Amount of drug per `perMl` mL, in the drug's dose unit. */
  amount: number;
  perMl: number;
  /** Human label, e.g. "50 mcg/mL (100 mcg / 2 mL)". */
  label: string;
}

export interface Drug {
  id: string;
  name: string;
  unit: DoseUnit;
  concentration: Concentration;
  /** Mixing / preparation steps shown in the result card. */
  preparation?: string[];
}

export type ComplaintGroup =
  | 'RSI / DSI'
  | 'Post-Intubation'
  | 'Cardiac Arrest'
  | 'Shock / Pressors'
  | 'Anaphylaxis'
  | 'Pain'
  | 'Seizure'
  | 'Agitation / Sedation';

export interface DosingEntry {
  id: string;
  group: ComplaintGroup;
  drugId: string;
  indication: string;
  adult: readonly DoseRule[];
  peds: readonly DoseRule[];
  warnings?: readonly ClinicalWarning[];
  /** Requires continuous EtCO2 monitoring after administration. */
  requiresEtco2?: boolean;
  /** If set, the drug is contraindicated when SBP is below this (mmHg). */
  minSbp?: number;
  source: ContentSource;
  keywords?: readonly string[];
}
