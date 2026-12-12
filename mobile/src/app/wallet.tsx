import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Btn, Card, P, Screen, Title } from '@/components/ui';
import { getSession } from '@/lib/api';
import { C, F } from '@/lib/theme';

/** Un „QR” fals, desenat dintr-un model pseudo-aleator. Nu se poate scana: e doar decor. */
function FakeQR({ seed, size = 200 }: { seed: number; size?: number }) {
  const n = 25;
  let x = seed || 7;
  const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  const cells: { r: number; c: number }[] = [];
  const finder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) if (!finder(r, c) && rnd() > 0.52) cells.push({ r, c });
  const corner = (r: number, c: number) => [
    <Rect key={`a${r}${c}`} x={c} y={r} width={7} height={7} fill="#000" />,
    <Rect key={`b${r}${c}`} x={c + 1} y={r + 1} width={5} height={5} fill="#fff" />,
    <Rect key={`c${r}${c}`} x={c + 2} y={r + 2} width={3} height={3} fill="#000" />,
  ];
  return (
    <Svg width={size} height={size} viewBox={`-1 -1 ${n + 2} ${n + 2}`}>
      <Rect x={-1} y={-1} width={n + 2} height={n + 2} fill="#fff" />
      {cells.map(({ r, c }) => (
        <Rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#000" />
      ))}
      {corner(0, 0)}
      {corner(0, n - 7)}
      {corner(n - 7, 0)}
    </Svg>
  );
}

export default function Wallet() {
  const [name, setName] = useState('PEACH FAN');
  const [fan, setFan] = useState(42);
  useEffect(() => {
    getSession().then((s) => {
      if (s) {
        setName(s.name ? s.name.toUpperCase() : 'PEACH FAN');
        setFan(s.fan_number);
      }
    });
  }, []);

  return (
    <Screen marquee={['WALLET', 'DEMO · NIMIC NU E REAL', 'TOP UP CU PIERSICI', 'CASHLESS & PEACHFUL']}>
      <View style={{ padding: 18, gap: 16 }}>
        <Title size={52}>WALLET</Title>
        <View style={s.fake}>
          <Text style={s.fakeTxt}>DEMO · BANI ȘI BILET DE JUCĂRIE</Text>
        </View>
        <View style={s.card}>
          <Text style={s.cardLabel}>SOLD PEACHCOINS</Text>
          <Text style={s.balance}>420,69 🍑</Text>
          <Text style={s.cardName}>{name} · FAN #{fan}</Text>
          <Text style={s.cardMeta}>BRĂȚARĂ CASHLESS · NIBIRU 2027</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Btn label="TOP UP" style={{ flex: 1 }} onPress={() => {}} />
          <Btn label="ISTORIC" variant="outline" style={{ flex: 1 }} onPress={() => {}} />
        </View>
        <Card style={{ alignItems: 'center', gap: 12 }}>
          <Title size={26}>CHECK-IN</Title>
          <FakeQR seed={fan * 7919} />
          <P muted style={{ textAlign: 'center', fontSize: 13 }}>
            QR decorativ, nu se poate scana. Abonament 5 zile · Camping Piersica.
          </P>
        </Card>
        <Card>
          {[
            ['Cocktail Piersica Neon', '-25,00'],
            ['Top up', '+200,00'],
            ['Apă plată', '-8,00'],
          ].map(([a, b]) => (
            <View key={a} style={s.tx}>
              <P>{a}</P>
              <Text style={[s.amt, b.startsWith('+') && { color: C.neon }]}>{b}</Text>
            </View>
          ))}
        </Card>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  fake: { backgroundColor: C.magenta, borderRadius: 8, paddingVertical: 6, alignItems: 'center' },
  fakeTxt: { fontFamily: F.title, color: '#000', fontSize: 14, letterSpacing: 1 },
  card: {
    borderRadius: 22,
    padding: 22,
    backgroundColor: '#0E2A07',
    borderWidth: 2,
    borderColor: C.neon,
    shadowColor: C.neon,
    shadowOpacity: 0.5,
    shadowRadius: 18,
  },
  cardLabel: { fontFamily: F.semi, color: C.neon, fontSize: 12, letterSpacing: 2 },
  balance: { fontFamily: F.title, color: C.text, fontSize: 48, marginVertical: 6 },
  cardName: { fontFamily: F.heavy, color: C.text, fontSize: 14, letterSpacing: 1 },
  cardMeta: { fontFamily: F.body, color: C.muted, fontSize: 11, letterSpacing: 1, marginTop: 4 },
  tx: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  amt: { fontFamily: F.heavy, color: C.text, fontSize: 15 },
});
