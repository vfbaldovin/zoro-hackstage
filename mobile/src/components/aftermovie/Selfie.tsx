import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Btn, P, Title } from '@/components/ui';
import { C } from '@/lib/theme';

export function Selfie({ onSend, onBack, busy, error }: {
  onSend: (uri: string) => void;
  onBack: () => void;
  busy?: boolean;
  error?: string | null;
}) {
  const [perm, requestPerm] = useCameraPermissions();
  const cam = useRef<CameraView>(null);
  const [shot, setShot] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [snapping, setSnapping] = useState(false);
  const [localErr, setLocalErr] = useState<string | null>(null);

  async function snap() {
    if (!cam.current) return;
    setSnapping(true);
    setLocalErr(null);
    try {
      const pic = await cam.current.takePictureAsync({ quality: 0.8 });
      // contractul: maxim 1280 px
      const big = Math.max(pic.width, pic.height);
      const actions = big > 1280 ? [{ resize: pic.width >= pic.height ? { width: 1280 } : { height: 1280 } }] : [];
      const out = await manipulateAsync(pic.uri, actions, { compress: 0.85, format: SaveFormat.JPEG });
      setShot(out.uri);
    } catch (e: any) {
      setLocalErr('Camera nu a făcut poza. ' + (e?.message ?? ''));
    } finally {
      setSnapping(false);
    }
  }

  if (!perm) return null;
  if (!perm.granted) {
    return (
      <View style={{ gap: 16 }}>
        <Title size={30}>2 · SELFIE</Title>
        <P muted>Avem nevoie de camera din față o singură dată, pentru selfie-ul după care te căutăm.</P>
        <Btn big label="PERMITE CAMERA" onPress={requestPerm} />
        <Btn variant="ghost" label="ÎNAPOI" onPress={onBack} />
      </View>
    );
  }

  return (
    <View style={{ gap: 14 }}>
      <Title size={30}>2 · SELFIE</Title>
      <P muted>Fața în ovalul verde, lumină din față, fără ochelari de soare.</P>
      <View style={s.frame}>
        {shot ? (
          <Image source={{ uri: shot }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="front" mirror onCameraReady={() => setReady(true)} />
        )}
        <View style={s.oval} pointerEvents="none" />
      </View>
      {(error || localErr) && <P style={{ color: C.danger }}>{error || localErr}</P>}
      {shot ? (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Btn variant="outline" label="ALTA" style={{ flex: 1 }} onPress={() => setShot(null)} disabled={busy} />
          <Btn label="TRIMITE" style={{ flex: 2 }} loading={busy} onPress={() => onSend(shot)} />
        </View>
      ) : (
        <Btn big label="FĂ SELFIE" loading={snapping} disabled={!ready} onPress={snap} />
      )}
      <Btn variant="ghost" label="ÎNAPOI" onPress={onBack} />
    </View>
  );
}

const s = StyleSheet.create({
  frame: { height: 420, borderRadius: 24, overflow: 'hidden', backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  oval: {
    width: 230,
    height: 310,
    borderRadius: 160,
    borderWidth: 4,
    borderColor: C.neon,
    shadowColor: C.neon,
    shadowOpacity: 0.8,
    shadowRadius: 12,
  },
});
