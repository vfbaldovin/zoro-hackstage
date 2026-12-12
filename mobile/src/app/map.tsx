import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { P, Screen, Title } from '@/components/ui';
import { hhmm, Moment } from '@/lib/api';
import { C, F } from '@/lib/theme';

// Harta e desenată de noi, stilizat. Coordonate într-un spațiu 360 x 520.
const STAGES: { name: string; x: number; y: number; w: number; h: number; color: string }[] = [
  { name: 'Scena mare', x: 90, y: 40, w: 180, h: 70, color: C.neon },
  { name: 'Masa Zoro', x: 30, y: 200, w: 110, h: 60, color: C.magenta },
  { name: 'Bar', x: 230, y: 200, w: 100, h: 56, color: '#FFD23F' },
  { name: 'Photo corner', x: 40, y: 320, w: 110, h: 46, color: '#3DD9FF' },
  { name: 'Cheers Cam', x: 220, y: 318, w: 110, h: 46, color: '#FF8A3D' },
];

const PLACEHOLDER: { stage: string; t: string }[] = [
  { stage: 'Scena mare', t: '09:20' },
  { stage: 'Masa Zoro', t: '11:45' },
  { stage: 'Bar', t: '13:10' },
];

export default function MapScreen() {
  const { width } = useWindowDimensions();
  const [moments, setMoments] = useState<Moment[]>([]);
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem('pp_moments')
        .then((r) => setMoments(r ? JSON.parse(r) : []))
        .catch(() => {});
    }, []),
  );

  const pts =
    moments.length > 0
      ? moments.filter((m) => m.stage).map((m) => ({ stage: m.stage as string, t: hhmm(m.taken_at) }))
      : PLACEHOLDER;

  const w = width - 36;
  const h = (w * 520) / 360;

  return (
    <Screen marquee={['FESTIVAL MAP', 'AICI AI FOST', 'PHOTO CORNER LÂNGĂ SCENĂ', 'CHEERS CAM LA BAR']}>
      <View style={{ padding: 18 }}>
        <Title size={52}>FESTIVAL MAP</Title>
        <Text style={s.sub}>NIBIRU, BLACK SEA COAST · HARTĂ DESENATĂ</Text>
        <View style={[s.mapBox, { width: w, height: h }]}>
          <Svg width={w} height={h} viewBox="0 0 360 520">
            {/* nisip și mare */}
            <Rect x="0" y="0" width="360" height="520" fill="#14110A" />
            <Path d="M0 420 C 60 400, 120 440, 180 420 S 300 400, 360 425 L360 520 L0 520 Z" fill="#06304A" />
            <Path d="M0 445 C 60 425, 120 465, 180 445 S 300 425, 360 450" stroke="#3DD9FF" strokeWidth="2" fill="none" opacity={0.6} />
            <Path d="M0 470 C 60 450, 120 490, 180 470 S 300 450, 360 475" stroke="#3DD9FF" strokeWidth="1.5" fill="none" opacity={0.35} />
            {/* alei */}
            <Path d="M180 110 L180 400 M85 230 L280 230 M95 343 L275 343" stroke="#3A3424" strokeWidth="14" strokeLinecap="round" />
            {/* palmieri */}
            {[
              [20, 140], [330, 130], [190, 290], [320, 395], [30, 395],
            ].map(([x, y], i) => (
              <G key={i}>
                <Circle cx={x} cy={y} r="9" fill="#1E8F2E" />
                <Circle cx={x} cy={y} r="3" fill="#5B3A1E" />
              </G>
            ))}
            {STAGES.map((st) => (
              <G key={st.name}>
                <Rect x={st.x} y={st.y} width={st.w} height={st.h} rx="12" fill="#000" stroke={st.color} strokeWidth="3" />
                <SvgText x={st.x + st.w / 2} y={st.y + st.h / 2 + 6} fill={st.color} fontSize="16" fontWeight="900" textAnchor="middle">
                  {st.name.toUpperCase()}
                </SvgText>
              </G>
            ))}
            <SvgText x="180" y="500" fill="#3DD9FF" fontSize="13" fontWeight="700" textAnchor="middle" letterSpacing="4">
              BLACK SEA
            </SvgText>
            {/* „ai fost aici” */}
            {pts.map((p, i) => {
              const st = STAGES.find((x) => x.name.toLowerCase() === p.stage.toLowerCase()) ?? STAGES[0];
              const cx = st.x + 16 + ((i * 37) % Math.max(st.w - 30, 10));
              const cy = st.y - 8;
              return (
                <G key={i}>
                  <Circle cx={cx} cy={cy} r="11" fill={C.magenta} opacity={0.3} />
                  <Circle cx={cx} cy={cy} r="6" fill={C.magenta} stroke="#fff" strokeWidth="2" />
                  <SvgText x={cx + 10} y={cy - 8} fill="#fff" fontSize="11" fontWeight="700">
                    {p.t}
                  </SvgText>
                </G>
              );
            })}
          </Svg>
        </View>
        <View style={s.legend}>
          <View style={s.dot} />
          <P style={{ flex: 1 }}>
            {moments.length > 0
              ? `Ai fost aici: ${moments.length} momente găsite în aftermovie.`
              : 'Ai fost aici (exemplu). După aftermovie, punctele vin din momentele în care te-am găsit.'}
          </P>
        </View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  sub: { fontFamily: F.semi, color: C.magenta, fontSize: 12, letterSpacing: 1.5, marginBottom: 16 },
  mapBox: { borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: '#333' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: C.magenta, borderWidth: 2, borderColor: '#fff' },
});
