import { EFFECTS, type EffectId } from './effect-presets';

export { EFFECTS, type EffectId } from './effect-presets';

/** Piesele de pe server (folderele din server/songs/); „auto” = piesa implicită. */
export const SONGS = [
  { id: 'auto', label: 'Alege tu' },
  { id: 'melodic-trap', label: 'Melodic trap' },
  { id: 'hip-hop', label: 'Hip-hop' },
  { id: 'trap-banger', label: 'Trap banger' },
  { id: 'summer-house', label: 'Summer house' },
] as const;
export type SongId = (typeof SONGS)[number]['id'];

/**
 * Corpul pentru POST /api/clips. Efectul scris de om are prioritate față de preset;
 * serverul refuză (400) prompturile cu nume de persoane reale.
 */
export function aftermovieOptions(effect: EffectId | null, animatePhotos: boolean, customPrompt = '', song: SongId = 'auto') {
  const preset = EFFECTS.find((item) => item.id === effect);
  const vfx = customPrompt.trim() || preset?.prompt;
  return {
    song,
    vertical: true,
    ...(animatePhotos ? { mode: 'magic' } : {}),
    ...(vfx ? { vfx_prompt: vfx } : {}),
  };
}

export function isMagic(effect: EffectId | null, animatePhotos: boolean, customPrompt = '') {
  return animatePhotos || !!effect || !!customPrompt.trim();
}
