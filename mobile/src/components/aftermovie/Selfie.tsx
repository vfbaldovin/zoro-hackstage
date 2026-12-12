import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';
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
  const [choosing, setChoosing] = useState(false);
  const [localErr, setLocalErr] = useState<string | null>(null);

  async function preparePhoto(uri: string, width: number, height: number) {
    const actions = Math.max(width, height) > 1280
      ? [{ resize: width >= height ? { width: 1280 } : { height: 1280 } }]
      : [];
    const out = await manipulateAsync(uri, actions, { compress: 0.85, format: SaveFormat.JPEG });
    setShot(out.uri);
    setReady(false);
  }

  async function snap() {
    if (!cam.current) return;
    setSnapping(true);
    setLocalErr(null);
    try {
      const pic = await cam.current.takePictureAsync({ quality: 0.8 });
      if (!pic) throw new Error('Încearcă din nou.');
      await preparePhoto(pic.uri, pic.width, pic.height);
    } catch (e: any) {
      setLocalErr('Camera nu a făcut poza. ' + (e?.message ?? ''));
    } finally {
      setSnapping(false);
    }
  }

  async function choose() {
    setChoosing(true);
    setLocalErr(null);
    try {
      const selected = await launchImageLibraryAsync({ mediaTypes: ['images'], exif: false });
      if (!selected.canceled) {
        const [photo] = selected.assets;
        if (photo) await preparePhoto(photo.uri, photo.width, photo.height);
      }
    } catch (e: unknown) {
      setLocalErr('Nu am putut deschide poza. ' + (e instanceof Error ? e.message : ''));
    } finally {
      setChoosing(false);
    }
  }

  const locked = busy || snapping || choosing;

  return (
    <View style={{ gap: 14 }}>
      <Title size={30}>2 · SELFIE</Title>
      <P muted>Fă un selfie sau alege o poză în care ți se vede bine fața.</P>
      {(shot || perm?.granted) && (
        <View style={s.frame}>
          {shot ? (
            <Image source={{ uri: shot }} style={StyleSheet.absoluteFill} contentFit="contain" />
          ) : (
            <>
              <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="front" mirror onCameraReady={() => setReady(true)} />
              <View style={s.oval} pointerEvents="none" />
            </>
          )}
        </View>
      )}
      {(error || localErr) && <P style={{ color: C.danger }}>{error || localErr}</P>}
      {shot ? (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Btn variant="outline" label="ALTA" style={{ flex: 1 }} onPress={() => setShot(null)} disabled={busy} />
          <Btn label="TRIMITE" style={{ flex: 2 }} loading={busy} onPress={() => onSend(shot)} />
        </View>
      ) : (
        <>
          {perm?.granted ? (
            <Btn big label="FĂ SELFIE" loading={snapping} disabled={!ready || locked} onPress={snap} />
          ) : (
            <Btn big label="PERMITE CAMERA" disabled={!perm || locked} onPress={requestPerm} />
          )}
          <Btn variant="outline" label="ALEGE DIN GALERIE" loading={choosing} disabled={locked} onPress={choose} />
        </>
      )}
      <Btn variant="ghost" label="ÎNAPOI" onPress={onBack} disabled={locked} />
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
