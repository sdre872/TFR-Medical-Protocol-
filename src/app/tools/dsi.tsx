import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { Pressable, Text, View } from 'react-native';
import { CountdownTimer } from '@/components/CountdownTimer';
import { PatientBar } from '@/components/PatientBar';
import { Button, Callout, Card, H2, Screen, tap } from '@/components/ui';
import { getEntry } from '@/data/dosingEntries';
import { evaluateEntry } from '@/lib/dosing';
import { routes } from '@/lib/routes';
import { fmt } from '@/lib/units';
import { usePatient, useSbp, useWeightKg } from '@/store/patient';

const PREOX_MS = 3 * 60 * 1000;
const PARALYSIS_MS = 90 * 1000;
const MAX_ATTEMPTS = 2;

const PREP = [
  ['suction', 'Suction — rigid tip on and working'],
  ['o2', 'O2 — NRB 15 L + nasal cannula 15 L (apneic oxygenation), BVM + PEEP valve'],
  ['airway', 'Airway — ETT + 1 size smaller, bougie, VL, SGA backup, cric kit'],
  ['position', 'Position — ear-to-sternal notch, head elevated'],
  ['monitor', 'Monitor — SpO2, ECG, BP q3 min, waveform EtCO2 connected'],
  ['iv', 'Two patent IV/IO lines'],
  ['meds', 'Meds drawn up & labeled; push-dose epi ready'],
] as const;

const CONFIRM = [
  ['etco2', 'Waveform EtCO2 present (sustained square waveform)'],
  ['sounds', 'Bilateral breath sounds, absent epigastric sounds'],
  ['secure', 'Tube secured — depth at teeth/lip documented'],
  ['vent', 'Ventilator connected — settings per Autovent protocol'],
  ['sedation', 'Post-intubation sedation & analgesia given'],
] as const;

function Check({ id, label }: { id: string; label: string }) {
  const on = usePatient((s) => !!s.dsi.checks[id]);
  const setDsi = usePatient((s) => s.setDsi);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      onPress={() => {
        tap();
        setDsi({ checks: { ...usePatient.getState().dsi.checks, [id]: !on } });
      }}
      className={`min-h-[52px] flex-row items-center gap-3 rounded-xl border-2 px-3 py-2 ${on ? 'border-bls bg-bls/15' : 'border-line bg-raised'}`}
    >
      <View className={`h-7 w-7 items-center justify-center rounded-md border-2 ${on ? 'border-bls bg-bls' : 'border-muted'}`}>
        {on ? <Text className="font-black text-on-accent">✓</Text> : null}
      </View>
      <Text className={`flex-1 text-base font-semibold ${on ? 'text-muted' : 'text-ink'}`}>{label}</Text>
    </Pressable>
  );
}

function DoseLine({ entryId, label }: { entryId: string; label: string }) {
  const patientType = usePatient((s) => s.patientType);
  const weightKg = useWeightKg();
  const sbp = useSbp();
  const entry = getEntry(entryId);
  if (!entry) return null;
  const r = evaluateEntry(entry, { patientType, weightKg, sbp }).rules[0];
  const text =
    !r || r.needsWeight || !r.dose || !r.volumeMl
      ? 'enter weight in Calculator'
      : r.dose.low === r.dose.high
        ? `${fmt(r.dose.high)} ${r.unit} = ${fmt(r.volumeMl.high)} mL`
        : `${fmt(r.dose.low)}–${fmt(r.dose.high)} ${r.unit} = ${fmt(r.volumeMl.low)}–${fmt(r.volumeMl.high)} mL`;
  return (
    <Pressable onPress={() => router.push(routes.calculator(entryId))} className="rounded-xl border border-info bg-info/10 p-3 active:opacity-60">
      <Text className="text-sm font-bold uppercase text-info">{label}</Text>
      <Text className="text-xl font-black text-ink">{text}</Text>
    </Pressable>
  );
}

export default function DsiScreen() {
  useKeepAwake();
  const dsi = usePatient((s) => s.dsi);
  const setDsi = usePatient((s) => s.setDsi);
  const resetDsi = usePatient((s) => s.resetDsi);
  const hardStop = dsi.attempts >= MAX_ATTEMPTS;

  return (
    <Screen>
      <PatientBar />

      <Card className="gap-2">
        <H2>1 · Prepare (SOAP-ME)</H2>
        {PREP.map(([id, label]) => (
          <Check key={id} id={id} label={label} />
        ))}
      </Card>

      <Card className="gap-3">
        <H2>2 · DSI Sedation & Pre-oxygenation</H2>
        <DoseLine entryId="rsi-ketamine" label="Ketamine 2 mg/kg IV/IO" />
        <CountdownTimer
          label="Pre-oxygenation — 3 minutes"
          durationMs={PREOX_MS}
          startedAt={dsi.preoxStartedAt}
          onStart={() => setDsi({ preoxStartedAt: Date.now() })}
          onReset={() => setDsi({ preoxStartedAt: null })}
          startLabel="Start 3:00 pre-oxygenation"
          doneText="Confirm SpO2 > 94% before induction"
        />
        <Check id="spo2" label="SpO2 > 94% achieved and maintained" />
      </Card>

      <Card className="gap-3">
        <H2>3 · Paralysis</H2>
        <DoseLine entryId="rsi-rocuronium" label="Rocuronium 1 mg/kg IV/IO" />
        <CountdownTimer
          label="Paralysis check — 90 seconds"
          durationMs={PARALYSIS_MS}
          startedAt={dsi.paralyticAt}
          onStart={() => setDsi({ paralyticAt: Date.now() })}
          onReset={() => setDsi({ paralyticAt: null })}
          startLabel="Rocuronium pushed — start 90 s"
          doneText="Assess paralysis (jaw flaccid). Inadequate → redose 0.5 mg/kg"
        />
        <DoseLine entryId="dsi-rocuronium-redose" label="Rocuronium redose 0.5 mg/kg (if inadequate at 90 s)" />
      </Card>

      <Card className="gap-3">
        <H2>4 · Intubation Attempts</H2>
        <View className="flex-row items-center justify-center gap-4">
          {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
            <View
              key={i}
              className={`h-16 w-16 items-center justify-center rounded-full border-4 ${i < dsi.attempts ? 'border-als bg-als' : 'border-line'}`}
            >
              <Text className={`text-2xl font-black ${i < dsi.attempts ? 'text-on-accent' : 'text-muted'}`}>{i + 1}</Text>
            </View>
          ))}
        </View>
        {hardStop ? (
          <View className="rounded-xl bg-als p-4" accessibilityRole="alert">
            <Text className="text-center text-2xl font-black text-on-accent">⛔ HARD STOP — 2 ATTEMPTS</Text>
            <Text className="mt-1 text-center text-base font-bold text-on-accent">
              No further laryngoscopy. Place supraglottic airway / BVM with PEEP. Consider surgical airway if cannot oxygenate.
            </Text>
          </View>
        ) : (
          <Callout warning={{ level: 'caution', text: `Maximum ${MAX_ATTEMPTS} attempts. Re-oxygenate between attempts if SpO2 falls.` }} />
        )}
        <Button
          tone="danger"
          size="lg"
          label={hardStop ? 'Attempt limit reached' : `Log failed attempt (${dsi.attempts}/${MAX_ATTEMPTS})`}
          disabled={hardStop}
          onPress={() => setDsi({ attempts: Math.min(MAX_ATTEMPTS, dsi.attempts + 1) })}
        />
      </Card>

      <Card className="gap-2">
        <H2>5 · Confirm & Post-Intubation</H2>
        {CONFIRM.map(([id, label]) => (
          <Check key={id} id={id} label={label} />
        ))}
        <DoseLine entryId="post-ketamine" label="Ketamine (post-intubation)" />
        <DoseLine entryId="post-midazolam" label="Midazolam (post-intubation)" />
        <DoseLine entryId="post-fentanyl" label="Fentanyl (post-intubation)" />
        <Button label="Autovent settings →" onPress={() => router.push(routes.protocol('autovent'))} />
      </Card>

      <Button label="Reset DSI checklist" onPress={resetDsi} />
    </Screen>
  );
}
