import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { C, F } from '@/lib/theme';

const ITEMS = [
  'FIND YOURSELF IN THE CROWD',
  'YOUR AFTERMOVIE IS READY',
  'FĂ-ȚI SELFIE, NOI TE GĂSIM',
  'URCĂ POZELE DE AZI',
  'PEACH, PLEASE! 2027',
];

export function Marquee({ items = ITEMS }: { items?: string[] }) {
  const text = items.join('  ▼  ') + '  ▼  ';
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!w) return;
    x.setValue(0);
    const anim = Animated.loop(
      Animated.timing(x, { toValue: -w, duration: w * 22, easing: Easing.linear, useNativeDriver: true }),
    );
    anim.start();
    return () => anim.stop();
  }, [w, x]);

  return (
    <View style={s.band}>
      <Animated.View style={[s.row, { transform: [{ translateX: x }] }]}>
        <Text style={s.txt} numberOfLines={1} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {text}
        </Text>
        <Text style={s.txt} numberOfLines={1}>{text}</Text>
        <Text style={s.txt} numberOfLines={1}>{text}</Text>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  band: { backgroundColor: C.neon, height: 30, overflow: 'hidden', justifyContent: 'center' },
  row: { flexDirection: 'row', width: 6000 },
  txt: { fontFamily: F.title, color: '#000', fontSize: 15, letterSpacing: 1 },
});
