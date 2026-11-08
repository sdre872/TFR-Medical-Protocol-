import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Selection } from '@/data/scorecards';
import type { PatientType } from '@/lib/types';
import { parseNumber, toKg, type WeightUnit } from '@/lib/units';

export type ThemeName = 'dark' | 'light';

/** Patient data older than this triggers a "stale patient" banner. */
export const STALE_AFTER_MS = 2 * 60 * 60 * 1000;

interface DsiState {
  preoxStartedAt: number | null;
  paralyticAt: number | null;
  attempts: number;
  checks: Record<string, boolean>;
}

interface StrokeState {
  lkw: number | null;
  bgl: string;
}

interface PatientState {
  // Patient parameters
  patientType: PatientType;
  weightInput: string;
  weightUnit: WeightUnit;
  broselowId: string | null;
  sbpInput: string;
  selectedEntryId: string | null;
  /** Last time any patient field was changed (ms epoch). */
  touchedAt: number | null;

  // Checklists
  scorecards: Record<string, Selection>;
  stroke: StrokeState;
  dsi: DsiState;

  // App prefs (survive patient reset)
  theme: ThemeName;

  setPatientType: (t: PatientType) => void;
  setWeight: (input: string, unit?: WeightUnit) => void;
  setWeightUnit: (u: WeightUnit) => void;
  selectBroselow: (id: string | null, refKg?: number) => void;
  setSbp: (input: string) => void;
  selectEntry: (id: string | null) => void;
  setScorecard: (id: string, sel: Selection) => void;
  setStroke: (s: Partial<StrokeState>) => void;
  setDsi: (s: Partial<DsiState>) => void;
  resetDsi: () => void;
  setTheme: (t: ThemeName) => void;
  resetPatient: () => void;
}

const emptyDsi: DsiState = { preoxStartedAt: null, paralyticAt: null, attempts: 0, checks: {} };

const emptyPatient = {
  patientType: 'adult' as PatientType,
  weightInput: '',
  weightUnit: 'kg' as WeightUnit,
  broselowId: null,
  sbpInput: '',
  selectedEntryId: null,
  touchedAt: null,
  scorecards: {},
  stroke: { lkw: null, bgl: '' },
  dsi: emptyDsi,
};

export const usePatient = create<PatientState>()(
  persist(
    (set) => {
      const touch = () => ({ touchedAt: Date.now() });
      return {
        ...emptyPatient,
        theme: 'dark',

        setPatientType: (patientType) =>
          set((s) => ({ patientType, broselowId: patientType === 'adult' ? null : s.broselowId, ...touch() })),
        setWeight: (weightInput, unit) =>
          set((s) => ({ weightInput, weightUnit: unit ?? s.weightUnit, broselowId: null, ...touch() })),
        setWeightUnit: (weightUnit) =>
          set((s) => {
            // Convert the typed number so the patient's actual weight is preserved.
            const n = parseNumber(s.weightInput);
            if (n === null || weightUnit === s.weightUnit) return { weightUnit };
            const kg = toKg(n, s.weightUnit);
            const v = weightUnit === 'kg' ? kg : kg * 2.20462;
            return { weightUnit, weightInput: String(Math.round(v * 10) / 10), ...touch() };
          }),
        selectBroselow: (broselowId, refKg) =>
          set(() => ({
            broselowId,
            ...(refKg !== undefined ? { weightInput: String(refKg), weightUnit: 'kg' as WeightUnit } : {}),
            ...touch(),
          })),
        setSbp: (sbpInput) => set(() => ({ sbpInput, ...touch() })),
        selectEntry: (selectedEntryId) => set(() => ({ selectedEntryId })),
        setScorecard: (id, sel) => set((s) => ({ scorecards: { ...s.scorecards, [id]: sel }, ...touch() })),
        setStroke: (p) => set((s) => ({ stroke: { ...s.stroke, ...p }, ...touch() })),
        setDsi: (p) => set((s) => ({ dsi: { ...s.dsi, ...p }, ...touch() })),
        resetDsi: () => set(() => ({ dsi: emptyDsi })),
        setTheme: (theme) => set(() => ({ theme })),
        resetPatient: () => set(() => ({ ...emptyPatient })),
      };
    },
    {
      name: 'tfr-patient-v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ patientType, weightInput, weightUnit, broselowId, sbpInput, selectedEntryId, touchedAt, scorecards, stroke, dsi, theme }) => ({
        patientType,
        weightInput,
        weightUnit,
        broselowId,
        sbpInput,
        selectedEntryId,
        touchedAt,
        scorecards,
        stroke,
        dsi,
        theme,
      }),
    },
  ),
);

/** Derived weight in kg (null if empty/invalid). */
export function useWeightKg(): number | null {
  return usePatient((s) => {
    const n = parseNumber(s.weightInput);
    return n === null ? null : toKg(n, s.weightUnit);
  });
}

export function useSbp(): number | null {
  return usePatient((s) => parseNumber(s.sbpInput));
}
