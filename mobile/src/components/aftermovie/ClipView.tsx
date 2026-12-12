import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import * as FileSystem from 'expo-file-system/legacy';
import * as Linking from 'expo-linking';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Card, P, Title } from '@/components/ui';
import { abs, api, ApiError, Clip, hhmm, Session } from '@/lib/api';
import { C, F } from '@/lib/theme';

// aceleași texte ca eticheta arsă în clip de server (montage.py)
const AI_LABEL = 'Montaj automat din imagini reale';
const AI_LABEL_GENERATED = 'Conține secvențe generate cu AI';
const DROPKIT_YELLOW = '#FFD60A';
const DROPKIT_CREATOR_URL = 'dropkit://creator';

async function openDropKit() {
  try {
    await Linking.openURL(DROPKIT_CREATOR_URL);
  } catch {
    Alert.alert('Nu am putut deschide DropKit', 'Instalează sau actualizează DropKit, apoi încearcă din nou.');
  }
}

export function ClipView({ session, jobId, onBack, onAgain, magic }: {
  session: Session;
  jobId: string;
  magic?: boolean;
  onBack: () => void;
  onAgain: () => void;
}) {
  const [clip, setClip] = useState<Clip | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const c = await api<Clip>(`/api/clips/${jobId}`, {}, session.token);
        if (!alive) return;
        setClip(c);
        setErr(null);
        if (c.moments?.length) AsyncStorage.setItem('pp_moments', JSON.stringify(c.moments)).catch(() => {});
        if (c.status === 'done' || c.status === 'no_match' || c.status === 'error') return;
      } catch (e: any) {
        if (!alive) return;
        setErr(e.message);
        if (e instanceof ApiError && (e.status === 404 || e.status === 401)) return;
      }
      timer = setTimeout(tick, 2000);
    };
    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [jobId, session.token]);

  const status = clip?.status ?? 'queued';
  const moments = clip?.moments ?? [];

  return (
    <View style={{ gap: 16 }}>
      <Title size={30} color={C.magenta}>4 · AFTERMOVIE-UL TĂU</Title>

      {status === 'done' && clip?.video_url ? (
        <Done clip={clip} session={session} jobId={jobId} magic={magic} />
      ) : status === 'no_match' ? (
        <Card style={{ gap: 10 }}>
          <Title size={24}>NU TE-AM GĂSIT ÎNCĂ 🙈</Title>
          <P muted>Încă nu apari în pozele urcate. Urcă mai multe poze cu tine sau mai încearcă peste câteva minute, după ce urcă și ceilalți.</P>
        </Card>
      ) : status === 'error' ? (
        <Card><P style={{ color: C.danger }}>{clip?.message ?? 'Montajul n-a mers. Mai încearcă o dată.'}</P></Card>
      ) : (
        <Working progress={clip?.progress ?? 0} pending={clip?.pending_media ?? 0} status={status} magic={magic} />
      )}

      {err && <P style={{ color: C.danger, fontSize: 13 }}>{err}</P>}

      {moments.length > 0 && (
        <View>
          <Text style={s.h}>TE-AM GĂSIT AICI · {moments.length}</Text>
          <View style={s.grid}>
            {moments.map((m) => (
              <View key={m.media_id + m.taken_at} style={s.moment}>
                {m.thumb_url ? (
                  <Image source={{ uri: abs(m.thumb_url) }} style={s.mThumb} contentFit="cover" transition={250} />
                ) : (
                  <View style={[s.mThumb, { alignItems: 'center', justifyContent: 'center' }]}><Text>🍑</Text></View>
                )}
                <Text style={s.mTime}>{hhmm(m.taken_at)}</Text>
                <Text style={s.mStage} numberOfLines={1}>{m.stage ?? m.slot ?? ''}</Text>
                {m.by_me === false && <Text style={s.mOther}>filmat de altcineva</Text>}
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Btn variant="outline" label="MAI URC POZE" style={{ flex: 1 }} onPress={onBack} />
        {(status === 'done' || status === 'no_match' || status === 'error') && (
          <Btn variant="outline" label="ÎNCĂ UNUL" style={{ flex: 1 }} onPress={onAgain} />
        )}
      </View>
    </View>
  );
}

function Working({ progress, pending, status, magic }: { progress: number; pending: number; status: string; magic?: boolean }) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [spin]);
  const rot = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 26 }}>
      <Animated.Text style={{ fontSize: 54, transform: [{ rotate: rot }] }}>🍑</Animated.Text>
      <Title size={24}>{status === 'queued' ? 'LA RÂND…' : 'TE CĂUTĂM ÎN MULȚIME…'}</Title>
      <View style={s.bar}><View style={[s.barFill, { width: `${Math.max(4, Math.round(progress * 100))}%` }]} /></View>
      <P muted style={{ fontSize: 13 }}>
        {Math.round(progress * 100)}%{pending > 0 ? ` · încă ${pending} fișiere la procesat` : ''}
      </P>
      {magic && (
        <P muted style={{ fontSize: 13, textAlign: 'center' }}>
          ✨ Magic: pozele prind viață și efectul se generează cu AI. Durează 1–3 minute în plus; poți lăsa telefonul, te așteptăm aici.
        </P>
      )}
    </Card>
  );
}

function Done({ clip, session, jobId, magic }: { clip: Clip; session: Session; jobId: string; magic?: boolean }) {
  const url = abs(clip.video_url);
  const player = useVideoPlayer(url, (p) => {
    p.loop = true;
    p.play();
  });
  const [busy, setBusy] = useState<'share' | 'save' | null>(null);

  async function download() {
    const target = `${FileSystem.cacheDirectory}peach-please-${jobId}.mp4`;
    const info = await FileSystem.getInfoAsync(target);
    if (info.exists) return target;
    const r = await FileSystem.downloadAsync(url, target);
    if (r.status >= 300) throw new Error(`Descărcarea a eșuat (${r.status})`);
    return r.uri;
  }

  async function share() {
    setBusy('share');
    try {
      const file = await download();
      await Sharing.shareAsync(file, { mimeType: 'video/mp4', UTI: 'public.mpeg-4', dialogTitle: 'Aftermovie-ul meu' });
      api(`/api/clips/${jobId}/shared`, { method: 'POST' }, session.token).catch(() => {});
    } catch (e: any) {
      Alert.alert('Nu merge distribuirea', e?.message ?? '');
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    setBusy('save');
    try {
      const p = await MediaLibrary.requestPermissionsAsync(true);
      if (!p.granted) throw new Error('Fără acces la galerie nu pot salva clipul.');
      const file = await download();
      await MediaLibrary.saveToLibraryAsync(file);
      Alert.alert('Salvat 🍑', 'Aftermovie-ul e în galeria ta.');
    } catch (e: any) {
      Alert.alert('Nu am putut salva', e?.message ?? '');
    } finally {
      setBusy(null);
    }
  }

  const card = clip.end_card;
  return (
    <View style={{ gap: 14 }}>
      <View style={s.video}>
        <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls allowsPictureInPicture={false} />
      </View>
      <Text style={s.ai}>⚡ {magic ? AI_LABEL_GENERATED : AI_LABEL}</Text>
      {card && (
        <Card style={{ borderWidth: 2, borderColor: C.neon }}>
          <Text style={s.h}>{(card.label ?? '').toUpperCase()}</Text>
          <Title size={28}>FAN #{card.fan_number ?? session.fan_number}</Title>
          {card.stats?.map((t) => <P key={t} muted>• {t}</P>)}
        </Card>
      )}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Btn label="DISTRIBUIE" style={{ flex: 1 }} loading={busy === 'share'} onPress={share} />
        <Btn label="SALVEAZĂ" variant="outline" style={{ flex: 1 }} loading={busy === 'save'} onPress={save} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ești și tu creator de conținut? Fă-ți primul kit de creator în DropKit."
        onPress={openDropKit}
        style={({ pressed }) => [s.creatorInvite, pressed && s.creatorInvitePressed]}
      >
        <View style={s.creatorCopy}>
          <Text style={s.creatorTitle}>Ești și tu creator de conținut?</Text>
          <Text style={s.creatorBody}>Fă-ți primul kit de creator în DropKit.</Text>
        </View>
        <Ionicons name="arrow-forward" size={22} color={C.bg} accessible={false} />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  creatorInvite: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 14, minHeight: 64, borderRadius: 13, backgroundColor: DROPKIT_YELLOW },
  creatorInvitePressed: { opacity: 0.84 },
  creatorCopy: { flex: 1, gap: 4 },
  creatorTitle: { fontFamily: F.heavy, color: C.bg, fontSize: 15 },
  creatorBody: { fontFamily: F.body, color: '#302600', fontSize: 13 },
  h: { fontFamily: F.title, color: C.neon, fontSize: 16, marginBottom: 10, letterSpacing: 0.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  moment: { width: '31%' },
  mThumb: { width: '100%', aspectRatio: 0.8, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.magenta },
  mTime: { fontFamily: F.title, color: C.text, fontSize: 16, marginTop: 4 },
  mStage: { fontFamily: F.semi, color: C.muted, fontSize: 11 },
  mOther: { fontFamily: F.semi, color: C.magenta, fontSize: 10 },
  bar: { width: '100%', height: 10, borderRadius: 5, backgroundColor: '#333', overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5, backgroundColor: C.magenta },
  video: { width: '100%', aspectRatio: 9 / 16, borderRadius: 24, overflow: 'hidden', backgroundColor: '#111', borderWidth: 2, borderColor: C.magenta },
  ai: { fontFamily: F.semi, color: C.muted, fontSize: 12, textAlign: 'center' },
});
