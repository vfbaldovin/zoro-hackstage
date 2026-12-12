import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, P, Title } from '@/components/ui';
import { EFFECT_GROUPS, EFFECTS, type EffectGroup, type EffectId } from '@/lib/effect-presets';
import { SONGS, type SongId } from '@/lib/effects';
import { C, F } from '@/lib/theme';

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
  const preset = EFFECTS.find((item) => item.id === effect);
  const [group, setGroup] = useState<EffectGroup>(preset?.group ?? EFFECT_GROUPS[0]);
  const hasCustomEffect = customPrompt.trim().length > 0;
  const hasVideoEffect = hasCustomEffect || !!preset;
  const generative = hasVideoEffect || animatePhotos;

  return (
    <View style={s.page}>
      <View style={s.heading}>
        <Title size={32}>EFECTE</Title>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: !generative, disabled: busy }}
          style={[s.reset, !generative && s.selected]}
          disabled={busy}
          onPress={() => {
            onSelect(null);
            onCustomPrompt('');
            if (animatePhotos) onTogglePhotos();
          }}>
          <Text style={s.label}>Original</Text>
        </Pressable>
      </View>
      <View style={s.group}>
        <Text style={s.groupLabel}>Efect video</Text>
        <View style={s.row}>
          {EFFECT_GROUPS.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: group === item, disabled: busy }}
              style={[s.category, group === item && s.selected]}
              disabled={busy}
              onPress={() => setGroup(item)}>
              <Text style={[s.label, group === item && s.selectedLabel]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.help}>
          {hasCustomEffect ? 'Efect personalizat activ' : preset ? `Efect ales · ${preset.label}` : 'Alege un efect pentru un moment din montaj.'}
        </Text>
        <View style={s.row}>
          {EFFECTS.filter((item) => item.group === group).map((item) => {
            const isSelected = !hasCustomEffect && effect === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected, disabled: busy }}
                accessibilityLabel={item.label}
                accessibilityHint={item.description}
                disabled={busy}
                style={[s.effect, isSelected && s.selected]}
                onPress={() => {
                  if (hasCustomEffect) onCustomPrompt('');
                  onSelect(isSelected ? null : item.id);
                }}>
                <Ionicons name={item.icon} size={22} color={isSelected ? C.neon : C.peach} />
                <Text style={s.cardLabel}>{item.label}</Text>
                <Text style={s.cardDescription}>{item.description}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={s.group}>
        <Text style={s.groupLabel}>Efect personalizat</Text>
        <TextInput
          accessibilityLabel="Descrie efectul video"
          value={customPrompt}
          onChangeText={onCustomPrompt}
          editable={!busy}
          placeholder="De exemplu, o auroră în spatele meu"
          placeholderTextColor={C.muted}
          style={s.input}
          maxLength={160}
          returnKeyType="done"
        />
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: animatePhotos, disabled: busy }}
        disabled={busy}
        onPress={onTogglePhotos}
        style={[s.magic, animatePhotos && s.selected]}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[s.label, { textAlign: 'left', fontSize: 16 }]}>Poze vii · Magic (AI)</Text>
          <Text style={s.help}>Fotografiile din montaj devin clipuri scurte.</Text>
        </View>
        <Ionicons name={animatePhotos ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={animatePhotos ? C.neon : C.muted} />
      </Pressable>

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
          {'Durează 1–3 minute în plus. '}
          {hasVideoEffect && animatePhotos
            ? 'Prin generare, un moment este procesat de Runway sau fal.ai, iar pozele alese sunt animate de fal.ai.'
            : hasVideoEffect
              ? 'Prin generare, un moment din filmările evenimentului este procesat de Runway sau fal.ai.'
              : 'Prin generare, trimiți fotografiile alese pentru montaj la fal.ai pentru animație.'}
          {' Clipul este etichetat când conține secvențe generate cu AI.'}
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
  category: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  effect: {
    flexGrow: 1,
    flexBasis: '46%',
    minHeight: 94,
    gap: 5,
    padding: 11,
    backgroundColor: C.surface,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.line,
  },
  selected: { borderColor: C.neon, backgroundColor: '#14200F' },
  selectedLabel: { color: C.neon },
  label: { color: C.text, fontFamily: F.semi, fontSize: 13, textAlign: 'center' },
  cardLabel: { color: C.text, fontFamily: F.semi, fontSize: 14 },
  cardDescription: { color: C.muted, fontFamily: F.body, fontSize: 12, lineHeight: 16 },
  reset: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 13, borderWidth: 1, borderColor: C.line, borderRadius: 12 },
  magic: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 1, borderColor: C.line, borderRadius: 14, backgroundColor: C.surface },
  help: { color: C.muted, fontFamily: F.body, fontSize: 13, lineHeight: 18 },
  input: { backgroundColor: C.surface, borderRadius: 13, color: C.text, fontFamily: F.semi, fontSize: 16, paddingHorizontal: 14, height: 48, borderWidth: 1, borderColor: C.line },
  song: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: C.surface },
});
