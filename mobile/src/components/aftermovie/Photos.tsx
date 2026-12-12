import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Btn, Card, Chip, P, Title } from '@/components/ui';
import { api, diag, isoLocal, Session, uploadFile } from '@/lib/api';
import { C, F } from '@/lib/theme';

type Up = { state: 'wait' | 'up' | 'ok' | 'err'; p: number; msg?: string };
type Filter = 'today' | 'week' | 'all';
const DAY = 86_400_000;
const PAGE = 120;
const MAX_VIDEO_S = 60; // contractul: clipuri de maxim 60 s
const UPLOADED_KEY = 'pp_uploaded';
// proxy-ul RunPod (Cloudflare) refuză cererile de peste 100 MB
const MAX_UPLOAD_MB = 95;

const FILTERS: [Filter, string][] = [
  ['today', 'Azi'],
  ['week', 'Ultimele 7 zile'],
  ['all', 'Toate'],
];

function startOfDay(ms: number) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function since(f: Filter) {
  const today = startOfDay(Date.now());
  return f === 'today' ? today : f === 'week' ? today - 6 * DAY : undefined;
}
/** Miniatură JPEG (maxim 1024 px) pentru căutarea feței: poza sau un cadru din clip. */
async function matchThumb(a: MediaLibrary.Asset): Promise<string> {
  let src = a.uri;
  if (a.mediaType === 'video') {
    const info = await MediaLibrary.getAssetInfoAsync(a, { shouldDownloadFromNetwork: false });
    if (!info.localUri) throw new Error('clip doar în iCloud');
    const t = Math.min(a.duration / 2, 3) * 1000;
    src = (await VideoThumbnails.getThumbnailAsync(info.localUri, { time: t, quality: 0.8 })).uri;
  }
  const resize = a.width >= a.height ? { width: 1024 } : { height: 1024 };
  const big = Math.max(a.width, a.height) > 1024;
  try {
    return (await manipulateAsync(src, big ? [{ resize }] : [], { compress: 0.7, format: SaveFormat.JPEG })).uri;
  } catch {
    const info = await MediaLibrary.getAssetInfoAsync(a, { shouldDownloadFromNetwork: true });
    if (!info.localUri) throw new Error('poză doar în iCloud');
    return (await manipulateAsync(info.localUri, big ? [{ resize }] : [], { compress: 0.7, format: SaveFormat.JPEG })).uri;
  }
}

function tooLong(a: MediaLibrary.Asset) {
  return a.mediaType === 'video' && a.duration > MAX_VIDEO_S;
}

/** Pasul 3: fanul alege orice poze și clipuri din galerie și le adaugă la momentele serii (fondul comun). */
export function Photos({ session, onMake }: { session: Session; onMake: () => void }) {
  const { width } = useWindowDimensions();
  const [perm, requestPerm] = MediaLibrary.usePermissions({ granularPermissions: ['photo', 'video'] });
  const [filter, setFilter] = useState<Filter>('today');
  const [assets, setAssets] = useState<MediaLibrary.Asset[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [ups, setUps] = useState<Record<string, Up>>({});
  const [done, setDone] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);
  const [summary, setSummary] = useState<{ ok: number; err: number } | null>(null);
  // „Doar cu mine”: căutăm fața omului în galerie (doar dacă are selfie)
  const MATCH_KEY = `pp_match_${session.user_id}`;
  const [onlyMe, setOnlyMe] = useState(session.can_search);
  const [match, setMatch] = useState<Record<string, boolean>>({});
  const [scan, setScan] = useState<{ done: number; total: number; err?: string } | null>(null);
  const matchRef = useRef<Record<string, boolean>>({});
  const done_ = useRef<Set<string>>(new Set());

  useEffect(() => {
    AsyncStorage.getItem(MATCH_KEY).then((r) => {
      if (r) {
        matchRef.current = { ...JSON.parse(r), ...matchRef.current };
        setMatch({ ...matchRef.current });
      }
    });
  }, [MATCH_KEY]);

  useEffect(() => {
    if (!onlyMe || !session.can_search || !assets) return;
    let alive = true;
    const todo = assets.filter((a) => matchRef.current[a.id] === undefined);
    setScan({ done: 0, total: todo.length });
    if (!todo.length) return;
    const queue = [...todo];
    let done = 0;
    let netErr = 0;
    const worker = async () => {
      while (alive && queue.length && netErr < 3) {
        const a = queue.shift()!;
        try {
          const uri = await matchThumb(a);
          const fd = new FormData();
          fd.append('photo', { uri, name: 'thumb.jpg', type: 'image/jpeg' } as any);
          const r = await api<{ me: boolean }>('/api/me/match', { method: 'POST', body: fd, timeoutMs: 20_000 }, session.token);
          matchRef.current[a.id] = r.me;
          if (alive) {
            setMatch({ ...matchRef.current });
            if (r.me && !done_.current.has(a.id)) setSel((prev) => new Set(prev).add(a.id));
          }
        } catch (e: any) {
          if (e?.code === 'network') netErr++;
          diag(`match FAIL ${a.mediaType}: ${e?.message}`);
          if (alive && e?.code === 'network') setScan((sc) => (sc ? { ...sc, err: e.message } : sc));
        }
        done++;
        if (alive) setScan((sc) => (sc ? { ...sc, done } : sc));
      }
    };
    Promise.all([worker(), worker(), worker()]).then(() => {
      AsyncStorage.setItem(MATCH_KEY, JSON.stringify(matchRef.current)).catch(() => {});
    });
    return () => {
      alive = false;
    };
  }, [assets, onlyMe, session.can_search, session.token, MATCH_KEY]);


  useEffect(() => {
    AsyncStorage.getItem(UPLOADED_KEY).then((r) => {
      if (r) {
        done_.current = new Set(JSON.parse(r));
        setDone(new Set(done_.current));
      }
    });
  }, []);

  const fetchPage = useCallback(
    (after?: string) =>
      MediaLibrary.getAssetsAsync({
        mediaType: [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video],
        createdAfter: since(filter),
        sortBy: [[MediaLibrary.SortBy.creationTime, false]],
        first: PAGE,
        after,
      }),
    [filter],
  );

  const load = useCallback(async () => {
    setAssets(null);
    const page = await fetchPage();
    setAssets(page.assets);
    setCursor(page.hasNextPage ? page.endCursor : null);
    // „Azi”: propunem direct ce n-a fost urcat încă; la celelalte alege omul
    if (filter === 'today' && !onlyMe) {
      const stored = await AsyncStorage.getItem(UPLOADED_KEY);
      const already = new Set<string>(stored ? JSON.parse(stored) : []);
      setSel(new Set(page.assets.filter((a) => !already.has(a.id) && !tooLong(a)).map((a) => a.id)));
    } else if (onlyMe) {
      // potrivirile găsite la o căutare anterioară, încă neurcate
      setSel(new Set(page.assets.filter((a) => matchRef.current[a.id] && !done_.current.has(a.id) && !tooLong(a)).map((a) => a.id)));
    } else setSel(new Set());
  }, [fetchPage, filter, onlyMe]);

  async function more() {
    if (!cursor) return;
    const page = await fetchPage(cursor);
    setAssets((prev) => [...(prev ?? []), ...page.assets]);
    setCursor(page.hasNextPage ? page.endCursor : null);
  }

  useEffect(() => {
    if (perm?.granted) load();
  }, [perm?.granted, load]);

  const size = Math.floor((width - 36 - 12) / 4);
  const shown = useMemo(
    () => (assets && onlyMe && session.can_search ? assets.filter((a) => match[a.id] === true) : assets),
    [assets, onlyMe, session.can_search, match],
  );
  const scanning = !!scan && scan.done < scan.total && !scan.err;
  const byId = useMemo(() => new Map((assets ?? []).map((a) => [a.id, a])), [assets]);
  const upList = Object.values(ups);
  const okCount = upList.filter((u) => u.state === 'ok').length;
  const totalP = upList.length ? upList.reduce((t, u) => t + (u.state === 'ok' ? 1 : u.p), 0) / upList.length : 0;
  const failed = Object.entries(ups).filter(([, u]) => u.state === 'err');

  function toggle(a: MediaLibrary.Asset) {
    if (running || tooLong(a)) return;
    const n = new Set(sel);
    if (n.has(a.id)) n.delete(a.id);
    else n.add(a.id);
    setSel(n);
  }

  async function uploadOne(a: MediaLibrary.Asset) {
    const set = (u: Partial<Up>) => setUps((prev) => ({ ...prev, [a.id]: { ...(prev[a.id] ?? { state: 'wait', p: 0 }), ...u } }));
    set({ state: 'up', p: 0, msg: undefined });
    // ph://… nu se poate urca: luăm fișierul local (din iCloud dacă trebuie)
    const info = await MediaLibrary.getAssetInfoAsync(a, { shouldDownloadFromNetwork: true });
    const local = info.localUri;
    if (!local || !local.startsWith('file://')) throw new Error('fișierul e doar în iCloud; deschide-l o dată în Poze');
    const isVideo = a.mediaType === 'video';
    let uri = local;
    let mimeType = 'image/jpeg';
    if (isVideo) {
      const ext = local.split('?')[0].split('.').pop()?.toLowerCase();
      mimeType = ext === 'mp4' || ext === 'm4v' ? 'video/mp4' : 'video/quicktime';
      const fi = await FileSystem.getInfoAsync(local);
      const mb = fi.exists ? fi.size / 1e6 : 0;
      if (mb > MAX_UPLOAD_MB) throw new Error(`clipul are ${Math.round(mb)} MB, maxim ${MAX_UPLOAD_MB} MB; taie-l mai scurt`);
    } else {
      // poza (și HEIC): JPEG, maxim 1920 px; ora o trimitem separat în taken_at
      const big = Math.max(a.width, a.height);
      const actions = big > 1920 ? [{ resize: a.width >= a.height ? { width: 1920 } : { height: 1920 } }] : [];
      uri = (await manipulateAsync(local, actions, { compress: 0.85, format: SaveFormat.JPEG })).uri;
    }
    const r = await uploadFile(
      '/api/media',
      uri,
      { fieldName: 'file', mimeType, parameters: { taken_at: isoLocal(a.creationTime), source: 'fan' } },
      session.token,
      (p) => set({ p }),
    );
    diag(`media ok ${a.mediaType} ${r?.media_id ?? ''}`);
    set({ state: 'ok', p: 1 });
  }

  async function uploadMany(ids: string[]) {
    const list = ids.map((id) => byId.get(id)).filter(Boolean) as MediaLibrary.Asset[];
    if (!list.length) return;
    setRunning(true);
    setSummary(null);
    setUps((prev) => ({ ...prev, ...Object.fromEntries(list.map((a) => [a.id, { state: 'wait', p: 0 } as Up])) }));
    const queue = [...list];
    const newDone = new Set(done);
    let ok = 0;
    let err = 0;
    const worker = async () => {
      while (queue.length) {
        const a = queue.shift()!;
        try {
          await uploadOne(a);
          newDone.add(a.id);
          ok++;
        } catch (e: any) {
          err++;
          diag(`media FAIL ${a.mediaType}: ${e?.message}`);
          setUps((prev) => ({ ...prev, [a.id]: { state: 'err', p: 0, msg: e?.message } }));
        }
      }
    };
    await Promise.all([worker(), worker()]);
    done_.current = newDone;
    setDone(newDone);
    setSel(new Set());
    await AsyncStorage.setItem(UPLOADED_KEY, JSON.stringify([...newDone]));
    setSummary({ ok, err });
    setRunning(false);
  }

  if (!perm) return <ActivityIndicator color={C.neon} />;
  if (!perm.granted) {
    return (
      <View style={{ gap: 16 }}>
        <Title size={30}>3 · MOMENTELE SERII</Title>
        <P muted>Ca să alegi poze și clipuri din galerie, avem nevoie de acces la ea. Urcăm doar ce alegi tu.</P>
        <Btn big label="PERMITE GALERIA" onPress={requestPerm} />
        <Btn variant="ghost" label={session.can_search ? 'SAR PESTE · ALEGE EFECTUL' : 'SAR PESTE · FĂ-MI CLIPUL'} onPress={onMake} />
      </View>
    );
  }

  return (
    <View style={{ gap: 14 }}>
      <Title size={30}>3 · MOMENTELE SERII</Title>
      <P muted>
        Ce adaugi ajunge în fondul comun al serii: alții se pot găsi în pozele tale. Pe tine te căutăm doar dacă ți-ai făcut selfie.
      </P>

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {FILTERS.map(([f, l]) => (
          <Chip key={f} label={l} active={filter === f} onPress={() => !running && setFilter(f)} />
        ))}
      </View>
      {session.can_search ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="✨ Doar cu mine" active={onlyMe} onPress={() => !running && setOnlyMe(true)} />
          <Chip label="Toată galeria" active={!onlyMe} onPress={() => !running && setOnlyMe(false)} />
        </View>
      ) : (
        <Text style={s.hint}>Fă-ți selfie ca să-ți arătăm doar pozele în care apari.</Text>
      )}
      {onlyMe && session.can_search && scan && assets && assets.length > 0 && (
        <Card style={{ gap: 8 }}>
          <Text style={s.count}>
            {scanning
              ? `CAUT FAȚA TA… ${scan.done}/${scan.total}`
              : `TE-AM GĂSIT ÎN ${shown?.length ?? 0} DIN ${assets.length}`}
          </Text>
          {scanning && (
            <View style={s.totalBar}>
              <View style={[s.barFill, { height: 6, width: `${scan.total ? Math.round((scan.done / scan.total) * 100) : 0}%` }]} />
            </View>
          )}
          {scan.err ? (
            <Text style={[s.hint, { color: C.danger }]}>{scan.err}</Text>
          ) : (
            <Text style={s.hint}>Căutarea rulează pe serverul echipei; miniaturile nu se păstrează.</Text>
          )}
        </Card>
      )}
      {perm.accessPrivileges === 'limited' && (
        <Pressable onPress={() => MediaLibrary.presentPermissionsPickerAsync().then(load)}>
          <Text style={s.limited}>Vezi doar o parte din galerie · ALEGE ALTE POZE ›</Text>
        </Pressable>
      )}

      {!assets ? (
        <ActivityIndicator color={C.neon} style={{ marginVertical: 30 }} />
      ) : assets.length === 0 ? (
        <Card>
          <P muted>{filter === 'all' ? 'Galeria e goală. 📸' : 'Nimic în galerie în perioada asta. Încearcă „Toate”. 📸'}</P>
        </Card>
      ) : shown && shown.length === 0 ? (
        <Card style={{ gap: 10 }}>
          <P muted>{scanning ? 'Te caut… pozele cu tine apar aici pe măsură ce le găsesc. 🔎' : 'Nu te-am găsit în pozele din perioada asta. Încearcă „Toate” sau „Toată galeria”.'}</P>
          {cursor && !scanning && <Btn variant="ghost" label="CAUTĂ ȘI ÎN POZELE MAI VECHI" onPress={more} />}
        </Card>
      ) : (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={s.count}>{sel.size} ALESE</Text>
            <Pressable
              hitSlop={8}
              disabled={running}
              onPress={() => setSel(sel.size ? new Set() : new Set((shown ?? []).filter((a) => !tooLong(a)).map((a) => a.id)))}>
              <Text style={s.link}>{sel.size ? 'NIMIC' : 'TOT'}</Text>
            </Pressable>
          </View>
          <View style={s.grid}>
            {(shown ?? []).map((a) => {
              const on = sel.has(a.id);
              const u = ups[a.id];
              const long = tooLong(a);
              return (
                <Pressable key={a.id} onPress={() => toggle(a)} style={{ width: size, height: size }}>
                  <Image source={{ uri: a.uri }} style={[s.thumb, (long || (!on && !u)) && { opacity: 0.45 }]} contentFit="cover" recyclingKey={a.id} />
                  {a.mediaType === 'video' && <Text style={s.dur}>{long ? 'peste 60 s' : `▶ ${Math.round(a.duration)}s`}</Text>}
                  {done.has(a.id) && !u && <Text style={s.cloud}>☁︎</Text>}
                  {on && !u && (
                    <View style={s.check}>
                      <Text style={s.checkTxt}>✓</Text>
                    </View>
                  )}
                  {u && (
                    <View style={s.upOverlay}>
                      {u.state === 'ok' ? (
                        <Text style={s.okTxt}>✓</Text>
                      ) : u.state === 'err' ? (
                        <Text style={[s.okTxt, { color: C.danger }]}>!</Text>
                      ) : (
                        <Text style={s.pct}>{u.state === 'wait' ? '…' : `${Math.round(u.p * 100)}%`}</Text>
                      )}
                      <View style={s.bar}>
                        <View style={[s.barFill, { width: `${Math.round(u.p * 100)}%` }]} />
                      </View>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
          {cursor && <Btn variant="ghost" label="MAI MULTE" onPress={more} disabled={running} />}

          {running && (
            <Card style={{ gap: 8 }}>
              <Text style={s.count}>
                URC {okCount}/{upList.length} · {Math.round(totalP * 100)}%
              </Text>
              <View style={s.totalBar}>
                <View style={[s.barFill, { height: 6, width: `${Math.round(totalP * 100)}%` }]} />
              </View>
            </Card>
          )}
          {summary && !running && (
            <Card style={{ gap: 8, borderWidth: 1, borderColor: summary.err ? C.danger : C.neon }}>
              <Text style={s.count}>
                {summary.ok > 0 ? `✓ ${summary.ok} ADĂUGATE LA MOMENTELE SERII` : 'NIMIC N-A URCAT'}
              </Text>
              {summary.err > 0 && (
                <>
                  <P style={{ color: C.danger, fontSize: 13 }}>
                    {summary.err} n-au mers: {failed[0]?.[1].msg ?? 'eroare necunoscută'}
                  </P>
                  <Btn variant="outline" label={`REÎNCEARCĂ ${failed.length}`} onPress={() => uploadMany(failed.map(([id]) => id))} />
                </>
              )}
            </Card>
          )}
          <Btn
            big
            label={running ? 'URC…' : sel.size ? `ADAUGĂ ${sel.size} LA MOMENTELE SERII` : 'ALEGE POZE SAU CLIPURI'}
            disabled={!sel.size || running}
            onPress={() => uploadMany([...sel])}
          />
        </>
      )}

      <View style={s.makeBox}>
        <Title size={26} color={C.magenta}>4 · AFTERMOVIE</Title>
        <P muted style={{ marginBottom: 10 }}>
          {done.size > 0 ? `Ai adăugat ${done.size} fișiere. ` : ''}Te căutăm și în ce au filmat ceilalți.
        </P>
        <Btn big label={session.can_search ? 'ALEGE EFECTUL' : 'FĂ-MI AFTERMOVIE-UL'} onPress={onMake} disabled={running} style={{ backgroundColor: C.magenta, shadowColor: C.magenta }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  count: { fontFamily: F.title, color: C.neon, fontSize: 16 },
  link: { fontFamily: F.title, color: C.text, fontSize: 15 },
  hint: { fontFamily: F.body, color: C.muted, fontSize: 13 },
  limited: { fontFamily: F.semi, color: C.neon, fontSize: 13 },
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
  totalBar: { height: 6, borderRadius: 3, backgroundColor: '#333', overflow: 'hidden' },
  makeBox: { marginTop: 18, padding: 16, borderRadius: 20, borderWidth: 2, borderColor: C.magenta, backgroundColor: '#1A0016' },
});
