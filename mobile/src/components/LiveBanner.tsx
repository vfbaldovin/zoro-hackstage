import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, Live } from '@/lib/api';
import { C, F } from '@/lib/theme';

/** Banner în aplicație, ca o notificare: întreabă /api/live la 10 s și arată push.text când apare unul nou. */
export function LiveBanner() {
  const insets = useSafeAreaInsets();
  const [msg, setMsg] = useState<string | null>(null);
  const lastT = useRef<string | null>(null);
  const first = useRef(true);
  const y = useRef(new Animated.Value(-160)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const live = await api<Live>('/api/live');
        const p = live?.push;
        if (!alive || !p?.text) return;
        const key = `${p.t}|${p.text}`;
        if (key === lastT.current) return;
        lastT.current = key;
        // la pornire arătăm doar push-urile din ultimele 5 minute
        if (first.current && Date.now() - new Date(p.t).getTime() > 5 * 60_000) return;
        show(p.text);
      } catch {
        /* serverul nu răspunde: încercăm din nou */
      } finally {
        first.current = false;
      }
    };
    tick();
    const id = setInterval(tick, 10_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function show(text: string) {
    setMsg(text);
    Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 8 }).start();
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(hide, 9000);
  }
  function hide() {
    Animated.timing(y, { toValue: -160, duration: 250, useNativeDriver: true }).start(() => setMsg(null));
  }

  if (!msg) return null;
  return (
    <Animated.View style={[s.wrap, { top: insets.top + 38, transform: [{ translateY: y }] }]}>
      <Pressable onPress={hide} style={s.card}>
        <View style={s.icon}>
          <Ionicons name="megaphone" size={18} color="#000" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.app}>PEACH, PLEASE! · ACUM</Text>
          <Text style={s.text}>{msg}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, zIndex: 100 },
  card: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(30,30,30,0.97)',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: C.neon,
    shadowColor: C.neon,
    shadowOpacity: 0.4,
    shadowRadius: 14,
  },
  icon: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.neon, alignItems: 'center', justifyContent: 'center' },
  app: { fontFamily: F.semi, fontSize: 11, color: C.neon, letterSpacing: 1 },
  text: { fontFamily: F.semi, fontSize: 15, color: C.text, marginTop: 2 },
});
