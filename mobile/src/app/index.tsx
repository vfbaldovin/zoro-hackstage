import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { Logo } from '@/components/Logo';
import { Btn, P, Screen, Title } from '@/components/ui';
import { C, F } from '@/lib/theme';

const NEWS = [
  {
    date: '12 DEC, 2026',
    title: '🎬 AFTERMOVIE-UL TĂU E GATA',
    body: 'Fă-ți un selfie, urcă pozele de azi și te găsim în tot ce au filmat ceilalți. Clip vertical, pe ritm.',
    go: '/aftermovie' as const,
    color: C.magenta,
    emoji: '🎬',
  },
  {
    date: '12 DEC, 2026',
    title: '📸 PHOTO CORNER LA SCENA MARE',
    body: 'Trepied, lumină bună, QR pe afiș. Tot ce filmează intră în fondul comun, doar pentru cei care au dat acordul.',
    go: '/map' as const,
    color: C.neon,
    emoji: '📸',
  },
  {
    date: '11 DEC, 2026',
    title: '🔔 JURIUL INTRĂ ÎN LINE-UP',
    body: 'Trecerea juriului e azi de la 14:00, la Masa Zoro. Vezi tot programul în Line-up.',
    go: '/lineup' as const,
    color: '#FFD23F',
    emoji: '🍑',
  },
];

const FAQ = [
  ['Ce e Peach, Please!?', 'O parodie a aplicației unui festival, făcută la HACKSTAGE 2026. Nu e aplicația oficială a nimănui.'],
  ['Cum se face aftermovie-ul?', 'Îți faci un selfie, urci pozele de azi, iar serverul te caută în fondul comun și montează un clip pe ritm.'],
  ['Pot să-mi șterg datele?', 'Da, oricând: Aftermovie → ⚙︎ → „Șterge-mi datele”. Se șterg selfie-ul, amprentele, fișierele și clipurile.'],
  ['Unde stau fețele?', 'Recunoașterea rulează pe serverul echipei, nu într-un serviciu extern. Căutăm doar oamenii care și-au dat acordul.'],
];

export default function Home() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Screen>
      <View style={s.hero}>
        <View style={s.heroTop}>
          <View>
            <Text style={s.date}>🇷🇴 7 - 11 JULY 2027</Text>
            <Text style={s.place}>NIBIRU, BLACK SEA COAST</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[s.claim, { color: C.magenta }]}>THE WORLD'S JUICIEST</Text>
            <Text style={s.claim}>PEACH FESTIVAL</Text>
          </View>
        </View>
        <View style={{ alignItems: 'center', marginTop: 22 }}>
          <Logo size={270} />
        </View>
      </View>

      <View style={s.pad}>
        <Btn big label="GET TICKETS" onPress={() => Alert.alert('Peach, Please!', 'E o parodie de hackathon. Biletele sunt gratuite și imaginare. 🍑')} />
        <View style={s.row}>
          <Btn variant="outline" label="CHECK IN" style={{ flex: 1 }} onPress={() => router.navigate('/wallet')} />
          <Btn variant="outline" label="TOP UP" style={{ flex: 1 }} onPress={() => router.navigate('/wallet')} />
        </View>
        <Pressable style={s.aftermovie} onPress={() => router.navigate('/aftermovie')}>
          <Text style={s.afterTitle}>🎬 MY AFTERMOVIE</Text>
          <Text style={s.afterSub}>Te găsim în mulțime. Clipul tău, din pozele tuturor.</Text>
        </Pressable>
      </View>

      <Title style={s.h2}>ANNOUNCEMENTS</Title>
      <View style={s.pad}>
        {NEWS.map((n, i) => (
          <Pressable key={n.title} onPress={() => router.navigate(n.go)} style={[s.news, i > 0 && s.sep]}>
            <View style={[s.newsImg, { borderColor: n.color }]}>
              <Text style={{ fontSize: 64 }}>{n.emoji}</Text>
              <Text style={[s.newsImgTxt, { color: n.color }]}>PEACH, PLEASE!</Text>
            </View>
            <Text style={s.newsDate}>{n.date}</Text>
            <Text style={s.newsTitle}>{n.title}</Text>
            <P muted>{n.body}</P>
            <Text style={s.more}>SEE MORE →</Text>
          </Pressable>
        ))}
      </View>

      <Title style={s.h2}>FAQ</Title>
      <View style={[s.pad, { gap: 10 }]}>
        {FAQ.map(([q, a], i) => (
          <Pressable key={q} onPress={() => setOpen(open === i ? null : i)} style={s.faq}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={s.faqQ}>{q}</Text>
              <Text style={s.plus}>{open === i ? '−' : '+'}</Text>
            </View>
            {open === i && <P muted style={{ marginTop: 8 }}>{a}</P>}
          </Pressable>
        ))}
        <P muted style={{ textAlign: 'center', fontSize: 12, marginTop: 16 }}>
          Parodie făcută la HACKSTAGE 2026 de Zoro Team, cu acordul juriului. Logo, desene și texte proprii.
        </P>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10, backgroundColor: '#050505' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontFamily: F.title, color: C.neon, fontSize: 18 },
  place: { fontFamily: F.semi, color: C.text, fontSize: 9.5, letterSpacing: 2, marginTop: 2 },
  claim: { fontFamily: F.title, color: C.text, fontSize: 15 },
  pad: { paddingHorizontal: 18 },
  row: { flexDirection: 'row', gap: 12, marginTop: 14 },
  aftermovie: {
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: C.magenta,
    padding: 16,
    backgroundColor: '#1A0016',
    shadowColor: C.magenta,
    shadowOpacity: 0.6,
    shadowRadius: 14,
  },
  afterTitle: { fontFamily: F.title, color: C.magenta, fontSize: 26 },
  afterSub: { fontFamily: F.body, color: C.text, fontSize: 14, marginTop: 4 },
  h2: { textAlign: 'center', marginTop: 34, marginBottom: 14 },
  news: { paddingVertical: 18 },
  sep: { borderTopWidth: 1, borderTopColor: C.line },
  newsImg: {
    height: 170,
    borderRadius: 18,
    borderWidth: 1.5,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  newsImgTxt: { fontFamily: F.title, fontSize: 16, letterSpacing: 3, marginTop: 6 },
  newsDate: { fontFamily: F.semi, color: C.neon, fontSize: 12, letterSpacing: 1 },
  newsTitle: { fontFamily: F.title, color: C.text, fontSize: 24, marginVertical: 6 },
  more: { fontFamily: F.title, color: C.text, fontSize: 15, marginTop: 10 },
  faq: { backgroundColor: C.surface, borderRadius: 14, padding: 16 },
  faqQ: { flex: 1, fontFamily: F.semi, color: C.text, fontSize: 15 },
  plus: { fontFamily: F.title, color: C.neon, fontSize: 24, marginLeft: 10 },
});
