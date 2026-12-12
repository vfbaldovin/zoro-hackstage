import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Card, Chip, P, Title } from '@/components/ui';
import { C, F } from '@/lib/theme';

export type AgeBand = '18+' | '16-17' | '14-15';

export function Consent({
  onSelfie,
  onNoSelfie,
  busy,
}: {
  onSelfie: (name: string, age: AgeBand) => void;
  onNoSelfie: (name: string, age: AgeBand) => void;
  busy?: boolean;
}) {
  const [name, setName] = useState('');
  const [age, setAge] = useState<AgeBand>('18+');
  const [ok, setOk] = useState(false);
  const valid = name.trim().length > 0;

  return (
    <View style={{ gap: 16 }}>
      <Title size={30}>1 · ACORDUL TĂU</Title>
      <P muted>
        Îți faci un selfie, urci pozele și clipurile tale de azi, iar noi te căutăm în tot ce au urcat ceilalți. Primești un
        aftermovie vertical, pe ritm.
      </P>

      <View>
        <Text style={s.label}>PRENUMELE TĂU (APARE PE CLIP)</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="ex. Alina"
          placeholderTextColor="#666"
          style={s.input}
          autoCapitalize="words"
          maxLength={24}
        />
      </View>

      <View>
        <Text style={s.label}>VÂRSTA</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['18+', '16-17', '14-15'] as AgeBand[]).map((a) => (
            <Chip key={a} label={a} active={age === a} onPress={() => setAge(a)} />
          ))}
        </View>
        {age !== '18+' && (
          <P muted style={{ fontSize: 13, marginTop: 8 }}>
            Sub 18 ani: la demo căutarea e doar pentru 18+. Poți urca poze fără selfie.
          </P>
        )}
      </View>

      <Pressable onPress={() => setOk(!ok)}>
        <Card style={[s.consent, ok && { borderColor: C.neon }]}>
          <View style={[s.box, ok && { backgroundColor: C.neon, borderColor: C.neon }]}>
            {ok && <Text style={{ color: '#000', fontFamily: F.heavy }}>✓</Text>}
          </View>
          <Text style={s.consentTxt}>Fac selfie ca să fiu căutat în pozele evenimentului. Pot șterge oricând.</Text>
        </Card>
      </Pressable>

      <Btn big label="ACCEPT · FAC SELFIE" disabled={!ok || !valid || age !== '18+'} onPress={() => onSelfie(name.trim(), age)} />
      <Btn
        variant="ghost"
        label="DOAR URC POZE, FĂRĂ SELFIE"
        disabled={!valid}
        loading={busy}
        onPress={() => onNoSelfie(name.trim(), age)}
      />
      <P muted style={{ fontSize: 12, textAlign: 'center' }}>
        Recunoașterea rulează pe serverul echipei, nu la terți. Căutăm doar oamenii care și-au dat acordul.
      </P>
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontFamily: F.semi, color: C.neon, fontSize: 12, letterSpacing: 1.5, marginBottom: 8 },
  input: {
    backgroundColor: C.surface,
    borderRadius: 14,
    color: C.text,
    fontFamily: F.semi,
    fontSize: 18,
    paddingHorizontal: 16,
    height: 52,
  },
  consent: { flexDirection: 'row', gap: 14, alignItems: 'center', borderWidth: 2, borderColor: '#333' },
  box: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: '#777', alignItems: 'center', justifyContent: 'center' },
  consentTxt: { flex: 1, fontFamily: F.semi, color: C.text, fontSize: 16, lineHeight: 22 },
});
