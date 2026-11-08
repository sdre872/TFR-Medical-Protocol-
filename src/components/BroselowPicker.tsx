import { Pressable, Text, View } from 'react-native';
import { BROSELOW_ZONES, pedsEnergy, zoneForWeight } from '@/data/broselow';
import { usePatient, useWeightKg } from '@/store/patient';
import { Card, H2, Row, SourceBadge, tap } from './ui';

export function BroselowPicker() {
  const broselowId = usePatient((s) => s.broselowId);
  const selectBroselow = usePatient((s) => s.selectBroselow);
  const weightKg = useWeightKg();
  // Show equipment for the explicitly selected zone, else the zone matching the typed weight.
  const zone = BROSELOW_ZONES.find((z) => z.id === broselowId) ?? zoneForWeight(weightKg);
  const energy = weightKg !== null ? pedsEnergy(weightKg) : null;

  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap gap-2">
        {BROSELOW_ZONES.map((z) => {
          const active = broselowId === z.id;
          return (
            <Pressable
              key={z.id}
              accessibilityRole="button"
              accessibilityLabel={`Broselow ${z.color}, ${z.minKg} to ${z.maxKg} kilograms`}
              accessibilityState={{ selected: active }}
              onPress={() => {
                tap();
                selectBroselow(z.id, z.refKg);
              }}
              style={{ backgroundColor: z.hex, borderColor: active ? '#60C4FF' : 'rgba(128,128,128,0.6)' }}
              className={`min-h-[56px] w-[31%] items-center justify-center rounded-xl ${active ? 'border-4' : 'border'}`}
            >
              <Text style={{ color: z.textHex }} className="text-base font-black">
                {z.color}
              </Text>
              <Text style={{ color: z.textHex }} className="text-xs font-bold">
                {`${z.minKg}–${z.maxKg} kg`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {zone ? (
        <Card>
          <View className="mb-2 gap-2">
            <View className="flex-row items-center gap-2">
              <View style={{ backgroundColor: zone.hex }} className="h-6 w-6 rounded border border-line" />
              <H2 className="flex-1">{`${zone.color} Zone Equipment`}</H2>
            </View>
            <SourceBadge source="reference" />
          </View>
          <Row label="Dosing weight" value={`${zone.refKg} kg (zone ${zone.minKg}–${zone.maxKg})`} emphasis />
          <Row label="ETT" value={zone.ett} />
          <Row label="ETT depth (lip)" value={`${zone.ettDepthCm} cm`} />
          <Row label="Laryngoscope" value={zone.blade} />
          <Row label="OPA" value={zone.opa} />
          <Row label="Supraglottic" value={zone.supraglottic} />
          <Row label="Suction catheter" value={zone.suction} />
          <Row label="NG / OG" value={zone.ngt} />
          <Row label="IO needle" value={zone.ioNeedle} />
          {energy ? (
            <>
              <Row label="Defib 1st / 2nd" value={`${energy.defibFirst} J / ${energy.defibSecond} J`} emphasis />
              <Row label="Sync cardiovert" value={`${energy.cardiovertFirst} J → ${energy.cardiovertSecond} J`} />
            </>
          ) : null}
          <Text className="mt-2 text-xs text-muted">Confirm sizes against the physical Broselow tape carried on the unit.</Text>
        </Card>
      ) : null}
    </View>
  );
}
