import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { BroselowPicker } from '@/components/BroselowPicker';
import { DoseResultCard } from '@/components/DoseResultCard';
import { PatientBar } from '@/components/PatientBar';
import { Button, Callout, Card, Chip, H2, Label, NumberField, Screen, Segmented, tap } from '@/components/ui';
import { COMPLAINT_GROUPS, DOSING_ENTRIES, getEntry } from '@/data/dosingEntries';
import { getDrug } from '@/data/drugBox';
import { checkWeight, evaluateEntry } from '@/lib/dosing';
import { routes } from '@/lib/routes';
import type { ComplaintGroup, PatientType } from '@/lib/types';
import { fmt, kgToLb, parseNumber } from '@/lib/units';
import { usePatient, useSbp, useWeightKg } from '@/store/patient';
import { themeColors } from '@/theme';

export default function CalculatorScreen() {
  const params = useLocalSearchParams<{ entry?: string }>();
  const s = usePatient();
  const weightKg = useWeightKg();
  const sbp = useSbp();
  const c = themeColors(s.theme);

  const selected = s.selectedEntryId ? getEntry(s.selectedEntryId) : undefined;
  const [group, setGroup] = useState<ComplaintGroup>(selected?.group ?? 'RSI / DSI');
  const [filter, setFilter] = useState('');

  // Deep link from protocols/search: ?entry=<id>
  useEffect(() => {
    const e = params.entry ? getEntry(params.entry) : undefined;
    if (e) {
      s.selectEntry(e.id);
      setGroup(e.group);
      setFilter('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.entry]);

  const weightCheck = checkWeight(weightKg, s.patientType);
  const weightTyped = s.weightInput.trim() !== '';
  const sbpTyped = s.sbpInput.trim() !== '';
  const sbpInvalid = sbpTyped && (sbp === null || sbp < 20 || sbp > 300);

  const entries = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (q) {
      return DOSING_ENTRIES.filter((e) => {
        const d = getDrug(e.drugId);
        return [d?.name, e.indication, e.group, ...(e.keywords ?? [])].join(' ').toLowerCase().includes(q);
      });
    }
    return DOSING_ENTRIES.filter((e) => e.group === group);
  }, [group, filter]);

  const result = selected
    ? evaluateEntry(selected, { patientType: s.patientType, weightKg, sbp: sbpInvalid ? null : sbp })
    : null;

  return (
    <Screen>
      <PatientBar />

      <Card className="gap-3">
        <Segmented<PatientType>
          options={[
            { value: 'adult', label: 'ADULT', activeClass: 'bg-info' },
            { value: 'peds', label: 'PEDIATRIC', activeClass: 'bg-bls' },
          ]}
          value={s.patientType}
          onChange={s.setPatientType}
        />

        <View>
          <Label>Weight</Label>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <NumberField
                accessibilityLabel={`Patient weight in ${s.weightUnit === 'kg' ? 'kilograms' : 'pounds'}`}
                value={s.weightInput}
                onChangeText={(t) => s.setWeight(t)}
                placeholder="0"
                suffix={s.weightUnit}
                invalid={weightTyped && !weightCheck.ok}
              />
            </View>
            <View className="w-32 justify-center">
              <Segmented
                options={[
                  { value: 'kg', label: 'kg' },
                  { value: 'lb', label: 'lb' },
                ]}
                value={s.weightUnit}
                onChange={s.setWeightUnit}
              />
            </View>
          </View>
          {weightKg !== null && weightCheck.ok ? (
            <Text className="mt-1 text-base font-bold text-muted">
              {s.weightUnit === 'lb' ? `= ${fmt(weightKg, 1)} kg (dosing weight)` : `= ${fmt(kgToLb(weightKg), 0)} lb`}
            </Text>
          ) : null}
          {weightTyped && weightCheck.error ? <Callout className="mt-2" warning={{ level: 'danger', text: weightCheck.error }} /> : null}
          {weightCheck.warnings.map((w) => (
            <Callout key={w} className="mt-2" warning={{ level: 'caution', text: w }} />
          ))}
        </View>

        <View>
          <Label>Systolic BP (optional — enables contraindication checks)</Label>
          <NumberField
            accessibilityLabel="Systolic blood pressure"
            value={s.sbpInput}
            onChangeText={s.setSbp}
            placeholder="—"
            suffix="mmHg"
            invalid={sbpInvalid}
          />
          {sbpInvalid ? <Text className="mt-1 text-sm font-bold text-als">SBP must be 20–300 mmHg.</Text> : null}
        </View>
      </Card>

      {s.patientType === 'peds' ? (
        <Card>
          <H2 className="mb-2">Broselow Color Zone</H2>
          <BroselowPicker />
        </Card>
      ) : null}

      <Card className="gap-3">
        <H2>Indication / Medication</H2>
        <TextInput
          accessibilityLabel="Filter medications"
          value={filter}
          onChangeText={setFilter}
          placeholder="Filter: drug, brand, indication…"
          placeholderTextColor={c.muted}
          className="min-h-[48px] rounded-xl border border-line bg-raised px-3 text-base text-ink"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {!filter ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {COMPLAINT_GROUPS.map((g) => (
              <Chip key={g} label={g} active={g === group} onPress={() => setGroup(g)} />
            ))}
          </ScrollView>
        ) : null}
        <View className="gap-2">
          {entries.map((e) => {
            const d = getDrug(e.drugId);
            const active = e.id === s.selectedEntryId;
            const noDose = (s.patientType === 'adult' ? e.adult : e.peds).length === 0;
            return (
              <Pressable
                key={e.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  tap();
                  s.selectEntry(e.id);
                }}
                className={`min-h-[56px] justify-center rounded-xl border-2 px-3 py-2 ${active ? 'border-info bg-info/15' : 'border-line bg-raised'}`}
              >
                <Text className={`text-base font-extrabold ${noDose ? 'text-muted' : 'text-ink'}`}>{d?.name}</Text>
                <Text className="text-sm text-muted">
                  {e.indication}
                  {noDose ? ` · no ${s.patientType === 'peds' ? 'peds' : 'adult'} dose` : ''}
                </Text>
              </Pressable>
            );
          })}
          {entries.length === 0 ? <Text className="text-base text-muted">No matching medications.</Text> : null}
        </View>
      </Card>

      {result ? <DoseResultCard result={result} weightKg={weightCheck.ok ? weightKg : null} /> : null}

      <Button label="Vasopressor Drip Calculator →" onPress={() => router.push(routes.tool('drip'))} />
      {parseNumber(s.weightInput) === null && !result ? (
        <Text className="text-center text-sm text-muted">Enter weight, then pick a medication.</Text>
      ) : null}
    </Screen>
  );
}
