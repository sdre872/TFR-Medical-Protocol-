import { ADULT_TRAUMA, FAST_ED, PEDS_TRAUMA, evaluateSepsis, isAlert, isComplete, scoreCard, toggleCriterion, type Selection } from '@/data/scorecards';
import { BROSELOW_ZONES, zoneForWeight } from '@/data/broselow';
import { PROTOCOLS } from '@/data/protocols';
import { getEntry } from '@/data/dosingEntries';
import { buildSearchIndex, search } from '../search';

const pick = (card: typeof ADULT_TRAUMA, pairs: [string, string][]): Selection =>
  pairs.reduce<Selection>((s, [c, k]) => toggleCriterion(card, s, c, k), {});

describe('adult trauma scorecard', () => {
  it('single red criterion = alert', () => {
    expect(isAlert(ADULT_TRAUMA, pick(ADULT_TRAUMA, [['airway', 'airway-assist']]))).toBe(true);
  });
  it('single blue = no alert, two blue = alert', () => {
    expect(isAlert(ADULT_TRAUMA, pick(ADULT_TRAUMA, [['age', 'age-55']]))).toBe(false);
    expect(isAlert(ADULT_TRAUMA, pick(ADULT_TRAUMA, [['age', 'age-55'], ['mechanism', 'moi-eject']]))).toBe(true);
  });
  it('single-select components cannot double count', () => {
    const s = pick(ADULT_TRAUMA, [['bmr', 'bmr-4'], ['bmr', 'bmr-5']]);
    expect(scoreCard(ADULT_TRAUMA, s).total).toBe(1);
  });
  it('toggling twice clears', () => {
    expect(scoreCard(ADULT_TRAUMA, pick(ADULT_TRAUMA, [['age', 'age-55'], ['age', 'age-55']])).total).toBe(0);
  });
});

describe('peds trauma scorecard', () => {
  it('size + altered LOC = alert', () => {
    expect(isAlert(PEDS_TRAUMA, pick(PEDS_TRAUMA, [['size', 'size-11'], ['consciousness', 'loc-altered']]))).toBe(true);
  });
});

describe('FAST-ED', () => {
  it('scores and requires completion', () => {
    const s = pick(FAST_ED, [['face', 'face-1'], ['arm', 'arm-2'], ['speech', 'speech-1']]);
    expect(scoreCard(FAST_ED, s).total).toBe(4);
    expect(isComplete(FAST_ED, s)).toBe(false);
    const full = pick(FAST_ED, [['face', 'face-1'], ['arm', 'arm-2'], ['speech', 'speech-1'], ['eye', 'eye-0'], ['denial', 'denial-0']]);
    expect(isComplete(FAST_ED, full)).toBe(true);
    expect(isAlert(FAST_ED, full)).toBe(true);
  });
});

describe('sepsis', () => {
  it('needs infection + 2 SIRS + hypoperfusion', () => {
    expect(evaluateSepsis({ 'infection:infection': true, 'sirs:hr': true, 'sirs:rr': true }).alert).toBe(false);
    expect(evaluateSepsis({ 'infection:infection': true, 'sirs:hr': true, 'sirs:rr': true, 'perfusion:etco2': true }).alert).toBe(true);
  });
});

describe('broselow', () => {
  it('maps weights to zones without gaps 3–36 kg', () => {
    for (let kg = 3; kg <= 36.9; kg += 0.1) expect(zoneForWeight(kg)).toBeDefined();
    expect(zoneForWeight(7.5)?.id).toBe('pink');
    expect(zoneForWeight(10)?.id).toBe('purple');
    expect(zoneForWeight(40)).toBeUndefined();
  });
  it('reference weight sits inside its zone', () => {
    for (const z of BROSELOW_ZONES) expect(zoneForWeight(z.refKg)?.id).toBe(z.id);
  });
});

describe('protocol links', () => {
  it('every protocol dosing link resolves', () => {
    for (const p of PROTOCOLS) for (const id of p.dosing ?? []) expect(getEntry(id)).toBeDefined();
  });
});

describe('search', () => {
  const index = buildSearchIndex();
  it('finds drugs by brand name with a typo', () => {
    expect(search(index, 'versd')[0]?.item.title).toContain('Midazolam');
    expect(search(index, 'ketamin')[0]?.item.title).toContain('Ketamine');
  });
  it('finds protocols and hospitals', () => {
    expect(search(index, 'cpap peep')[0]?.item.kind).toBe('protocol');
    expect(search(index, 'burn center').some((r) => r.item.kind === 'hospital')).toBe(true);
    expect(search(index, 'tampa general')[0]?.item.kind).toBe('hospital');
    expect(search(index, 'trauma alert')[0]?.item.title).toMatch(/Trauma/);
  });
});
