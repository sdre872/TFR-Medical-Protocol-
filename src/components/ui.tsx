import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View, type PressableProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ClinicalWarning, ContentSource, WarningLevel } from '@/lib/types';
import { usePatient } from '@/store/patient';
import { themeColors } from '@/theme';

export function tap(style: 'light' | 'heavy' = 'light') {
  if (Platform.OS === 'web') return;
  void Haptics.impactAsync(style === 'heavy' ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const insets = useSafeAreaInsets();
  if (!scroll) return <View className="flex-1 bg-bg px-4 pt-3">{children}</View>;
  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32, gap: 12 }}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <View className={`rounded-2xl border border-line bg-surface p-4 ${className}`}>{children}</View>;
}

export function H1({ children }: { children: ReactNode }) {
  return <Text className="text-2xl font-extrabold text-ink">{children}</Text>;
}

export function H2({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <Text className={`text-lg font-bold text-ink ${className}`}>{children}</Text>;
}

export function Label({ children }: { children: ReactNode }) {
  return <Text className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">{children}</Text>;
}

export function Body({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <Text className={`text-base leading-6 text-ink ${className}`}>{children}</Text>;
}

const levelStyles: Record<WarningLevel, { box: string; text: string; icon: string }> = {
  danger: { box: 'border-als bg-als/15', text: 'text-als', icon: '⛔' },
  caution: { box: 'border-warn bg-warn/15', text: 'text-warn', icon: '⚠️' },
  info: { box: 'border-info bg-info/10', text: 'text-info', icon: 'ℹ️' },
};

export function Callout({ warning, className = '' }: { warning: ClinicalWarning; className?: string }) {
  const s = levelStyles[warning.level];
  return (
    <View className={`flex-row gap-2 rounded-xl border-2 p-3 ${s.box} ${className}`} accessibilityRole="alert">
      <Text className="text-base">{s.icon}</Text>
      <View className="flex-1">
        <Text className={`text-base font-bold leading-6 ${s.text}`}>{warning.text}</Text>
        {warning.source === 'reference' ? <Text className="mt-1 text-xs text-muted">General reference — verify vs TFR protocol</Text> : null}
      </View>
    </View>
  );
}

export function Badge({ label, tone }: { label: string; tone: 'als' | 'bls' | 'warn' | 'info' | 'muted' }) {
  const tones = {
    als: 'border-als bg-als/15 text-als',
    bls: 'border-bls bg-bls/15 text-bls',
    warn: 'border-warn bg-warn/15 text-warn',
    info: 'border-info bg-info/15 text-info',
    muted: 'border-line bg-raised text-muted',
  } as const;
  const [border, bg, text] = tones[tone].split(' ');
  return (
    <View className={`self-start rounded-md border px-2 py-0.5 ${border} ${bg}`}>
      <Text className={`text-xs font-extrabold uppercase ${text}`}>{label}</Text>
    </View>
  );
}

export function SourceBadge({ source }: { source: ContentSource }) {
  return source === 'tfr' ? <Badge label="TFR v1.0" tone="bls" /> : <Badge label="Verify vs TFR" tone="warn" />;
}

export function LevelBadge({ level }: { level: 'ALS' | 'BLS' | 'BLS / ALS' }) {
  if (level === 'ALS') return <Badge label="ALS" tone="als" />;
  if (level === 'BLS') return <Badge label="BLS" tone="bls" />;
  return (
    <View className="flex-row gap-1">
      <Badge label="BLS" tone="bls" />
      <Badge label="ALS" tone="als" />
    </View>
  );
}

interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  tone?: 'primary' | 'danger' | 'neutral' | 'success';
  size?: 'md' | 'lg';
  className?: string;
}

export function Button({ label, tone = 'neutral', size = 'md', className = '', onPress, disabled, ...rest }: ButtonProps) {
  const tones = {
    primary: 'bg-info border-info',
    danger: 'bg-als border-als',
    success: 'bg-bls border-bls',
    neutral: 'bg-raised border-line',
  } as const;
  const textTone = tone === 'neutral' ? 'text-ink' : 'text-on-accent';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={(e) => {
        tap(tone === 'danger' ? 'heavy' : 'light');
        onPress?.(e);
      }}
      className={`items-center justify-center rounded-xl border-2 px-4 active:opacity-70 ${size === 'lg' ? 'min-h-[56px]' : 'min-h-[48px]'} ${tones[tone]} ${disabled ? 'opacity-40' : ''} ${className}`}
      {...rest}
    >
      <Text className={`text-center font-extrabold ${size === 'lg' ? 'text-lg' : 'text-base'} ${textTone}`}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string; activeClass?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View className="flex-row rounded-xl border border-line bg-raised p-1" accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              tap();
              onChange(o.value);
            }}
            className={`min-h-[44px] flex-1 items-center justify-center rounded-lg ${active ? (o.activeClass ?? 'bg-info') : ''}`}
          >
            <Text className={`text-base font-extrabold ${active ? 'text-on-accent' : 'text-muted'}`}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({ label, active, onPress, tone = 'info' }: { label: string; active: boolean; onPress: () => void; tone?: 'info' | 'als' | 'bls' | 'warn' }) {
  const on = { info: 'bg-info border-info', als: 'bg-als border-als', bls: 'bg-bls border-bls', warn: 'bg-warn border-warn' }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={() => {
        tap();
        onPress();
      }}
      className={`min-h-[40px] justify-center rounded-full border px-4 ${active ? on : 'border-line bg-raised'}`}
    >
      <Text className={`text-sm font-bold ${active ? 'text-on-accent' : 'text-ink'}`}>{label}</Text>
    </Pressable>
  );
}

export function NumberField({
  value,
  onChangeText,
  placeholder,
  suffix,
  invalid,
  accessibilityLabel,
}: {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  suffix?: string;
  invalid?: boolean;
  accessibilityLabel: string;
}) {
  const theme = usePatient((s) => s.theme);
  const c = themeColors(theme);
  return (
    <View className={`min-h-[56px] flex-row items-center rounded-xl border-2 bg-raised px-3 ${invalid ? 'border-als' : 'border-line'}`}>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        className="flex-1 py-2 text-2xl font-extrabold text-ink"
        keyboardType="decimal-pad"
        inputMode="decimal"
        value={value}
        onChangeText={(t) => onChangeText(t.replace(/[^0-9.,]/g, ''))}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        maxLength={6}
        returnKeyType="done"
        selectTextOnFocus
      />
      {suffix ? <Text className="ml-2 text-lg font-bold text-muted">{suffix}</Text> : null}
    </View>
  );
}

export function Row({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <View className="flex-row items-start justify-between gap-3 border-b border-line py-2">
      <Text className="flex-1 text-sm font-semibold text-muted">{label}</Text>
      <Text className={`flex-[1.4] text-right ${emphasis ? 'text-lg font-extrabold' : 'text-base font-semibold'} text-ink`}>{value}</Text>
    </View>
  );
}

export function ListItem({ title, subtitle, right, onPress }: { title: string; subtitle?: string; right?: ReactNode; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        onPress();
      }}
      className="min-h-[56px] flex-row items-center gap-3 border-b border-line py-3 active:opacity-60"
    >
      <View className="flex-1">
        <Text className="text-base font-bold text-ink">{title}</Text>
        {subtitle ? <Text className="mt-0.5 text-sm text-muted" numberOfLines={2}>{subtitle}</Text> : null}
      </View>
      {right}
      <Text className="text-xl text-muted">›</Text>
    </Pressable>
  );
}
