import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Btn, Card, P, Screen, Title } from '@/components/ui';
import { api, ApiError, checkAll, clearSession, currentBase, getSession, Health, serverName, Session } from '@/lib/api';
import { C, F } from '@/lib/theme';

export default function Settings() {
  const [session, setSess] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState<Health[] | null>(null);
  const [checking, setChecking] = useState(false);

  const runCheck = useCallback(async () => {
    setChecking(true);
    try {
      setHealth(await checkAll());
    } finally {
      setChecking(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      getSession().then(setSess);
      runCheck();
    }, [runCheck]),
  );

  async function wipeLocal() {
    await clearSession();
    await AsyncStorage.multiRemove(['pp_moments', 'pp_uploaded']);
    setSess(null);
  }

  function confirmDelete() {
    Alert.alert(
      'Ștergi tot?',
      'Ștergem selfie-ul, amprentele feței, fișierele tale și clipurile tale de pe server. Nu se poate anula.',
      [
        { text: 'Renunț', style: 'cancel' },
        {
          text: 'Șterge-mi datele',
          style: 'destructive',
          onPress: async () => {
            if (!session) return;
            setBusy(true);
            try {
              await api('/api/me', { method: 'DELETE' }, session.token);
              await wipeLocal();
              Alert.alert('Gata', 'Datele tale au fost șterse de pe server și de pe telefon.');
              router.navigate('/aftermovie');
            } catch (e: any) {
              if (e instanceof ApiError && e.status === 401) {
                await wipeLocal(); // tokenul nu mai e valid: deja șters
                router.navigate('/aftermovie');
              } else Alert.alert('Nu am putut șterge', e.message);
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  }

  return (
    <Screen marquee={['SETĂRI', 'DATELE TALE, DECIZIA TA', 'POȚI ȘTERGE ORICÂND']}>
      <View style={{ padding: 18, gap: 16 }}>
        <Title size={48}>SETĂRI</Title>
        <Card style={{ gap: 6 }}>
          <P muted>Cont</P>
          <Title size={24}>{session ? `${session.name ? `${session.name.toUpperCase()} · ` : ''}FAN #${session.fan_number}` : 'NU EȘTI ÎNSCRIS'}</Title>
          {session && <P muted style={{ fontSize: 13 }}>{session.can_search ? 'Te căutăm în pozele evenimentului (ai selfie).' : 'Doar urci poze, fără căutare.'}</P>}
        </Card>
        <Card style={{ gap: 10, borderWidth: 1, borderColor: C.danger }}>
          <Title size={22}>ȘTERGE-MI DATELE</Title>
          <P muted>Selfie-ul, amprentele, senzorii, fișierele tale și clipurile tale dispar de pe server. Tokenul nu mai merge.</P>
          <Btn variant="danger" label="ȘTERGE-MI DATELE" disabled={!session} loading={busy} onPress={confirmDelete} />
        </Card>
        <Pressable onPress={runCheck} disabled={checking}>
          <Card style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <P muted style={{ fontSize: 13 }}>Diagnostic</P>
              <Text style={{ fontFamily: F.semi, color: C.neon, fontSize: 12 }}>{checking ? 'VERIFIC…' : 'VERIFICĂ DIN NOU'}</Text>
            </View>
            {(health ?? []).map((h) => (
              <Text key={h.url} style={{ fontFamily: F.body, fontSize: 13, color: h.ok ? C.text : C.danger }}>
                {h.ok ? '✓' : '✗'} {serverName(h.url)} · {h.ok ? `${h.ms} ms · ${h.media ?? '?'} fișiere` : h.error}
              </Text>
            ))}
            <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.muted }}>
              {health && !health.some((h) => h.ok) ? 'Niciun server nu răspunde.' : `Folosesc: ${serverName(currentBase())}`}
            </Text>
          </Card>
        </Pressable>
        <Btn variant="outline" label="ÎNAPOI" onPress={() => router.navigate('/aftermovie')} />
      </View>
    </Screen>
  );
}
