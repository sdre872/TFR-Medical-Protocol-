import { useState } from 'react';
import { Text, View } from 'react-native';
import { PatientBar } from '@/components/PatientBar';
import { Callout, Card, H2, Label, NumberField, Row, Screen, Segmented } from '@/components/ui';
import { ADULT_PRESSOR_RANGE_MCG_MIN, computeDrip } from '@/lib/dosing';
import { fmt, parseNumber } from '@/lib/units';
import { usePatient, useWeightKg } from '@/store/patient';

type DripDrug = 'norepi' | 'epi';

/** Default mixes — reference values; confirm against TFR drip-prep protocol. */
const MIXES: Record<DripDrug, { name: string; mg: string; ml: string }> = {
  norepi: { name: 'Norepinephrine', mg: '4', ml: '250' },
  epi: { name: 'Epinephrine', mg: '1', ml: '250' },
};

export default function DripScreen() {
  const patientType = usePatient((s) => s.patientType);
  const weightKg = useWeightKg();
  const [drug, setDrug] = useState<DripDrug>('norepi');
  const [mg, setMg] = useState(MIXES.norepi.mg);
  const [ml, setMl] = useState(MIXES.norepi.ml);
  const [rate, setRate] = useState(patientType === 'adult' ? '2' : '0.1');
  const [dropFactor, setDropFactor] = useState<'60' | '10' | '15' | '20'>('60');

  const isPeds = patientType === 'peds';
  const rateUnit = isPeds ? 'mcg/kg/min' : 'mcg/min';
  const rateNum = parseNumber(rate);
  const mgNum = parseNumber(mg) ?? 0;
  const mlNum = parseNumber(ml) ?? 0;
  const df = Number(dropFactor);

  const r = computeDrip({ rate: rateNum ?? 0, rateUnit, weightKg, drugMg: mgNum, bagMl: mlNum, dropFactor: df });
  const outOfRange =
    !isPeds && rateNum !== null && (rateNum < ADULT_PRESSOR_RANGE_MCG_MIN.low || rateNum > ADULT_PRESSOR_RANGE_MCG_MIN.high);

  const pickDrug = (d: DripDrug) => {
    setDrug(d);
    setMg(MIXES[d].mg);
    setMl(MIXES[d].ml);
  };

  return (
    <Screen>
      <PatientBar />

      <Card className="gap-3">
        <Segmented
          options={[
            { value: 'norepi', label: 'Norepinephrine' },
            { value: 'epi', label: 'Epinephrine' },
          ]}
          value={drug}
          onChange={pickDrug}
        />
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Label>Drug in bag</Label>
            <NumberField accessibilityLabel="Milligrams of drug in bag" value={mg} onChangeText={setMg} suffix="mg" />
          </View>
          <View className="flex-1">
            <Label>Bag volume</Label>
            <NumberField accessibilityLabel="Bag volume in milliliters" value={ml} onChangeText={setMl} suffix="mL" />
          </View>
        </View>
        <Text className="text-xs font-semibold text-warn">Default mix is a reference value — confirm against TFR drip preparation.</Text>

        <View>
          <Label>{`Dose rate (${rateUnit})`}</Label>
          <NumberField accessibilityLabel={`Dose rate in ${rateUnit}`} value={rate} onChangeText={setRate} suffix={rateUnit} invalid={outOfRange} />
        </View>
        <View>
          <Label>Administration set (gtt/mL)</Label>
          <Segmented
            options={[
              { value: '60', label: '60 micro' },
              { value: '10', label: '10' },
              { value: '15', label: '15' },
              { value: '20', label: '20' },
            ]}
            value={dropFactor}
            onChange={setDropFactor}
          />
        </View>

        {isPeds ? (
          <Callout warning={{ level: 'caution', text: 'Pediatric weight-based titration — confirm target range with TFR Pediatric protocol / OLMC.', source: 'reference' }} />
        ) : (
          <Callout
            warning={{
              level: outOfRange ? 'danger' : 'info',
              text: `TFR adult titration range: ${ADULT_PRESSOR_RANGE_MCG_MIN.low}–${ADULT_PRESSOR_RANGE_MCG_MIN.high} mcg/min${outOfRange ? ' — entered rate is OUTSIDE range.' : '.'}`,
              source: 'tfr',
            }}
          />
        )}
      </Card>

      <Card className="border-2 border-info">
        <H2 className="mb-2">{MIXES[drug].name} Infusion</H2>
        {r.ok ? (
          <>
            <View className="flex-row gap-2">
              <View className="flex-1 items-center rounded-xl bg-raised p-3">
                <Label>Pump rate</Label>
                <Text className="text-4xl font-black text-bls">{fmt(r.mlPerHr, 1)}</Text>
                <Text className="text-base font-bold text-muted">mL/hr</Text>
              </View>
              <View className="flex-1 items-center rounded-xl bg-raised p-3">
                <Label>Gravity</Label>
                <Text className="text-4xl font-black text-ink">{fmt(r.gttPerMin, 0)}</Text>
                <Text className="text-base font-bold text-muted">gtt/min</Text>
              </View>
            </View>
            <Row label="Concentration" value={`${fmt(r.concentrationMcgPerMl)} mcg/mL`} emphasis />
            <Row label="Delivered dose" value={`${fmt(r.mcgPerMin)} mcg/min`} />
          </>
        ) : (
          <Text className="text-lg font-bold text-warn">{r.error}</Text>
        )}
      </Card>

      {!isPeds && r.ok ? (
        <Card>
          <H2 className="mb-2">Titration Table</H2>
          {[2, 4, 6, 8, 10, 12].map((d) => {
            const t = computeDrip({ rate: d, rateUnit: 'mcg/min', weightKg: null, drugMg: mgNum, bagMl: mlNum, dropFactor: df });
            return <Row key={d} label={`${d} mcg/min`} value={`${fmt(t.mlPerHr, 1)} mL/hr · ${fmt(t.gttPerMin, 0)} gtt/min`} />;
          })}
        </Card>
      ) : null}
    </Screen>
  );
}
