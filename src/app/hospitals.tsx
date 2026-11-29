import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Badge, Callout, Card, Chip, H2, Screen } from '@/components/ui';
import { BYPASS_RULES, CAPABILITY_FILTERS, HOSPITALS_VERIFIED, hospitalsWith, type Capability } from '@/data/hospitals';

function capTone(c: Capability): 'als' | 'bls' | 'warn' | 'info' | 'muted' {
  if (c.includes('Trauma')) return 'als';
  if (c.includes('Stroke')) return 'info';
  if (c === 'PCI / STEMI') return 'warn';
  if (c.startsWith('Pediatric')) return 'bls';
  return 'muted';
}

function openMaps(address: string) {
  const q = encodeURIComponent(address);
  const url = Platform.select({ ios: `maps:0,0?q=${q}`, android: `geo:0,0?q=${q}`, default: `https://maps.google.com/?q=${q}` });
  void Linking.openURL(url).catch(() => {});
}

export default function HospitalsScreen() {
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const [filter, setFilter] = useState<string | null>(null);
  const active = CAPABILITY_FILTERS.find((f) => f.label === filter);
  const list = hospitalsWith(active?.match ?? []);

  return (
    <Screen>
      {!HOSPITALS_VERIFIED ? (
        <Callout
          warning={{
            level: 'caution',
            text: 'Directory is template data. Confirm facility designations and bypass rules against current TFR General Protocols and OLMC.',
          }}
        />
      ) : null}

      <Card>
        <H2 className="mb-2">Destination / Bypass Rules</H2>
        {BYPASS_RULES.map((b) => (
          <View key={b.id} className="border-b border-line py-2">
            <Text className="text-base font-extrabold text-ink">{b.condition}</Text>
            <Text className="text-base font-semibold text-info">{`→ ${b.destination}`}</Text>
            {b.notes ? <Text className="text-sm text-muted">{b.notes}</Text> : null}
          </View>
        ))}
      </Card>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="All" active={filter === null} onPress={() => setFilter(null)} />
        {CAPABILITY_FILTERS.map((f) => (
          <Chip key={f.label} label={f.label} active={filter === f.label} onPress={() => setFilter(f.label)} />
        ))}
      </ScrollView>

      {list.map((h) => (
        <Card key={h.id} className={focus === h.id ? 'border-2 border-info' : ''}>
          <Text className="text-xl font-black text-ink">{h.name}</Text>
          <Text className="text-sm text-muted">{h.area}</Text>
          <View className="mt-2 flex-row flex-wrap gap-1">
            {h.capabilities.map((c) => (
              <Badge key={c} label={c} tone={capTone(c)} />
            ))}
          </View>
          {h.notes ? <Text className="mt-2 text-base text-ink">{h.notes}</Text> : null}
          <Pressable onPress={() => openMaps(h.address)} className="mt-2 min-h-[44px] justify-center active:opacity-60" accessibilityRole="link">
            <Text className="text-base font-semibold text-info underline">{h.address}</Text>
          </Pressable>
        </Card>
      ))}
      {list.length === 0 ? <Text className="text-center text-base text-muted">No facilities with this capability in directory.</Text> : null}
    </Screen>
  );
}
