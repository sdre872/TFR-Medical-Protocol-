import { router } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { Badge, ListItem } from '@/components/ui';
import { buildSearchIndex, search, type SearchKind } from '@/lib/search';
import { usePatient } from '@/store/patient';
import { themeColors } from '@/theme';

// Built once per app launch from embedded data.
const INDEX = buildSearchIndex();

const KIND_BADGE: Record<SearchKind, { label: string; tone: 'als' | 'bls' | 'warn' | 'info' | 'muted' }> = {
  protocol: { label: 'Protocol', tone: 'info' },
  dose: { label: 'Dose', tone: 'bls' },
  hospital: { label: 'Hospital', tone: 'muted' },
  destination: { label: 'Destination', tone: 'warn' },
  tool: { label: 'Tool', tone: 'als' },
};

const SUGGESTIONS = ['ketamine', 'CPAP', 'trauma alert', 'burn', 'push dose', 'seizure peds', 'STEMI', 'versed'];

export default function SearchScreen() {
  const [q, setQ] = useState('');
  const deferred = useDeferredValue(q);
  const results = useMemo(() => search(INDEX, deferred), [deferred]);
  const c = themeColors(usePatient((s) => s.theme));

  return (
    <View className="flex-1 bg-bg px-4 pt-3">
      <TextInput
        accessibilityLabel="Search protocols, medications and hospitals"
        value={q}
        onChangeText={setQ}
        placeholder="Search protocols, drugs, hospitals…"
        placeholderTextColor={c.muted}
        autoFocus
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        returnKeyType="search"
        className="min-h-[56px] rounded-xl border-2 border-info bg-raised px-4 text-lg font-semibold text-ink"
      />
      {q.trim().length < 2 ? (
        <View className="mt-4 gap-2">
          <Text className="text-sm font-bold uppercase text-muted">Try</Text>
          <View className="flex-row flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <Text key={s} onPress={() => setQ(s)} className="rounded-full border border-line bg-raised px-3 py-2 text-base font-semibold text-ink">
                {s}
              </Text>
            ))}
          </View>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(r) => r.item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 32 }}
          ListEmptyComponent={<Text className="mt-6 text-center text-base text-muted">No results for “{q}”.</Text>}
          renderItem={({ item: r }) => {
            const b = KIND_BADGE[r.item.kind];
            return (
              <ListItem
                title={r.item.title}
                subtitle={r.item.subtitle}
                right={<Badge label={b.label} tone={b.tone} />}
                onPress={() => router.push(r.item.href)}
              />
            );
          }}
        />
      )}
    </View>
  );
}
