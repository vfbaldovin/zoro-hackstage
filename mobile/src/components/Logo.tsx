import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';
import { C, F } from '@/lib/theme';

/** Logo-ul nostru: triunghi verde cu vârful în jos, o piersică desenată și textul „PEACH, PLEASE!”. */
export function Logo({ size = 260 }: { size?: number }) {
  const h = size * 0.9;
  return (
    <View style={{ width: size, height: h, alignItems: 'center' }}>
      <Svg width={size} height={h} viewBox="0 0 200 180">
        <Defs>
          <RadialGradient id="peach" cx="40%" cy="35%" r="70%">
            <Stop offset="0" stopColor="#FFD3A8" />
            <Stop offset="0.55" stopColor="#FF9A6B" />
            <Stop offset="1" stopColor="#FF4F7B" />
          </RadialGradient>
        </Defs>
        <Polygon points="6,8 194,8 100,176" fill={C.neon} />
        {/* piersica */}
        <Circle cx="100" cy="92" r="30" fill="url(#peach)" />
        <Path d="M100 64 C 92 78, 92 104, 100 121" stroke="#E0466A" strokeWidth="2.5" fill="none" opacity={0.7} />
        <Path d="M100 64 C 101 56, 103 52, 106 49" stroke="#5B3A1E" strokeWidth="3" strokeLinecap="round" fill="none" />
        <Ellipse cx="116" cy="56" rx="12" ry="6" fill="#1E8F2E" transform="rotate(-25 116 56)" />
        <Ellipse cx="88" cy="80" rx="6" ry="4" fill="#FFFFFF" opacity={0.45} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, s.words]} pointerEvents="none">
        <Text style={[s.word, { fontSize: size * 0.2, transform: [{ rotate: '-6deg' }] }]}>PEACH,</Text>
        <Text style={[s.word, { fontSize: size * 0.2, marginTop: size * 0.2, transform: [{ rotate: '-6deg' }] }]}>PLEASE!</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  words: { alignItems: 'center', paddingTop: '2%' },
  word: {
    fontFamily: F.title,
    color: C.text,
    letterSpacing: 1,
    textShadowColor: '#000',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
});
