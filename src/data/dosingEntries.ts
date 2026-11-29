import type { ComplaintGroup, DosingEntry } from '@/lib/types';

/**
 * Calculator dosing table — TFR Medical Protocols (Jan 2026, v1.0).
 *
 * Every number here is transcribed from the department dosing parameters
 * supplied for this build. Change values ONLY from the signed protocol book;
 * the unit tests in src/lib/__tests__ pin each one.
 */

const SBP_FENTANYL = 100;

export const COMPLAINT_GROUPS: readonly ComplaintGroup[] = [
  'RSI / DSI',
  'Post-Intubation',
  'Cardiac Arrest',
  'Shock / Pressors',
  'Anaphylaxis',
  'Pain',
  'Seizure',
  'Agitation / Sedation',
];

export const DOSING_ENTRIES: readonly DosingEntry[] = [
  // ───────────── RSI / DSI ─────────────
  {
    id: 'rsi-etomidate',
    group: 'RSI / DSI',
    drugId: 'etomidate',
    indication: 'Induction (RSI)',
    adult: [{ kind: 'perKg', perKg: 0.3, route: 'IV/IO' }],
    peds: [{ kind: 'perKg', perKg: 0.3, route: 'IV/IO' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['amidate', 'induction', 'sedation', 'intubation'],
  },
  {
    id: 'rsi-ketamine',
    group: 'RSI / DSI',
    drugId: 'ketamine',
    indication: 'Induction (RSI / DSI)',
    adult: [{ kind: 'perKg', perKg: 2, route: 'IV/IO' }],
    peds: [{ kind: 'perKg', perKg: 2, route: 'IV/IO' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['ketalar', 'dissociative', 'induction', 'delayed sequence'],
  },
  {
    id: 'rsi-succinylcholine',
    group: 'RSI / DSI',
    drugId: 'succinylcholine',
    indication: 'Paralysis (RSI)',
    adult: [{ kind: 'perKg', perKg: 1.5, route: 'IV/IO' }],
    peds: [{ kind: 'perKg', perKg: 1.5, route: 'IV/IO' }],
    warnings: [
      {
        level: 'caution',
        text: 'Avoid with known/suspected hyperkalemia, crush or burn injury > 24 h, neuromuscular disease, or history of malignant hyperthermia — use Rocuronium.',
        source: 'reference',
      },
    ],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['sux', 'anectine', 'paralytic', 'neuromuscular blocker'],
  },
  {
    id: 'rsi-rocuronium',
    group: 'RSI / DSI',
    drugId: 'rocuronium',
    indication: 'Paralysis (RSI / DSI)',
    adult: [{ kind: 'perKg', perKg: 1, route: 'IV/IO' }],
    peds: [{ kind: 'perKg', perKg: 1, route: 'IV/IO' }],
    warnings: [{ level: 'info', text: 'Long-acting paralytic — post-intubation sedation/analgesia is MANDATORY.' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['roc', 'zemuron', 'paralytic', 'neuromuscular blocker'],
  },
  {
    id: 'dsi-rocuronium-redose',
    group: 'RSI / DSI',
    drugId: 'rocuronium',
    indication: 'DSI redose at 90 s (inadequate paralysis)',
    adult: [{ kind: 'perKg', perKg: 0.5, route: 'IV/IO', notes: ['Give if inadequate paralysis 90 s after initial dose.'] }],
    peds: [{ kind: 'perKg', perKg: 0.5, route: 'IV/IO', notes: ['Give if inadequate paralysis 90 s after initial dose.'] }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['roc', 'repeat', 'redose'],
  },

  // ───────────── Post-Intubation ─────────────
  {
    id: 'post-ketamine',
    group: 'Post-Intubation',
    drugId: 'ketamine',
    indication: 'Post-intubation sedation',
    adult: [{ kind: 'perKg', perKg: 2, route: 'IV/IO' }],
    peds: [{ kind: 'perKg', perKg: 1, route: 'IV/IO' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['maintenance', 'sedation'],
  },
  {
    id: 'post-midazolam',
    group: 'Post-Intubation',
    drugId: 'midazolam',
    indication: 'Post-intubation sedation',
    adult: [{ kind: 'fixed', amount: [2.5, 5], route: 'IV/IO' }],
    peds: [{ kind: 'perKg', perKg: [0.1, 0.2], route: 'IV/IO', maxSingle: 5 }],
    warnings: [{ level: 'caution', text: 'Hypotension risk — reassess BP after each dose.', source: 'reference' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['versed', 'benzodiazepine', 'maintenance'],
  },
  {
    id: 'post-fentanyl',
    group: 'Post-Intubation',
    drugId: 'fentanyl',
    indication: 'Post-intubation analgesia',
    adult: [{ kind: 'fixed', amount: 100, route: 'IV/IO', maxCumulative: 250 }],
    peds: [{ kind: 'perKg', perKg: 1, route: 'IV/IO', maxSingle: 50 }],
    warnings: [{ level: 'caution', text: 'Hypotension risk — reassess BP after each dose.', source: 'reference' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['sublimaze', 'opioid', 'narcotic', 'maintenance'],
  },

  // ───────────── Cardiac Arrest ─────────────
  {
    id: 'arrest-epi',
    group: 'Cardiac Arrest',
    drugId: 'epi10k',
    indication: 'Cardiac arrest',
    adult: [{ kind: 'fixed', amount: 1, route: 'IV/IO', frequency: 'q3-5 min', maxCumulative: 3 }],
    peds: [
      {
        kind: 'perKg',
        perKg: 0.01,
        route: 'IV/IO',
        frequency: 'q3-5 min',
        maxSingle: 1,
        notes: ['0.1 mL/kg of 1:10,000'],
      },
    ],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['adrenaline', 'code', 'cpr', 'asystole', 'pea', 'vf', 'arrest', '1:10000'],
  },
  {
    id: 'arrest-amiodarone',
    group: 'Cardiac Arrest',
    drugId: 'amiodarone',
    indication: 'Pulseless VF / pVT',
    adult: [
      {
        kind: 'schedule',
        route: 'IV/IO',
        doses: [
          { label: '1st dose', amount: 300 },
          { label: '2nd dose', amount: 150 },
        ],
        maxCumulative: 450,
      },
    ],
    peds: [
      {
        kind: 'perKg',
        perKg: 5,
        route: 'IV/IO',
        maxSingle: 300,
        maxCumulative: 450,
        maxNote: 'Max 3 doses / 450 mg cumulative',
      },
    ],
    source: 'tfr',
    keywords: ['cordarone', 'antiarrhythmic', 'ventricular fibrillation', 'vtach', 'shockable'],
  },

  // ───────────── Shock / Pressors ─────────────
  {
    id: 'shock-push-epi',
    group: 'Shock / Pressors',
    drugId: 'pushDoseEpi',
    indication: 'Push-dose pressor (hypotension)',
    adult: [{ kind: 'fixed', amount: [10, 20], route: 'IV/IO', frequency: 'q3-5 min' }],
    peds: [],
    warnings: [{ level: 'caution', text: 'Mix carefully and label the syringe. Confirm 10 mcg/mL before every push.' }],
    source: 'tfr',
    keywords: ['push dose', 'pressor', 'hypotension', 'peri-intubation', 'dirty epi'],
  },

  // ───────────── Anaphylaxis ─────────────
  {
    id: 'ana-epi-im',
    group: 'Anaphylaxis',
    drugId: 'epi1k',
    indication: 'Anaphylaxis — IM',
    adult: [{ kind: 'fixed', amount: 0.5, route: 'IM', frequency: 'May repeat in 3-5 min' }],
    peds: [{ kind: 'perKg', perKg: 0.01, route: 'IM', maxSingle: 0.5, frequency: 'May repeat in 3-5 min' }],
    warnings: [{ level: 'danger', text: 'IM ONLY at 1:1,000. Never give 1 mg/mL epinephrine IV push.' }],
    source: 'tfr',
    keywords: ['adrenaline', 'allergic', 'epipen', 'anaphylactic', '1:1000', 'stridor', 'angioedema'],
  },
  {
    id: 'ana-diphenhydramine',
    group: 'Anaphylaxis',
    drugId: 'diphenhydramine',
    indication: 'Allergic reaction / anaphylaxis',
    adult: [{ kind: 'perKg', perKg: 1, route: 'IV/IO/IM', maxSingle: 50 }],
    peds: [{ kind: 'perKg', perKg: 1, route: 'IV/IO/IM', maxSingle: 50 }],
    source: 'tfr',
    keywords: ['benadryl', 'antihistamine', 'hives', 'urticaria'],
  },
  {
    id: 'ana-methylpred',
    group: 'Anaphylaxis',
    drugId: 'methylprednisolone',
    indication: 'Allergic reaction / anaphylaxis',
    adult: [{ kind: 'fixed', amount: 125, route: 'IV/IO/IM' }],
    peds: [{ kind: 'perKg', perKg: 2, route: 'IV/IO/IM', maxSingle: 125 }],
    source: 'tfr',
    keywords: ['solu-medrol', 'steroid', 'corticosteroid'],
  },

  // ───────────── Pain ─────────────
  {
    id: 'pain-fentanyl',
    group: 'Pain',
    drugId: 'fentanyl',
    indication: 'Analgesia',
    adult: [{ kind: 'fixed', amount: [50, 100], route: 'Slow IV', frequency: 'q5 min', maxCumulative: 250 }],
    peds: [
      { kind: 'perKg', perKg: 0.5, route: 'IV', maxSingle: 100 },
      { kind: 'perKg', perKg: 1.5, route: 'IN', maxSingle: 100, notes: ['Via MAD — split between nares.'] },
    ],
    minSbp: SBP_FENTANYL,
    warnings: [{ level: 'danger', text: 'CONTRAINDICATED if SBP < 100 mmHg or signs of shock.' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['sublimaze', 'opioid', 'narcotic', 'analgesic', 'fracture'],
  },
  {
    id: 'pain-ketamine',
    group: 'Pain',
    drugId: 'ketamine',
    indication: 'Analgesia (sub-dissociative)',
    adult: [
      {
        kind: 'band',
        route: 'Slow IV',
        bands: [
          { aboveKg: 70, amount: 20, label: '> 70 kg' },
          { amount: 10, label: '≤ 70 kg' },
        ],
        frequency: 'May repeat ONCE at 10 min if patient remains alert',
      },
    ],
    peds: [],
    warnings: [{ level: 'info', text: 'Exactly 70 kg falls to the lower (10 mg) band.' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['ketalar', 'analgesic', 'low dose'],
  },

  // ───────────── Seizure ─────────────
  {
    id: 'seizure-midazolam-in',
    group: 'Seizure',
    drugId: 'midazolam',
    indication: 'Seizure — no IV access (IN)',
    adult: [
      {
        kind: 'band',
        route: 'IN',
        bands: [
          { aboveKg: 50, amount: 10, label: '> 50 kg (5 mg per nare)' },
          { amount: 5, label: '≤ 50 kg' },
        ],
      },
    ],
    peds: [{ kind: 'perKg', perKg: 0.2, route: 'IN', maxSingle: 10, notes: ['Via MAD — max 5 mg per nare.'] }],
    warnings: [{ level: 'info', text: 'Max 5 mg (1 mL) per nare. Exactly 50 kg falls to the lower (5 mg) band.' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['versed', 'status epilepticus', 'convulsion', 'benzodiazepine', 'intranasal', 'mad'],
  },
  {
    id: 'seizure-lorazepam',
    group: 'Seizure',
    drugId: 'lorazepam',
    indication: 'Seizure — IV/IO',
    adult: [{ kind: 'fixed', amount: [2, 4], route: 'Slow IV/IO', maxCumulative: 8 }],
    peds: [{ kind: 'perKg', perKg: 0.1, route: 'IV/IO', maxSingle: 4, maxNote: 'Max 4 mg' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['ativan', 'status epilepticus', 'convulsion', 'benzodiazepine'],
  },

  // ───────────── Agitation / Sedation ─────────────
  {
    id: 'agitation-midazolam',
    group: 'Agitation / Sedation',
    drugId: 'midazolam',
    indication: 'Behavioral agitation',
    adult: [{ kind: 'fixed', amount: [2.5, 5], route: 'IV/IM/IN' }],
    peds: [],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['versed', 'combative', 'violent', 'chemical restraint', 'behavioral'],
  },
  {
    id: 'delirium-midazolam',
    group: 'Agitation / Sedation',
    drugId: 'midazolam',
    indication: 'Hyperactive delirium',
    adult: [{ kind: 'fixed', amount: [5, 10], route: 'IN/IV' }],
    peds: [],
    warnings: [{ level: 'caution', text: 'High risk of sudden arrest — continuous cardiac and EtCO2 monitoring, never prone.', source: 'reference' }],
    requiresEtco2: true,
    source: 'tfr',
    keywords: ['excited delirium', 'exds', 'combative', 'agitated'],
  },
];

export function getEntry(id: string): DosingEntry | undefined {
  return DOSING_ENTRIES.find((e) => e.id === id);
}
