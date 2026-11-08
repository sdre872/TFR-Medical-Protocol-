import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { ScorecardView } from '@/components/ScorecardView';
import { Body, Button, Screen } from '@/components/ui';
import { ADULT_TRAUMA, PEDS_TRAUMA, SEPSIS, evaluateSepsis, isAlert, scoreCard, type Scorecard } from '@/data/scorecards';
import { routes } from '@/lib/routes';
import { usePatient } from '@/store/patient';

const CARDS: Record<string, Scorecard> = { 'adult-trauma': ADULT_TRAUMA, 'peds-trauma': PEDS_TRAUMA, sepsis: SEPSIS };

function Banner({ card }: { card: Scorecard }) {
  const sel = usePatient((s) => s.scorecards[card.id]) ?? {};
  const alert = isAlert(card, sel);

  let detail: string;
  if (card.id === 'sepsis') {
    const s = evaluateSepsis(sel);
    detail = `Infection ${s.infection ? 'YES' : 'no'} · SIRS ${s.sirs}/2 · Hypoperfusion ${s.perfusion}/1`;
  } else {
    detail = `${scoreCard(card, sel).total} point(s) · alert at ≥ ${card.threshold}`;
  }

  return (
    <View className={`rounded-2xl border-4 p-4 ${alert ? 'border-als bg-als' : 'border-line bg-surface'}`} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text className={`text-center text-3xl font-black ${alert ? 'text-on-accent' : 'text-muted'}`}>{alert ? `🚨 ${card.alertLabel}` : 'Criteria not met'}</Text>
      <Text className={`mt-1 text-center text-base font-bold ${alert ? 'text-on-accent' : 'text-muted'}`}>{detail}</Text>
    </View>
  );
}

export default function ScoreScreen() {
  const { card: id } = useLocalSearchParams<{ card: string }>();
  const card = CARDS[id ?? ''];
  const setScorecard = usePatient((s) => s.setScorecard);
  const sel = usePatient((s) => s.scorecards[id ?? '']);

  if (!card) {
    return (
      <Screen>
        <Body>Unknown scorecard.</Body>
      </Screen>
    );
  }

  const alert = isAlert(card, sel ?? {});

  return (
    <Screen>
      <Stack.Screen options={{ title: card.title }} />
      <Banner card={card} />
      <ScorecardView card={card} />
      {alert && card.id !== 'sepsis' ? (
        <Button tone="danger" size="lg" label="Trauma Destinations →" onPress={() => router.push(routes.hospitals())} />
      ) : null}
      <Button label="Clear scorecard" onPress={() => setScorecard(card.id, {})} />
    </Screen>
  );
}
