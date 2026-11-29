import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { BROSELOW_ZONES } from '@/data/broselow';
import { fmt, kgToLb } from '@/lib/units';
import { STALE_AFTER_MS, usePatient, useSbp, useWeightKg } from '@/store/patient';
import { tap } from './ui';

function confirm(message: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    if (globalThis.confirm?.(message) ?? true) onYes();
    return;
  }
  Alert.alert('New Patient', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear', style: 'destructive', onPress: onYes },
  ]);
}

/** Sticky summary of the active patient with stale-data guard and reset. */
export function PatientBar() {
  const patientType = usePatient((s) => s.patientType);
  const broselowId = usePatient((s) => s.broselowId);
  const touchedAt = usePatient((s) => s.touchedAt);
  const resetPatient = usePatient((s) => s.resetPatient);
  const weightKg = useWeightKg();
  const sbp = useSbp();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const zone = BROSELOW_ZONES.find((z) => z.id === broselowId);
  const stale = touchedAt !== null && now - touchedAt > STALE_AFTER_MS;
  const ageMin = touchedAt ? Math.round((now - touchedAt) / 60000) : 0;

  return (
    <View className="gap-2">
      {stale ? (
        <View className="rounded-xl border-2 border-warn bg-warn/15 p-3">
          <Text className="text-base font-extrabold text-warn">
            ⚠️ Patient data is {Math.floor(ageMin / 60)} h {ageMin % 60} m old — confirm this is the current patient or tap NEW PATIENT.
          </Text>
        </View>
      ) : null}
      <View className="flex-row items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
        <View className={`rounded-md px-2 py-1 ${patientType === 'adult' ? 'bg-info' : 'bg-bls'}`}>
          <Text className="text-sm font-extrabold text-on-accent">{patientType === 'adult' ? 'ADULT' : 'PEDS'}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-lg font-extrabold text-ink">
            {weightKg !== null ? `${fmt(weightKg, 1)} kg` : 'No weight'}
            {weightKg !== null ? <Text className="text-sm font-semibold text-muted">{`  (${fmt(kgToLb(weightKg), 0)} lb)`}</Text> : null}
          </Text>
          <Text className="text-sm text-muted">
            {zone ? `Broselow ${zone.color} · ` : ''}
            {sbp !== null ? `SBP ${sbp}` : 'SBP not entered'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear patient data and start a new patient"
          onPress={() => {
            tap('heavy');
            confirm('Clear weight, vitals, scorecards and checklists for a new patient?', resetPatient);
          }}
          className="min-h-[44px] justify-center rounded-lg border-2 border-als px-3 active:opacity-60"
        >
          <Text className="text-sm font-extrabold text-als">NEW PT</Text>
        </Pressable>
      </View>
    </View>
  );
}
