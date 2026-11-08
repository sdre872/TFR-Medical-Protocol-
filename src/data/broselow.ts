/**
 * Broselow-Luten color zones with reference weights and equipment sizes.
 *
 * Source: general reference (Broselow pediatric emergency tape). Equipment sizes
 * differ slightly between tape editions — ALWAYS confirm against the physical
 * tape / pediatric bag carried on the unit.
 */
export interface BroselowZone {
  id: string;
  color: string;
  /** Swatch hex for the UI. */
  hex: string;
  /** Dark text on light swatches. */
  textHex: string;
  minKg: number;
  maxKg: number;
  /** Weight used for dosing when the zone is selected. */
  refKg: number;
  ett: string;
  ettDepthCm: string;
  blade: string;
  opa: string;
  supraglottic: string;
  suction: string;
  ngt: string;
  ioNeedle: string;
}

export const BROSELOW_ZONES: readonly BroselowZone[] = [
  { id: 'grey', color: 'Grey', hex: '#9E9E9E', textHex: '#111111', minKg: 3, maxKg: 5, refKg: 4, ett: '3.0 cuffed / 3.5 uncuffed', ettDepthCm: '9–9.5', blade: 'Miller 0–1', opa: '50 mm', supraglottic: 'i-gel 1', suction: '6–8 Fr', ngt: '5–8 Fr', ioNeedle: '15 mm (pink)' },
  { id: 'pink', color: 'Pink', hex: '#F48FB1', textHex: '#111111', minKg: 6, maxKg: 7, refKg: 6.5, ett: '3.0 cuffed / 3.5 uncuffed', ettDepthCm: '10–10.5', blade: 'Miller 1', opa: '50 mm', supraglottic: 'i-gel 1.5', suction: '8 Fr', ngt: '5–8 Fr', ioNeedle: '15 mm (pink)' },
  { id: 'red', color: 'Red', hex: '#E53935', textHex: '#FFFFFF', minKg: 8, maxKg: 9, refKg: 8.5, ett: '3.5 cuffed / 3.5 uncuffed', ettDepthCm: '10.5–11', blade: 'Miller 1', opa: '50 mm', supraglottic: 'i-gel 1.5', suction: '8 Fr', ngt: '8–10 Fr', ioNeedle: '15 mm (pink)' },
  { id: 'purple', color: 'Purple', hex: '#8E24AA', textHex: '#FFFFFF', minKg: 10, maxKg: 11, refKg: 10.5, ett: '3.5 cuffed / 4.0 uncuffed', ettDepthCm: '11–12', blade: 'Miller 1', opa: '60 mm', supraglottic: 'i-gel 2', suction: '10 Fr', ngt: '10 Fr', ioNeedle: '15 mm (pink)' },
  { id: 'yellow', color: 'Yellow', hex: '#FDD835', textHex: '#111111', minKg: 12, maxKg: 14, refKg: 13, ett: '4.0 cuffed / 4.5 uncuffed', ettDepthCm: '12.5–13.5', blade: 'Miller 2', opa: '60 mm', supraglottic: 'i-gel 2', suction: '10 Fr', ngt: '10 Fr', ioNeedle: '15 mm (pink)' },
  { id: 'white', color: 'White', hex: '#FAFAFA', textHex: '#111111', minKg: 15, maxKg: 18, refKg: 16.5, ett: '4.5 cuffed / 5.0 uncuffed', ettDepthCm: '14–15', blade: 'Miller 2 / Mac 2', opa: '70 mm', supraglottic: 'i-gel 2', suction: '10 Fr', ngt: '12 Fr', ioNeedle: '15 mm (pink)' },
  { id: 'blue', color: 'Blue', hex: '#1E88E5', textHex: '#FFFFFF', minKg: 19, maxKg: 23, refKg: 21, ett: '5.0 cuffed / 5.5 uncuffed', ettDepthCm: '15.5–16.5', blade: 'Miller 2 / Mac 2', opa: '80 mm', supraglottic: 'i-gel 2.5', suction: '10 Fr', ngt: '12–14 Fr', ioNeedle: '15–25 mm' },
  { id: 'orange', color: 'Orange', hex: '#FB8C00', textHex: '#111111', minKg: 24, maxKg: 29, refKg: 26.5, ett: '5.5–6.0 cuffed', ettDepthCm: '17–18', blade: 'Miller 2–3 / Mac 2–3', opa: '80 mm', supraglottic: 'i-gel 2.5', suction: '10 Fr', ngt: '14–18 Fr', ioNeedle: '25 mm (blue)' },
  { id: 'green', color: 'Green', hex: '#43A047', textHex: '#FFFFFF', minKg: 30, maxKg: 36, refKg: 33, ett: '6.0–6.5 cuffed', ettDepthCm: '18.5–19.5', blade: 'Miller 3 / Mac 3', opa: '90 mm', supraglottic: 'i-gel 3', suction: '12 Fr', ngt: '18 Fr', ioNeedle: '25 mm (blue)' },
];

export function zoneForWeight(kg: number | null): BroselowZone | undefined {
  if (kg === null) return undefined;
  return BROSELOW_ZONES.find((z) => kg >= z.minKg && kg < z.maxKg + 1);
}

/** Weight-based electrical therapy (AHA PALS reference). */
export function pedsEnergy(kg: number) {
  const cap = (j: number) => Math.min(Math.round(j), 200);
  return {
    defibFirst: cap(2 * kg),
    defibSecond: cap(4 * kg),
    defibMax: cap(10 * kg),
    cardiovertFirst: `${Math.round(0.5 * kg * 10) / 10}–${Math.round(kg * 10) / 10}`,
    cardiovertSecond: cap(2 * kg),
  };
}
