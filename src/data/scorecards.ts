import type { ContentSource } from '@/lib/types';

/**
 * Checkbox-style scorecards. Each criterion carries a point value; selecting
 * more than one criterion inside a single-select group is prevented so a
 * component cannot be double-counted.
 */
export interface ScoreCriterion {
  id: string;
  label: string;
  points: number;
}

export interface ScoreComponent {
  id: string;
  title: string;
  /** If true, only one criterion in this component may be selected. */
  single: boolean;
  criteria: readonly ScoreCriterion[];
}

export interface Scorecard {
  id: string;
  title: string;
  source: ContentSource;
  threshold: number;
  alertLabel: string;
  components: readonly ScoreComponent[];
  footnote: string;
}

// RED criteria = 2 pts (any one → alert). BLUE criteria = 1 pt (two → alert).
export const ADULT_TRAUMA: Scorecard = {
  id: 'adult-trauma',
  title: 'Adult Trauma Scorecard',
  source: 'reference',
  threshold: 2,
  alertLabel: 'TRAUMA ALERT',
  footnote:
    'Criteria modeled on the Florida Adult Trauma Scorecard (64J-2.004 FAC). Red = 2 pts, Blue = 1 pt; alert at ≥ 2 pts per TFR. Verify criteria wording vs TFR v1.0.',
  components: [
    {
      id: 'airway',
      title: 'Airway',
      single: true,
      criteria: [{ id: 'airway-assist', label: 'Active airway assistance beyond O2 (BVM, SGA, ETT)', points: 2 }],
    },
    {
      id: 'circulation',
      title: 'Circulation',
      single: true,
      criteria: [
        { id: 'circ-noradial', label: 'No radial pulse with HR > 120, or SBP < 90 mmHg', points: 2 },
      ],
    },
    {
      id: 'bmr',
      title: 'Best Motor Response (BMR) / GCS',
      single: true,
      criteria: [
        { id: 'bmr-4', label: 'BMR ≤ 4 (withdraws or worse) or GCS ≤ 12', points: 2 },
        { id: 'bmr-5', label: 'BMR 5 (localizes to pain) or GCS 13', points: 1 },
      ],
    },
    {
      id: 'cutaneous',
      title: 'Cutaneous',
      single: false,
      criteria: [
        { id: 'cut-burn', label: '2nd/3rd degree burns ≥ 15% TBSA', points: 2 },
        { id: 'cut-amp', label: 'Amputation proximal to wrist or ankle', points: 2 },
        { id: 'cut-pen', label: 'Penetrating injury to head, neck, or torso (excl. superficial)', points: 2 },
        { id: 'cut-degloving', label: 'Major degloving or flap avulsion > 5 in', points: 1 },
        { id: 'cut-gsw-ext', label: 'GSW to extremity', points: 1 },
      ],
    },
    {
      id: 'fractures',
      title: 'Long Bone Fractures',
      single: true,
      criteria: [
        { id: 'fx-2', label: 'Two or more long bone fractures (humerus, radius/ulna, femur, tibia/fibula)', points: 2 },
        { id: 'fx-1', label: 'Single long bone fracture from MVC or fall > 10 ft', points: 1 },
      ],
    },
    {
      id: 'neuro',
      title: 'Neuro',
      single: false,
      criteria: [
        { id: 'neuro-paralysis', label: 'Paralysis / suspected spinal cord injury', points: 2 },
        { id: 'neuro-pelvic', label: 'Suspected unstable pelvic fracture', points: 2 },
      ],
    },
    {
      id: 'age',
      title: 'Age',
      single: true,
      criteria: [{ id: 'age-55', label: 'Age ≥ 55 years', points: 1 }],
    },
    {
      id: 'mechanism',
      title: 'Mechanism of Injury',
      single: false,
      criteria: [
        { id: 'moi-eject', label: 'Ejection from vehicle (excl. motorcycle/bike)', points: 1 },
        { id: 'moi-steering', label: 'Deformed steering wheel (driver)', points: 1 },
        { id: 'moi-ped', label: 'Pedestrian / cyclist struck > 20 mph', points: 1 },
      ],
    },
  ],
};

export const PEDS_TRAUMA: Scorecard = {
  id: 'peds-trauma',
  title: 'Pediatric Trauma Scorecard',
  source: 'reference',
  threshold: 2,
  alertLabel: 'PEDIATRIC TRAUMA ALERT',
  footnote:
    'Criteria modeled on the Florida Pediatric Trauma Scorecard (64J-2.005 FAC), age < 16. Red = 2 pts, Blue = 1 pt; alert at ≥ 2 pts. Verify vs TFR v1.0.',
  components: [
    {
      id: 'size',
      title: 'Size',
      single: true,
      criteria: [{ id: 'size-11', label: 'Weight ≤ 11 kg, or length ≤ 33 in on Broselow tape', points: 1 }],
    },
    {
      id: 'airway',
      title: 'Airway',
      single: true,
      criteria: [{ id: 'airway-assist', label: 'Assisted or intubated (beyond O2)', points: 2 }],
    },
    {
      id: 'consciousness',
      title: 'Consciousness',
      single: true,
      criteria: [
        { id: 'loc-coma', label: 'Coma / unresponsive / GCS ≤ 8', points: 2 },
        { id: 'loc-altered', label: 'Amnesia, loss of consciousness, or altered mental status', points: 1 },
      ],
    },
    {
      id: 'circulation',
      title: 'Circulation',
      single: true,
      criteria: [
        { id: 'circ-none', label: 'Faint or non-palpable carotid/femoral pulse, or SBP < 50', points: 2 },
        { id: 'circ-weak', label: 'Carotid/femoral palpable but radial/pedal not, or SBP < 90', points: 1 },
      ],
    },
    {
      id: 'fracture',
      title: 'Fracture',
      single: true,
      criteria: [
        { id: 'fx-open', label: 'Open long-bone fracture or multiple fracture/dislocation sites', points: 2 },
        { id: 'fx-single', label: 'Single closed long-bone fracture', points: 1 },
      ],
    },
    {
      id: 'cutaneous',
      title: 'Cutaneous',
      single: false,
      criteria: [
        { id: 'cut-major', label: 'Major tissue disruption / flap avulsion', points: 2 },
        { id: 'cut-burn', label: '2nd/3rd degree burns > 10% TBSA', points: 2 },
        { id: 'cut-amp', label: 'Amputation at or proximal to wrist or ankle', points: 2 },
        { id: 'cut-pen', label: 'Penetrating injury to head, neck, or torso', points: 2 },
      ],
    },
  ],
};

export const FAST_ED: Scorecard = {
  id: 'fast-ed',
  title: 'FAST-ED',
  source: 'reference',
  threshold: 4,
  alertLabel: 'SUSPECTED LVO',
  footnote: 'FAST-ED scale (Lima et al., Stroke 2016). Score ≥ 4 suggests large vessel occlusion.',
  components: [
    {
      id: 'face',
      title: 'Facial Palsy',
      single: true,
      criteria: [
        { id: 'face-0', label: 'Normal / minor paralysis', points: 0 },
        { id: 'face-1', label: 'Partial or complete paralysis', points: 1 },
      ],
    },
    {
      id: 'arm',
      title: 'Arm Weakness',
      single: true,
      criteria: [
        { id: 'arm-0', label: 'No drift', points: 0 },
        { id: 'arm-1', label: 'Drift or some effort against gravity', points: 1 },
        { id: 'arm-2', label: 'No effort against gravity / no movement', points: 2 },
      ],
    },
    {
      id: 'speech',
      title: 'Speech Changes',
      single: true,
      criteria: [
        { id: 'speech-0', label: 'Absent', points: 0 },
        { id: 'speech-1', label: 'Mild to moderate', points: 1 },
        { id: 'speech-2', label: 'Severe, global aphasia, or mute', points: 2 },
      ],
    },
    {
      id: 'eye',
      title: 'Eye Deviation',
      single: true,
      criteria: [
        { id: 'eye-0', label: 'Absent', points: 0 },
        { id: 'eye-1', label: 'Partial', points: 1 },
        { id: 'eye-2', label: 'Forced deviation', points: 2 },
      ],
    },
    {
      id: 'denial',
      title: 'Denial / Neglect',
      single: true,
      criteria: [
        { id: 'denial-0', label: 'Absent', points: 0 },
        { id: 'denial-1', label: 'Extinction to bilateral stimulation in one modality', points: 1 },
        { id: 'denial-2', label: 'Does not recognize own hand / orients to one side only', points: 2 },
      ],
    },
  ],
};

export const SEPSIS: Scorecard = {
  id: 'sepsis',
  title: 'Sepsis Alert Screen',
  source: 'reference',
  threshold: 0, // evaluated by evaluateSepsis()
  alertLabel: 'SEPSIS ALERT',
  footnote: 'Reference SIRS + hypoperfusion screen. VERIFY exact TFR Sepsis Alert criteria.',
  components: [
    {
      id: 'infection',
      title: 'Infection',
      single: false,
      criteria: [{ id: 'infection', label: 'Suspected or confirmed infection', points: 0 }],
    },
    {
      id: 'sirs',
      title: 'SIRS (need ≥ 2)',
      single: false,
      criteria: [
        { id: 'temp', label: 'Temp > 38 °C (100.4 °F) or < 36 °C (96.8 °F)', points: 1 },
        { id: 'hr', label: 'HR > 90', points: 1 },
        { id: 'rr', label: 'RR > 20', points: 1 },
        { id: 'ams', label: 'New altered mental status', points: 1 },
      ],
    },
    {
      id: 'perfusion',
      title: 'Hypoperfusion (need ≥ 1)',
      single: false,
      criteria: [
        { id: 'etco2', label: 'EtCO2 ≤ 25 mmHg', points: 1 },
        { id: 'sbp', label: 'SBP < 90 or MAP < 65', points: 1 },
      ],
    },
  ],
};

// ─────────────────────────── Scoring ───────────────────────────

export type Selection = Record<string, boolean>;

const key = (componentId: string, criterionId: string) => `${componentId}:${criterionId}`;
export const selectionKey = key;

export function toggleCriterion(card: Scorecard, sel: Selection, componentId: string, criterionId: string): Selection {
  const comp = card.components.find((c) => c.id === componentId);
  if (!comp) return sel;
  const k = key(componentId, criterionId);
  const next: Selection = { ...sel };
  const turningOn = !sel[k];
  if (comp.single) for (const c of comp.criteria) delete next[key(componentId, c.id)];
  if (turningOn) next[k] = true;
  else delete next[k];
  return next;
}

export function scoreCard(card: Scorecard, sel: Selection): { total: number; byComponent: Record<string, number> } {
  const byComponent: Record<string, number> = {};
  let total = 0;
  for (const comp of card.components) {
    let pts = 0;
    for (const c of comp.criteria) if (sel[key(comp.id, c.id)]) pts += c.points;
    byComponent[comp.id] = pts;
    total += pts;
  }
  return { total, byComponent };
}

export function isAlert(card: Scorecard, sel: Selection): boolean {
  if (card.id === 'sepsis') return evaluateSepsis(sel).alert;
  return scoreCard(card, sel).total >= card.threshold;
}

/** FAST-ED requires every component scored before the result is trustworthy. */
export function isComplete(card: Scorecard, sel: Selection): boolean {
  return card.components.every((comp) => comp.criteria.some((c) => sel[key(comp.id, c.id)]));
}

export function evaluateSepsis(sel: Selection): { alert: boolean; infection: boolean; sirs: number; perfusion: number } {
  const { byComponent } = scoreCard(SEPSIS, sel);
  const infection = !!sel[key('infection', 'infection')];
  const sirs = byComponent.sirs ?? 0;
  const perfusion = byComponent.perfusion ?? 0;
  return { alert: infection && sirs >= 2 && perfusion >= 1, infection, sirs, perfusion };
}

export const SCORECARDS = { 'adult-trauma': ADULT_TRAUMA, 'peds-trauma': PEDS_TRAUMA, 'fast-ed': FAST_ED, sepsis: SEPSIS } as const;
