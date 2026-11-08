import { DRUGS } from '@/data/drugBox';
import { DOSING_ENTRIES, getEntry } from '@/data/dosingEntries';
import { checkWeight, computeDrip, evaluateEntry, type EntryResult } from '../dosing';
import { lbToKg, parseNumber, roundTo } from '../units';

const adult = (id: string, weightKg: number | null = 80, sbp: number | null = 120) =>
  evaluateEntry(getEntry(id)!, { patientType: 'adult', weightKg, sbp });
const peds = (id: string, weightKg: number | null = 20, sbp: number | null = 100) =>
  evaluateEntry(getEntry(id)!, { patientType: 'peds', weightKg, sbp });

const first = (r: EntryResult) => {
  const rule = r.rules[0];
  if (!rule) throw new Error('no rule');
  return rule;
};

describe('data integrity', () => {
  it('every entry references a known drug and has unique id', () => {
    const ids = new Set<string>();
    for (const e of DOSING_ENTRIES) {
      expect(DRUGS).toHaveProperty(e.drugId);
      expect(ids.has(e.id)).toBe(false);
      ids.add(e.id);
    }
  });

  it('no pediatric dose ever exceeds the adult protocol caps at 150 kg', () => {
    for (const e of DOSING_ENTRIES) {
      const r = evaluateEntry(e, { patientType: 'peds', weightKg: 150, sbp: 120 });
      for (const rule of r.rules) {
        if (rule.maxSingle !== undefined && rule.dose) expect(rule.dose.high).toBeLessThanOrEqual(rule.maxSingle);
      }
    }
  });
});

describe('weight guards', () => {
  it('rejects missing, zero, and absurd weights', () => {
    expect(checkWeight(null, 'adult').ok).toBe(false);
    expect(checkWeight(0, 'adult').ok).toBe(false);
    expect(checkWeight(400, 'adult').ok).toBe(false);
  });
  it('warns on large peds and small adults', () => {
    expect(checkWeight(45, 'peds').warnings).toHaveLength(1);
    expect(checkWeight(30, 'adult').warnings).toHaveLength(1);
    expect(checkWeight(70, 'adult').warnings).toHaveLength(0);
  });
  it('weight-based rules require weight', () => {
    expect(first(adult('rsi-etomidate', null)).needsWeight).toBe(true);
    expect(first(adult('rsi-etomidate', 500)).needsWeight).toBe(true);
  });
});

describe('RSI / DSI', () => {
  it('etomidate 0.3 mg/kg @ 2 mg/mL', () => {
    const r = first(adult('rsi-etomidate', 80));
    expect(r.dose).toEqual({ low: 24, high: 24 });
    expect(r.volumeMl).toEqual({ low: 12, high: 12 });
  });
  it('ketamine RSI 2 mg/kg adult & peds', () => {
    expect(first(adult('rsi-ketamine', 80)).dose?.high).toBe(160);
    expect(first(peds('rsi-ketamine', 20)).dose?.high).toBe(40);
  });
  it('succinylcholine 1.5 mg/kg', () => {
    expect(first(adult('rsi-succinylcholine', 80)).dose?.high).toBe(120);
  });
  it('rocuronium 1 mg/kg and 0.5 mg/kg DSI redose', () => {
    expect(first(adult('rsi-rocuronium', 80)).dose?.high).toBe(80);
    expect(first(adult('dsi-rocuronium-redose', 80)).dose?.high).toBe(40);
  });
});

describe('Post-intubation', () => {
  it('ketamine adult 2 mg/kg vs peds 1 mg/kg', () => {
    expect(first(adult('post-ketamine', 80)).dose?.high).toBe(160);
    expect(first(peds('post-ketamine', 20)).dose?.high).toBe(20);
  });
  it('midazolam adult 2.5-5 mg; peds 0.1-0.2 mg/kg capped at 5 mg', () => {
    expect(first(adult('post-midazolam')).dose).toEqual({ low: 2.5, high: 5 });
    expect(first(peds('post-midazolam', 20)).dose).toEqual({ low: 2, high: 4 });
    const big = first(peds('post-midazolam', 40));
    expect(big.dose).toEqual({ low: 4, high: 5 });
    expect(big.capped).toBe(true);
  });
  it('fentanyl adult 100 mcg (max 250 cumulative); peds 1 mcg/kg max 50', () => {
    const a = first(adult('post-fentanyl'));
    expect(a.dose?.high).toBe(100);
    expect(a.maxCumulative).toBe(250);
    expect(first(peds('post-fentanyl', 30)).dose?.high).toBe(30);
    expect(first(peds('post-fentanyl', 60)).dose?.high).toBe(50);
  });
});

describe('Cardiac arrest', () => {
  it('epi 1:10,000 adult 1 mg = 10 mL, max 3 mg', () => {
    const r = first(adult('arrest-epi'));
    expect(r.dose?.high).toBe(1);
    expect(r.volumeMl?.high).toBe(10);
    expect(r.maxCumulative).toBe(3);
  });
  it('epi peds 0.01 mg/kg = 0.1 mL/kg, max 1 mg', () => {
    const r = first(peds('arrest-epi', 20));
    expect(r.dose?.high).toBe(0.2);
    expect(r.volumeMl?.high).toBe(2);
    expect(first(peds('arrest-epi', 120)).dose?.high).toBe(1);
  });
  it('amiodarone adult 300 then 150', () => {
    const r = first(adult('arrest-amiodarone'));
    expect(r.schedule?.map((d) => d.dose)).toEqual([300, 150]);
    expect(r.schedule?.map((d) => d.volumeMl)).toEqual([6, 3]);
    expect(r.maxCumulative).toBe(450);
  });
  it('amiodarone peds 5 mg/kg, max single 300', () => {
    expect(first(peds('arrest-amiodarone', 20)).dose?.high).toBe(100);
    const big = first(peds('arrest-amiodarone', 70));
    expect(big.dose?.high).toBe(300);
    expect(big.uncappedDose?.high).toBe(350);
    expect(big.capped).toBe(true);
  });
});

describe('Shock', () => {
  it('push-dose epi 10-20 mcg = 1-2 mL with mixing steps, no peds dose', () => {
    const r = adult('shock-push-epi');
    expect(first(r).volumeMl).toEqual({ low: 1, high: 2 });
    expect(r.drug.preparation?.length).toBeGreaterThan(0);
    expect(peds('shock-push-epi').notInProtocol).toBe(true);
  });
  it('drip: 4 mg / 250 mL at 8 mcg/min = 30 mL/hr = 30 gtt/min micro-drip', () => {
    const d = computeDrip({ rate: 8, rateUnit: 'mcg/min', weightKg: null, drugMg: 4, bagMl: 250, dropFactor: 60 });
    expect(d.ok).toBe(true);
    expect(d.concentrationMcgPerMl).toBe(16);
    expect(d.mlPerHr).toBe(30);
    expect(d.gttPerMin).toBe(30);
  });
  it('weight-based drip requires weight', () => {
    expect(computeDrip({ rate: 0.1, rateUnit: 'mcg/kg/min', weightKg: null, drugMg: 1, bagMl: 250, dropFactor: 60 }).ok).toBe(false);
    const d = computeDrip({ rate: 0.1, rateUnit: 'mcg/kg/min', weightKg: 20, drugMg: 1, bagMl: 250, dropFactor: 60 });
    expect(d.mcgPerMin).toBe(2);
    expect(d.mlPerHr).toBe(30);
  });
});

describe('Pain', () => {
  it('fentanyl adult 50-100 mcg, max 250', () => {
    const r = first(adult('pain-fentanyl'));
    expect(r.dose).toEqual({ low: 50, high: 100 });
    expect(r.maxCumulative).toBe(250);
  });
  it('fentanyl peds IV 0.5 mcg/kg and IN 1.5 mcg/kg, max 100', () => {
    const r = peds('pain-fentanyl', 20);
    expect(r.rules.map((x) => x.dose?.high)).toEqual([10, 30]);
    const big = peds('pain-fentanyl', 80);
    expect(big.rules.map((x) => x.dose?.high)).toEqual([40, 100]);
  });
  it('fentanyl hard stop when SBP < 100 and caution when SBP unknown', () => {
    expect(adult('pain-fentanyl', 80, 98).contraindicated).toBe(true);
    expect(adult('pain-fentanyl', 80, 100).contraindicated).toBe(false);
    const unknown = adult('pain-fentanyl', 80, null);
    expect(unknown.contraindicated).toBe(false);
    expect(unknown.warnings.some((w) => w.text.startsWith('Obtain SBP'))).toBe(true);
  });
  it('ketamine pain: >70 kg = 20 mg, ≤70 kg = 10 mg', () => {
    expect(first(adult('pain-ketamine', 71)).dose?.high).toBe(20);
    expect(first(adult('pain-ketamine', 70)).dose?.high).toBe(10);
    expect(first(adult('pain-ketamine', 55)).dose?.high).toBe(10);
  });
});

describe('Seizure & agitation', () => {
  it('midazolam IN adult: ≤50 kg 5 mg, >50 kg 10 mg', () => {
    expect(first(adult('seizure-midazolam-in', 50)).dose?.high).toBe(5);
    expect(first(adult('seizure-midazolam-in', 51)).dose?.high).toBe(10);
  });
  it('midazolam IN peds 0.2 mg/kg max 10', () => {
    expect(first(peds('seizure-midazolam-in', 20)).dose?.high).toBe(4);
    expect(first(peds('seizure-midazolam-in', 60)).dose?.high).toBe(10);
  });
  it('lorazepam adult 2-4 mg max 8; peds 0.1 mg/kg max 4', () => {
    const a = first(adult('seizure-lorazepam'));
    expect(a.dose).toEqual({ low: 2, high: 4 });
    expect(a.maxCumulative).toBe(8);
    expect(first(peds('seizure-lorazepam', 20)).dose?.high).toBe(2);
    expect(first(peds('seizure-lorazepam', 50)).dose?.high).toBe(4);
  });
  it('agitation & delirium midazolam ranges', () => {
    expect(first(adult('agitation-midazolam')).dose).toEqual({ low: 2.5, high: 5 });
    expect(first(adult('delirium-midazolam')).dose).toEqual({ low: 5, high: 10 });
  });
});

describe('Anaphylaxis', () => {
  it('epi 1:1,000 adult 0.5 mg IM; peds 0.01 mg/kg max 0.5', () => {
    expect(first(adult('ana-epi-im')).volumeMl?.high).toBe(0.5);
    expect(first(peds('ana-epi-im', 15)).dose?.high).toBe(0.15);
    expect(first(peds('ana-epi-im', 70)).dose?.high).toBe(0.5);
  });
  it('diphenhydramine 1 mg/kg max 50 (adult and peds)', () => {
    expect(first(adult('ana-diphenhydramine', 80)).dose?.high).toBe(50);
    expect(first(peds('ana-diphenhydramine', 20)).dose?.high).toBe(20);
  });
  it('methylprednisolone adult 125 mg = 2 mL; peds 2 mg/kg max 125', () => {
    expect(first(adult('ana-methylpred')).volumeMl?.high).toBe(2);
    expect(first(peds('ana-methylpred', 20)).dose?.high).toBe(40);
    expect(first(peds('ana-methylpred', 70)).dose?.high).toBe(125);
  });
});

describe('units', () => {
  it('converts lb to kg', () => {
    expect(roundTo(lbToKg(176), 1)).toBe(79.8);
  });
  it('rounds half up without float drift', () => {
    expect(roundTo(1.005, 2)).toBe(1.01);
    expect(roundTo(0.1 * 3, 2)).toBe(0.3);
  });
  it('parses user input safely', () => {
    expect(parseNumber('72.5')).toBe(72.5);
    expect(parseNumber('72,5')).toBe(72.5);
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('1.2.3')).toBeNull();
  });
});
