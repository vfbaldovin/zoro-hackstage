import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, P, Title } from '@/components/ui';
import { EFFECTS, EffectId } from '@/lib/effects';
import { C, F } from '@/lib/theme';

const GROUPS = ['Decor', 'Scenă', 'Pe tine', 'Transformări'] as const;

export function Effects({ effect, animatePhotos, onSelect, onTogglePhotos, onMake, onBack, busy }: {
  effect: EffectId | null;
  animatePhotos: boolean;
  onSelect: (id: EffectId | null) => void;
  onTogglePhotos: () => void;
  onMake: () => void;
  onBack: () => void;
  busy: boolean;
}) {
  const generative = !!effect || animatePhotos;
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
            if (animatePhotos) onTogglePhotos();
          }}>
          <Text style={s.label}>Original</Text>
        </Pressable>
      </View>
      <P muted>Alege un efect pentru un moment din aftermovie.</P>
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
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: animatePhotos, disabled: busy }}
        disabled={busy}
        onPress={onTogglePhotos}
        style={[s.toggle, animatePhotos && s.selected]}>
        <Text style={s.label}>Poze vii</Text>
        <Ionicons name={animatePhotos ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={animatePhotos ? C.neon : C.muted} />
      </Pressable>
      {generative && (
        <P muted>
          {effect && animatePhotos
            ? 'Prin generare, un moment este procesat de Runway sau fal.ai, iar pozele alese sunt animate de fal.ai.'
            : effect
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
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 46, paddingHorizontal: 14, gap: 12, borderWidth: 1, borderColor: C.line, borderRadius: 12 },
});
