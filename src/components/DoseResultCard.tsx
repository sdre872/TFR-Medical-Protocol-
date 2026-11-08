import { Text, View } from 'react-native';
import { DRUG_BOX_VERIFIED } from '@/data/drugBox';
import type { EntryResult, Range, RuleResult } from '@/lib/dosing';
import { fmt } from '@/lib/units';
import { Callout, Card, Label, Row, SourceBadge } from './ui';

const dp = (n: number) => (n > 0 && n < 0.1 ? 3 : 2);
const rangeStr = (r: Range, unit: string) =>
  r.low === r.high ? `${fmt(r.low, dp(r.low))} ${unit}` : `${fmt(r.low, dp(r.low))} – ${fmt(r.high, dp(r.high))} ${unit}`;

function RuleBlock({ r, result, weightKg, multi }: { r: RuleResult; result: EntryResult; weightKg: number | null; multi: boolean }) {
  const struck = result.contraindicated ? 'line-through opacity-50' : '';

  return (
    <View className="gap-2 rounded-xl border border-line bg-raised p-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-extrabold text-info">{r.route}</Text>
        {multi ? <Text className="text-xs font-bold uppercase text-muted">{r.basis}</Text> : null}
      </View>

      {r.needsWeight ? (
        <Text className="text-lg font-bold text-warn">Enter a valid weight to calculate this dose.</Text>
      ) : r.schedule ? (
        <View className="gap-2">
          {r.schedule.map((d) => (
            <View key={d.label} className="flex-row items-end justify-between border-b border-line pb-2">
              <Text className="text-base font-bold text-muted">{d.label}</Text>
              <View className="items-end">
                <Text className={`text-3xl font-black text-ink ${struck}`}>{`${fmt(d.dose)} ${r.unit}`}</Text>
                <Text className={`text-xl font-extrabold text-bls ${struck}`}>{`${fmt(d.volumeMl)} mL`}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : r.dose && r.volumeMl ? (
        // Stacked full-width and allowed to wrap: a clinical number must never be truncated.
        <View className="gap-2">
          <View>
            <Label>Dose</Label>
            <Text className={`text-4xl font-black text-ink ${struck}`}>{rangeStr(r.dose, r.unit)}</Text>
          </View>
          <View>
            <Label>Volume to administer</Label>
            <Text className={`text-4xl font-black text-bls ${struck}`}>{rangeStr(r.volumeMl, 'mL')}</Text>
          </View>
        </View>
      ) : null}

      {!r.needsWeight && r.basis.includes('/kg') && weightKg !== null ? (
        <Text className="text-sm text-muted">{`${r.basis} × ${fmt(weightKg, 1)} kg`}</Text>
      ) : null}
      {r.bandLabel ? <Text className="text-sm font-bold text-muted">{`Weight band: ${r.bandLabel}`}</Text> : null}
      {r.capped && r.uncappedDose && r.maxSingle !== undefined ? (
        <Callout
          warning={{
            level: 'caution',
            text: `Capped at protocol max single dose ${fmt(r.maxSingle)} ${r.unit} (calculated ${rangeStr(r.uncappedDose, r.unit)}).`,
          }}
        />
      ) : null}

      <View>
        {r.frequency ? <Row label="Frequency" value={r.frequency} /> : null}
        <Row label="Max single dose" value={r.maxSingle !== undefined ? `${fmt(r.maxSingle)} ${r.unit}` : '—'} />
        <Row label="Max cumulative" value={r.maxCumulative !== undefined ? `${fmt(r.maxCumulative)} ${r.unit}` : (r.maxNote ?? '—')} />
        {r.maxNote && r.maxCumulative !== undefined ? <Row label="Note" value={r.maxNote} /> : null}
      </View>
      {r.notes.map((n) => (
        <Text key={n} className="text-sm font-semibold text-ink">{`• ${n}`}</Text>
      ))}
    </View>
  );
}

export function DoseResultCard({ result, weightKg }: { result: EntryResult; weightKg: number | null }) {
  const { entry, drug } = result;
  const danger = result.warnings.filter((w) => w.level === 'danger');
  const other = result.warnings.filter((w) => w.level !== 'danger');

  return (
    <Card className={result.contraindicated ? 'border-2 border-als' : 'border-2 border-info'}>
      <View className="mb-3 flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <Text className="text-2xl font-black text-ink">{drug.name}</Text>
          <Text className="text-base font-semibold text-muted">{`${entry.indication} · ${result.patientType === 'adult' ? 'Adult' : 'Pediatric'}`}</Text>
        </View>
        <SourceBadge source={entry.source} />
      </View>

      {result.contraindicated ? (
        <View className="mb-3 rounded-xl bg-als p-3" accessibilityRole="alert">
          <Text className="text-center text-2xl font-black text-on-accent">⛔ DO NOT ADMINISTER</Text>
        </View>
      ) : null}
      {danger.map((w) => (
        <Callout key={w.text} warning={w} className="mb-2" />
      ))}

      {result.notInProtocol ? (
        <Callout
          warning={{
            level: 'caution',
            text: `No ${result.patientType === 'peds' ? 'pediatric' : 'adult'} dose for this indication in TFR protocol. Contact OLMC.`,
          }}
        />
      ) : (
        <View className="gap-3">
          {result.rules.map((r, i) => (
            <RuleBlock key={i} r={r} result={result} weightKg={weightKg} multi={result.rules.length > 1} />
          ))}
        </View>
      )}

      <View className="mt-3">
        <Row label="Drug box concentration" value={drug.concentration.label} emphasis />
        {!DRUG_BOX_VERIFIED ? (
          <Text className="mt-1 text-xs font-semibold text-warn">Verify concentration matches the vial in hand before drawing up.</Text>
        ) : null}
      </View>

      {drug.preparation ? (
        <View className="mt-3 rounded-xl border-2 border-info bg-info/10 p-3">
          <Text className="mb-1 text-sm font-extrabold uppercase text-info">Preparation</Text>
          {drug.preparation.map((step, i) => (
            <Text key={step} className="py-0.5 text-base font-semibold text-ink">{`${i + 1}. ${step}`}</Text>
          ))}
        </View>
      ) : null}

      {other.length ? (
        <View className="mt-3 gap-2">
          {other.map((w) => (
            <Callout key={w.text} warning={w} />
          ))}
        </View>
      ) : null}
    </Card>
  );
}
