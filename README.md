# TFR Medical Protocols & EMS Dose Calculator

An offline field reference and drug dose calculator for **Tampa Fire Rescue Medical Protocols (January 2026, v1.0)**.

Built with Expo SDK 58 (React Native 0.88, TypeScript strict), Expo Router, NativeWind (Tailwind), Zustand (persisted to AsyncStorage) and Fuse.js.

> ⚠️ **Field reference only.** The signed TFR protocol book and Online Medical Control (OLMC) always take precedence. See [Content that needs department sign-off](#content-that-needs-department-sign-off) before field use.

## Features

| Tab | What it does |
| --- | --- |
| **Protocols** | Universal, Cardiac, Respiratory, Trauma and Medical flowsheets. Each section is tagged **TFR v1.0** or **Verify vs TFR**. Links into the calculator and checklists. Night/Sunlight theme toggle. |
| **Calculator** | Adult/Peds toggle, kg/lb entry with conversion, Broselow color-zone selector (equipment sizes plus J/kg energies), optional SBP, medications grouped by complaint with a filter. The result card shows dose, drug box concentration, **volume in mL**, max single and max cumulative caps, and warnings. |
| **Alerts & Scores** | Adult and Pediatric Trauma Scorecards (TRAUMA ALERT at ≥ 2 pts), FAST-ED/CVA with Last Known Well, BGL and destination, Sepsis screen, DSI/RSI checklist, vasopressor drip calculator, vitals frequency. |
| **Search** | Typo-tolerant fuzzy search across protocols, doses, contraindications, hospitals, destination rules and tools. |

All data is embedded in TypeScript modules under `src/data/`. No clinical feature makes a network request. The only external link is the hospital address, which opens the device's maps app.

### Dosing safety guards
- Weight-based doses are **not shown** without a valid weight (0.5–350 kg). You get warnings for peds > 40 kg and adults < 35 kg.
- Per-dose caps (max single) are always enforced. When a cap applies, the card shows the capped value next to the original calculated dose.
- **Hard stop:** fentanyl shows *DO NOT ADMINISTER* and strikes through the dose when SBP < 100. If no SBP has been entered, it asks you to get one.
- Weight-banded doses (ketamine for pain at 70 kg, IN midazolam at 50 kg) put a weight exactly on the boundary in the **lower** band.
- Doses and volumes wrap rather than truncate, so a number is never cut off.
- Concentrations are printed on every result so you can check them against the vial in hand.
- Patient data persists between app launches. A **stale-patient banner** appears after 2 h, and **NEW PT** clears everything.
- DSI timers use saved timestamps, so they stay accurate if the app is backgrounded. The screen stays awake while the DSI checklist is open, and laryngoscopy hard-stops after 2 failed attempts.

## Getting started

```bash
npm install
npm start          # Expo dev server (press i / a / w)
npm test           # Jest unit tests for the dosing engine, scorecards and search
npm run typecheck  # tsc --noEmit
npm run export:web # static web build in dist/
npm run build:android # Expo cloud build of an installable Android APK (works without Git)
```

The app uses Reanimated (a NativeWind requirement), so use a development build (`npx expo run:ios|android` or `eas build --profile development`) if your Expo Go version doesn't match SDK 58.

## Project layout

```
src/
  app/                 Expo Router routes
    (tabs)/            Protocols · Calculator · Alerts & Scores · Search
    protocol/[id].tsx  Protocol flowsheet
    hospitals.tsx      Destination directory + bypass rules
    tools/             dsi · stroke · drip · score/[card]
  components/          UI primitives, dose result card, Broselow picker, scorecard, timer
  data/                ← ALL clinical content (edit here)
    dosingEntries.ts   Calculator dosing table (TFR parameters)
    drugBox.ts         Drug box concentrations → mL volumes
    broselow.ts        Color zones, reference weights, equipment
    protocols.ts       Flowsheet content
    scorecards.ts      Trauma / FAST-ED / Sepsis criteria + scoring
    hospitals.ts       Facilities, capabilities, bypass rules
  lib/                 Pure logic: dosing engine, units, search, routes (unit-tested)
  store/patient.ts     Zustand store (persisted)
  theme/               Night / Sunlight palettes (CSS variables → Tailwind tokens)
```

## Content that needs department sign-off

Every dose in the brief (RSI/DSI, post-intubation, arrest, push-dose epi, pain, seizure, agitation, anaphylaxis, and the 2–12 mcg/min adult pressor range) is in `src/data/dosingEntries.ts` exactly as given, and unit tests check each number. **The following were not in the brief.** They use general or national reference values and appear in the app as **"Verify vs TFR"**:

1. **Drug box concentrations** (`drugBox.ts`, `DRUG_BOX_VERIFIED = false`). Every mL volume depends on these. Confirm ketamine (50 vs 100 mg/mL), midazolam (5 vs 1 mg/mL), and so on.
2. **Hospital directory and bypass rules** (`hospitals.ts`, `HOSPITALS_VERIFIED = false`). Facility designations change, so reconcile them with the TFR General Protocols destination section.
3. **Trauma scorecard criteria wording.** These follow the Florida 64J-2.004/2.005 scorecards using Red = 2 pts and Blue = 1 pt, which gives the TFR "≥ 2 points" rule.
4. **Drip default mixes** (norepinephrine 4 mg/250 mL, epinephrine 1 mg/250 mL) and the **pediatric pressor range**.
5. **Broselow equipment sizes**, cardioversion/defibrillation energies, STEMI criteria, Autovent settings, Sepsis Alert thresholds, Whole Blood inclusion criteria, and geriatric trauma notes.

When a value is confirmed, change its section `source` to `'tfr'` or flip the `*_VERIFIED` flag. The UI labels update automatically.
