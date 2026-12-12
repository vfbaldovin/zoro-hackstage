import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, P, Title } from '@/components/ui';
import { EFFECTS, EffectId, SONGS, SongId } from '@/lib/effects';
import { C, F } from '@/lib/theme';

const GROUPS = ['Decor', 'Scenă', 'Pe tine', 'Transformări'] as const;

export function Effects({ effect, animatePhotos, onSelect, onTogglePhotos, onMake, onBack, busy, customPrompt, onCustomPrompt, song, onSong }: {
  effect: EffectId | null;
  animatePhotos: boolean;
  customPrompt: string;
  onCustomPrompt: (t: string) => void;
  song: SongId;
  onSong: (s: SongId) => void;
  onSelect: (id: EffectId | null) => void;
  onTogglePhotos: () => void;
  onMake: () => void;
  onBack: () => void;
  busy: boolean;
}) {
  const generative = !!effect || animatePhotos || !!customPrompt.trim();
  return (
    <View style={s.page}>
      <View style={s.heading}>
        <Title size={32}>EFECTE</Title>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: !effect && !animatePhotos, disabled: busy }}
          style={[s.reset, !effect && !animatePhotos && s.selected]}
          disabled={busy}
          onPress={() => {
            onSelect(null);
            onCustomPrompt('');
            if (animatePhotos) onTogglePhotos();
          }}>
          <Text style={s.label}>Original</Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: animatePhotos, disabled: busy }}
        disabled={busy}
        onPress={onTogglePhotos}
        style={[s.magic, animatePhotos && s.selected]}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[s.label, { textAlign: 'left', fontSize: 16 }]}>✨ Magic (AI)</Text>
          <Text style={s.help}>Pozele tale prind viață și poți cere un efect. Clipul primește eticheta „Conține secvențe generate cu AI”.</Text>
        </View>
        <Ionicons name={animatePhotos ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={animatePhotos ? C.neon : C.muted} />
      </Pressable>

      <View style={s.group}>
        <Text style={s.groupLabel}>Ce efect vrei? (opțional)</Text>
        <TextInput
          value={customPrompt}
          onChangeText={onCustomPrompt}
          editable={!busy}
          placeholder="ochelari de soare, foc pe fundal..."
          placeholderTextColor="#666"
          style={s.input}
          maxLength={160}
          returnKeyType="done"
        />
      </View>

      <P muted>Sau alege un efect gata făcut pentru un moment din aftermovie.</P>
      {GROUPS.map((group) => (
        <View key={group} style={s.group}>
          <Text style={s.groupLabel}>{group}</Text>
          <View style={s.row}>
            {EFFECTS.filter((item) => item.group === group).map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: effect === item.id, disabled: busy }}
                accessibilityLabel={item.label}
                disabled={busy}
                style={[s.effect, effect === item.id && s.selected]}
                onPress={() => onSelect(effect === item.id ? null : item.id)}>
                <Ionicons name={item.icon} size={22} color={effect === item.id ? C.neon : C.text} />
                <Text style={s.label}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <View style={s.group}>
        <Text style={s.groupLabel}>Piesa</Text>
        <View style={s.row}>
          {SONGS.map((it) => (
            <Pressable
              key={it.id}
              accessibilityRole="button"
              accessibilityState={{ selected: song === it.id, disabled: busy }}
              disabled={busy}
              onPress={() => onSong(it.id)}
              style={[s.song, song === it.id && s.selected]}>
              <Text style={s.label}>{it.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {generative && (
        <P muted>
          {generative ? 'Durează 1–3 minute în plus. ' : ''}
          {(effect || customPrompt.trim()) && animatePhotos
            ? 'Prin generare, un moment este procesat de Runway sau fal.ai, iar pozele alese sunt animate de fal.ai.'
            : effect || customPrompt.trim()
              ? 'Prin generare, un moment din filmările evenimentului este procesat de Runway sau fal.ai.'
              : 'Prin generare, trimiți fotografiile alese pentru montaj la fal.ai pentru animație.'}
        </P>
      )}
      <Btn big label={generative ? 'GENEREAZĂ CU AI' : 'FĂ-MI CLIPUL'} onPress={onMake} loading={busy} />
      <Btn variant="ghost" label="ÎNAPOI" onPress={onBack} disabled={busy} />
    </View>
  );
}

const s = StyleSheet.create({
  page: { gap: 14 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  group: { gap: 8 },
  groupLabel: { color: C.muted, fontFamily: F.semi, fontSize: 13 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  effect: { flexGrow: 1, flexBasis: 105, minHeight: 65, justifyContent: 'center', alignItems: 'center', gap: 5, padding: 8, backgroundColor: C.surface, borderRadius: 13, borderWidth: 1, borderColor: C.line },
  selected: { borderColor: C.neon, backgroundColor: '#14200F' },
  label: { color: C.text, fontFamily: F.semi, fontSize: 13, textAlign: 'center' },
  reset: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 13, borderWidth: 1, borderColor: C.line, borderRadius: 12 },
  magic: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 1, borderColor: C.line, borderRadius: 14, backgroundColor: C.surface },
  help: { color: C.muted, fontFamily: F.body, fontSize: 13, lineHeight: 18 },
  input: { backgroundColor: C.surface, borderRadius: 13, color: C.text, fontFamily: F.semi, fontSize: 16, paddingHorizontal: 14, height: 48, borderWidth: 1, borderColor: C.line },
  song: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: C.surface },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 46, paddingHorizontal: 14, gap: 12, borderWidth: 1, borderColor: C.line, borderRadius: 12 },
});
