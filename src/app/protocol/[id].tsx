import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Body, Button, Callout, Card, H1, H2, LevelBadge, Screen, SourceBadge } from '@/components/ui';
import { getEntry } from '@/data/dosingEntries';
import { getDrug } from '@/data/drugBox';
import { getProtocol, type ProtocolSection } from '@/data/protocols';
import { routes } from '@/lib/routes';

function Table({ table }: { table: NonNullable<ProtocolSection['table']> }) {
  return (
    <View className="overflow-hidden rounded-xl border border-line">
      <View className="flex-row bg-raised">
        {table.columns.map((c) => (
          <Text key={c} className="flex-1 p-2 text-xs font-extrabold uppercase text-muted">
            {c}
          </Text>
        ))}
      </View>
      {table.rows.map((row, i) => (
        <View key={i} className="flex-row border-t border-line">
          {row.map((cell, j) => (
            <Text key={j} className={`flex-1 p-2 text-base text-ink ${j === 0 ? 'font-bold' : ''}`}>
              {cell}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

export default function ProtocolDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = getProtocol(id ?? '');

  if (!p) {
    return (
      <Screen>
        <Body>Protocol not found.</Body>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: p.category }} />
      <View className="gap-2">
        <LevelBadge level={p.level} />
        <H1>{p.title}</H1>
        <Body className="text-muted">{p.summary}</Body>
      </View>

      {p.tools?.length ? (
        <View className="gap-2">
          {p.tools.map((t) => (
            <Button key={t.id} tone="primary" size="lg" label={`▶ ${t.label}`} onPress={() => router.push(routes.tool(t.id))} />
          ))}
        </View>
      ) : null}

      {p.sections.map((s) => (
        <Card key={s.heading} className={s.source === 'reference' ? 'border-l-4 border-l-warn' : 'border-l-4 border-l-bls'}>
          <View className="mb-2 flex-row items-start justify-between gap-2">
            <H2 className="flex-1">{s.heading}</H2>
            <SourceBadge source={s.source} />
          </View>
          {s.callout ? <Callout warning={s.callout} className="mb-2" /> : null}
          {s.items?.map((it, i) => (
            <View key={i} className="flex-row gap-2 py-1">
              {it.startsWith('•') ? <Text className="w-4" /> : <Text className="text-base font-bold text-muted">•</Text>}
              <Body className="flex-1">{it.replace(/^•\s*/, '')}</Body>
            </View>
          ))}
          {s.table ? <Table table={s.table} /> : null}
        </Card>
      ))}

      {p.dosing?.length ? (
        <Card>
          <H2 className="mb-2">Dose Calculator</H2>
          <View className="gap-2">
            {p.dosing.map((eid) => {
              const e = getEntry(eid);
              const d = e ? getDrug(e.drugId) : undefined;
              if (!e || !d) return null;
              return <Button key={eid} label={`${d.name} — ${e.indication}`} onPress={() => router.push(routes.calculator(eid))} />;
            })}
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}
