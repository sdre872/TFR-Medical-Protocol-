import type { ClinicalWarning, ContentSource } from '@/lib/types';

export type ProtocolCategory = 'Universal' | 'Cardiac' | 'Respiratory' | 'Trauma' | 'Medical';
export type CareLevel = 'ALS' | 'BLS' | 'BLS / ALS';

export interface ProtocolSection {
  heading: string;
  source: ContentSource;
  items?: readonly string[];
  table?: { columns: readonly string[]; rows: readonly (readonly string[])[] };
  callout?: ClinicalWarning;
}

export interface Protocol {
  id: string;
  category: ProtocolCategory;
  title: string;
  summary: string;
  level: CareLevel;
  sections: readonly ProtocolSection[];
  /** Calculator entries to deep-link to. */
  dosing?: readonly string[];
  /** Interactive tools (checklists) to deep-link to. */
  tools?: readonly ToolLink[];
  keywords?: readonly string[];
}

export type ToolId = 'dsi' | 'adult-trauma' | 'peds-trauma' | 'stroke' | 'sepsis' | 'drip';

export interface ToolLink {
  id: ToolId;
  label: string;
}

export const PROTOCOL_CATEGORIES: readonly ProtocolCategory[] = ['Universal', 'Cardiac', 'Respiratory', 'Trauma', 'Medical'];

/**
 * Protocol flowsheet content.
 *
 * Sections tagged `source: 'tfr'` carry parameters supplied from the TFR Medical
 * Protocols (Jan 2026, v1.0). Sections tagged `reference` are national/AHA/Florida
 * reference content provided as scaffolding and are flagged in the UI as
 * "VERIFY vs TFR" until replaced with the department's exact wording.
 */
export const PROTOCOLS: readonly Protocol[] = [
  // ─────────────────────────── UNIVERSAL ───────────────────────────
  {
    id: 'universal-care',
    category: 'Universal',
    title: 'Universal Patient Care',
    summary: 'Scene safety, primary/secondary survey, BLS vs ALS determination, vitals frequency.',
    level: 'BLS / ALS',
    keywords: ['assessment', 'triage', 'category red', 'yellow', 'green', 'reassessment'],
    sections: [
      {
        heading: 'Vital Sign Reassessment Frequency',
        source: 'tfr',
        table: {
          columns: ['Patient Category', 'Vitals Frequency'],
          rows: [
            ['Category RED (critical / unstable)', 'Every 5 minutes'],
            ['Category YELLOW', 'Every 15 minutes'],
            ['Category GREEN', 'Every 15 minutes'],
          ],
        },
      },
      {
        heading: 'ALS Care Indicated When',
        source: 'reference',
        items: [
          'Any Category RED patient or abnormal vitals (SBP < 90, HR < 50 or > 150, RR < 10 or > 30, SpO2 < 94% on O2).',
          'Altered mental status, new neuro deficit, seizure, syncope.',
          'Chest pain / anginal equivalent, dysrhythmia, or 12-lead abnormality.',
          'Respiratory distress requiring CPAP, airway management, or medication.',
          'Trauma Alert criteria met, or need for IV/IO, medication, or cardiac monitoring.',
        ],
      },
      {
        heading: 'BLS Care Acceptable When',
        source: 'reference',
        items: [
          'Category GREEN with normal vitals, normal mental status, and no ALS complaint.',
          'ALS assessment performed and documented before downgrading to BLS transport.',
        ],
      },
      {
        heading: 'Primary Survey',
        source: 'reference',
        items: [
          'X — eXsanguinating hemorrhage: tourniquet / pack / pressure.',
          'A — Airway with c-spine consideration.',
          'B — Breathing: rate, effort, SpO2, EtCO2.',
          'C — Circulation: pulse, skin, cap refill, BP.',
          'D — Disability: GCS, pupils, BGL.',
          'E — Exposure / environment; prevent hypothermia.',
        ],
      },
    ],
  },

  // ─────────────────────────── CARDIAC ───────────────────────────
  {
    id: 'cardiac-arrest',
    category: 'Cardiac',
    title: 'Cardiac Arrest — Pit Crew',
    summary: 'High-performance CPR roles, rhythm analysis, epinephrine and amiodarone timing.',
    level: 'ALS',
    dosing: ['arrest-epi', 'arrest-amiodarone'],
    keywords: ['cpr', 'code', 'vf', 'pvt', 'pea', 'asystole', 'rosc', 'defibrillation', 'pit crew'],
    sections: [
      {
        heading: 'Pit Crew Roles',
        source: 'reference',
        items: [
          'Position 1 & 2: Compressions — rotate every 2 min (at each rhythm check). Rate 100–120, depth 2–2.4 in, full recoil.',
          'Position 3: Airway / BVM 10:1 → advanced airway with continuous compressions; ventilate 1 breath q6s; waveform EtCO2.',
          'Position 4: Monitor / defib — pre-charge before rhythm check, minimize pauses < 10 s.',
          'Position 5 (Team Leader): IV/IO, medications, timekeeping, H’s & T’s.',
        ],
      },
      {
        heading: 'Medications',
        source: 'tfr',
        items: [
          'Epinephrine 1:10,000 — Adult 1 mg IV/IO q3-5 min (max 3 mg). Peds 0.01 mg/kg (0.1 mL/kg) IV/IO q3-5 min (max 1 mg).',
          'Amiodarone (pulseless VF/pVT) — Adult 300 mg, then 150 mg (max 450 mg). Peds 5 mg/kg (max single 300 mg; cumulative 450 mg / 3 doses).',
        ],
      },
      {
        heading: 'Defibrillation Energy',
        source: 'reference',
        table: {
          columns: ['Patient', 'Energy'],
          rows: [
            ['Adult (biphasic)', 'Manufacturer setting (120–200 J), escalate per device'],
            ['Peds — 1st shock', '2 J/kg'],
            ['Peds — 2nd shock', '4 J/kg'],
            ['Peds — subsequent', '≥ 4 J/kg, max 10 J/kg or adult dose'],
          ],
        },
      },
      {
        heading: 'Reversible Causes (H’s & T’s)',
        source: 'reference',
        items: [
          'Hypovolemia, Hypoxia, Hydrogen ion (acidosis), Hypo/Hyperkalemia, Hypothermia.',
          'Tension pneumothorax, Tamponade, Toxins, Thrombosis (pulmonary / coronary).',
        ],
      },
      {
        heading: 'ROSC',
        source: 'reference',
        items: [
          'Abrupt sustained EtCO2 rise (often > 40 mmHg) suggests ROSC.',
          'Obtain 12-lead, target SpO2 92–98%, EtCO2 35–45, SBP ≥ 90 / MAP ≥ 65.',
          'Hypotension: fluid bolus, push-dose epi, or vasopressor drip (see Calculator → Drips).',
        ],
      },
    ],
    tools: [{ id: 'drip', label: 'Vasopressor Drip Calculator' }],
  },
  {
    id: 'acs-stemi',
    category: 'Cardiac',
    title: 'Acute Coronary Syndrome / STEMI',
    summary: '12-lead within 10 minutes, STEMI criteria, transmission and PCI destination.',
    level: 'ALS',
    keywords: ['chest pain', 'mi', 'heart attack', '12 lead', 'stemi alert', 'aspirin', 'nitroglycerin', 'pci'],
    sections: [
      {
        heading: 'Pit Crew Flow',
        source: 'reference',
        items: [
          '12-lead ECG within 10 minutes of patient contact — transmit immediately if STEMI.',
          'Aspirin 324 mg chewed (unless allergy / active GI bleed).',
          'IV access, monitor, O2 only if SpO2 < 94%.',
          'Nitroglycerin 0.4 mg SL q5 min if SBP ≥ 100 and no PDE-5 inhibitor within 48 h; caution with inferior / RV infarct.',
          'Serial 12-leads every 10–15 min or with symptom change.',
        ],
      },
      {
        heading: 'STEMI Criteria',
        source: 'reference',
        items: [
          'New ST elevation at the J-point in ≥ 2 contiguous leads:',
          '• ≥ 1 mm in all leads other than V2–V3.',
          '• V2–V3: ≥ 2 mm men ≥ 40 y, ≥ 2.5 mm men < 40 y, ≥ 1.5 mm women.',
          'STEMI equivalents: posterior MI (ST depression V1–V3), new LBBB with Sgarbossa criteria, De Winter T-waves.',
        ],
      },
      {
        heading: 'Destination',
        source: 'reference',
        callout: { level: 'caution', text: 'STEMI Alert → closest PCI-capable center. Notify early. See Hospital Directory.' },
      },
    ],
  },
  {
    id: 'bradycardia',
    category: 'Cardiac',
    title: 'Bradycardia',
    summary: 'Symptomatic bradycardia: atropine, transcutaneous pacing, pressors.',
    level: 'ALS',
    dosing: ['shock-push-epi'],
    tools: [{ id: 'drip', label: 'Vasopressor Drip Calculator' }],
    keywords: ['heart block', 'pacing', 'tcp', 'atropine', 'slow heart rate'],
    sections: [
      {
        heading: 'Unstable Signs',
        source: 'reference',
        items: ['Hypotension', 'Acute altered mental status', 'Signs of shock', 'Ischemic chest discomfort', 'Acute heart failure'],
      },
      {
        heading: 'Treatment (Adult)',
        source: 'reference',
        items: [
          'Atropine 1 mg IV q3-5 min (max 3 mg) — may be ineffective in high-degree blocks / transplanted heart.',
          'Transcutaneous pacing: rate 60–80, increase mA until electrical + mechanical capture; consider sedation/analgesia.',
          'Epinephrine infusion 2–10 mcg/min or push-dose epinephrine 10–20 mcg for hypotension.',
        ],
      },
      {
        heading: 'Pediatric',
        source: 'reference',
        items: ['HR < 60 with poor perfusion despite oxygenation/ventilation → begin CPR.', 'Epinephrine 0.01 mg/kg IV/IO q3-5 min.'],
      },
    ],
  },
  {
    id: 'tachycardia',
    category: 'Cardiac',
    title: 'Tachycardia',
    summary: 'Narrow vs wide, stable vs unstable, synchronized cardioversion energies.',
    level: 'ALS',
    keywords: ['svt', 'afib', 'atrial fibrillation', 'flutter', 'vtach', 'cardioversion', 'adenosine', 'joules'],
    sections: [
      {
        heading: 'Unstable → Synchronized Cardioversion',
        source: 'reference',
        table: {
          columns: ['Rhythm', 'Initial Energy (biphasic)'],
          rows: [
            ['Narrow regular (SVT, flutter)', '50–100 J'],
            ['Narrow irregular (A-fib)', '120–200 J'],
            ['Wide regular (monomorphic VT)', '100 J'],
            ['Wide irregular / polymorphic', 'DEFIBRILLATE (unsynchronized)'],
            ['Pediatric', '0.5–1 J/kg, then 2 J/kg'],
          ],
        },
        callout: { level: 'caution', text: 'Sedate prior to cardioversion when clinical condition allows.' },
      },
      {
        heading: 'Stable Narrow Regular',
        source: 'reference',
        items: ['Vagal maneuvers (modified Valsalva).', 'Adenosine 6 mg rapid IV push + flush; 12 mg if no conversion.'],
      },
      {
        heading: 'Stable Wide',
        source: 'reference',
        items: ['Obtain 12-lead, consider antiarrhythmic per OLMC.', 'Prepare for synchronized cardioversion if deterioration.'],
      },
    ],
  },

  // ─────────────────────────── RESPIRATORY ───────────────────────────
  {
    id: 'resp-differentiation',
    category: 'Respiratory',
    title: 'Respiratory Distress: Asthma/COPD vs CHF',
    summary: 'Differentiate bronchospasm from pulmonary edema; CPAP PEEP selection.',
    level: 'BLS / ALS',
    keywords: ['asthma', 'copd', 'chf', 'pulmonary edema', 'wheezing', 'rales', 'cpap', 'peep', 'shortness of breath', 'sob'],
    sections: [
      {
        heading: 'CPAP PEEP Selection',
        source: 'tfr',
        table: {
          columns: ['Condition', 'PEEP'],
          rows: [
            ['Bronchospasm (Asthma / COPD)', '7.5 cmH2O'],
            ['CHF / Pulmonary edema', '10 cmH2O'],
          ],
        },
      },
      {
        heading: 'Differentiation',
        source: 'reference',
        table: {
          columns: ['Finding', 'Asthma / COPD', 'CHF / Pulm Edema'],
          rows: [
            ['History', 'Asthma/COPD, inhaler use, URI', 'CHF, MI, renal failure, missed diuretics'],
            ['Lung sounds', 'Wheezing, prolonged expiration, diminished', 'Rales/crackles, may wheeze ("cardiac asthma")'],
            ['Edema / JVD', 'Usually absent', 'Pedal edema, JVD common'],
            ['BP', 'Normal to mildly elevated', 'Often markedly hypertensive'],
            ['EtCO2 waveform', 'Shark-fin', 'Normal shape'],
            ['Sputum', 'Clear / thick', 'Pink, frothy'],
          ],
        },
      },
      {
        heading: 'CPAP Contraindications',
        source: 'reference',
        items: ['Apnea / inability to protect airway', 'Unable to follow commands / sit upright', 'SBP < 90', 'Suspected pneumothorax', 'Active vomiting, facial trauma'],
      },
    ],
  },
  {
    id: 'autovent',
    category: 'Respiratory',
    title: 'Ventilator (Autovent) Management',
    summary: 'Initial settings for transport ventilation post-intubation.',
    level: 'ALS',
    keywords: ['ventilator', 'autovent', 'tidal volume', 'rate', 'post intubation', 'vent'],
    sections: [
      {
        heading: 'Initial Settings',
        source: 'reference',
        table: {
          columns: ['Parameter', 'Adult', 'Pediatric'],
          rows: [
            ['Tidal volume', '6–8 mL/kg ideal body weight', '6–8 mL/kg (device minimum permitting)'],
            ['Rate', '12–16 / min', 'Age-appropriate (20–30 infant, 16–20 child)'],
            ['FiO2', '100%, titrate SpO2 94–98%', '100%, titrate SpO2 94–98%'],
            ['PEEP', '5 cmH2O', '5 cmH2O'],
          ],
        },
      },
      {
        heading: 'Targets & Troubleshooting (DOPE)',
        source: 'reference',
        items: [
          'Titrate rate to EtCO2 35–45 mmHg (head injury: 35–40, avoid hyperventilation).',
          'Desaturation: Displacement, Obstruction, Pneumothorax, Equipment failure — disconnect & BVM.',
          'Hypotension after ventilation: reduce rate/volume, assess for auto-PEEP (asthma/COPD), tension pneumothorax.',
        ],
      },
    ],
  },

  // ─────────────────────────── TRAUMA ───────────────────────────
  {
    id: 'trauma-alert',
    category: 'Trauma',
    title: 'Trauma Alert Criteria',
    summary: 'Adult & Pediatric Trauma Scorecards — Trauma Alert at ≥ 2 points.',
    level: 'ALS',
    tools: [
      { id: 'adult-trauma', label: 'Adult Trauma Scorecard' },
      { id: 'peds-trauma', label: 'Pediatric Trauma Scorecard' },
    ],
    keywords: ['trauma alert', 'scorecard', 'level 1', 'trauma center', 'mvc', 'gsw', 'fall'],
    sections: [
      {
        heading: 'Declaration Rule',
        source: 'tfr',
        callout: { level: 'danger', text: 'TRAUMA ALERT is declared when the scorecard totals ≥ 2 points.' },
      },
      {
        heading: 'Scoring Convention Used In This App',
        source: 'reference',
        items: [
          'RED criteria score 2 points each (any single red = Trauma Alert).',
          'BLUE criteria score 1 point each (two blue = Trauma Alert).',
          'Paramedic judgment may declare a Trauma Alert at any score.',
        ],
      },
    ],
  },
  {
    id: 'hemorrhagic-shock',
    category: 'Trauma',
    title: 'Hemorrhagic Shock / Whole Blood',
    summary: 'Hemorrhage control, permissive hypotension, Whole Blood inclusion criteria.',
    level: 'ALS',
    keywords: ['whole blood', 'transfusion', 'bleeding', 'tourniquet', 'txa', 'shock index', 'hemorrhage'],
    sections: [
      {
        heading: 'Whole Blood Inclusion (Hemorrhagic Shock)',
        source: 'reference',
        callout: { level: 'caution', text: 'VERIFY exact TFR Whole Blood inclusion criteria and OLMC requirements before administration.' },
        items: [
          'Suspected hemorrhagic shock from trauma (or obstetric/GI hemorrhage per protocol) AND one or more:',
          '• SBP < 90 mmHg (or < 100 mmHg in elderly).',
          '• HR > 120 with signs of poor perfusion.',
          '• Shock Index (HR ÷ SBP) ≥ 1.0.',
          '• Traumatic arrest presumed hemorrhagic.',
        ],
      },
      {
        heading: 'Management',
        source: 'reference',
        items: [
          'Direct pressure / tourniquet / wound packing — control bleeding first.',
          'Permissive hypotension: target SBP 80–90 (penetrating), avoid in TBI (SBP ≥ 110).',
          'Prevent hypothermia: remove wet clothing, warm blankets, warm fluids/blood.',
          'Minimize crystalloid; pelvic binder for suspected unstable pelvis.',
        ],
      },
    ],
  },
  {
    id: 'elder-trauma',
    category: 'Trauma',
    title: 'Geriatric Trauma Considerations',
    summary: 'Elder ("Gray") patients — under-triage risk, anticoagulants, occult shock.',
    level: 'BLS / ALS',
    keywords: ['geriatric', 'elderly', 'elder gray', 'anticoagulant', 'fall', 'blood thinner'],
    sections: [
      {
        heading: 'Considerations',
        source: 'reference',
        items: [
          'Age ≥ 55 is a scorecard criterion (1 point) — low threshold to declare Trauma Alert.',
          'Beta-blockers may mask tachycardia; "normal" SBP may represent shock (consider SBP < 110 hypotensive).',
          'Anticoagulant / antiplatelet use + head strike → trauma center evaluation even if GCS 15.',
          'Ground-level falls cause significant injury — hip, spine, intracranial hemorrhage.',
          'Pad bony prominences; avoid prolonged backboard use.',
        ],
      },
    ],
  },

  // ─────────────────────────── MEDICAL ───────────────────────────
  {
    id: 'dsi-rsi',
    category: 'Medical',
    title: 'DSI / RSI Procedure',
    summary: 'Step-by-step checklist with pre-oxygenation and paralysis timers, 2-attempt hard stop.',
    level: 'ALS',
    dosing: ['rsi-ketamine', 'rsi-etomidate', 'rsi-rocuronium', 'rsi-succinylcholine', 'dsi-rocuronium-redose', 'post-ketamine', 'post-midazolam', 'post-fentanyl', 'shock-push-epi'],
    tools: [{ id: 'dsi', label: 'Interactive DSI / RSI Checklist' }],
    keywords: ['intubation', 'airway', 'delayed sequence', 'rapid sequence', 'paralysis', 'ett'],
    sections: [
      {
        heading: 'Critical Parameters',
        source: 'tfr',
        items: [
          'Pre-oxygenate for 3 minutes; target SpO2 > 94% before induction.',
          'Rocuronium 1 mg/kg — assess paralysis at 90 seconds; DSI redose 0.5 mg/kg if inadequate.',
          'Maximum 2 intubation attempts — then hard stop: supraglottic airway / BVM.',
          'Post-intubation sedation and analgesia are required (Ketamine, Midazolam, Fentanyl).',
        ],
      },
      {
        heading: 'Preparation (SOAP-ME)',
        source: 'reference',
        items: [
          'Suction — rigid, on and under the shoulder.',
          'Oxygen — NRB + nasal cannula 15 L (apneic oxygenation), BVM with PEEP valve.',
          'Airway — ETT + one size smaller, bougie, video laryngoscope, SGA backup, surgical kit.',
          'Positioning — ear-to-sternal notch, head elevated.',
          'Monitoring — SpO2, ECG, BP cycling q3 min, waveform EtCO2 ready.',
          'Equipment / meds — drawn up, labeled, push-dose pressor ready.',
        ],
      },
    ],
  },
  {
    id: 'sepsis',
    category: 'Medical',
    title: 'Sepsis Alert',
    summary: 'Screening criteria, EtCO2 / lactate surrogate, fluid resuscitation, early notification.',
    level: 'ALS',
    tools: [{ id: 'sepsis', label: 'Sepsis Alert Screen' }],
    keywords: ['infection', 'septic shock', 'sirs', 'fever', 'qsofa'],
    sections: [
      {
        heading: 'Sepsis Alert Criteria',
        source: 'reference',
        callout: { level: 'caution', text: 'VERIFY exact TFR Sepsis Alert criteria (thresholds vary by system).' },
        items: [
          'Suspected or confirmed infection, AND',
          '≥ 2 of: Temp > 38 °C (100.4 °F) or < 36 °C (96.8 °F); HR > 90; RR > 20; new altered mental status, AND',
          'Evidence of hypoperfusion: EtCO2 ≤ 25 mmHg, SBP < 90, or MAP < 65.',
        ],
      },
      {
        heading: 'Treatment',
        source: 'reference',
        items: [
          'Early notification — "Sepsis Alert" to receiving facility.',
          'Two large-bore IVs, crystalloid bolus 30 mL/kg (reassess lungs for overload).',
          'Persistent hypotension after fluids → vasopressor (norepinephrine) per protocol.',
        ],
      },
    ],
  },
  {
    id: 'stroke',
    category: 'Medical',
    title: 'Stroke / CVA — FAST-ED',
    summary: 'Last Known Well, BGL, FAST-ED LVO screen, stroke center destination.',
    level: 'BLS / ALS',
    tools: [{ id: 'stroke', label: 'FAST-ED / CVA Checklist' }],
    keywords: ['cva', 'stroke alert', 'lvo', 'last known well', 'lkw', 'thrombectomy', 'tpa', 'facial droop'],
    sections: [
      {
        heading: 'Critical Actions',
        source: 'reference',
        items: [
          'Establish Last Known Well (exact clock time) and a witness callback number.',
          'Check BGL — treat hypoglycemia (< 60 mg/dL) before stroke assessment.',
          'FAST-ED score ≥ 4 suggests Large Vessel Occlusion (LVO).',
          'Minimize scene time (goal < 15 min). Early Stroke Alert notification.',
        ],
      },
      {
        heading: 'Destination',
        source: 'reference',
        callout: {
          level: 'caution',
          text: 'LVO suspected (FAST-ED ≥ 4) within 24 h of LKW → Comprehensive / Thrombectomy-capable Stroke Center. Otherwise closest Stroke Center.',
        },
      },
    ],
  },
  {
    id: 'seizure',
    category: 'Medical',
    title: 'Seizure',
    summary: 'Active seizure management, IN midazolam when no IV, lorazepam IV/IO.',
    level: 'ALS',
    dosing: ['seizure-midazolam-in', 'seizure-lorazepam'],
    keywords: ['status epilepticus', 'convulsion', 'postictal', 'febrile seizure'],
    sections: [
      {
        heading: 'Benzodiazepines',
        source: 'tfr',
        items: [
          'No IV — Midazolam IN: Adult < 50 kg 5 mg; > 50 kg 10 mg (5 mg per nare). Peds 0.2 mg/kg IN via MAD (max 10 mg, 5 mg/nare).',
          'IV/IO — Lorazepam: Adult 2–4 mg slow IV/IO (max 8 mg). Peds 0.1 mg/kg IV/IO (max 4 mg).',
        ],
      },
      {
        heading: 'Supportive Care',
        source: 'reference',
        items: ['Protect from injury, recovery position, suction.', 'Check BGL — treat hypoglycemia.', 'Eclampsia (pregnant / ≤ 6 wk postpartum) → magnesium per protocol.'],
      },
    ],
  },
  {
    id: 'anaphylaxis',
    category: 'Medical',
    title: 'Allergic Reaction / Anaphylaxis',
    summary: 'IM epinephrine first, antihistamine, steroid.',
    level: 'BLS / ALS',
    dosing: ['ana-epi-im', 'ana-diphenhydramine', 'ana-methylpred', 'shock-push-epi'],
    keywords: ['allergy', 'hives', 'angioedema', 'epipen', 'bee sting', 'food allergy'],
    sections: [
      {
        heading: 'Medications',
        source: 'tfr',
        items: [
          'Epinephrine 1:1,000 IM — Adult 0.5 mg (repeat in 3-5 min). Peds 0.01 mg/kg (max single 0.5 mg).',
          'Diphenhydramine 1 mg/kg IV/IO/IM (max 50 mg).',
          'Methylprednisolone — Adult 125 mg IV/IO/IM. Peds 2 mg/kg (max 125 mg).',
        ],
      },
    ],
  },
  {
    id: 'pain',
    category: 'Medical',
    title: 'Pain Management',
    summary: 'Fentanyl (SBP ≥ 100) and sub-dissociative ketamine.',
    level: 'ALS',
    dosing: ['pain-fentanyl', 'pain-ketamine'],
    keywords: ['analgesia', 'fracture', 'burn pain', 'opioid'],
    sections: [
      {
        heading: 'Medications',
        source: 'tfr',
        items: [
          'Fentanyl — Adult 50–100 mcg slow IV q5 min (max 250 mcg). Peds 0.5 mcg/kg IV or 1.5 mcg/kg IN (max single 100 mcg).',
          'Ketamine — Adult > 70 kg 20 mg slow IV; < 70 kg 10 mg slow IV. May repeat ONCE at 10 min if alert.',
        ],
        callout: { level: 'danger', text: 'Fentanyl CONTRAINDICATED if SBP < 100 mmHg or signs of shock.' },
      },
    ],
  },
  {
    id: 'agitation',
    category: 'Medical',
    title: 'Behavioral Agitation / Hyperactive Delirium',
    summary: 'Scene safety, verbal de-escalation, midazolam.',
    level: 'ALS',
    dosing: ['agitation-midazolam', 'delirium-midazolam'],
    keywords: ['combative', 'psychiatric', 'excited delirium', 'restraint', 'violent'],
    sections: [
      {
        heading: 'Medications',
        source: 'tfr',
        items: ['Midazolam — Agitation 2.5–5 mg IV/IM/IN.', 'Hyperactive Delirium: 5–10 mg IN/IV.'],
      },
      {
        heading: 'Safety',
        source: 'reference',
        items: [
          'Law enforcement for scene safety; verbal de-escalation first.',
          'Never transport prone or hobbled. Continuous SpO2, ECG, EtCO2 after sedation.',
          'Check BGL and temperature — hyperthermia and acidosis drive arrest risk.',
        ],
      },
    ],
  },
];

export function getProtocol(id: string): Protocol | undefined {
  return PROTOCOLS.find((p) => p.id === id);
}
