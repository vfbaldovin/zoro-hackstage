import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library/legacy';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Btn, Card, Chip, P, Title } from '@/components/ui';
import { apiBase, isoLocal, Session } from '@/lib/api';
import { C, F } from '@/lib/theme';

type Up = { state: 'wait' | 'up' | 'ok' | 'err'; p: number; msg?: string };
const DAY = 86_400_000;
const UPLOADED_KEY = 'pp_uploaded';

function startOfDay(ms: number) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function label(ms: number) {
  const d = new Date(ms);
  const today = startOfDay(Date.now());
  if (ms === today) return 'Azi';
  if (ms === today - DAY) return 'Ieri';
  return `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function mimeFor(uri: string, isVideo: boolean) {
  const ext = uri.split('?')[0].split('.').pop()?.toLowerCase();
  if (isVideo) return ext === 'mp4' ? 'video/mp4' : 'video/quicktime';
  if (ext === 'png') return 'image/png';
  if (ext === 'heic' || ext === 'heif') return 'image/heic';
  return 'image/jpeg';
}

export function Photos({ session, onMake }: { session: Session; onMake: () => void }) {
  const { width } = useWindowDimensions();
  const [perm, requestPerm] = MediaLibrary.usePermissions({ granularPermissions: ['photo', 'video'] });
  const today = startOfDay(Date.now());
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [assets, setAssets] = useState<MediaLibrary.Asset[] | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [ups, setUps] = useState<Record<string, Up>>({});
  const [done, setDone] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(UPLOADED_KEY).then((r) => r && setDone(new Set(JSON.parse(r))));
  }, []);

  const load = useCallback(async () => {
    setAssets(null);
    const page = await MediaLibrary.getAssetsAsync({
      mediaType: [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video],
      createdAfter: from,
      createdBefore: to + DAY,
      sortBy: [[MediaLibrary.SortBy.creationTime, false]],
      first: 300,
    });
    setAssets(page.assets);
    // propunem automat tot ce n-a fost urcat (fără clipuri de peste 60 s)
    const stored = await AsyncStorage.getItem(UPLOADED_KEY);
    const already = new Set<string>(stored ? JSON.parse(stored) : []);
    setSel(new Set(page.assets.filter((a) => !already.has(a.id) && !(a.mediaType === 'video' && a.duration > 60)).map((a) => a.id)));
  }, [from, to]);

  useEffect(() => {
    if (perm?.granted) load();
  }, [perm?.granted, load]);

  const size = Math.floor((width - 36 - 12) / 4);
  const selected = useMemo(() => (assets ?? []).filter((a) => sel.has(a.id)), [assets, sel]);
  const okCount = Object.values(ups).filter((u) => u.state === 'ok').length;

  function toggle(a: MediaLibrary.Asset) {
    if (running) return;
    if (a.mediaType === 'video' && a.duration > 60) return;
    const n = new Set(sel);
    if (n.has(a.id)) n.delete(a.id);
    else n.add(a.id);
    setSel(n);
  }

  async function uploadOne(a: MediaLibrary.Asset, base: string) {
    const set = (u: Partial<Up>) => setUps((prev) => ({ ...prev, [a.id]: { ...(prev[a.id] ?? { state: 'wait', p: 0 }), ...u } }));
    set({ state: 'up', p: 0 });
    const info = await MediaLibrary.getAssetInfoAsync(a, { shouldDownloadFromNetwork: true });
    let uri = info.localUri ?? a.uri;
    const isVideo = a.mediaType === 'video';
    if (!isVideo) {
      // poza: JPEG, maxim 1920 px (ora o trimitem separat în taken_at)
      const big = Math.max(a.width, a.height);
      const actions = big > 1920 ? [{ resize: a.width >= a.height ? { width: 1920 } : { height: 1920 } }] : [];
      uri = (await manipulateAsync(uri, actions, { compress: 0.85, format: SaveFormat.JPEG })).uri;
    }
    const task = FileSystem.createUploadTask(
      `${base}/api/media`,
      uri,
      {
        httpMethod: 'POST',
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        fieldName: 'file',
        mimeType: isVideo ? mimeFor(uri, true) : 'image/jpeg',
        parameters: { taken_at: isoLocal(a.creationTime), source: 'fan' },
        headers: { Authorization: `Bearer ${session.token}` },
      },
      (e) => set({ p: e.totalBytesExpectedToSend > 0 ? e.totalBytesSent / e.totalBytesExpectedToSend : 0 }),
    );
    const res = await task.uploadAsync();
    if (!res || res.status >= 300) {
      let msg = `Eroare ${res?.status ?? ''}`;
      try {
        msg = JSON.parse(res?.body ?? '').message ?? msg;
      } catch {}
      throw new Error(msg);
    }
    set({ state: 'ok', p: 1 });
  }

  async function uploadAll() {
    setRunning(true);
    const base = await apiBase();
    const queue = [...selected];
    setUps(Object.fromEntries(queue.map((a) => [a.id, { state: 'wait', p: 0 } as Up])));
    const newDone = new Set(done);
    const worker = async () => {
      while (queue.length) {
        const a = queue.shift()!;
        try {
          await uploadOne(a, base);
          newDone.add(a.id);
        } catch (e: any) {
          setUps((prev) => ({ ...prev, [a.id]: { state: 'err', p: 0, msg: e?.message } }));
        }
      }
    };
    await Promise.all([worker(), worker()]);
    setDone(newDone);
    setSel(new Set());
    await AsyncStorage.setItem(UPLOADED_KEY, JSON.stringify([...newDone]));
    setRunning(false);
  }

  if (!perm) return <ActivityIndicator color={C.neon} />;
  if (!perm.granted) {
    return (
      <View style={{ gap: 16 }}>
        <Title size={30}>3 · POZELE DE AZI</Title>
        <P muted>Ca să-ți propunem singuri pozele și clipurile de azi, avem nevoie de acces la galerie. Urcăm doar ce alegi tu.</P>
        <Btn big label="PERMITE GALERIA" onPress={requestPerm} />
        <Btn variant="ghost" label="SAR PESTE · FĂ-MI CLIPUL" onPress={onMake} />
      </View>
    );
  }

  const presets: [string, number, number][] = [
    ['Azi', today, today],
    ['Ieri', today - DAY, today - DAY],
    ['3 zile', today - 2 * DAY, today],
    ['7 zile', today - 6 * DAY, today],
  ];

  return (
    <View style={{ gap: 14 }}>
      <Title size={30}>3 · POZELE DE AZI</Title>
      <P muted>Ți-am propus pozele și clipurile din perioada aleasă. Atinge ca să scoți ce nu vrei. Clipurile peste 60 s nu intră.</P>

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {presets.map(([l, f, t]) => (
          <Chip key={l} label={l} active={from === f && to === t} onPress={() => { setFrom(f); setTo(t); }} />
        ))}
      </View>
      <Card style={s.range}>
        <Text style={s.rangeLbl}>DE LA</Text>
        <Stepper value={from} onChange={(v) => setFrom(Math.min(v, to))} max={to} />
        <Text style={s.rangeLbl}>PÂNĂ LA</Text>
        <Stepper value={to} onChange={(v) => setTo(Math.max(v, from))} max={today} />
      </Card>

      {!assets ? (
        <ActivityIndicator color={C.neon} style={{ marginVertical: 30 }} />
      ) : assets.length === 0 ? (
        <Card><P muted>Nimic în galerie în perioada asta. Alege altă zi sau fă câteva poze. 📸</P></Card>
      ) : (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={s.count}>{sel.size} / {assets.length} ALESE</Text>
            <Pressable onPress={() => setSel(sel.size ? new Set() : new Set(assets.filter((a) => !(a.mediaType === 'video' && a.duration > 60)).map((a) => a.id)))}>
              <Text style={s.link}>{sel.size ? 'NIMIC' : 'TOT'}</Text>
            </Pressable>
          </View>
          <View style={s.grid}>
            {assets.map((a) => {
              const on = sel.has(a.id);
              const u = ups[a.id];
              const tooLong = a.mediaType === 'video' && a.duration > 60;
              return (
                <Pressable key={a.id} onPress={() => toggle(a)} style={{ width: size, height: size }}>
                  <Image source={{ uri: a.uri }} style={[s.thumb, (tooLong || (!on && !u)) && { opacity: 0.4 }]} contentFit="cover" recyclingKey={a.id} />
                  {a.mediaType === 'video' && (
                    <Text style={s.dur}>▶ {Math.round(a.duration)}s</Text>
                  )}
                  {done.has(a.id) && !u && <Text style={s.cloud}>☁︎</Text>}
                  {on && !u && <View style={s.check}><Text style={s.checkTxt}>✓</Text></View>}
                  {u && (
                    <View style={s.upOverlay}>
                      {u.state === 'ok' ? (
                        <Text style={s.okTxt}>✓</Text>
                      ) : u.state === 'err' ? (
                        <Text style={[s.okTxt, { color: C.danger }]}>!</Text>
                      ) : (
                        <Text style={s.pct}>{u.state === 'wait' ? '…' : `${Math.round(u.p * 100)}%`}</Text>
                      )}
                      <View style={s.bar}><View style={[s.barFill, { width: `${Math.round(u.p * 100)}%` }]} /></View>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
          {Object.values(ups).some((u) => u.state === 'err') && (
            <P style={{ color: C.danger, fontSize: 13 }}>
              Unele fișiere n-au urcat: {Object.values(ups).find((u) => u.state === 'err')?.msg}
            </P>
          )}
          <Btn big label={running ? `URC… ${okCount}/${Object.keys(ups).length}` : `URCĂ ${sel.size} FIȘIERE`} disabled={!sel.size} loading={false} onPress={uploadAll} />
        </>
      )}

      <View style={s.makeBox}>
        <Title size={26} color={C.magenta}>4 · AFTERMOVIE</Title>
        <P muted style={{ marginBottom: 10 }}>
          {done.size > 0 ? `Ai urcat ${done.size} fișiere. ` : ''}Te căutăm și în ce au filmat ceilalți.
        </P>
        <Btn big label="FĂ-MI AFTERMOVIE-UL" onPress={onMake} disabled={running} style={{ backgroundColor: C.magenta, shadowColor: C.magenta }} />
      </View>
    </View>
  );
}

function Stepper({ value, onChange, max }: { value: number; onChange: (v: number) => void; max: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Pressable hitSlop={8} onPress={() => onChange(value - DAY)} style={s.step}><Text style={s.stepTxt}>‹</Text></Pressable>
      <Text style={s.stepVal}>{label(value)}</Text>
      <Pressable hitSlop={8} disabled={value >= max} onPress={() => onChange(value + DAY)} style={[s.step, value >= max && { opacity: 0.3 }]}>
        <Text style={s.stepTxt}>›</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  range: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, flexWrap: 'wrap', gap: 6 },
  rangeLbl: { fontFamily: F.semi, color: C.muted, fontSize: 11, letterSpacing: 1 },
  step: { width: 28, height: 28, borderRadius: 8, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  stepTxt: { color: C.neon, fontSize: 20, fontFamily: F.heavy, marginTop: -2 },
  stepVal: { fontFamily: F.title, color: C.text, fontSize: 16, minWidth: 44, textAlign: 'center' },
  count: { fontFamily: F.title, color: C.neon, fontSize: 16 },
  link: { fontFamily: F.title, color: C.text, fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  thumb: { width: '100%', height: '100%', borderRadius: 8, backgroundColor: C.surface },
  dur: { position: 'absolute', left: 4, bottom: 3, color: '#fff', fontSize: 10, fontFamily: F.heavy, textShadowColor: '#000', textShadowRadius: 3 },
  cloud: { position: 'absolute', left: 4, top: 2, color: C.neon, fontSize: 14 },
  check: { position: 'absolute', right: 4, top: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: C.neon, alignItems: 'center', justifyContent: 'center' },
  checkTxt: { color: '#000', fontFamily: F.heavy, fontSize: 13 },
  upOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  pct: { color: '#fff', fontFamily: F.heavy, fontSize: 14 },
  okTxt: { color: C.neon, fontFamily: F.heavy, fontSize: 26 },
  bar: { position: 'absolute', left: 6, right: 6, bottom: 6, height: 4, borderRadius: 2, backgroundColor: '#333' },
  barFill: { height: 4, borderRadius: 2, backgroundColor: C.neon },
  makeBox: { marginTop: 18, padding: 16, borderRadius: 20, borderWidth: 2, borderColor: C.magenta, backgroundColor: '#1A0016' },
});
