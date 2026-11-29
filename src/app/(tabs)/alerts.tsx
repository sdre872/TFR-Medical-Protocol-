import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { PatientBar } from '@/components/PatientBar';
import { Badge, Card, H2, ListItem, Screen } from '@/components/ui';
import { ADULT_TRAUMA, FAST_ED, PEDS_TRAUMA, SEPSIS, evaluateSepsis, isAlert, isComplete, scoreCard } from '@/data/scorecards';
import type { ToolId } from '@/data/protocols';
import { routes } from '@/lib/routes';
import { usePatient } from '@/store/patient';

function Status({ alert, label }: { alert: boolean; label: string }) {
  return alert ? <Badge label={label} tone="als" /> : <Badge label="No alert" tone="muted" />;
}

export default function AlertsScreen() {
  const scorecards = usePatient((s) => s.scorecards);
  const dsi = usePatient((s) => s.dsi);
  const stroke = usePatient((s) => s.stroke);

  const adultSel = scorecards[ADULT_TRAUMA.id] ?? {};
  const pedsSel = scorecards[PEDS_TRAUMA.id] ?? {};
  const fastSel = scorecards[FAST_ED.id] ?? {};
  const sepsisSel = scorecards[SEPSIS.id] ?? {};
  const sepsis = evaluateSepsis(sepsisSel);
  const fast = scoreCard(FAST_ED, fastSel).total;

  const go = (id: ToolId) => () => router.push(routes.tool(id));

  return (
    <Screen>
      <PatientBar />

      <Card>
        <H2 className="mb-1">Alert Scorecards</H2>
        <ListItem
          title="Adult Trauma Scorecard"
          subtitle={`${scoreCard(ADULT_TRAUMA, adultSel).total} pts · Alert at ≥ 2`}
          right={<Status alert={isAlert(ADULT_TRAUMA, adultSel)} label="Trauma Alert" />}
          onPress={go('adult-trauma')}
        />
        <ListItem
          title="Pediatric Trauma Scorecard"
          subtitle={`${scoreCard(PEDS_TRAUMA, pedsSel).total} pts · Alert at ≥ 2`}
          right={<Status alert={isAlert(PEDS_TRAUMA, pedsSel)} label="Peds Alert" />}
          onPress={go('peds-trauma')}
        />
        <ListItem
          title="FAST-ED / CVA"
          subtitle={`FAST-ED ${fast}${isComplete(FAST_ED, fastSel) ? '' : ' (incomplete)'} · LKW ${stroke.lkw ? new Date(stroke.lkw).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'not set'}`}
          right={<Status alert={fast >= FAST_ED.threshold} label="LVO" />}
          onPress={go('stroke')}
        />
        <ListItem
          title="Sepsis Alert Screen"
          subtitle={`Infection ${sepsis.infection ? '✓' : '—'} · SIRS ${sepsis.sirs} · Perfusion ${sepsis.perfusion}`}
          right={<Status alert={sepsis.alert} label="Sepsis" />}
          onPress={go('sepsis')}
        />
      </Card>

      <Card>
        <H2 className="mb-1">Procedures & Tools</H2>
        <ListItem
          title="DSI / RSI Checklist & Timers"
          subtitle={`Attempts ${dsi.attempts}/2 · ${Object.values(dsi.checks).filter(Boolean).length} steps checked`}
          right={dsi.attempts >= 2 ? <Badge label="Hard stop" tone="als" /> : undefined}
          onPress={go('dsi')}
        />
        <ListItem title="Vasopressor Drip Calculator" subtitle="Norepinephrine / Epinephrine mL/hr & gtt/min" onPress={go('drip')} />
        <ListItem title="Hospital Destinations & Bypass" subtitle="Route by capability" onPress={() => router.push(routes.hospitals())} />
      </Card>

      <Card>
        <H2 className="mb-2">Vitals Frequency</H2>
        <View className="flex-row gap-2">
          <View className="flex-1 rounded-xl border-2 border-als bg-als/15 p-3">
            <Text className="text-sm font-extrabold text-als">CATEGORY RED</Text>
            <Text className="text-2xl font-black text-ink">q5 min</Text>
          </View>
          <View className="flex-1 rounded-xl border-2 border-warn bg-warn/15 p-3">
            <Text className="text-sm font-extrabold text-warn">YELLOW / GREEN</Text>
            <Text className="text-2xl font-black text-ink">q15 min</Text>
          </View>
        </View>
      </Card>
    </Screen>
  );
}
