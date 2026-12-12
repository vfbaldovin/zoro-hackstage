export const EFFECT_GROUPS = [
  'Transformări', 'Cartoon', 'Față & avatar', 'Decor', 'Scenă', 'Pe tine', 'Look', 'Cameră',
] as const;

export type EffectGroup = (typeof EFFECT_GROUPS)[number];

type EffectPreset = {
  id: string;
  group: EffectGroup;
  label: string;
  description: string;
  icon: string;
  prompt: string;
};

export const EFFECTS = [
  {
    id: 'portal', group: 'Transformări', label: 'Portal', icon: 'aperture-outline',
    description: 'Un inel deschide o altă scenă în spatele tău.',
    prompt: 'a small luminous portal opens behind the person during the take, expanding into a circular view of a neon stage. match the original camera perspective and keep the real foreground and people intact. no captions.',
  },
  {
    id: 'assemble', group: 'Transformări', label: 'Piese în aer', icon: 'cube-outline',
    description: 'Un obiect se desface în bucăți și se reasamblează.',
    prompt: 'make one prominent foreground object visibly unfold into hovering geometric pieces, rotate, then snap back into its original shape. preserve the people, their faces and bodies, background and camera. begin with the real object.',
  },
  {
    id: 'gravity', group: 'Transformări', label: 'Gravitație', icon: 'sync-outline',
    description: 'Decorul se rotește în jurul tău.',
    prompt: 'let the distant set and light fixtures slowly roll around the foreground dancer while they keep their original movement and stay upright. carry the motion continuously throughout the shot. preserve their face and clothes.',
  },
  {
    id: 'ribbon', group: 'Transformări', label: 'Urme de lumină', icon: 'pulse-outline',
    description: 'Mișcările tale lasă panglici luminoase.',
    prompt: 'draw luminous ribbons trailing the movement of the most visible moving accessory or edge of clothing. the ribbons follow the original motion and dissipate. retain the subject, background, camera, garment shape and coverage.',
  },
  {
    id: 'liquid-chrome', group: 'Transformări', label: 'Crom lichid', icon: 'water-outline',
    description: 'Hainele capătă o suprafață de metal topit.',
    prompt: 'Start on the real footage. Sweep liquid chrome across the main person’s outer clothing so it becomes reflective metal by midshot. Keep the garment shape, face, hands, movement, camera and background.',
  },
  {
    id: 'pixel-dissolve', group: 'Transformări', label: 'Explozie de pixeli', icon: 'apps-outline',
    description: 'Silueta se desface în pixeli și revine la loc.',
    prompt: 'Start with the unedited shot. Break the main silhouette into colorful pixel blocks and promptly reassemble it in the same position, following the original movement. Keep the effect playful and preserve the camera and crowd.',
  },
  {
    id: 'mirror-twin', group: 'Transformări', label: 'Dublură în oglindă', icon: 'people-outline',
    description: 'O copie simetrică apare lângă tine.',
    prompt: 'Grow a mirror duplicate of the main person just beside them, matching their movement in reverse symmetry. Keep the original centered and unobstructed. Match the floor perspective and leave the other people and camera unchanged.',
  },
  {
    id: 'smoke-teleport', group: 'Transformări', label: 'Teleportare în fum', icon: 'cloud-outline',
    description: 'Dispari într-un nor și reapari în același cadru.',
    prompt: 'Curl a tight swirl of colored smoke around the main silhouette so it vanishes briefly and reappears in place by midshot. Keep the original action, face, camera and background. Let the smoke dissipate naturally.',
  },
  {
    id: 'cel-toon', group: 'Cartoon', label: 'Desen 2D', icon: 'color-palette-outline',
    description: 'Un contur desenat transformă cadrul în animație.',
    prompt: 'Start on the original shot, then use an ink sweep to turn the main subject and surroundings into flat two-dimensional cel animation. Use clear silhouettes and flat colors. Keep expressions, action and original camera timing.',
  },
  {
    id: 'vinyl-avatar', group: 'Cartoon', label: 'Figurină 3D', icon: 'cube-outline',
    description: 'Devii o figurină de vinil care se mișcă odată cu tine.',
    prompt: 'Turn the central person into a stylized soft vinyl figurine by midshot. Keep their outfit colors, recognizable silhouette and original gestures. Use rounded toy proportions and a softly lit finish. Keep the real background and camera.',
  },
  {
    id: 'clay-animation', group: 'Cartoon', label: 'Plastilină', icon: 'shapes-outline',
    description: 'Scena devine o animație cu textură de plastilină.',
    prompt: 'From the original shot, gradually restyle the frame as handcrafted clay animation with soft fingerprints and practical miniature lighting. Retain the same expressions, people, composition and timing. No cuts.',
  },
  {
    id: 'comic-print', group: 'Cartoon', label: 'Benzi desenate', icon: 'book-outline',
    description: 'Contururi groase și puncte de tipar peste filmare.',
    prompt: 'Wipe bold ink outlines and printed halftone dots across the original frame, turning it into an animated comic illustration. Keep the original people, facial expressions and action. Leave out lettering, speech bubbles and panels.',
  },
  {
    id: 'anime-scene', group: 'Cartoon', label: 'Scenă anime', icon: 'flash-outline',
    description: 'Linii de viteză și umbre desenate în jurul tău.',
    prompt: 'Restyle the shot as hand-drawn anime with clean shadow shapes and a brief burst of speed lines behind the main gesture. Reveal the look from the original shot within the first second. Preserve the same poses, motion and framing.',
  },
  {
    id: 'pixel-game', group: 'Cartoon', label: 'Joc pe 16 biți', icon: 'game-controller-outline',
    description: 'Scena rămâne în mișcare ca într-un joc retro.',
    prompt: 'By midshot turn the entire image into a polished sixteen-bit pixel game scene, with consistent sprite contours and a limited palette. Preserve the people’s movement and frame composition. No interface, captions or score.',
  },
  {
    id: 'paper-cutout', group: 'Cartoon', label: 'Hârtie decupată', icon: 'cut-outline',
    description: 'Personajele și decorul capătă straturi de hârtie.',
    prompt: 'Unfold the original footage into layered paper cutouts with visible fiber edges and soft shadows between layers. Keep the same people, expressions and movements. Preserve the camera path and composition.',
  },
  {
    id: 'watercolor', group: 'Cartoon', label: 'Acuarelă', icon: 'brush-outline',
    description: 'Culoarea se întinde peste cadru ca pe hârtie.',
    prompt: 'Let a translucent watercolor wash spread over the real image into a moving hand-painted illustration. Keep the original composition, silhouettes and screen direction. Maintain consistent colors and detail through the shot.',
  },
  {
    id: 'anime-eyes', group: 'Față & avatar', label: 'Ochi de anime', icon: 'eye-outline',
    description: 'Ochii devin mari și desenați, urmărind privirea.',
    prompt: 'Starting on the real footage, gradually stylize only the main person’s eyes into larger illustrated anime eyes. Follow the original gaze and blinks. Keep their other features recognizable and leave hair, clothing and bystanders unchanged.',
  },
  {
    id: 'bobblehead', group: 'Față & avatar', label: 'Bobblehead', icon: 'happy-outline',
    description: 'Capul devine supradimensionat ca la o jucărie.',
    prompt: 'Playfully grow the main person’s head into oversized bobblehead proportions, with a small elastic bounce. Keep the face recognizable and follow the original expression and head turn. Leave the body, camera and other people unchanged.',
  },
  {
    id: 'crystal-mask', group: 'Față & avatar', label: 'Mască de cristal', icon: 'diamond-outline',
    description: 'Fațete translucide se formează pe conturul feței.',
    prompt: 'Grow a translucent faceted crystal mask over the main person’s face from the temples inward. Keep eyes visible and track the head naturally while matching reflections to the scene. Preserve the original expression and leave bystanders unchanged.',
  },
  {
    id: 'cat-avatar', group: 'Față & avatar', label: 'Avatar pisică', icon: 'paw-outline',
    description: 'Apar urechi, mustăți și un bot desenat.',
    prompt: 'Morph the main person’s head into a playful fictional cat avatar with soft cartoon ears and whiskers. Animate the avatar from their original gaze, head motion and expression. Keep the original outfit, body motion, camera and bystanders.',
  },
  {
    id: 'retro-robot', group: 'Față & avatar', label: 'Robot retro', icon: 'hardware-chip-outline',
    description: 'Un cap de robot imită expresiile și mișcarea ta.',
    prompt: 'Reveal a fictional retro robot head with mint enamel and animated eye displays on the main subject. Start with the unedited face and complete the morph by midshot. Follow the original head motion and expression. Preserve the body and crowd.',
  },
  {
    id: 'star-freckles', group: 'Față & avatar', label: 'Pistrui stelari', icon: 'star-outline',
    description: 'Stele mici se aprind pe obraji.',
    prompt: 'Add small luminous star freckles across the main person’s cheeks and nose, gently appearing one by one. Track their skin and follow the head turn. Preserve their face, expression, makeup, lighting, camera and other people.',
  },
  {
    id: 'face-hologram', group: 'Față & avatar', label: 'Hologramă facială', icon: 'scan-outline',
    description: 'O mască digitală urmărește expresia feței.',
    prompt: 'Reveal a transparent cyan wireframe mask that traces the main person’s facial contours and expressions, with a scan ripple. Preserve recognizable features, original gaze, camera, clothes and bystanders. No text.',
  },
  {
    id: 'drawn-time', group: 'Față & avatar', label: 'Avatar în timp', icon: 'hourglass-outline',
    description: 'Portretul desenat trece la o versiune mai în vârstă.',
    prompt: 'Turn the main face into a clearly illustrated portrait that ages into an older version of the same animated avatar, with stylized silver hair and gentle drawn lines. Keep their expression, original motion, clothing and bystanders.',
  },
  {
    id: 'neon', group: 'Decor', label: 'Decor neon', icon: 'planet-outline',
    description: 'Scenă de festival în lumină violet și cyan.',
    prompt: 'replace only the background with an immersive neon festival stage, with purple and cyan lights reacting softly to the scene. preserve the foreground subject, face, clothes, pose, shadows and original camera movement.',
  },
  {
    id: 'sunset', group: 'Decor', label: 'Apus cosmic', icon: 'partly-sunny-outline',
    description: 'O planetă uriașă apare peste orizont.',
    prompt: 'replace only the distant background with a glowing sunset and a huge distant planet. keep the original people, floor, foreground objects, framing and camera motion. match light direction and preserve foreground occlusion.',
  },
  {
    id: 'floating-city', group: 'Decor', label: 'Oraș suspendat', icon: 'business-outline',
    description: 'Clădiri plutesc deasupra unui nor de vapori.',
    prompt: 'Reveal a floating city in the distant background with layered rooftops and shifting mist beneath it. Anchor the perspective to the live camera. Preserve the original foreground, people, faces and movement.',
  },
  {
    id: 'underwater', group: 'Decor', label: 'Sub apă', icon: 'fish-outline',
    description: 'Dincolo de tine apar reflexii de apă și pești.',
    prompt: 'Transform only the distant background into a deep underwater landscape, with small fish silhouettes and moving blue caustics. Keep the foreground dry and preserve the original floor, people, facial features, camera and motion.',
  },
  {
    id: 'aurora', group: 'Decor', label: 'Auroră polară', icon: 'moon-outline',
    description: 'Valuri de lumină apar deasupra scenei.',
    prompt: 'Reveal moving green and violet aurora ribbons in the distant sky or on a large scenic backdrop. Preserve all people and foreground details. Match the original exposure, lens perspective and camera motion.',
  },
  {
    id: 'night-city', group: 'Decor', label: 'Noapte urbană', icon: 'storefront-outline',
    description: 'Fundalul devine un oraș nocturn cu reflexii.',
    prompt: 'Exchange the far background for a rainy city at night with blurred red and cyan reflections and unreadable signs. Keep the near ground, people, faces, original exposure on skin and camera motion.',
  },
  {
    id: 'glowing-forest', group: 'Decor', label: 'Pădure luminoasă', icon: 'leaf-outline',
    description: 'Plante bioluminiscente se aprind în fundal.',
    prompt: 'Reveal a bioluminescent forest behind the real people, with blue foliage and glowing spores at different depths. Keep the original floor and foreground intact, and match the original camera and subject motion.',
  },
  {
    id: 'lunar-stage', group: 'Decor', label: 'Scenă pe Lună', icon: 'earth-outline',
    description: 'Relief lunar cu Pământul vizibil la orizont.',
    prompt: 'Change the far scenery into a lunar horizon with silver hills and Earth rising above it. Keep the original floor, foreground occlusion, participants and movement. Track the new scenery to the real camera perspective.',
  },
  {
    id: 'fireworks', group: 'Scenă', label: 'Artificii', icon: 'sparkles-outline',
    description: 'Artificii în depărtare, cu reflexii subtile.',
    prompt: 'start with the real footage. then add colorful festival fireworks far behind the subject, in the sky or as stage fountains in an indoor venue. add subtle light reflections and keep people, faces, camera and framing unchanged.',
  },
  {
    id: 'confetti', group: 'Scenă', label: 'Confetti', icon: 'color-wand-outline',
    description: 'O ploaie de confetti coboară în jurul tău.',
    prompt: 'add a timed burst of bright festival confetti behind the people that settles through the shot. retain the real faces, bodies, foreground shapes and camera move; a few pieces cross the foreground without obscuring faces.',
  },
  {
    id: 'freeze', group: 'Scenă', label: 'Timp înghețat', icon: 'snow-outline',
    description: 'Particulele se opresc o clipă, tu continui să te miști.',
    prompt: 'add a burst of floating glitter and then briefly suspend the particles while the subject and camera continue their original movement. then let the particles drift again. preserve the original people, framing, setting and motion.',
  },
  {
    id: 'backstage-fire', group: 'Scenă', label: 'Foc pe fundal', icon: 'flame-outline',
    description: 'Flăcări de scenă se ridică la distanță.',
    prompt: 'Add a brief synchronized burst of theatrical fire columns far behind the people, rising early in the shot. Keep the flames away from them. Add warm reflections while preserving the original actions, faces, setting and camera.',
  },
  {
    id: 'laser-sweep', group: 'Scenă', label: 'Lasere', icon: 'flashlight-outline',
    description: 'Fascicule de lumină traversează fundalul.',
    prompt: 'Sweep thin cyan and violet stage lasers through mild haze behind the people. Respect depth and occlusion. Keep the real expressions, people, camera and framing unchanged.',
  },
  {
    id: 'ground-fog', group: 'Scenă', label: 'Ceață joasă', icon: 'cloud-outline',
    description: 'Un strat dens de ceață curge pe lângă picioare.',
    prompt: 'Let a low layer of soft illuminated stage fog drift along the ground behind and around the feet. Preserve the upper bodies, faces, original shadows and camera motion. Keep the original scene visible above the fog.',
  },
  {
    id: 'storm', group: 'Scenă', label: 'Ploaie cu fulgere', icon: 'thunderstorm-outline',
    description: 'O furtună schimbă atmosfera din fundal.',
    prompt: 'Add a brief distant rain storm and a single luminous lightning flash behind the main subject. Keep their face, clothes, movement and foreground dry and recognizable. Preserve the original camera and composition.',
  },
  {
    id: 'golden-sparks', group: 'Scenă', label: 'Scântei aurii', icon: 'sunny-outline',
    description: 'Scântei mici luminează ritmic scena.',
    prompt: 'Send a low shower of tiny golden stage sparks upward behind the real people, then let them fade. Reflect the warm light subtly on the scene. Preserve faces, movement, framing and the original camera.',
  },
  {
    id: 'wings', group: 'Pe tine', label: 'Aripi', icon: 'flame-outline',
    description: 'Penele cresc și se desfac în două aripi.',
    prompt: 'start with the original subject without wings. let small dark feathers grow behind their shoulders, then unfold into two luminous feather wings that follow their torso. preserve face, clothing, other people and the original camera.',
  },
  {
    id: 'glasses', group: 'Pe tine', label: 'Ochelari crom', icon: 'glasses-outline',
    description: 'Ochelarii se formează pe față în timpul filmării.',
    prompt: 'begin with the original face. then materialize a pair of chrome festival sunglasses from the bridge of the nose out toward both temples. track the lenses with head motion and respect foreground occlusion. keep the original performance.',
  },
  {
    id: 'echo', group: 'Pe tine', label: 'Ecou de dans', icon: 'layers-outline',
    description: 'Mișcările se repetă în două umbre colorate.',
    prompt: 'add two translucent cyan and violet motion echoes behind the foreground person, following the original movements with a short delay. the original person stays sharp and unchanged. preserve the background and camera.',
  },
  {
    id: 'outfit-reveal', group: 'Pe tine', label: 'Schimb de outfit', icon: 'shirt-outline',
    description: 'Un val de lumină schimbă look-ul vestimentar.',
    prompt: 'Start on the original outfit. Sweep a pale light across the main person, revealing a colorful iridescent bomber over their clothing by midshot. Keep clothing coverage, face, body proportions, posture and original gestures.',
  },
  {
    id: 'neon-crown', group: 'Pe tine', label: 'Coroană neon', icon: 'ribbon-outline',
    description: 'O coroană luminoasă apare deasupra capului.',
    prompt: 'Trace a slim floating neon crown above the main person, assembling it from glowing lines. Follow their head position and rotate it with their turn. Keep the original face, hair, lighting, background and other people.',
  },
  {
    id: 'living-tattoo', group: 'Pe tine', label: 'Tatuaj animat', icon: 'brush-outline',
    description: 'Un model de cerneală se desenează pe braț.',
    prompt: 'Draw a small abstract temporary ink design across the main person’s visible forearm. Let the marks animate on the skin and track its movement. Leave clothes, face, camera, background and bystanders unchanged.',
  },
  {
    id: 'prism-hair', group: 'Pe tine', label: 'Păr prismă', icon: 'color-palette-outline',
    description: 'Culorile se propagă prin păr de la rădăcină.',
    prompt: 'Sweep prismatic color from roots to tips through the main person’s hair, retaining the hairstyle, natural motion and strand texture. Preserve the face, clothing, skin, lighting and other people.',
  },
  {
    id: 'snap-armor', group: 'Pe tine', label: 'Armură de lumină', icon: 'shield-outline',
    description: 'Plăci translucide se atașează de jachetă.',
    prompt: 'Assemble thin translucent costume plates onto the main person’s outer jacket from collar to shoulders. Keep the original body shape and garment coverage. Let the plates follow movement while preserving the face, others and camera.',
  },
  {
    id: 'vhs', group: 'Look', label: 'VHS', icon: 'videocam-outline',
    description: 'Urme de bandă, culori ușor decalate și granulație.',
    prompt: 'Wash a restrained analog tape look across the shot with light tracking noise, muted detail and chromatic bleed. Preserve the framing and original motion. Do not introduce timestamps, logos, text, heavy warping or cuts.',
  },
  {
    id: 'sixteen-millimeter', group: 'Look', label: 'Film de 16 mm', icon: 'film-outline',
    description: 'Granulație fină și lumină de peliculă.',
    prompt: 'Grade the original footage like handheld sixteen-millimeter color film, with warm highlight halation, fine moving grain and soft contrast. Preserve natural skin tones, original timing and composition.',
  },
  {
    id: 'editorial-flash', group: 'Look', label: 'Bliț editorial', icon: 'flash-outline',
    description: 'Un bliț dezvăluie un look de ședință foto.',
    prompt: 'Use one soft flash to reveal a direct-flash editorial look. Add gentle hard-edged highlights and rich shadow detail while retaining all original faces, clothing, framing and camera motion. Avoid repeated strobing.',
  },
  {
    id: 'thermal', group: 'Look', label: 'Imagine termică', icon: 'thermometer-outline',
    description: 'Culorile trec într-o paletă de cameră termică.',
    prompt: 'Run a thermal color sweep across the original image, with warm amber highlights and deep violet shadows. Keep face contours, action and timing recognizable throughout. No interface, measurements, captions or added objects.',
  },
  {
    id: 'noir', group: 'Look', label: 'Alb-negru noir', icon: 'contrast-outline',
    description: 'Contrast puternic și lumină laterală ca în film noir.',
    prompt: 'Move from the original colors into a high-contrast black and white film look with restrained directional lighting, textured shadows and visible facial detail. Preserve the exact framing, action, camera and background.',
  },
  {
    id: 'duotone', group: 'Look', label: 'Poster duoton', icon: 'images-outline',
    description: 'Cadrele capătă culori de afiș în două tonuri.',
    prompt: 'Reveal a graphic duotone print look using electric pink highlights and midnight blue shadows. Preserve facial features, all silhouettes and original movements. Keep the color treatment temporally consistent. No lettering.',
  },
  {
    id: 'fisheye', group: 'Cameră', label: 'Fisheye', icon: 'ellipse-outline',
    description: 'Marginile se curbează ca la o lentilă de skate.',
    prompt: 'Ease into a skateboard-style fisheye lens effect, mostly curving the outer edges. Keep the main person centered and recognizable, and preserve the original actions and continuous timing. Do not add a vignette or a cut.',
  },
  {
    id: 'crash-zoom', group: 'Cameră', label: 'Zoom pe subiect', icon: 'locate-outline',
    description: 'Un zoom scurt scoate în evidență gestul principal.',
    prompt: 'Add one fast smooth push-in towards the main person’s head and shoulders at the main gesture, followed by a gentle ease out. Keep the shot continuous, the face visible and the original motion and scene intact.',
  },
  {
    id: 'dolly-zoom', group: 'Cameră', label: 'Dolly zoom', icon: 'scan-circle-outline',
    description: 'Decorul se comprimă, tu rămâi la aceeași mărime.',
    prompt: 'Simulate a dolly zoom during the main gesture so distant perspective compresses while the centered person stays the same size. Preserve the original action, face and foreground. Keep it a single continuous shot.',
  },
  {
    id: 'prism-lens', group: 'Cameră', label: 'Prismă triplă', icon: 'triangle-outline',
    description: 'Două reflexii refractate apar la marginile cadrului.',
    prompt: 'Slide a physical glass prism past the lens and reveal two refracted views along the outer edges, with subtle color dispersion. Keep the central subject sharp, recognizable and continuously moving. Preserve the original composition.',
  },
  {
    id: 'tilt-shift', group: 'Cameră', label: 'Miniatură optică', icon: 'resize-outline',
    description: 'Claritatea se strânge în jurul subiectului.',
    prompt: 'Ease into a tilt-shift lens effect that makes the surroundings feel miniature, keeping a clear band across the main person’s face and action. Preserve their proportions, the original scene geometry, motion and timing.',
  },
  {
    id: 'data-glitch', group: 'Cameră', label: 'Glitch digital', icon: 'pulse-outline',
    description: 'Imaginea se fragmentează și se aliniază la loc.',
    prompt: 'Add one short digital lens glitch with decoupled color edges and displaced blocks that rejoin by midshot. Keep the main face legible and preserve original motion and timing. No overlay text, repeated flashes or hard cuts.',
  },
] as const satisfies readonly EffectPreset[];

export type EffectId = (typeof EFFECTS)[number]['id'];
