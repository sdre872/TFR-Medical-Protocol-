import '../../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { usePatient } from '@/store/patient';
import { themeColors, themeVars } from '@/theme';

export default function RootLayout() {
  const theme = usePatient((s) => s.theme);
  const c = themeColors(theme);

  return (
    <SafeAreaProvider>
      <View style={[{ flex: 1, backgroundColor: c.bg }, themeVars(theme)]}>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: c.surface },
            headerTintColor: c.ink,
            headerTitleStyle: { fontWeight: '800' },
            contentStyle: { backgroundColor: c.bg },
            headerBackButtonDisplayMode: 'minimal',
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="protocol/[id]" options={{ title: 'Protocol' }} />
          <Stack.Screen name="hospitals" options={{ title: 'Hospital Destinations' }} />
          <Stack.Screen name="tools/dsi" options={{ title: 'DSI / RSI Checklist' }} />
          <Stack.Screen name="tools/stroke" options={{ title: 'FAST-ED / CVA' }} />
          <Stack.Screen name="tools/drip" options={{ title: 'Vasopressor Drips' }} />
          <Stack.Screen name="tools/score/[card]" options={{ title: 'Scorecard' }} />
        </Stack>
      </View>
    </SafeAreaProvider>
  );
}
