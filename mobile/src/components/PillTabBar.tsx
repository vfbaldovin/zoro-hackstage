import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '@/lib/theme';

const TABS: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap; iconOn: keyof typeof Ionicons.glyphMap }> = {
  index: { label: 'Home', icon: 'home-outline', iconOn: 'home' },
  lineup: { label: 'Line-up', icon: 'musical-notes-outline', iconOn: 'musical-notes' },
  map: { label: 'Map', icon: 'map-outline', iconOn: 'map' },
  wallet: { label: 'Wallet', icon: 'wallet-outline', iconOn: 'wallet' },
  aftermovie: { label: 'Aftermovie', icon: 'film-outline', iconOn: 'film' },
};

export function PillTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { bottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={s.pill}>
        {state.routes.map((route, i) => {
          const t = TABS[route.name];
          if (!t) return null;
          const on = state.index === i;
          const special = route.name === 'aftermovie';
          return (
            <Pressable
              key={route.key}
              style={s.item}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => {
                if (!on) navigateToTab(route.key);
              }}>
              <View style={[special && s.special, special && on && { backgroundColor: C.magenta }]}>
                <Ionicons name={on ? t.iconOn : t.icon} size={22} color={special ? (on ? '#fff' : C.magenta) : on ? C.neon : '#CFCFCF'} />
              </View>
              <Text style={[s.label, on && { color: special ? C.magenta : C.neon }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14 },
  pill: {
    flexDirection: 'row',
    backgroundColor: C.surface,
    borderRadius: 36,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: '#2C2C2C',
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  label: { fontFamily: F.semi, fontSize: 10.5, color: '#CFCFCF' },
  special: { borderRadius: 12, paddingHorizontal: 6 },
});
