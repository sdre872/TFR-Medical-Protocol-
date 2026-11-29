import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { PatientBar } from '@/components/PatientBar';
import { ScorecardView } from '@/components/ScorecardView';
import { Button, Callout, Card, H2, Label, NumberField, Row, Screen } from '@/components/ui';
import { hospitalsWith } from '@/data/hospitals';
import { FAST_ED, isComplete, scoreCard } from '@/data/scorecards';
import { routes } from '@/lib/routes';
import { parseNumber } from '@/lib/units';
import { usePatient } from '@/store/patient';

const H = 60 * 60 * 1000;

function elapsed(ms: number) {
  const m = Math.max(0, Math.floor(ms / 60000));
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

export default function StrokeScreen() {
  const stroke = usePatient((s) => s.stroke);
  const setStroke = usePatient((s) => s.setStroke);
  const sel = usePatient((s) => s.scorecards[FAST_ED.id]) ?? {};
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  const bgl = parseNumber(stroke.bgl);
  const fast = scoreCard(FAST_ED, sel).total;
  const complete = isComplete(FAST_ED, sel);
  const sinceLkw = stroke.lkw !== null ? now - stroke.lkw : null;
  const within24 = sinceLkw !== null && sinceLkw <= 24 * H;
  const lvo = complete && fast >= FAST_ED.threshold;

  const adjust = (deltaMin: number) => setStroke({ lkw: Math.min(Date.now(), (stroke.lkw ?? Date.now()) + deltaMin * 60000) });

  let destination: { level: 'danger' | 'caution' | 'info'; text: string; caps: Parameters<typeof hospitalsWith>[0] };
  if (bgl !== null && bgl < 60) {
    destination = { level: 'danger', text: 'BGL < 60 mg/dL — treat hypoglycemia and reassess before stroke triage.', caps: [] };
  } else if (!complete || stroke.lkw === null) {
    destination = { level: 'info', text: 'Complete Last Known Well, BGL and all FAST-ED items for a destination recommendation.', caps: [] };
  } else if (lvo && within24) {
    destination = {
      level: 'danger',
      text: `STROKE ALERT — Suspected LVO (FAST-ED ${fast}), LKW ${elapsed(sinceLkw ?? 0)} ago → Comprehensive / Thrombectomy-capable Stroke Center.`,
      caps: ['Comprehensive Stroke', 'Thrombectomy-Capable Stroke'],
    };
  } else {
    destination = {
      level: 'caution',
      text: `${within24 ? 'Stroke Alert' : 'LKW > 24 h'} — FAST-ED ${fast} → closest Stroke Center.`,
      caps: ['Comprehensive Stroke', 'Thrombectomy-Capable Stroke', 'Primary Stroke'],
    };
  }
  const hospitals = destination.caps.length ? hospitalsWith(destination.caps) : [];

  return (
    <Screen>
      <PatientBar />

      <Card className="gap-3">
        <H2>Last Known Well</H2>
        {stroke.lkw !== null ? (
          <View>
            <Text className="text-4xl font-black text-ink">
              {new Date(stroke.lkw).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            <Text className={`text-lg font-extrabold ${within24 ? 'text-bls' : 'text-als'}`}>{`${elapsed(sinceLkw ?? 0)} ago`}</Text>
          </View>
        ) : (
          <Text className="text-lg font-bold text-warn">Not documented</Text>
        )}
        <Button tone="primary" label="Set LKW = Now (witnessed onset)" onPress={() => setStroke({ lkw: Date.now() })} />
        <View className="flex-row gap-2">
          {[-60, -15, -5].map((d) => (
            <Button key={d} className="flex-1" label={`${d} min`} onPress={() => adjust(d)} />
          ))}
          <Button className="flex-1" label="+5 min" onPress={() => adjust(5)} />
        </View>
        {stroke.lkw !== null ? <Button label="Clear LKW" onPress={() => setStroke({ lkw: null })} /> : null}
        <Text className="text-xs text-muted">Wake-up stroke: LKW is when the patient was last seen normal (bedtime), not when found.</Text>
      </Card>

      <Card className="gap-2">
        <Label>Blood Glucose (mg/dL)</Label>
        <NumberField accessibilityLabel="Blood glucose" value={stroke.bgl} onChangeText={(t) => setStroke({ bgl: t })} placeholder="—" suffix="mg/dL" invalid={bgl !== null && bgl < 60} />
      </Card>

      <View className={`rounded-2xl border-4 p-4 ${lvo ? 'border-als bg-als' : 'border-line bg-surface'}`}>
        <Text className={`text-center text-3xl font-black ${lvo ? 'text-on-accent' : 'text-ink'}`}>{`FAST-ED ${fast} / 9`}</Text>
        <Text className={`text-center text-base font-bold ${lvo ? 'text-on-accent' : 'text-muted'}`}>
          {complete ? (lvo ? 'Score ≥ 4 — suspected LVO' : 'Score < 4') : 'Score every item'}
        </Text>
      </View>

      <ScorecardView card={FAST_ED} />

      <Card className="gap-2">
        <H2>Field Triage Destination</H2>
        <Callout warning={{ ...destination, source: 'reference' }} />
        {hospitals.map((h) => (
          <Row key={h.id} label={h.shortName} value={h.capabilities.filter((c) => c.includes('Stroke')).join(', ')} />
        ))}
        <Button label="Full hospital directory →" onPress={() => router.push(routes.hospitals())} />
      </Card>

      <Button label="Clear FAST-ED" onPress={() => usePatient.getState().setScorecard(FAST_ED.id, {})} />
    </Screen>
  );
}
