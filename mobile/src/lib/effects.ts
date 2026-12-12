export const EFFECTS = [
  { id: 'neon', label: 'Decor neon', icon: 'planet-outline', group: 'Decor', prompt: 'replace only the background with an immersive neon festival stage, with purple and cyan lights reacting softly to the scene. preserve the foreground subject, face, clothes, pose, shadows and original camera movement.' },
  { id: 'sunset', label: 'Apus cosmic', icon: 'partly-sunny-outline', group: 'Decor', prompt: 'replace only the distant background with a glowing sunset and a huge distant planet. keep the original people, floor, foreground objects, framing and camera motion. match light direction and preserve foreground occlusion.' },
  { id: 'fireworks', label: 'Artificii', icon: 'sparkles-outline', group: 'Scenă', prompt: 'start with the real footage. then add colorful festival fireworks far behind the subject, in the sky or as stage fountains in an indoor venue. add subtle light reflections and keep people, faces, camera and framing unchanged.' },
  { id: 'confetti', label: 'Confetti', icon: 'color-wand-outline', group: 'Scenă', prompt: 'add a timed burst of bright festival confetti behind the people that settles through the shot. retain the real faces, bodies, foreground shapes and camera move; a few pieces cross the foreground without obscuring faces.' },
  { id: 'freeze', label: 'Timp înghețat', icon: 'snow-outline', group: 'Scenă', prompt: 'add a burst of floating glitter and then briefly suspend the particles while the subject and camera continue their original movement. then let the particles drift again. preserve the original people, framing, setting and motion.' },
  { id: 'wings', label: 'Aripi', icon: 'flame-outline', group: 'Pe tine', prompt: 'start with the original subject without wings. let small dark feathers grow behind their shoulders, then unfold into two luminous feather wings that follow their torso. preserve face, clothing, other people and the original camera.' },
  { id: 'glasses', label: 'Ochelari crom', icon: 'glasses-outline', group: 'Pe tine', prompt: 'begin with the original face. then materialize a pair of chrome festival sunglasses from the bridge of the nose out toward both temples. track the lenses with head motion and respect foreground occlusion. keep the original performance.' },
  { id: 'echo', label: 'Ecou de dans', icon: 'layers-outline', group: 'Pe tine', prompt: 'add two translucent cyan and violet motion echoes behind the foreground person, following the original movements with a short delay. the original person stays sharp and unchanged. preserve the background and camera.' },
  { id: 'portal', label: 'Portal', icon: 'aperture-outline', group: 'Transformări', prompt: 'a small luminous portal opens behind the person during the take, expanding into a circular view of a neon stage. match the original camera perspective and keep the real foreground and people intact. no captions.' },
  { id: 'assemble', label: 'Piese în aer', icon: 'cube-outline', group: 'Transformări', prompt: 'make one prominent foreground object visibly unfold into hovering geometric pieces, rotate, then snap back into its original shape. preserve the people, their faces and bodies, background and camera. begin with the real object.' },
  { id: 'gravity', label: 'Gravitație', icon: 'sync-outline', group: 'Transformări', prompt: 'let the distant set and light fixtures slowly roll around the foreground dancer while they keep their original movement and stay upright. carry the motion continuously throughout the shot. preserve their face and clothes.' },
  { id: 'ribbon', label: 'Urme de lumină', icon: 'pulse-outline', group: 'Transformări', prompt: 'draw luminous ribbons trailing the movement of the most visible moving accessory or edge of clothing. the ribbons follow the original motion and dissipate. retain the subject, background, camera, garment shape and coverage.' },
] as const;

export type EffectId = (typeof EFFECTS)[number]['id'];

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
