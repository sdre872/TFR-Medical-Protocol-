import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { usePatient } from '@/store/patient';
import { themeColors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const icon =
  (name: IconName) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    // Tab tint colors are always theme strings (rgb(...)).
    <Ionicons name={name} color={typeof color === 'string' ? color : undefined} size={size} />
  );

export default function TabsLayout() {
  const theme = usePatient((s) => s.theme);
  const c = themeColors(theme);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: c.surface },
        headerTintColor: c.ink,
        headerTitleStyle: { fontWeight: '800' },
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line, minHeight: 60 },
        tabBarActiveTintColor: c.info,
        tabBarInactiveTintColor: c.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Protocols', tabBarIcon: icon('book') }} />
      <Tabs.Screen name="calculator" options={{ title: 'Calculator', tabBarIcon: icon('calculator') }} />
      <Tabs.Screen name="alerts" options={{ title: 'Alerts & Scores', tabBarLabel: 'Alerts', tabBarIcon: icon('pulse') }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: icon('search') }} />
    </Tabs>
  );
}
