import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, TAB_BAR_SPACE } from '@/lib/theme';
import { Marquee } from './Marquee';

export function Screen({ children, scroll = true, marquee }: { children: ReactNode; scroll?: boolean; marquee?: string[] }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <Marquee items={marquee} />
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom }} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, paddingBottom: TAB_BAR_SPACE - 20 + insets.bottom }}>{children}</View>
      )}
    </View>
  );
}

export function Title({ children, color = C.text, size = 40, style }: { children: ReactNode; color?: string; size?: number; style?: TextStyle }) {
  return <Text style={[{ fontFamily: F.title, color, fontSize: size, lineHeight: size * 1.12, letterSpacing: 0.5 }, style]}>{children}</Text>;
}

export function P({ children, style, muted }: { children: ReactNode; style?: TextStyle; muted?: boolean }) {
  return <Text style={[{ fontFamily: F.body, color: muted ? C.muted : C.text, fontSize: 15, lineHeight: 21 }, style]}>{children}</Text>;
}

type BtnProps = {
  label: string;
  onPress?: () => void;
  variant?: 'solid' | 'outline' | 'ghost' | 'danger';
  big?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export function Btn({ label, onPress, variant = 'solid', big, disabled, loading, style }: BtnProps) {
  const solid = variant === 'solid';
  const danger = variant === 'danger';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        big && s.big,
        solid && s.solid,
        variant === 'outline' && s.outline,
        danger && s.danger,
        (disabled || loading) && { opacity: 0.4 },
        pressed && { transform: [{ scale: 0.97 }] },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={solid ? '#000' : C.neon} />
      ) : (
        <Text style={[s.label, big && { fontSize: 24 }, { color: solid ? '#000' : danger ? '#fff' : C.neon }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: C.surface, borderRadius: 18, padding: 16 }, style]}>{children}</View>;
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: C.neon, borderColor: C.neon }]}>
      <Text style={{ fontFamily: F.semi, fontSize: 13, color: active ? '#000' : C.text }}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  big: { height: 64, borderRadius: 18 },
  solid: {
    backgroundColor: C.neon,
    shadowColor: C.neon,
    shadowOpacity: 0.7,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  outline: { borderWidth: 2, borderColor: C.neon },
  danger: { backgroundColor: C.danger },
  label: { fontFamily: F.title, fontSize: 18, letterSpacing: 1 },
  chip: { borderWidth: 1, borderColor: '#444', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
});
