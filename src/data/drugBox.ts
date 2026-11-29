import type { Drug } from '@/lib/types';

/**
 * ALS drug box concentrations used for volume calculations.
 *
 * ⚠️ These are the most common commercially supplied concentrations. They have
 * NOT been confirmed against the current TFR ALS drug box inventory. Every
 * result card prints the concentration it used so the crew can cross-check
 * the vial in hand. Update this single file if TFR stocks a different
 * concentration — all volumes are derived from it.
 */
export const DRUG_BOX_VERIFIED = false;

export const DRUGS = {
  etomidate: {
    id: 'etomidate',
    name: 'Etomidate',
    unit: 'mg',
    concentration: { amount: 2, perMl: 1, label: '2 mg/mL (40 mg / 20 mL)' },
  },
  ketamine: {
    id: 'ketamine',
    name: 'Ketamine',
    unit: 'mg',
    concentration: { amount: 50, perMl: 1, label: '50 mg/mL (500 mg / 10 mL)' },
  },
  succinylcholine: {
    id: 'succinylcholine',
    name: 'Succinylcholine',
    unit: 'mg',
    concentration: { amount: 20, perMl: 1, label: '20 mg/mL (200 mg / 10 mL)' },
  },
  rocuronium: {
    id: 'rocuronium',
    name: 'Rocuronium',
    unit: 'mg',
    concentration: { amount: 10, perMl: 1, label: '10 mg/mL (50 mg / 5 mL)' },
  },
  midazolam: {
    id: 'midazolam',
    name: 'Midazolam',
    unit: 'mg',
    concentration: { amount: 5, perMl: 1, label: '5 mg/mL (10 mg / 2 mL)' },
  },
  fentanyl: {
    id: 'fentanyl',
    name: 'Fentanyl',
    unit: 'mcg',
    concentration: { amount: 50, perMl: 1, label: '50 mcg/mL (100 mcg / 2 mL)' },
  },
  epi10k: {
    id: 'epi10k',
    name: 'Epinephrine 1:10,000 (0.1 mg/mL)',
    unit: 'mg',
    concentration: { amount: 0.1, perMl: 1, label: '0.1 mg/mL (1 mg / 10 mL)' },
  },
  epi1k: {
    id: 'epi1k',
    name: 'Epinephrine 1:1,000 (1 mg/mL)',
    unit: 'mg',
    concentration: { amount: 1, perMl: 1, label: '1 mg/mL (1 mg / 1 mL)' },
  },
  pushDoseEpi: {
    id: 'pushDoseEpi',
    name: 'Push-Dose Epinephrine (10 mcg/mL)',
    unit: 'mcg',
    concentration: { amount: 10, perMl: 1, label: '10 mcg/mL (mixed — 100 mcg / 10 mL)' },
    preparation: [
      'Waste 1 mL from a 10 mL NS pre-filled flush (leaves 9 mL).',
      'Draw 1 mL of Epinephrine 1:10,000 (0.1 mg/mL = 100 mcg) into the flush.',
      'Mix and LABEL: "Epi 10 mcg/mL". Total 10 mL = 100 mcg.',
    ],
  },
  amiodarone: {
    id: 'amiodarone',
    name: 'Amiodarone',
    unit: 'mg',
    concentration: { amount: 50, perMl: 1, label: '50 mg/mL (150 mg / 3 mL)' },
  },
  lorazepam: {
    id: 'lorazepam',
    name: 'Lorazepam',
    unit: 'mg',
    concentration: { amount: 2, perMl: 1, label: '2 mg/mL (2 mg / 1 mL)' },
  },
  diphenhydramine: {
    id: 'diphenhydramine',
    name: 'Diphenhydramine',
    unit: 'mg',
    concentration: { amount: 50, perMl: 1, label: '50 mg/mL (50 mg / 1 mL)' },
  },
  methylprednisolone: {
    id: 'methylprednisolone',
    name: 'Methylprednisolone',
    unit: 'mg',
    concentration: { amount: 125, perMl: 2, label: '62.5 mg/mL (125 mg / 2 mL reconstituted)' },
    preparation: ['Reconstitute Act-O-Vial: press activator, invert gently until dissolved (125 mg / 2 mL).'],
  },
} as const satisfies Record<string, Drug>;

export type DrugId = keyof typeof DRUGS;

export function getDrug(id: string): Drug | undefined {
  return (DRUGS as Record<string, Drug>)[id];
}
