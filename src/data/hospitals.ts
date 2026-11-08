/**
 * Regional receiving facility directory + destination/bypass rules.
 *
 * ⚠️ TEMPLATE DATA. Facility designations change (state trauma verification,
 * Joint Commission stroke certification, PCI/burn capability). The entries
 * below reflect publicly known designations at the time of writing and MUST be
 * reconciled with the TFR General Protocols destination section before field
 * use. The UI shows this banner on every hospital screen while
 * HOSPITALS_VERIFIED is false.
 */
export const HOSPITALS_VERIFIED = false;

export type Capability =
  | 'Level I Trauma'
  | 'Level II Trauma'
  | 'Pediatric Trauma'
  | 'Burn Center'
  | 'Comprehensive Stroke'
  | 'Thrombectomy-Capable Stroke'
  | 'Primary Stroke'
  | 'PCI / STEMI'
  | 'Pediatric ED'
  | 'Labor & Delivery'
  | 'Psychiatric'
  | 'Hyperbaric'
  | 'Free-standing ED';

export interface Hospital {
  id: string;
  name: string;
  shortName: string;
  area: string;
  address: string;
  capabilities: readonly Capability[];
  notes?: string;
}

export const CAPABILITY_FILTERS: readonly { label: string; match: readonly Capability[] }[] = [
  { label: 'Trauma', match: ['Level I Trauma', 'Level II Trauma'] },
  { label: 'Peds Trauma', match: ['Pediatric Trauma'] },
  { label: 'Burn', match: ['Burn Center'] },
  { label: 'Stroke (LVO)', match: ['Comprehensive Stroke', 'Thrombectomy-Capable Stroke'] },
  { label: 'Stroke', match: ['Comprehensive Stroke', 'Thrombectomy-Capable Stroke', 'Primary Stroke'] },
  { label: 'STEMI / PCI', match: ['PCI / STEMI'] },
  { label: 'Pediatric', match: ['Pediatric ED', 'Pediatric Trauma'] },
  { label: 'L&D', match: ['Labor & Delivery'] },
];

export const HOSPITALS: readonly Hospital[] = [
  {
    id: 'tgh',
    name: 'Tampa General Hospital',
    shortName: 'TGH',
    area: 'Davis Islands',
    address: '1 Tampa General Cir, Tampa, FL 33606',
    capabilities: ['Level I Trauma', 'Pediatric Trauma', 'Burn Center', 'Comprehensive Stroke', 'PCI / STEMI', 'Pediatric ED', 'Labor & Delivery'],
    notes: 'Regional burn center. Adult & pediatric trauma.',
  },
  {
    id: 'sjh',
    name: "St. Joseph's Hospital",
    shortName: "St. Joseph's",
    area: 'Central Tampa',
    address: '3001 W Dr Martin Luther King Jr Blvd, Tampa, FL 33607',
    capabilities: ['Level II Trauma', 'Comprehensive Stroke', 'PCI / STEMI', 'Labor & Delivery'],
    notes: "Co-located with St. Joseph's Children's Hospital.",
  },
  {
    id: 'sjch',
    name: "St. Joseph's Children's Hospital",
    shortName: "St. Joseph's Children's",
    area: 'Central Tampa',
    address: '3001 W Dr Martin Luther King Jr Blvd, Tampa, FL 33607',
    capabilities: ['Pediatric Trauma', 'Pediatric ED'],
  },
  {
    id: 'adventhealth-tampa',
    name: 'AdventHealth Tampa',
    shortName: 'AH Tampa',
    area: 'North Tampa',
    address: '3100 E Fletcher Ave, Tampa, FL 33613',
    capabilities: ['Comprehensive Stroke', 'PCI / STEMI', 'Labor & Delivery'],
  },
  {
    id: 'sjh-north',
    name: "St. Joseph's Hospital-North",
    shortName: "St. Joseph's North",
    area: 'Lutz',
    address: '4211 Van Dyke Rd, Lutz, FL 33558',
    capabilities: ['Primary Stroke', 'Labor & Delivery'],
  },
  {
    id: 'sjh-south',
    name: "St. Joseph's Hospital-South",
    shortName: "St. Joseph's South",
    area: 'Riverview',
    address: '6901 Simmons Loop, Riverview, FL 33578',
    capabilities: ['Primary Stroke', 'Labor & Delivery'],
  },
  {
    id: 'haley-va',
    name: 'James A. Haley Veterans’ Hospital',
    shortName: 'Haley VA',
    area: 'North Tampa',
    address: '13000 Bruce B Downs Blvd, Tampa, FL 33612',
    capabilities: ['PCI / STEMI'],
    notes: 'Veteran patients — confirm eligibility/acceptance per protocol.',
  },
];

export interface BypassRule {
  id: string;
  condition: string;
  destination: string;
  capabilities: readonly Capability[];
  notes?: string;
}

/** Destination rules (reference — reconcile with TFR General protocols). */
export const BYPASS_RULES: readonly BypassRule[] = [
  {
    id: 'trauma-adult',
    condition: 'Adult TRAUMA ALERT (scorecard ≥ 2 points)',
    destination: 'Closest Level I or Level II Trauma Center — bypass non-trauma EDs.',
    capabilities: ['Level I Trauma', 'Level II Trauma'],
  },
  {
    id: 'trauma-peds',
    condition: 'Pediatric TRAUMA ALERT',
    destination: 'Pediatric Trauma Center.',
    capabilities: ['Pediatric Trauma'],
  },
  {
    id: 'burn',
    condition: 'Major burns (partial/full thickness ≥ 15% TBSA adult / ≥ 10% peds, face/airway, circumferential, electrical, inhalation)',
    destination: 'Burn Center; if Trauma Alert with burns, trauma center per OLMC.',
    capabilities: ['Burn Center'],
  },
  {
    id: 'stroke-lvo',
    condition: 'Suspected LVO (FAST-ED ≥ 4) and LKW ≤ 24 h',
    destination: 'Comprehensive / Thrombectomy-capable Stroke Center.',
    capabilities: ['Comprehensive Stroke', 'Thrombectomy-Capable Stroke'],
  },
  {
    id: 'stroke',
    condition: 'Stroke symptoms, FAST-ED < 4',
    destination: 'Closest certified Stroke Center.',
    capabilities: ['Comprehensive Stroke', 'Thrombectomy-Capable Stroke', 'Primary Stroke'],
  },
  {
    id: 'stemi',
    condition: 'STEMI or post-arrest ROSC with STEMI',
    destination: 'Closest PCI-capable center (STEMI Alert, transmit 12-lead).',
    capabilities: ['PCI / STEMI'],
  },
  {
    id: 'ob',
    condition: 'Pregnancy ≥ 20 weeks with OB complaint',
    destination: 'Facility with Labor & Delivery.',
    capabilities: ['Labor & Delivery'],
  },
  {
    id: 'unstable',
    condition: 'Unmanageable airway or traumatic arrest',
    destination: 'Closest emergency department for stabilization.',
    capabilities: [],
    notes: 'Notify OLMC.',
  },
];

export function hospitalsWith(caps: readonly Capability[]): Hospital[] {
  if (caps.length === 0) return [...HOSPITALS];
  return HOSPITALS.filter((h) => h.capabilities.some((c) => caps.includes(c)));
}
