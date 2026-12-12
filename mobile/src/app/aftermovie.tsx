import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { ClipView } from '@/components/aftermovie/ClipView';
import { AgeBand, Consent } from '@/components/aftermovie/Consent';
import { Effects } from '@/components/aftermovie/Effects';
import { Photos } from '@/components/aftermovie/Photos';
import { Selfie } from '@/components/aftermovie/Selfie';
import { P, Screen, Title } from '@/components/ui';
import { api, diag, EVENT, getJobId, getSession, Session, setJobId, setSession } from '@/lib/api';
import { aftermovieOptions, EffectId, isMagic, SongId } from '@/lib/effects';
import { C, F } from '@/lib/theme';

type Step = 'consent' | 'selfie' | 'photos' | 'effects' | 'clip';

export default function Aftermovie() {
  const [loading, setLoading] = useState(true);
  const [session, setSess] = useState<Session | null>(null);
  const [step, setStep] = useState<Step>('consent');
  const [who, setWho] = useState<{ name: string; age: AgeBand } | null>(null);
  const [job, setJob] = useState<string | null>(null);
  const [effect, setEffect] = useState<EffectId | null>(null);
  const [animatePhotos, setAnimatePhotos] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [song, setSong] = useState<SongId>('auto');
  const [magicJob, setMagicJob] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        const s = await getSession();
        const j = await getJobId();
        if (!alive) return;
        setSess(s);
        setJob(j);
        setStep((cur) => {
          if (!s) return cur === 'selfie' ? 'selfie' : 'consent';
          if (cur === 'consent' || cur === 'selfie') return j ? 'clip' : 'photos';
          return cur;
        });
        setLoading(false);
      })();
      return () => {
        alive = false;
      };
    }, []),
  );

  async function join(name: string, age: AgeBand, selfieUri?: string) {
    setBusy(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append('event', EVENT);
      if (name) fd.append('name', name);
      fd.append('age_band', age);
      if (selfieUri) {
        fd.append('consent', 'true');
        fd.append('selfie', { uri: selfieUri, name: 'selfie.jpg', type: 'image/jpeg' } as any);
      }
      // fața se caută pe GPU: lăsăm mai mult timp decât la cererile obișnuite
      const r = await api<Omit<Session, 'name'>>('/api/join', { method: 'POST', body: fd, timeoutMs: 60_000 });
      diag(`join ok fan #${r.fan_number} can_search=${r.can_search}`);
      const s: Session = { ...r, name };
      await setSession(s);
      setSess(s);
      setStep('photos');
    } catch (e: any) {
      diag(`join FAIL ${e?.code ?? ''} ${e?.message}`);
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function makeClip() {
    if (!session || busy) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ job_id: string }>(
        '/api/clips',
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(aftermovieOptions(effect, animatePhotos, customPrompt, song)) },
        session.token,
      );
      await setJobId(r.job_id);
      setMagicJob(isMagic(effect, animatePhotos, customPrompt));
      setJob(r.job_id);
      setStep('clip');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  const stepIdx = { consent: 0, selfie: 1, photos: 2, effects: 3, clip: 3 }[step];

  return (
    <Screen marquee={['MY AFTERMOVIE', 'FIND YOURSELF IN THE CROWD', 'YOUR AFTERMOVIE IS READY', 'SELFIE ▸ POZE ▸ CLIP']}>
      <View style={{ padding: 18, gap: 18 }}>
        <View style={s.head}>
          <View style={{ flex: 1 }}>
            <Title size={46}>MY AFTERMOVIE</Title>
            <Text style={s.sub}>
              {session ? `SALUT, ${session.name ? `${session.name.toUpperCase()} · ` : ''}FAN #${session.fan_number}` : 'TE GĂSIM ÎN MULȚIME'}
            </Text>
          </View>
          <Pressable onPress={() => router.navigate('/settings')} hitSlop={10} style={s.gear}>
            <Ionicons name="settings-sharp" size={22} color={C.text} />
          </Pressable>
        </View>
        <View style={s.steps}>
          {['ACORD', 'SELFIE', 'POZE', 'CLIP'].map((l, i) => (
            <View key={l} style={{ flex: 1, gap: 4 }}>
              <View style={[s.stepBar, i <= stepIdx && { backgroundColor: i === 3 ? C.magenta : C.neon }]} />
              <Text style={[s.stepTxt, i === stepIdx && { color: C.text }]}>{l}</Text>
            </View>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator color={C.neon} />
        ) : step === 'consent' ? (
          <Consent
            busy={busy}
            onSelfie={(name, age) => {
              setWho({ name, age });
              setErr(null);
              setStep('selfie');
            }}
            onNoSelfie={(name, age) => join(name, age)}
          />
        ) : step === 'selfie' ? (
          <Selfie
            busy={busy}
            error={err}
            onBack={() => setStep('consent')}
            onSend={(uri) => who && join(who.name, who.age, uri)}
          />
        ) : step === 'photos' && session ? (
          <Photos session={session} onMake={() => {
            if (session.can_search) {
              setErr(null);
              setStep('effects');
            } else {
              makeClip();
            }
          }} />
        ) : step === 'effects' && session?.can_search ? (
          <Effects
            effect={effect}
            animatePhotos={animatePhotos}
            onSelect={setEffect}
            onTogglePhotos={() => setAnimatePhotos((enabled) => !enabled)}
            customPrompt={customPrompt}
            onCustomPrompt={setCustomPrompt}
            song={song}
            onSong={setSong}
            onMake={makeClip}
            onBack={() => setStep('photos')}
            busy={busy}
          />
        ) : step === 'clip' && session && job ? (
          <ClipView
            session={session}
            jobId={job}
            magic={magicJob}
            onBack={() => setStep('photos')}
            onAgain={() => setStep(session.can_search ? 'effects' : 'photos')}
          />
        ) : null}

        {err && step !== 'selfie' && <P style={{ color: C.danger }}>{err}</P>}
        {busy && step === 'photos' && <ActivityIndicator color={C.magenta} />}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start' },
  sub: { fontFamily: F.semi, color: C.magenta, fontSize: 12, letterSpacing: 1.5 },
  gear: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  steps: { flexDirection: 'row', gap: 6 },
  stepBar: { height: 5, borderRadius: 3, backgroundColor: '#333' },
  stepTxt: { fontFamily: F.semi, fontSize: 10, color: C.muted, letterSpacing: 1 },
});
