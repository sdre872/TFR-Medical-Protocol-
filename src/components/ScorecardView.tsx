import { Pressable, Text, View } from 'react-native';
import { type Scorecard, scoreCard, selectionKey, toggleCriterion } from '@/data/scorecards';
import { usePatient } from '@/store/patient';
import { Card, H2, SourceBadge, tap } from './ui';

/** Interactive checklist for any Scorecard; selections persist in the patient store. */
export function ScorecardView({ card }: { card: Scorecard }) {
  const sel = usePatient((s) => s.scorecards[card.id]) ?? {};
  const setScorecard = usePatient((s) => s.setScorecard);
  const { byComponent } = scoreCard(card, sel);

  return (
    <View className="gap-3">
      {card.components.map((comp) => (
        <Card key={comp.id}>
          <View className="mb-2 flex-row items-center justify-between">
            <H2 className="flex-1">{comp.title}</H2>
            {card.id !== 'sepsis' ? <Text className="text-base font-extrabold text-muted">{`${byComponent[comp.id] ?? 0} pt`}</Text> : null}
          </View>
          <View className="gap-2">
            {comp.criteria.map((cr) => {
              const on = !!sel[selectionKey(comp.id, cr.id)];
              const red = cr.points >= 2;
              return (
                <Pressable
                  key={cr.id}
                  accessibilityRole={comp.single ? 'radio' : 'checkbox'}
                  accessibilityState={{ checked: on }}
                  onPress={() => {
                    tap();
                    setScorecard(card.id, toggleCriterion(card, sel, comp.id, cr.id));
                  }}
                  className={`min-h-[52px] flex-row items-center gap-3 rounded-xl border-2 px-3 py-2 ${
                    on ? (red ? 'border-als bg-als/15' : 'border-info bg-info/15') : 'border-line bg-raised'
                  }`}
                >
                  <View className={`h-7 w-7 items-center justify-center ${comp.single ? 'rounded-full' : 'rounded-md'} border-2 ${on ? 'border-ink bg-ink' : 'border-muted'}`}>
                    {on ? <Text className="text-base font-black text-bg">✓</Text> : null}
                  </View>
                  <Text className="flex-1 text-base font-semibold text-ink">{cr.label}</Text>
                  {card.id !== 'sepsis' && card.id !== 'fast-ed' ? (
                    <View className={`rounded px-2 py-0.5 ${red ? 'bg-als' : 'bg-info'}`}>
                      <Text className="text-xs font-black text-on-accent">{`${cr.points} ${red ? 'RED' : 'BLUE'}`}</Text>
                    </View>
                  ) : card.id === 'fast-ed' ? (
                    <Text className="text-base font-black text-muted">{cr.points}</Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </Card>
      ))}
      <View className="flex-row items-start gap-2">
        <SourceBadge source={card.source} />
        <Text className="flex-1 text-xs text-muted">{card.footnote}</Text>
      </View>
    </View>
  );
}
