import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Marquee } from '@/components/Marquee';
import { P, Title } from '@/components/ui';
import { api, hhmm, Slot } from '@/lib/api';
import { C, F, TAB_BAR_SPACE } from '@/lib/theme';

const DAYS = ['DUMINICĂ', 'LUNI', 'MARȚI', 'MIERCURI', 'JOI', 'VINERI', 'SÂMBĂTĂ'];
const MONTHS = ['IAN', 'FEB', 'MAR', 'APR', 'MAI', 'IUN', 'IUL', 'AUG', 'SEP', 'OCT', 'NOI', 'DEC'];

export default function Lineup() {
  const insets = useSafeAreaInsets();
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const data = await api<Slot[]>('/api/lineup');
      setSlots([...data].sort((a, b) => a.start.localeCompare(b.start)));
      setErr(null);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const now = Date.now();
  const groups: { day: string; items: Slot[] }[] = [];
  for (const sl of slots ?? []) {
    const d = new Date(sl.start);
    const day = `${DAYS[d.getDay()]} · ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    const g = groups.find((x) => x.day === day);
    if (g) g.items.push(sl);
    else groups.push({ day, items: [sl] });
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <Marquee items={['LINE-UP', 'HACKSTAGE 2026', 'DEMO-URILE MÂINE LA 11:00', 'FILMEAZĂ, URCĂ, TE GĂSIM']} />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: TAB_BAR_SPACE + insets.bottom }}
        refreshControl={<RefreshControl refreshing={busy} onRefresh={load} tintColor={C.neon} />}>
        <Title size={56}>LINE-UP</Title>
        <Text style={s.sub}>PROGRAMUL HACKATHONULUI, CA PE UN FESTIVAL</Text>
        {!slots && !err && <ActivityIndicator color={C.neon} style={{ marginTop: 40 }} />}
        {err && <P style={{ color: C.danger, marginTop: 20 }}>{err}</P>}
        {groups.map((g) => (
          <View key={g.day} style={{ marginTop: 24 }}>
            <Text style={s.day}>{g.day}</Text>
            {g.items.map((sl) => {
              const live = now >= new Date(sl.start).getTime() && now < new Date(sl.end).getTime();
              const past = now >= new Date(sl.end).getTime();
              return (
                <View key={sl.slot + sl.start} style={[s.card, live && s.live, past && { opacity: 0.5 }]}>
                  <View style={{ width: 78 }}>
                    <Text style={s.time}>{hhmm(sl.start)}</Text>
                    <Text style={s.end}>– {hhmm(sl.end)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.slot}>{sl.slot.toUpperCase()}</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 6, alignItems: 'center' }}>
                      <Text style={s.stage}>{sl.stage}</Text>
                      {live && <Text style={s.now}>● LIVE</Text>}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  sub: { fontFamily: F.semi, color: C.magenta, fontSize: 12, letterSpacing: 1.5 },
  day: { fontFamily: F.title, color: C.neon, fontSize: 20, marginBottom: 10 },
  card: {
    flexDirection: 'row',
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    alignItems: 'center',
  },
  live: { borderWidth: 2, borderColor: C.neon, shadowColor: C.neon, shadowOpacity: 0.5, shadowRadius: 12 },
  time: { fontFamily: F.title, color: C.text, fontSize: 26 },
  end: { fontFamily: F.body, color: C.muted, fontSize: 12 },
  slot: { fontFamily: F.title, color: C.text, fontSize: 21 },
  stage: {
    fontFamily: F.semi,
    fontSize: 12,
    color: '#000',
    backgroundColor: C.neon,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  now: { fontFamily: F.heavy, color: C.magenta, fontSize: 12 },
});
