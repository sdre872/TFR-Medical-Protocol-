import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Badge, Body, Card, H2, LevelBadge, ListItem, Screen, Segmented } from '@/components/ui';
import { PROTOCOL_CATEGORIES, PROTOCOLS } from '@/data/protocols';
import { routes } from '@/lib/routes';
import { usePatient } from '@/store/patient';

export default function ProtocolsScreen() {
  const theme = usePatient((s) => s.theme);
  const setTheme = usePatient((s) => s.setTheme);

  return (
    <Screen>
      <Card className="border-warn">
        <Text className="text-sm font-bold leading-5 text-warn">
          FIELD REFERENCE ONLY · TFR Medical Protocols Jan 2026 v1.0. Items tagged “Verify vs TFR” are general references pending
          department sign-off. The signed protocol book and OLMC supersede this app.
        </Text>
      </Card>

      <Segmented
        options={[
          { value: 'dark', label: '🌙 Night' },
          { value: 'light', label: '☀️ Sunlight' },
        ]}
        value={theme}
        onChange={setTheme}
      />

      <Card>
        <ListItem
          title="🏥 Hospital Destinations & Bypass"
          subtitle="Trauma, burn, stroke, STEMI, pediatric, L&D"
          onPress={() => router.push(routes.hospitals())}
        />
        <ListItem
          title="🧒 Broselow & Peds Dosing"
          subtitle="Color-zone selector in the Calculator"
          onPress={() => {
            usePatient.getState().setPatientType('peds');
            router.push(routes.calculator());
          }}
        />
      </Card>

      {PROTOCOL_CATEGORIES.map((cat) => (
        <Card key={cat}>
          <H2 className="mb-1">{cat}</H2>
          {PROTOCOLS.filter((p) => p.category === cat).map((p) => (
            <ListItem
              key={p.id}
              title={p.title}
              subtitle={p.summary}
              right={
                <View className="items-end gap-1">
                  <LevelBadge level={p.level} />
                  {p.tools?.length ? <Badge label="Tool" tone="info" /> : null}
                </View>
              }
              onPress={() => router.push(routes.protocol(p.id))}
            />
          ))}
        </Card>
      ))}

      <Body className="text-center text-xs text-muted">All content is embedded on-device. No network connection required.</Body>
    </Screen>
  );
}
