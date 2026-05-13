/**
 * Viral Video Prompt Library
 * 15 master prompts for Veo 3 / Veo 3.1
 * Each prompt has customisable variables, image requirements, and template generators.
 */

export type VariableType = 'text' | 'select' | 'textarea'

export type PromptVariable = {
  id: string
  label: string
  type: VariableType
  default: string
  placeholder?: string
  helpText?: string
  options?: string[]  // for select type
}

export type ImageRequirement = {
  id: string
  label: string
  description: string
  required: boolean
  /** How this image is used in the final prompts */
  usedFor: 'reference' | 'starting-frame' | 'ending-frame' | 'character-sheet'
  /** Which video/image prompts reference this image */
  referencedIn: string[]
}

export type PromptOutput = {
  chatPrompt: string
  imagePrompts: { label: string; prompt: string }[]
  videoPrompts: { label: string; prompt: string }[]
  notes: string[]
}

export type ViralVideoPrompt = {
  id: string
  title: string
  emoji: string
  category: 'Satisfying' | 'Education' | 'Nature' | 'ASMR' | 'Epic' | 'Construction' | 'Mystery' | 'Health'
  platform: string
  duration: string
  description: string
  imageRequirements: ImageRequirement[]
  variables: PromptVariable[]
  generate: (vars: Record<string, string>) => PromptOutput
}

// ─────────────────────────────────────────────────────────────────────────────

export const VIRAL_VIDEO_PROMPTS: ViralVideoPrompt[] = [

  // ── 1. Mechanical Toy Transformer ─────────────────────────────────────────
  {
    id: 'mechanical-toy-transformer',
    title: 'Mechanical Toy Transformer',
    emoji: '🤖',
    category: 'Satisfying',
    platform: 'Veo 3',
    duration: '8 seconds',
    description: 'A premium compact device placed on a table unfolds in a smooth mechanical transformation into any toy object. ASMR sounds, no music.',
    imageRequirements: [],
    variables: [
      {
        id: 'toyType',
        label: 'Toy / Final Object',
        type: 'text',
        default: 'Police Car',
        placeholder: 'e.g. Tiger, Fighter Jet, Dragon, Guitar',
        helpText: 'The object the device transforms into at the end.',
      },
      {
        id: 'deviceShape',
        label: 'Device Shape',
        type: 'select',
        default: 'capsule',
        options: ['capsule', 'cube', 'sphere', 'cylinder', 'flat disc'],
        helpText: 'The shape of the compact starter device.',
      },
      {
        id: 'deviceMaterial',
        label: 'Device Material',
        type: 'select',
        default: 'brushed anodized aluminum',
        options: ['brushed anodized aluminum', 'rose gold metal', 'matte black metal', 'chrome steel', 'carbon fiber'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a complete 3-prompt set for a mechanical toy transformation: a ${v.deviceShape}-shaped ${v.deviceMaterial} compact device transforms into a ${v.toyType}.

TRANSFORMATION SUBJECT: ${v.deviceShape}-shaped compact device made from ${v.deviceMaterial} → fully transforms into a premium ${v.toyType}.

CHARACTER DESIGN:
- Starting device: ${v.deviceShape}-shaped, made from ${v.deviceMaterial} with glass accents. Clean, minimal, futuristic. ABSOLUTELY NO visual hint of the ${v.toyType} form.
- Transformed state: premium ${v.toyType}, roughly 1.5–2× the size of the original ${v.deviceShape} device. Polished metal, precision joints, all mechanical components visible. The ${v.deviceShape} ${v.deviceMaterial} device is NOT visible in any form after transformation.

IMAGE PROMPT 1 (Pre-Transform): POV handheld looking down at a clean white rectangular table. One human hand holds the ${v.deviceShape}-shaped ${v.deviceMaterial} compact device — glass accents, soft surface reflections, absolutely no visual hint of the ${v.toyType} form. Subtle motion blur on the hand, realistic skin texture, shallow DOF with sharp focus on the device. Soft natural daylight, realistic shadows. 9:16 vertical, photorealistic, 8K.

IMAGE PROMPT 2 (Post-Transform): POV handheld looking down at a clean white rectangular table. The fully transformed premium ${v.toyType} sits centered on the surface — roughly 1.5–2× the size of the original ${v.deviceShape} device. The ${v.deviceShape} ${v.deviceMaterial} device is NOT visible in any form. Only the ${v.toyType}: polished metal, carbon fiber panels, precision joints, layered mechanical components. No human hand. Soft natural daylight. 9:16 vertical, photorealistic, 8K.

VIDEO PROMPT (8 seconds): Handheld POV iPhone-style, slight natural micro-movements, looking down at clean white table. TIMING: 0–1s: hand holds ${v.deviceShape}-shaped ${v.deviceMaterial} device in frame. 1–2s: finger presses and interacts with device. 2–3s: device placed on white table. 3–7s: FULL transformation — the ${v.deviceShape} expands in synchronized precision-engineered motion into a fully detailed ${v.toyType}, all parts physically connected throughout, no detaching or flying pieces, smooth controlled mechanical expansion. 7–8s: final reveal — ${v.toyType} fully formed and settled on table. ONE continuous shot NO cuts. ASMR mechanical audio only: soft clicks, magnetic snaps, metal sliding, servo hums. NO music. NO background noise. 9:16 vertical, photorealistic, 8K.

Output IMAGE PROMPT 1, IMAGE PROMPT 2, and VIDEO PROMPT as single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE 1 — Premium Device in Hand',
          prompt: `POV handheld shot looking down at a clean white rectangular table. One human hand holds a premium ultra-luxury ${v.deviceShape}-shaped compact device made from ${v.deviceMaterial} with glass accents and soft surface reflections. The device is perfectly engineered, minimal, and futuristic — absolutely no visual hint of the final transformed object. Subtle motion blur on the hand, realistic skin texture, shallow depth of field with sharp focus on the device. Soft natural daylight, realistic shadows. 9:16 vertical, photorealistic, 8K.`,
        },
        {
          label: 'IMAGE 2 — Final Transformed Object',
          prompt: `POV handheld shot looking down at a clean white rectangular table. A fully transformed premium ${v.toyType} sits centered on the surface — roughly 1.5 to 2 times the size of the original compact ${v.deviceShape} device. No device visible in any form. The ${v.toyType} looks premium, high-end, and mechanically perfect — polished metal, carbon fiber panels, precision joints, layered mechanical components clearly visible. Clean composition, no human hand, no clutter. Soft natural daylight with realistic shadows. 9:16 vertical, photorealistic, 8K.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO — Cinematic Transformation (8 seconds)',
          prompt: `Handheld POV iPhone-style camera, slight natural micro-movements, looking down at a clean white table. 0s–1s: one hand holds a premium ${v.deviceShape}-shaped ${v.deviceMaterial} device in frame. 1s–2s: finger presses and interacts with device. 2s–3s: device placed on clean white table surface. 3s–7s: full mechanical transformation sequence — panels slide outward, hinges rotate, layers unfold in synchronized precision-engineered motion, the ${v.deviceShape} continuously expanding into a fully detailed ${v.toyType} with all parts physically connected throughout, no detaching or flying pieces, smooth controlled mechanical expansion. 7s–8s: final reveal — fully transformed ${v.toyType} settles on table. ASMR mechanical audio only: soft clicks, magnetic snaps, metal sliding, servo hums. No music. No background noise. 9:16 vertical, photorealistic, 8K.`,
        },
      ],
      notes: [
        `Generate IMAGE 1 first — use it as the starting frame reference when generating the video.`,
        `Generate IMAGE 2 second — use it as the ending frame reference when generating the video.`,
        `Upload both images as starting/ending frame references in Veo 3.`,
      ],
    }),
  },

  // ── 2. 3D Health Body Journey ──────────────────────────────────────────────
  {
    id: '3d-health-body-journey',
    title: '3D Health Body Journey',
    emoji: '🫀',
    category: 'Health',
    platform: 'Veo 3',
    duration: '8 scenes × 8 seconds',
    description: 'Hyper-realistic 3D translucent body showing the internal journey when consuming a food or drink. Viral health content.',
    imageRequirements: [],
    variables: [
      {
        id: 'subject',
        label: 'Food or Drink',
        type: 'text',
        default: 'water',
        placeholder: 'e.g. coffee, green tea, apple, alcohol, turmeric',
        helpText: 'What the character consumes — this drives the entire body journey.',
      },
      {
        id: 'gender',
        label: 'Character Gender',
        type: 'select',
        default: 'male',
        options: ['male', 'female'],
      },
      {
        id: 'glowColor',
        label: 'Nutrient Glow Color',
        type: 'select',
        default: 'gold',
        options: ['gold', 'blue-green', 'crimson red', 'amber', 'white-blue'],
        helpText: 'Color of the glowing nutrients travelling through the body.',
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a complete 8-scene Veo 3 video prompt set showing what happens inside the ${v.gender} body when consuming ${v.subject}.

CHARACTER & VISUAL STYLE:
- Figure: translucent ${v.gender}, outer layer removed revealing interior body structures
- Active glow color: ${v.glowColor} (used for ${v.subject} compounds moving through the body)
- Background: soft grey-blue gradient studio
- Lighting: warm diffused educational lighting from above
- All scenes: slow motion, single continuous shot, no cuts, no text, no audio, 8 seconds each

MANDATORY 8-SCENE STRUCTURE:
Scene 1 — Consumption: tight shot on face and throat only. ${v.gender} figure visibly consumes ${v.subject}. ${v.glowColor} glow first appears at throat as ${v.subject} enters.
Scene 2 — Esophagus: tight shot on esophagus interior only. ${v.subject} travels downward through the internal tube. ${v.glowColor} glow spreads downward coating the esophagus walls.
Scene 3 — Stomach arrival: tight shot on stomach only. Stomach walls visibly react as ${v.subject} enters and begins breakdown. ${v.glowColor} glow pulses outward from stomach interior.
Scene 4 — Microscopic absorption: extreme close-up on small intestinal wall only. ${v.subject} compounds pass through the intestinal membrane. ${v.glowColor} absorption points light up one by one spreading outward.
Scene 5 — Bloodstream: tight shot inside a blood vessel only. ${v.subject} compounds surge through the vessel as ${v.glowColor} particles flood the bloodstream.
Scene 6 — Primary organ effect: tight shot on the primary organ or system most directly impacted by ${v.subject}. ${v.glowColor} glow intensifies showing targeted beneficial response.
Scene 7 — Secondary system response: tight shot on secondary body system showing cascading effect of ${v.subject}. ${v.glowColor} glow spreads to secondary structures.
Scene 8 — Full body (ONLY this scene shows full body): wide shot of entire ${v.gender} figure. All systems — digestive, circulatory, nervous, lymphatic — simultaneously glowing in ${v.glowColor}. Complete body illumination showing full effect of ${v.subject}.

IMAGE PROMPT FORMAT (apply to all 8 scenes):
Ultra-realistic 3D medical visualization, translucent ${v.gender} human figure, outer layer removed revealing interior body structures, [SCENE-SPECIFIC: exact body part and anatomical detail], bioluminescent ${v.glowColor} glow illuminating internal structures, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.

VIDEO PROMPT FORMAT — exactly 6 sentences (apply to all 8 scenes):
1. A translucent ${v.gender} figure, outer layer removed revealing interior body structures.
2. Camera [specific position] on [exact body part] only — NEVER full body except Scene 8.
3. [First visible action — what ${v.subject} does as it enters this body part].
4. [${v.glowColor} glow / ${v.subject} compound movement — use: pours, floods, spreads, coats, illuminates, pulses, surges, expands].
5. [Body system response / secondary visible change].
6. Camera [defined slow movement: pushes in / pulls back / tracks down / rotates slowly]. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.

FORBIDDEN WORDS — never use in any prompt: semi-transparent, skin removed, muscle tissue exposed, anatomical, medical visualization, organs visible
REQUIRED WORDS — always use: translucent figure, outer layer removed, interior body structures, internal tube, body interior, internal structures illuminated

VOICE-OVER FORMAT (one line per scene, ~15 words, spoken narration style):
Write VO 1 through VO 8 describing each scene in plain engaging language.

OUTPUT ORDER (generate all 24 items in this exact sequence):
IMAGE PROMPT 1 → IMAGE PROMPT 2 → IMAGE PROMPT 3 → IMAGE PROMPT 4 → IMAGE PROMPT 5 → IMAGE PROMPT 6 → IMAGE PROMPT 7 → IMAGE PROMPT 8
VIDEO PROMPT 1 → VIDEO PROMPT 2 → VIDEO PROMPT 3 → VIDEO PROMPT 4 → VIDEO PROMPT 5 → VIDEO PROMPT 6 → VIDEO PROMPT 7 → VIDEO PROMPT 8
VOICE-OVER 1 → VOICE-OVER 2 → VOICE-OVER 3 → VOICE-OVER 4 → VOICE-OVER 5 → VOICE-OVER 6 → VOICE-OVER 7 → VOICE-OVER 8

Format every prompt as a single continuous line. Output immediately without asking any questions.`,
      imagePrompts: [
        {
          label: 'IMAGE 1 — Consumption (Face & Throat)',
          prompt: `Ultra-realistic 3D medical visualization, translucent ${v.gender} human figure, outer layer removed revealing interior body structures, tight shot on face and throat area only, figure visibly consuming ${v.subject} with drinking or eating action clearly shown, first ${v.glowColor} glow appearing inside the throat as ${v.subject} begins to enter, internal structures of mouth and upper esophagus illuminated in ${v.glowColor}, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 2 — Esophagus (Internal Tube)',
          prompt: `Ultra-realistic 3D medical visualization, translucent ${v.gender} human figure, outer layer removed revealing interior body structures, tight close-up on esophagus interior only, ${v.subject} visibly traveling downward through the internal tube, esophagus walls illuminated and coated in ${v.glowColor} glow spreading downward, internal tube structure fully visible with body interior glowing, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 3 — Stomach Arrival',
          prompt: `Ultra-realistic 3D medical visualization, translucent ${v.gender} human figure, outer layer removed revealing interior body structures, tight shot on stomach only, stomach walls visibly reacting and expanding as ${v.subject} arrives, ${v.glowColor} bioluminescent glow pulsing outward from stomach interior as initial breakdown of ${v.subject} begins, stomach body interior lit up in ${v.glowColor}, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 4 — Microscopic Absorption (Intestinal Wall)',
          prompt: `Ultra-realistic 3D medical visualization, translucent ${v.gender} human figure, outer layer removed revealing interior body structures, extreme close-up macro shot on small intestinal wall only, ${v.subject} compounds visible passing through intestinal membrane, ${v.glowColor} bioluminescent absorption points lighting up across the tissue surface like activating stars, internal structures illuminated showing absorption in microscopic detail, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 5 — Bloodstream (Inside Vessel)',
          prompt: `Ultra-realistic 3D medical visualization, translucent ${v.gender} human figure, outer layer removed revealing interior body structures, tight shot inside a blood vessel only, ${v.subject} compounds surging through the vessel as ${v.glowColor} particles flood the bloodstream in a powerful flow, vessel walls illuminated and body interior glowing with ${v.glowColor} light, internal tube visible at microscopic scale, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 6 — Primary Organ Effect',
          prompt: `Ultra-realistic 3D medical visualization, translucent ${v.gender} human figure, outer layer removed revealing interior body structures, tight shot on the primary organ most directly impacted by ${v.subject}, ${v.glowColor} glow intensifying as ${v.subject} compounds activate this organ's response, internal structures illuminated showing the targeted beneficial effect, body interior lit up in ${v.glowColor} at the organ level, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 7 — Secondary System Response',
          prompt: `Ultra-realistic 3D medical visualization, translucent ${v.gender} human figure, outer layer removed revealing interior body structures, tight shot on secondary body system responding to ${v.subject}, cascading ${v.glowColor} glow spreading to secondary structures as the body responds to ${v.subject} compounds, internal structures illuminated showing body interior reactions, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 8 — Full Body Balance (Final Scene)',
          prompt: `Ultra-realistic 3D medical visualization, full body wide shot of translucent ${v.gender} human figure, outer layer removed revealing interior body structures, all internal systems visible simultaneously — digestive, circulatory, nervous, lymphatic — all glowing in ${v.glowColor} showing complete body effect of ${v.subject}, internal structures illuminated in harmonious synchronized ${v.glowColor} glow across entire body interior, soft grey-blue gradient studio background, warm diffused educational lighting from above, photorealistic 3D render, 8K quality, no text, no UI, no watermark. 9:16 vertical.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO 1 — Consumption (0:00–0:08)',
          prompt: `A translucent ${v.gender} figure, outer layer removed revealing interior body structures. Camera tight on face and throat only — never full body. The figure visibly consumes ${v.subject}, the drinking or eating action clearly shown from the first frame. ${v.glowColor} glow ignites inside the throat as the first wave of ${v.subject} enters, illuminating the upper esophagus interior with a spreading pulse. Throat body interior brightens as ${v.subject} begins its downward journey. Camera holds tight and pushes in slowly toward the glowing throat. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.`,
        },
        {
          label: 'VIDEO 2 — Esophagus Travel (0:08–0:16)',
          prompt: `A translucent ${v.gender} figure, outer layer removed revealing interior body structures. Camera tight inside the esophagus internal tube only — never full body. ${v.subject} visibly flows downward through the esophagus, coating the internal tube walls as it descends. ${v.glowColor} glow floods the esophagus interior spreading downward in a continuous illuminated wave. Body interior of the esophagus brightens section by section as ${v.subject} passes through. Camera tracks downward slowly following the ${v.glowColor} glow descending the internal tube. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.`,
        },
        {
          label: 'VIDEO 3 — Stomach Arrival (0:16–0:24)',
          prompt: `A translucent ${v.gender} figure, outer layer removed revealing interior body structures. Camera tight on stomach only — never full body. ${v.subject} pours into the stomach interior, the stomach walls visibly expanding and contracting in response. ${v.glowColor} glow pulses outward from the stomach body interior as initial breakdown of ${v.subject} begins in a spreading bioluminescent wave. Stomach internal structures surge with activity, walls rippling as the breakdown process intensifies. Camera rotates slowly around the glowing stomach in a tight orbit. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.`,
        },
        {
          label: 'VIDEO 4 — Microscopic Absorption (0:24–0:32)',
          prompt: `A translucent ${v.gender} figure, outer layer removed revealing interior body structures. Extreme close-up on small intestinal wall only — never full body. Tiny compounds from ${v.subject} pass through the intestinal membrane in microscopic detail visible to the viewer. ${v.glowColor} bioluminescent absorption points ignite across the tissue surface one by one spreading outward like stars activating in sequence. Body interior of the intestinal wall blazes with ${v.glowColor} as absorption accelerates. Camera pushes in slowly toward the most active cluster of glowing absorption points. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.`,
        },
        {
          label: 'VIDEO 5 — Bloodstream Surge (0:32–0:40)',
          prompt: `A translucent ${v.gender} figure, outer layer removed revealing interior body structures. Camera tight inside a blood vessel only — never full body. ${v.subject} compounds surge through the vessel interior flooding the bloodstream in a powerful visible rush. ${v.glowColor} particles from ${v.subject} illuminate the vessel interior, spreading rapidly through the internal tube walls in every direction. Blood vessel body interior glows intensely as the ${v.subject} compounds distribute through the circulatory system. Camera tracks the surge forward through the vessel at speed. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.`,
        },
        {
          label: 'VIDEO 6 — Primary Organ Effect (0:40–0:48)',
          prompt: `A translucent ${v.gender} figure, outer layer removed revealing interior body structures. Camera tight on the primary organ most directly impacted by ${v.subject} — never full body. ${v.subject} compounds arrive and the organ visibly responds, internal structures illuminated as beneficial activation begins. ${v.glowColor} glow intensifies and expands across the organ interior in a powerful spreading pulse showing the targeted effect of ${v.subject}. Body interior of the organ brightens and pulses rhythmically with the activation response. Camera pulls back slightly to frame the full organ glowing at peak intensity. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.`,
        },
        {
          label: 'VIDEO 7 — Secondary System Response (0:48–0:56)',
          prompt: `A translucent ${v.gender} figure, outer layer removed revealing interior body structures. Camera tight on the secondary body system responding to ${v.subject} — never full body. Cascading ${v.glowColor} glow spreads from the primary organ to this secondary system, internal structures illuminating in sequence as the body responds. Secondary body interior structures surge with ${v.glowColor} light showing the full-system cascade effect of ${v.subject}. The secondary structures pulse and brighten as the response reaches peak activation. Camera rotates slowly in a tight arc around the glowing secondary system. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.`,
        },
        {
          label: 'VIDEO 8 — Full Body Balance (Final, 0:56–1:04)',
          prompt: `A translucent ${v.gender} figure, outer layer removed revealing interior body structures — this is the only scene showing all body systems simultaneously. Wide shot reveals the complete ${v.gender} figure with digestive, circulatory, nervous, and lymphatic systems all glowing in ${v.glowColor} at the same time, a synchronized full-body illumination showing the complete effect of ${v.subject} on every system. All body interior structures pulse in harmonious rhythm as the full benefit of ${v.subject} reaches its peak. Camera pulls back slowly in a wide reveal until the entire ${v.gender} figure is centered and fully lit. Warm educational lighting, soft grey-blue background, slow motion, single continuous shot, no cuts, no text, no audio. 8 seconds.`,
        },
      ],
      notes: [
        `Generate IMAGE 1 first — use as starting frame reference for VIDEO 1.`,
        `Generate IMAGE 8 last — use as ending frame reference for VIDEO 8.`,
        `Generate IMAGES 2–7 and use each as starting/ending frame references for their respective video clips.`,
        `Scenes 1–7: camera must NEVER show full body — always tight and specific to that body part only.`,
        `Scene 8 only: this is the single scene where the full body is shown simultaneously.`,
        `Keep the same ${v.gender} figure design consistent across all 8 scenes.`,
      ],
    }),
  },

  // ── 3. Powdery ASMR Soap Crumble ──────────────────────────────────────────
  {
    id: 'soap-asmr-crumble',
    title: 'Powdery ASMR Soap Crumble',
    emoji: '🧼',
    category: 'ASMR',
    platform: 'Veo 3.1',
    duration: '8 seconds',
    description: 'A shaped powdery soap is crumbled by two manicured hands on a pastel terrazzo surface. Satisfying crack and powder burst.',
    imageRequirements: [],
    variables: [
      {
        id: 'soapShape',
        label: 'Soap Shape',
        type: 'text',
        default: 'Chubby Sleepy Bear Face',
        placeholder: 'e.g. Sunflower, Police Car, Letter A, Grumpy Toad',
        helpText: 'The sculpted shape of the soap — be specific and visual.',
      },
      {
        id: 'soapColor',
        label: 'Soap Color',
        type: 'text',
        default: 'Faded Rose Petal',
        placeholder: 'e.g. Midnight Ocean Blue, Cracked Vanilla Chalk, Warm Dusty Blush',
        helpText: 'Poetic color name — make it feel visual and satisfying.',
      },
      {
        id: 'surfaceColor',
        label: 'Terrazzo Surface Color',
        type: 'select',
        default: 'pastel pink',
        options: ['pastel pink', 'pastel mint green', 'soft lavender', 'warm cream', 'cool grey', 'peach'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate an IMAGE PROMPT and VIDEO PROMPT for a powdery ASMR soap crumble scene.

SOAP: ${v.soapShape} shaped soap in ${v.soapColor} color, crumbled on a ${v.surfaceColor} terrazzo surface.

VISUAL DETAILS:
- Shape: ${v.soapShape} — sculpted entirely from ${v.soapColor} dry chalky compressed powder
- Surface texture: dry, chalky, brittle — micro cracks running across the entire ${v.soapShape} surface
- Surface: ${v.surfaceColor} terrazzo
- Surrounding soaps: assorted colorful mini soaps scattered naturally around the ${v.soapShape} soap
- Hands: two female hands with long manicured nails gripping the ${v.soapShape} soap from both sides

SOAP NAME: ${v.soapShape} Soap in ${v.soapColor}

IMAGE PROMPT (Nano Banana 2): Top-down macro photography, 100mm lens, f/2.8. The ${v.soapShape} shaped soap centered on the ${v.surfaceColor} terrazzo surface, surrounded by assorted colorful mini soaps. ${v.soapShape} features sculpted from ${v.soapColor} dry chalky compressed powder — micro cracks running across the entire ${v.soapShape} surface. Two female hands gripping from both sides, thumbs pressed on top, long manicured nails facing forward. Soft diffused studio lighting, 4K hyper-realistic, shallow depth of field. Dried botanicals and small props scattered naturally around the ${v.soapShape} soap. 9:16 vertical.

VIDEO PROMPT (Veo 3.1): Locked overhead macro shot, static camera. The ${v.soapShape} shaped soap in ${v.soapColor} sits on the ${v.surfaceColor} terrazzo surface surrounded by colorful mini soaps. Two female hands with long manicured nails approach from both sides. Hands grip the ${v.soapShape} soap firmly. First crack splits directly through the center of the ${v.soapShape}. Signature ${v.soapShape} features snap off as chunky individual pieces. Inner dense ${v.soapColor} compressed powder is revealed. Both halves squeezed — fine ${v.soapColor} powder erupts and coats both hands, the ${v.surfaceColor} surface, and surrounding soaps. Each hand crumbles its half into rough chunks and fine ${v.soapColor} powder that falls and settles heavily. Hands become fully dusted with ${v.soapColor}. Brittle physics, no jump cuts. Audio: sharp first crack through the center of the ${v.soapShape}, signature feature snapping sounds, powder burst hiss, chunky crumble friction, fine ASMR dusting sounds as ${v.soapColor} powder settles. 9:16 vertical.

Output SOAP NAME, IMAGE PROMPT, and VIDEO PROMPT. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE — Soap Before Crumble',
          prompt: `Top-down macro photography, 100mm lens, f/2.8. A ${v.soapShape} shaped soap centered on a ${v.surfaceColor} terrazzo surface, surrounded by assorted colorful mini soaps. Shape features sculpted from the same ${v.soapColor} dry chalky compressed powder — micro cracks running across the entire surface. Two female hands gripping from both sides, thumbs pressed on top, long manicured nails facing forward. Soft diffused studio lighting, 4K hyper-realistic, shallow depth of field. Dried botanicals and small props scattered naturally around the soap. 9:16 vertical.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO — ASMR Crumble (8 seconds)',
          prompt: `Locked overhead macro shot, static camera. A ${v.soapShape} shaped soap in ${v.soapColor} sits on a ${v.surfaceColor} terrazzo surface surrounded by colorful mini soaps. Two female hands with long manicured nails approach from both sides. Hands grip the soap firmly. First crack splits directly through the center of the shape. Signature features snap off as chunky individual pieces. Inner dense ${v.soapColor} compressed powder is revealed. Both halves squeezed — fine powder erupts and coats both hands, the surface, and surrounding soaps. Each hand crumbles its half into rough chunks and fine powder that falls and settles heavily. Hands become fully dusted throughout. Brittle physics, no jump cuts. Audio: sharp first crack through the center, signature feature snapping sounds, powder burst hiss, chunky crumble friction, fine ASMR dusting sounds as powder settles. 9:16 vertical.`,
        },
      ],
      notes: [
        `Generate the IMAGE first — use it as the starting frame when generating the Veo video.`,
        `The IMAGE shows the intact soap; the video ends with full crumble and powder coating the hands.`,
      ],
    }),
  },

  // ── 4. Cinematic Ant War ───────────────────────────────────────────────────
  {
    id: 'cinematic-ant-war',
    title: 'Cinematic Ant War',
    emoji: '⚔️',
    category: 'Epic',
    platform: 'Veo 3',
    duration: '8–16 seconds',
    description: 'Black warrior ants in battle formation face off against a giant creature on a desert battlefield. Hyper-realistic, cinematic, no cartoon.',
    imageRequirements: [],
    variables: [
      {
        id: 'giantCreature',
        label: 'Giant Enemy Creature',
        type: 'text',
        default: 'giant scorpion',
        placeholder: 'e.g. rhinoceros beetle, giant spider, praying mantis, centipede',
      },
      {
        id: 'antDescription',
        label: 'Ant Warrior Type',
        type: 'text',
        default: 'black warrior ants with deep black exoskeleton',
        placeholder: 'e.g. red fire ants, golden armored ants, dark obsidian warrior ants',
      },
      {
        id: 'environment',
        label: 'Battlefield Environment',
        type: 'select',
        default: 'harsh rocky desert with cracked earth and dust clouds',
        options: [
          'harsh rocky desert with cracked earth and dust clouds',
          'dense jungle floor with exposed roots and undergrowth',
          'sandy dunes at golden hour with heat shimmer',
          'volcanic rock terrain with glowing embers and smoke',
          'dark cave floor with bioluminescent fungal lighting',
        ],
      },
      {
        id: 'outputType',
        label: 'Output Type',
        type: 'select',
        default: 'image + attack video + extended takedown',
        options: ['image only', 'image + attack video', 'image + attack video + extended takedown'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a cinematic battle prompt set: ${v.antDescription} versus a ${v.giantCreature}.

BATTLE SETUP:
- Ant warriors: ${v.antDescription} — standing upright on two legs, wearing minimal sharp battle armor pieces, holding spears, swords, and shields. Slightly expressive semi-realistic faces showing tension and aggression. NOT cartoon.
- Enemy: ${v.giantCreature} — towering, dominant, intimidating, with visible muscle tension
- Environment: ${v.environment}
- Camera: always over-the-shoulder position behind the ${v.antDescription} army. Ants always facing the ${v.giantCreature}.
- Style: hyper-realistic, cinematic, epic — NOT cartoon. Aggression must feel realistic, never chaotic.

IMAGE PROMPT (Pre-Battle Formation): ${v.antDescription} in tight disciplined army formation, all facing forward toward the ${v.giantCreature}. Camera positioned over-the-shoulder behind the ant army, wide cinematic framing with strong depth and scale contrast. ${v.giantCreature} towering overwhelmingly in front. ${v.environment}, dramatic golden sunset with fire-lit highlights, cinematic depth of field, ultra-detailed textures, frozen high-tension pre-battle moment. 8K photorealistic, epic movie scene. 9:16 vertical.

VIDEO 1 (Creature Attack, 8 seconds): ${v.giantCreature} launches a sudden aggressive high-force attack — heavy stomp or sweeping strike with clear weight and momentum. Ground fractures on impact, controlled shockwave through sand and debris, dust bursts outward naturally. ${v.antDescription} react instantly with disciplined backward shift maintaining formation cohesion — front lines brace with shields, others reposition strategically. No chaotic scattering. Camera over-the-shoulder behind ants with cinematic tracking. Brief slow motion at moment of impact, then back to real-time. ${v.environment}. Sound: deep resonating impact boom, ${v.giantCreature} roar, sand friction, rising tension score. Ending frame shows ${v.giantCreature} slightly unbalanced. 9:16 vertical, 8K. 8 seconds.
${v.outputType.includes('extended') ? `
VIDEO 2 (Extended Takedown, 8 seconds): Seamless continuation — ${v.antDescription} army launches highly aggressive coordinated forward charge. Front units lock onto ${v.giantCreature} limbs, secondary waves climb rapidly onto legs, torso, and weak points. Ants use spears targeting joints, neck, and vulnerable areas in a structured attack pattern. ${v.giantCreature} loses stability — movement becomes heavier and slower, stumbles then collapses with full weight onto ${v.environment} creating massive dust impact wave. Camera transitions between over-the-shoulder wide shots and tight dynamic angles. Sound: epic war music, metallic clashes, swarm movement, ${v.giantCreature} roars, heavy collapse impact. 9:16 vertical, 8K. 8 seconds.` : ''}

Output IMAGE PROMPT${v.outputType.includes('extended') ? ', VIDEO PROMPT 1, VIDEO PROMPT 2' : v.outputType.includes('attack') ? ', VIDEO PROMPT 1' : ''} as single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE — Pre-Battle Formation',
          prompt: `${v.antDescription} standing upright on two legs in tight disciplined army formation, wearing minimal sharp battle armor pieces, holding spears, swords, and shields with readiness, slightly expressive semi-realistic faces showing tension and aggression — NOT cartoon. All ants facing forward toward a massive dominant ${v.giantCreature}, camera positioned over-the-shoulder behind the ant army, wide cinematic framing with strong depth and scale contrast. ${v.giantCreature} towering overwhelmingly in front with intimidating posture and visible muscle tension. ${v.environment}, dramatic golden sunset mixed with fire-lit highlights creating strong shadows and rim lighting, cinematic depth of field, ultra-detailed textures, particles floating in the air, frozen high-tension pre-battle moment. 8K photorealistic, epic movie scene composition. 9:16 vertical.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO 1 — Creature Attack (8 seconds)',
          prompt: `${v.giantCreature} launches a sudden aggressive high-force attack — a heavy stomp or sweeping strike with clear weight and momentum. Ground fractures on impact sending controlled shockwave through sand and debris, dust bursts outward naturally with layered particle movement. ${v.antDescription} react instantly with disciplined backward shift maintaining formation cohesion — front lines brace with shields while others reposition strategically. No chaotic scattering. Camera remains over-the-shoulder behind ants with cinematic tracking and slight handheld vibration. Brief slow motion at moment of impact emphasizing force, then transitions smoothly back to real-time. ${v.environment}. Sound design: deep resonating impact boom, ${v.giantCreature} roar, sand friction, subtle rising tension score. Ending frame shows creature slightly unbalanced after attack. 9:16 vertical, 8K photorealistic. 8 seconds.`,
        },
        ...(v.outputType.includes('extended') ? [{
          label: 'VIDEO 2 — Extended Takedown (8 seconds)',
          prompt: `Seamless continuation — ${v.antDescription} army launches a highly aggressive coordinated forward charge. Front units engage first locking onto ${v.giantCreature} limbs while secondary waves climb rapidly onto legs, torso, and weak points with controlled motion and grip. Ants use spears and coordinated strategy targeting joints, neck, and vulnerable areas in a structured attack pattern. ${v.giantCreature} reacts violently attempting to shake them off but loses stability as swarm pressure increases — movement becomes heavier and slower, balance shifts realistically, creature stumbles then collapses with full weight onto ${v.environment} creating massive dust impact wave. Camera transitions between over-the-shoulder wide shots and tight dynamic angles. No glitch effects, all motion smooth and physically believable. Sound: epic war music, layered metallic clashes, swarm movement, creature roars, heavy collapse impact, dust settling, cinematic silence. 9:16 vertical, 8K photorealistic. 8 seconds.`,
        }] : []),
      ],
      notes: [
        `Generate the IMAGE first — use it as the starting frame for VIDEO 1.`,
        `Maintain the same ant design and creature design across all outputs.`,
        `Upload the IMAGE as the starting frame reference when generating videos in Veo 3.`,
      ],
    }),
  },

  // ── 5. Wild Bird Documentary ──────────────────────────────────────────────
  {
    id: 'wild-bird-documentary',
    title: 'Wild Bird Documentary',
    emoji: '🦅',
    category: 'Nature',
    platform: 'Veo 3.1',
    duration: '3 clips (image + video + extend)',
    description: 'Indistinguishable from real wildlife documentary footage. Locked tripod, natural behavior, no sound design. Sony Alpha 1 aesthetic.',
    imageRequirements: [],
    variables: [
      {
        id: 'birdName',
        label: 'Bird Name',
        type: 'text',
        default: 'Ember Crown Bird',
        placeholder: 'e.g. Obsidian Flame Tail, Sapphire Ghost Hawk, Crimson Veil Finch',
        helpText: 'Create a unique exotic species name.',
      },
      {
        id: 'birdDescription',
        label: 'Bird Appearance',
        type: 'textarea',
        default: 'deep jet black body, copper-gold chest and belly, dramatic upward-swept vivid crimson-red crest feathers, both wings deep black with broad burnt orange iridescent panels, amber-gold eye ring, strong slightly hooked black beak',
        placeholder: 'Describe colors, feather patterns, size, special features...',
        helpText: 'Be specific — this description is used consistently across all three prompts.',
      },
      {
        id: 'environment',
        label: 'Environment',
        type: 'select',
        default: 'dense tropical forest interior, early morning, soft diffused light filtering through canopy, light ground mist still present',
        options: [
          'dense tropical forest interior, early morning, soft diffused light filtering through canopy, light ground mist still present',
          'natural flowering branch at forest edge, warm golden afternoon light, clear sky above canopy',
          'bamboo grove, overcast midday, cool diffused flat light, light rain dripping from leaves',
          'coastal cliff edge, late afternoon, direct side-lit sun, ocean visible in background bokeh',
          'high altitude mountain forest, cold blue early morning, frost on branches, low hanging cloud',
        ],
      },
      {
        id: 'cameraDistance',
        label: 'Camera Distance',
        type: 'select',
        default: '12–15 metres',
        options: ['8–10 metres (close)', '12–15 metres (standard)', '18–20 metres (wide)'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a 3-prompt wildlife documentary set for the ${v.birdName}.

SPECIES: ${v.birdName} — ${v.birdDescription}
LOCATION: ${v.environment}
CAMERA: Sony Alpha 1, Sony FE 400mm f/2.8 GM OSS, Animal Eye AF. Camera mounted on fluid head tripod — completely locked off, zero drift, zero breathing, zero shake. Filming at ${v.cameraDistance} from subject. Every sound captured by real microphone only — no sound design, no atmosphere added in post.

STYLE: Indistinguishable from real wildlife documentary footage. Never theatrical. No artificial light. No color grade. No post processing. Bird flight at real species speed — no slow motion.

IMAGE PROMPT: Real wildlife photograph. ${v.birdName} — ${v.birdDescription} — perched naturally on a real forest branch in ${v.environment}, facing camera directly, both eyes sharp and clear, natural resting expression. Shot on Sony Alpha 1, Sony FE 400mm f/2.8 GM OSS, f/2.8, ISO and shutter appropriate for ${v.environment} light conditions, Animal Eye AF locked on near eye. No flash, no reflector, no fill light. Colors rendered exactly as sensor recorded — no color grade applied. Natural background bokeh from telephoto focal length at ${v.cameraDistance}. 9:16 portrait ratio. Raw file, no post processing.

VIDEO 1 PROMPT: Real wildlife documentary field footage. Camera locked on fluid head tripod at ${v.cameraDistance}, completely stationary. ${v.environment}. Recording already running when the ${v.birdName} — ${v.birdDescription} — enters frame at natural flight speed, wings beating at full frequency, no slow motion, 24fps. Bird lands on branch with decisive controlled grip, talons locking onto bark, body momentum absorbed through legs, wings drawing closed in one practiced movement. Branch deflects fractionally under landing weight and returns to position. Bird is still for a moment, processes environment, head turns slowly and eyes find the camera lens. Bird holds — not performing, simply present. Camera locked, no zoom, no pan, no movement. Audio: natural ambient sound, brief wingbeats on approach, weight of landing on branch, return to ambient sound. No music, no sound design. 24fps, no cuts, no color grade. 8 seconds.

VIDEO 2 PROMPT: Continuation of same locked-off recording at ${v.cameraDistance}. The ${v.birdName} — ${v.birdDescription} — has been on the branch approximately 40 seconds, behaving as though no observer is present. Begins preening — beak reaches into folded wing, draws flight feather from base to tip straightening barbs. Wing lifts slightly to allow access. Mid-preen the bird pauses — something in the ${v.environment} registered before it registers in the observer. Head comes up, both eyes forward, crest feathers rise very slightly — first degree of alert. Bird holds 4–5 seconds reading the stimulus. Threat assessment concludes. Crest settles. Head returns to neutral. Preening resumes. Bird finishes with a single full-body micro-vibration resetting all feathers. Camera has not moved. ${v.environment} ambient sound continues uninterrupted — no music, no cuts. 8 seconds.

Output IMAGE PROMPT, VIDEO PROMPT 1, VIDEO PROMPT 2 as single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE — Wildlife Photograph',
          prompt: `A rare exotic bird species perched naturally on a real forest branch in ${v.environment}. The ${v.birdName} — ${v.birdDescription} — facing the camera directly, both eyes sharp and clear, natural resting expression. Shot on Sony Alpha 1 with Sony FE 400mm f/2.8 GM OSS — aperture f/2.8 producing natural background separation through lens compression, shutter speed and ISO appropriate for available light in ${v.environment}, Animal Eye AF locked on near eye. No flash, no reflector, no fill light. Colors rendered exactly as sensor recorded — no color grade applied. Background resolves into smooth natural bokeh from telephoto focal length. 9:16 portrait ratio. Raw file, no post processing. Negative: artificial light, flash, color grading, saturation boost, HDR, studio environment, posed appearance, watermark.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO 1 — Bird Arrives (8 seconds)',
          prompt: `Camera locked off on fluid head tripod at ${v.cameraDistance} from subject, completely stationary. ${v.environment}. Recording already running when the ${v.birdName} arrives — ${v.birdDescription} — entering frame at natural flight speed, wings beating at full frequency, no slow motion, 24fps. Bird lands on branch with decisive controlled grip, talons locking onto bark, body momentum absorbed through legs, wings drawing closed in one practiced movement. Branch deflects fractionally under landing weight and returns to position. Bird is still for a moment, processes environment, then the head turns slowly and eyes find the camera lens. Bird holds this position — not performing, simply present. Camera locked, no zoom, no pan, no movement. Audio from Sennheiser MKH 416: natural ambient sound, brief disruption of wingbeats on approach, weight of landing on branch, return of ambient sound. No music, no sound design. 24fps, no cuts, no color grade. 8 seconds.`,
        },
        {
          label: 'VIDEO 2 — Bird Behaviour Extend (8 seconds)',
          prompt: `Continuation of the same locked-off recording. The ${v.birdName} — ${v.birdDescription} — has been on the branch approximately 40 seconds and behaves as though no observer is present. Begins preening — beak reaches into folded wing with practiced precision, draws flight feather through from base to tip straightening barbs. Wing lifts slightly to allow access. This is maintenance, not display. Mid-preen the bird pauses — something in the ${v.environment} has changed, a sound registered before it registers in the observer. Head comes up, both eyes forward, crest feathers rise very slightly — first degree of alert. Bird holds for 4–5 seconds reading the stimulus. Threat assessment concludes. Crest settles. Head returns to neutral. Preening resumes. Bird finishes and gives a single full-body micro-vibration resetting all feathers simultaneously. Camera has not moved. Audio continues uninterrupted — ${v.environment} ambient sound only. No music. No cuts. 8 seconds.`,
        },
      ],
      notes: [
        `Generate the IMAGE first — use it as a visual reference to establish the bird design consistently.`,
        `Upload the IMAGE as a reference frame when generating VIDEO 1 in Veo 3.1.`,
        `Use VIDEO 1 output as the reference for VIDEO 2 to maintain visual consistency.`,
        `Camera must stay absolutely locked in both videos — no zoom, no pan, no movement.`,
      ],
    }),
  },

  // ── 6. POV Cute Bird Interaction ──────────────────────────────────────────
  {
    id: 'pov-cute-bird',
    title: 'POV Cute Bird Interaction',
    emoji: '🐦',
    category: 'Nature',
    platform: 'Veo 3',
    duration: '4-scene sequence',
    description: 'POV handheld — only hands visible. Bird emerges from a tree hole, lands on finger, gets fed, then displays happiness. 3D photorealistic.',
    imageRequirements: [],
    variables: [
      {
        id: 'birdSpecies',
        label: 'Bird Species',
        type: 'text',
        default: 'Kingfisher',
        placeholder: 'e.g. Hummingbird, Lovebird, Gouldian Finch, Sunbird, Parrotlet',
      },
      {
        id: 'birdDescription',
        label: 'Bird Appearance',
        type: 'text',
        default: 'tiny, vibrant blue and orange feathers, sparkling eyes, playful demeanor',
        placeholder: 'e.g. iridescent purple-green wings, bright red beak, curious large eyes',
      },
      {
        id: 'foodItem',
        label: 'Food Item',
        type: 'select',
        default: 'small sunflower seed',
        options: ['small sunflower seed', 'tiny piece of mango', 'mealworm', 'breadcrumb', 'piece of strawberry', 'nectar droplet'],
      },
      {
        id: 'setting',
        label: 'Background Setting',
        type: 'select',
        default: 'lush forest garden with soft sunlight',
        options: ['lush forest garden with soft sunlight', 'cherry blossom garden, spring morning', 'tropical rainforest, warm diffused light', 'japanese bamboo garden, golden afternoon'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a 4-scene POV bird interaction set for a ${v.birdSpecies}.

BIRD: ${v.birdSpecies} — ${v.birdDescription}
SETTING: ${v.setting}
FOOD: ${v.foodItem}
STYLE: 3D photorealistic, POV handheld — ONLY hands visible, background softly blurred

IMAGE PROMPT (Tree with Nest Hole): 3D photorealistic close-up of a large tree trunk with a natural hole or opening suitable for a ${v.birdSpecies} nest. Bark textured and realistic with moss patches and soft sunlight. The hole clearly looks like a bird's nest entrance. No birds or animals in this image. Background softly blurred, ${v.setting}. 9:16 vertical, hyper-realistic 3D render.

VIDEO 1 (Knock on Tree, 8 seconds): 3D photorealistic POV shot — a human hand gently knocks on the tree hole where the ${v.birdSpecies} lives. Only the hand is visible, realistic skin texture and nails. Background softly blurred ${v.setting}. Camera simulates real POV recording, slight handheld movement. Sound of gentle knocking on bark. 9:16 vertical.

VIDEO 2 (Bird Lands on Finger, 8 seconds): 3D photorealistic POV shot — the ${v.birdSpecies} (${v.birdDescription}) emerges from the nest hole and delicately lands on the outstretched finger. Close-up showing ${v.birdDescription} in full detail — sparkling eyes, tiny delicate beak, soft shadows, subtle feather movement as the ${v.birdSpecies} settles its weight. POV angle shows only the hand and finger. Bird blinks, looks around curiously with natural micro-movements. ${v.setting} softly blurred. Extremely detailed and photorealistic. 9:16 vertical.

VIDEO 3 (Feeding, 8 seconds): 3D photorealistic POV shot — the person's other hand brings a ${v.foodItem} to feed the ${v.birdSpecies}. Close-up of the ${v.birdSpecies} gently pecking at the ${v.foodItem} — feathers ruffle slightly, realistic beak movement, head tilts with each peck. Focus entirely on the ${v.birdSpecies}. ${v.setting} lighting, natural ambient sound, bird pecking sounds. 9:16 vertical.

VIDEO 4 (Happiness Display, 8 seconds): 3D photorealistic POV shot — the ${v.birdSpecies} spreads wings slightly after eating the ${v.foodItem}, fluffing feathers, raising crest feathers, expressing joy and contentment. Close-up highlighting ${v.birdDescription}, wing feathers spreading, tail fanning gently, sparkling eyes. The ${v.birdSpecies} chirps softly. Background ${v.setting} softly blurred. POV perspective maintained. 9:16 vertical.

Output IMAGE PROMPT, VIDEO PROMPT 1, VIDEO PROMPT 2, VIDEO PROMPT 3, VIDEO PROMPT 4 as single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE — Tree with Nest Hole',
          prompt: `3D photorealistic close-up image of a large tree trunk with a natural hole or opening suitable for a ${v.birdSpecies} nest. Bark textured and realistic with moss patches and soft sunlight reflecting naturally. The hole looks clearly like a bird's nest entrance — warm and inviting interior visible just inside the opening. No birds or animals appear in this image. Background softly blurred, ${v.setting}. 9:16 vertical, hyper-realistic 3D render.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO 1 — Knock on Tree (0:00–0:08)',
          prompt: `3D photorealistic POV shot — a human hand gently knocks on the tree hole where the ${v.birdSpecies} lives. Only the hand is visible, realistic skin texture and nails. Background softly blurred ${v.setting}. Camera angle simulates real POV recording, slight handheld movement. Sound of gentle knocking on bark. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 2 — Bird Lands on Finger (0:08–0:16)',
          prompt: `3D photorealistic POV shot — the ${v.birdSpecies} (${v.birdDescription}) emerges from the nest hole and delicately lands on the person's outstretched finger. Close-up shot showing vibrant feather colors, sparkling eyes, tiny delicate beak, soft shadows, subtle feather movement as the bird settles its weight. POV angle shows only the hand and finger. Bird blinks, looks around curiously with natural micro-movements. Soft sunlight in ${v.setting}, extremely detailed and photorealistic. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 3 — Feeding (0:16–0:24)',
          prompt: `3D photorealistic POV shot — the person's other hand brings a ${v.foodItem} to feed the ${v.birdSpecies}. Close-up of the bird gently pecking at the food — feathers ruffle slightly, realistic beak movement, head tilts with each peck. Detailed hand textures, soft ${v.setting} lighting. Focus remains entirely on bird. Natural ambient sound, bird pecking sounds. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 4 — Happiness Display (0:24–0:32)',
          prompt: `3D photorealistic POV shot — the ${v.birdSpecies} spreads wings slightly, fluffing feathers, raising crest or head feathers, expressing joy and contentment after being fed. Close-up shot highlighting wing feathers spreading, tail fanning gently, sparkling eyes, overall beauty. The bird chirps softly. Background ${v.setting} softly blurred to emphasize the bird. Natural sunlight enhances iridescent colors. POV perspective maintained. 9:16 vertical, 8 seconds.`,
        },
      ],
      notes: [
        `Generate the tree nest IMAGE first — upload as starting frame for VIDEO 1.`,
        `Maintain identical bird design (${v.birdDescription}) across all 4 video clips.`,
        `Use the previous clip's ending frame as the starting frame for the next clip to maintain continuity.`,
      ],
    }),
  },

  // ── 7. Giant Hand Landmark Drop ───────────────────────────────────────────
  {
    id: 'giant-hand-landmark-drop',
    title: 'Giant Hand Landmark Drop',
    emoji: '✋',
    category: 'Epic',
    platform: 'Veo 3',
    duration: '8 seconds, 9:16 vertical',
    description: 'A giant photorealistic hand descends from the sky carrying a miniature landmark model and drops it onto its correct empty location with cinematic impact.',
    imageRequirements: [],
    variables: [
      {
        id: 'landmark',
        label: 'Landmark',
        type: 'text',
        default: 'Eiffel Tower',
        placeholder: 'e.g. Burj Khalifa, Taj Mahal, Colosseum, Sydney Opera House',
      },
      {
        id: 'city',
        label: 'City',
        type: 'text',
        default: 'Paris',
        placeholder: 'e.g. Dubai, Rome, Sydney',
      },
      {
        id: 'area',
        label: 'Location Area',
        type: 'text',
        default: 'Champ de Mars park with the Seine river in the distance',
        placeholder: 'e.g. Downtown waterfront with marina, desert plateau with sand dunes',
      },
      {
        id: 'material',
        label: 'Landmark Material',
        type: 'text',
        default: 'wrought iron lattice metalwork',
        placeholder: 'e.g. white marble, ancient stone, reinforced steel and glass',
      },
      {
        id: 'timeOfDay',
        label: 'Time of Day',
        type: 'select',
        default: 'golden hour sunset',
        options: ['golden hour sunset', 'midday blue sky', 'blue hour dusk with city lights', 'overcast dramatic sky'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Ultra HD realistic 9:16 vertical video, 8 seconds duration, cinematic aerial drone view of ${v.city} cityscape featuring ${v.area} with surrounding urban and natural environment clearly visible, wide open empty ground clearly visible where the landmark should stand with no structure present at the beginning, flat terrain prepared for the landmark location, ${v.timeOfDay} cinematic sunlight casting long dramatic shadows across the empty landscape, from high above the sky a gigantic photorealistic human hand slowly descends into frame holding a highly detailed miniature model of ${v.landmark} made of ${v.material}, the landmark model suspended between the fingers with intricate architectural details clearly visible, dramatic scale contrast between the massive human hand and the miniature landmark model, the hand moves downward toward the empty ground with precise cinematic motion and then releases the miniature ${v.landmark} directly onto the exact location where the real landmark belongs, upon impact the structure lands firmly onto the terrain and visually expands into its full monumental scale, massive dust clouds erupt outward from the base while debris particles scatter across the terrain and sand and soil burst outward in circular shockwaves creating a dramatic cinematic landing effect, ground vibration spreads across the surrounding terrain while small rocks and particles scatter outward, tiny pedestrians visible nearby appear extremely small compared to the scale of the landmark, as the dust begins to settle the fully placed landmark stands majestically in its correct location while the surrounding environment becomes visible again through atmospheric depth haze, realistic dynamic shadows and ${v.timeOfDay} sunlight illuminate the structure with cinematic glow and soft volumetric light with subtle lens flare, photorealistic CGI VFX seamlessly integrated with real aerial footage, smooth cinematic motion captured at 60fps slow motion emphasizing the powerful landing moment, ultra detailed 8K textures visible on ${v.material} architecture and on the giant hand skin showing veins pores wrinkles and natural imperfections, atmospheric perspective enhances depth and scale, professional cinematic color grading with HDR10 dynamic range and photorealistic 8K UHD quality.`,
      imagePrompts: [
        {
          label: 'IMAGE — Empty Ground Location',
          prompt: `Ultra HD realistic 9:16 vertical aerial drone view of ${v.city} cityscape featuring ${v.area}, wide open empty ground clearly visible where the ${v.landmark} should stand — no structure present, flat terrain prepared for the landmark location. Surrounding urban and natural environment clearly visible. ${v.timeOfDay} cinematic sunlight casting long dramatic shadows across the empty landscape. Photorealistic, 8K UHD quality, professional cinematic color grading, HDR10 dynamic range.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO — Landmark Drop Impact (8 seconds)',
          prompt: `Ultra HD realistic 9:16 vertical video, 8 seconds duration, cinematic aerial drone view of ${v.city} cityscape featuring ${v.area} with wide open empty ground clearly visible where the ${v.landmark} should stand — no structure present at the beginning. From high above the sky a gigantic photorealistic human hand slowly descends into frame holding a highly detailed miniature model of the ${v.landmark} made of ${v.material}, the landmark model suspended between the fingers with intricate architectural details clearly visible. Dramatic scale contrast between the massive human hand and the miniature model. The hand moves downward toward the empty ground with precise cinematic motion and releases the miniature ${v.landmark} directly onto its exact location. Upon impact the structure lands firmly and visually expands into its full monumental scale. Massive dust clouds erupt outward from the base, debris particles scatter, sand and soil burst outward in circular shockwaves. Ground vibration spreads across the terrain while rocks and particles scatter outward. Tiny pedestrians visible nearby appear extremely small compared to the landmark scale. As dust settles the fully placed ${v.landmark} stands majestically while the surrounding ${v.area} becomes visible again through atmospheric depth haze. ${v.timeOfDay} sunlight illuminates the structure with cinematic glow, soft volumetric light, subtle lens flare. Photorealistic CGI VFX seamlessly integrated. Smooth 60fps slow motion emphasizing the powerful landing moment. Ultra detailed 8K textures on ${v.material} and on the giant hand skin showing veins, pores, wrinkles and natural imperfections. Professional cinematic color grading, HDR10 dynamic range.`,
        },
      ],
      notes: [
        `Generate the IMAGE first — use it as the starting frame for the video (shows the empty ground location).`,
        `Upload the IMAGE as the starting frame reference in Veo 3 before generating the video.`,
        `The video starts from the empty-ground state and ends with the landmark fully placed.`,
      ],
    }),
  },

  // ── 8. Rust Removal Restoration ───────────────────────────────────────────
  {
    id: 'rust-removal-restoration',
    title: 'Rust Removal Restoration',
    emoji: '🔧',
    category: 'Satisfying',
    platform: 'Veo 3',
    duration: 'image + video set',
    description: 'Heavily corroded antique object transformed through restoration — wire brush, chemical treatment, polish. Satisfying transformation reveal.',
    imageRequirements: [
      {
        id: 'rustReference',
        label: 'Rusted Object Reference',
        description: 'Upload a reference image of the specific rusted object or style you want. Used to keep the object consistent across all prompts.',
        required: false,
        usedFor: 'reference',
        referencedIn: ['IMAGE 2', 'IMAGE 3', 'VIDEO 1', 'VIDEO 2'],
      },
    ],
    variables: [
      {
        id: 'objectType',
        label: 'Object Type',
        type: 'text',
        default: 'antique ship compass',
        placeholder: 'e.g. Victorian padlock, WWII bayonet, maritime anchor chain, pocket watch',
      },
      {
        id: 'objectMaterial',
        label: 'Primary Metal',
        type: 'select',
        default: 'brass',
        options: ['brass', 'iron', 'carbon steel', 'copper', 'mixed iron and bronze'],
      },
      {
        id: 'era',
        label: 'Era / Origin',
        type: 'text',
        default: 'Victorian maritime era, 1880s',
        placeholder: 'e.g. WWII military surplus, Industrial Revolution, 1920s Art Deco',
      },
      {
        id: 'finalFinish',
        label: 'Restored Finish',
        type: 'select',
        default: 'polished mirror brass',
        options: ['polished mirror brass', 'brushed satin steel', 'deep patina copper', 'raw iron with protective coat', 'chrome-polished steel'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a complete restoration prompt set for a ${v.objectType} from the ${v.era}.

RESTORATION SUBJECT: ${v.objectType} — made of ${v.objectMaterial}, from the ${v.era}. Restored finish: ${v.finalFinish}.
SURFACE: Matte black surface (consistent across all prompts)
ENVIRONMENT: Choose the most fitting dramatic location for a ${v.objectType} from the ${v.era} (e.g. foggy coastal cliff, fog-covered ruins, dungeon gate, torch-lit stone corridor)

IMAGE 1 — Heavily Corroded ${v.objectType}: Ultra-realistic macro product photography of a heavily corroded ${v.objectType} from the ${v.era}. Made of ${v.objectMaterial} — thick rust covering all surfaces, deep pitting and corrosion texture, discoloration from deep orange to dark brown-black, original details of the ${v.objectType} barely visible beneath rust buildup. Matte black surface. Soft diffused overhead lighting revealing every corroded detail. Professional DSLR, 100mm macro lens, f/8, ISO 200. 9:16 vertical, 8K photorealistic.

IMAGE 2 — Fully Restored ${v.objectType}: Ultra-realistic macro product photography. The same ${v.objectType} from the ${v.era}, originally made of ${v.objectMaterial}, now fully restored to ${v.finalFinish} finish — every surface polished, original design details of the ${v.era} ${v.objectType} clearly revealed, manufacturing marks visible, ${v.objectMaterial} authentically restored to ${v.finalFinish}. Same matte black surface and lighting setup as IMAGE 1. Soft directional lighting creating beautiful reflections across the ${v.finalFinish} surface. 9:16 vertical, 8K photorealistic.

VIDEO 1 — Rust Removal (8 seconds): Macro close-up of the heavily corroded ${v.objectType} being restored. Starting frame: thick rust-covered ${v.objectMaterial} surface with deep pitting. Sequence: wire brush removing surface rust from the ${v.objectType} in fast strokes revealing raw ${v.objectMaterial} beneath, rust converter solution applied and bubbling as it chemically reacts with iron oxide on the ${v.objectType}, abrasive cloth polishing in circular motions, each pass revealing more of the ${v.objectMaterial} surface — progressive reveal from rust to clean ${v.objectMaterial}. ASMR sounds: metal bristle scrubbing, bubbling chemical reaction, cloth friction on ${v.objectMaterial}. No music. Camera stays locked in macro position. 9:16 vertical. 8 seconds.

VIDEO 2 — Final Polish Reveal (8 seconds): Macro close-up of the final polishing stage — bringing the ${v.objectType} to its ${v.finalFinish} finish. Soft polishing cloth moves in deliberate circular motions across the ${v.objectMaterial} surface — each pass reveals more of the ${v.finalFinish}, reflections building progressively. Original engraved details and craftsmanship of the ${v.era} ${v.objectType} catch the light as the ${v.finalFinish} surface is revealed. Final reveal: the entire ${v.objectType} in full ${v.finalFinish} — clean, brilliant, and premium. ASMR sounds: soft cloth friction, final metal ring as cloth is lifted away. Camera locked, macro position. 9:16 vertical. 8 seconds.

Output IMAGE PROMPT 1, IMAGE PROMPT 2, VIDEO PROMPT 1, VIDEO PROMPT 2 as single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE 1 — Heavily Corroded Object',
          prompt: `Ultra-realistic macro product photography of a heavily corroded ${v.objectType} from the ${v.era}. Made of ${v.objectMaterial} — thick rust covering all surfaces, deep pitting and corrosion texture, discoloration ranging from deep orange to dark brown-black, original engraving details barely visible beneath rust buildup. Object placed on a clean dark workshop surface. Soft diffused overhead lighting revealing every surface detail. Professional DSLR, 100mm macro lens, f/8, ISO 200. 9:16 vertical, 8K photorealistic.`,
        },
        {
          label: 'IMAGE 2 — Fully Restored Object',
          prompt: `Ultra-realistic macro product photography of a fully restored ${v.objectType} from the ${v.era}. Originally made of ${v.objectMaterial}, now restored to ${v.finalFinish} finish — every surface polished to perfection, original engraved details clearly revealed, manufacturing marks visible, material color and texture authentic to a professionally restored ${v.era} piece. Object placed on a clean dark workshop surface with a soft polishing cloth nearby. Soft directional lighting creating beautiful reflections across the ${v.finalFinish} surface. Professional DSLR, 100mm macro lens, f/8, ISO 200. 9:16 vertical, 8K photorealistic.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO 1 — Restoration Process (8 seconds)',
          prompt: `Macro close-up timelapse of a heavily corroded ${v.objectType} being restored. Starting frame: thick rust-covered ${v.objectMaterial} surface with deep pitting. Sequence of restoration actions at accelerated speed: wire brush removing surface rust in fast strokes revealing raw ${v.objectMaterial} beneath, rust converter solution applied and bubbling as it reacts with iron oxide, abrasive cloth polishing in circular motions, each pass revealing more of the ${v.objectMaterial} surface, progressive reveal from rust to clean ${v.objectMaterial}. ASMR sounds: metal bristle scrubbing, bubbling chemical reaction, cloth friction on ${v.objectMaterial}. No music. Camera stays locked in macro position. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 2 — Final Polish Reveal (8 seconds)',
          prompt: `Macro close-up of the final polishing stage of a ${v.objectType} being restored to ${v.finalFinish} finish. Starting frame: partially polished ${v.objectMaterial} surface showing transition from dull metal to gleaming finish. Soft polishing cloth moves in deliberate circular motions — each pass reveals more of the ${v.finalFinish} surface, reflections building progressively, original engraved details and markings catching the light as the surface is revealed. Final reveal: the entire ${v.objectType} in its fully restored ${v.finalFinish} state — clean, brilliant, and premium. Cloth held up and away from the finished object in the final frame. ASMR sounds: soft cloth friction, final metal ring as cloth is lifted. Camera locked, macro position. 9:16 vertical. 8 seconds.`,
        },
      ],
      notes: [
        `Generate IMAGE 1 first — use as starting frame for VIDEO 1.`,
        `Generate IMAGE 2 — use as ending frame reference for VIDEO 2.`,
        `If you have a reference photo of the real object, upload it alongside IMAGE 1 when generating the video.`,
        `Keep the same object design, proportions, and identifying features consistent across both images and both videos.`,
      ],
    }),
  },

  // ── 9. Fruit Faucet ───────────────────────────────────────────────────────
  {
    id: 'fruit-faucet',
    title: 'Fruit Faucet',
    emoji: '🍓',
    category: 'Satisfying',
    platform: 'Veo 3',
    duration: '8 seconds',
    description: 'Entire wall, basin and faucet constructed from a fruit. A soft feminine hand presses the handle and fresh juice flows into a clear glass.',
    imageRequirements: [],
    variables: [
      {
        id: 'fruit',
        label: 'Fruit',
        type: 'text',
        default: 'strawberry',
        placeholder: 'e.g. mango, pineapple, watermelon, kiwi, dragon fruit, pomegranate',
      },
      {
        id: 'liquidType',
        label: 'Liquid Type',
        type: 'select',
        default: 'fresh cold juice',
        options: ['fresh cold juice', 'thick creamy smoothie', 'nectar with pulp', 'syrup with seeds', 'sparkling juice'],
      },
      {
        id: 'lighting',
        label: 'Lighting Mood',
        type: 'select',
        default: 'warm cinematic studio lighting',
        options: ['warm cinematic studio lighting', 'bright clean commercial lighting', 'soft golden afternoon light', 'moody dark ambient with spot lighting'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate an IMAGE PROMPT and VIDEO PROMPT for a ${v.fruit} faucet scene.

SCENE SETUP — EVERYTHING is made from ${v.fruit}:
- Wall: entire wall constructed from textured ${v.fruit} surface — ${v.fruit} skin texture very visible and realistic, glossy and juicy
- Sink basin: also constructed entirely from ${v.fruit}
- Faucet body and handle: visually formed from the same ${v.fruit} texture
- Glass: a clear glass placed directly under the ${v.fruit} faucet spout
- Liquid: ${v.liquidType} from ${v.fruit} flows from the spout into the glass
- Hand: a soft feminine realistic human hand enters from the RIGHT side of frame, gently presses the ${v.fruit} faucet handle exactly like a normal faucet interaction
- Lighting: ${v.lighting}, ${v.fruit} textures glossy and fresh, liquid reflections visible
- Camera: stable front macro position at sink level — all four elements clearly visible in same frame: ${v.fruit} wall, ${v.fruit} faucet, hand pressing handle, glass receiving ${v.liquidType}

IMAGE PROMPT: 8K realistic ultra-detailed macro cinematic still. Entire wall constructed from textured ${v.fruit} surface — ${v.fruit} skin texture visible and realistic, glossy and juicy. Sink basin also constructed entirely from ${v.fruit}. Faucet body and handle visually formed from the same ${v.fruit} texture. Clear glass placed directly under the ${v.fruit} faucet spout, empty. Soft feminine realistic human hand enters from the right side of frame, positioned naturally just before pressing the ${v.fruit} faucet handle. ${v.lighting}, ${v.fruit} textures glossy and fresh. Stable front macro camera at sink level showing ${v.fruit} wall, ${v.fruit} faucet, hand, and glass all in the same frame. 9:16 vertical.

VIDEO PROMPT: 8K realistic ultra-detailed macro cinematic video. Stable front macro camera at sink level. Entire wall from textured ${v.fruit} surface, sink basin from same ${v.fruit}, faucet body and handle from same ${v.fruit} texture. Clear glass under the ${v.fruit} faucet spout. A soft feminine realistic human hand enters from the right side of frame and gently presses the ${v.fruit} faucet handle. ${v.liquidType} from ${v.fruit} immediately flows from the spout into the clear glass — satisfying ${v.liquidType} flow with realistic physics, bubbles, and splash. Glass fills progressively with ${v.liquidType}. ${v.fruit} reflections visible in glass and on ${v.fruit} surfaces. ${v.lighting}, glossy ${v.fruit} textures throughout. Camera locked in front macro position. 9:16 vertical. 8 seconds.

Output IMAGE PROMPT and VIDEO PROMPT as single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE — Fruit Faucet Scene',
          prompt: `8K realistic ultra-detailed macro cinematic still. Entire wall constructed from textured ${v.fruit} surface — skin texture very visible and realistic, glossy and juicy. Sink basin also constructed entirely from ${v.fruit}. Faucet body and handle visually formed from the same ${v.fruit} texture. A clean clear glass placed directly under the faucet spout, empty. A soft feminine realistic human hand enters from the right side of frame, slightly above the faucet handle, positioned naturally just before pressing. ${v.lighting}, fruit textures look glossy and fresh, liquid reflections visible. Stable front macro camera at sink level — clearly showing fruit wall, fruit faucet, hand, and glass all in the same frame. 9:16 vertical.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO — Juice Flow (8 seconds)',
          prompt: `8K realistic ultra-detailed macro cinematic video. Stable front macro camera at sink level facing the faucet. Entire wall constructed from textured ${v.fruit} surface, sink basin built from same ${v.fruit}, faucet body and handle formed from same ${v.fruit} texture. Clear glass placed under the faucet spout. A soft feminine realistic human hand enters from the right side of frame and gently presses the faucet handle exactly like a normal faucet interaction. ${v.liquidType} from ${v.fruit} immediately begins flowing from the faucet spout into the clear glass — satisfying liquid flow with realistic physics, bubbles, and splash in the glass. Glass fills progressively. ${v.fruit} juice reflections catch in the glass and on the ${v.fruit} surfaces. ${v.lighting}, glossy ${v.fruit} textures throughout. Camera remains locked in stable front macro position throughout. 9:16 vertical. 8 seconds.`,
        },
      ],
      notes: [
        `Generate the IMAGE first — use it as the starting frame for the video.`,
        `The IMAGE shows the scene before the hand presses; the video starts from the same frame and shows the juice flowing.`,
      ],
    }),
  },

  // ── 10. Transparent Skeletal Animal Documentary ───────────────────────────
  {
    id: 'skeletal-animal-documentary',
    title: 'Transparent Skeletal Animal',
    emoji: '🦁',
    category: 'Education',
    platform: 'Veo 3.1',
    duration: '8–10 scenes × 8 seconds',
    description: 'Transparent anatomical animal with glowing visible skeleton explains surprising scientific facts in a viral educational documentary style.',
    imageRequirements: [],
    variables: [
      {
        id: 'animalSpecies',
        label: 'Animal Species',
        type: 'text',
        default: 'Bengal Tiger',
        placeholder: 'e.g. Great White Shark, African Elephant, Bald Eagle, Komodo Dragon',
      },
      {
        id: 'scientificTopic',
        label: 'Scientific Topic / Fact',
        type: 'text',
        default: 'how a tiger\'s night vision works',
        placeholder: 'e.g. how sharks detect electricity, why elephants never forget, how eagles see UV light',
        helpText: 'The surprising biological fact the video will explain.',
      },
      {
        id: 'language',
        label: 'Narration Language',
        type: 'select',
        default: 'English',
        options: ['English', 'Hindi', 'Urdu'],
      },
      {
        id: 'voiceMode',
        label: 'Voice Mode',
        type: 'select',
        default: 'narration inside video prompt',
        options: ['narration inside video prompt', 'separate narration script'],
        helpText: '"Inside prompt" includes dialogue in Veo; "separate" generates the script apart from the video prompts.',
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a complete 8–10 scene Veo 3.1 cinematic documentary prompt set: transparent ${v.animalSpecies} explaining ${v.scientificTopic}.

ANIMAL CHARACTER: Transparent ${v.animalSpecies} — exact real species body proportions, transparent body with slightly milky translucent biological skin, internal skeleton clearly visible with ivory-white bones and subtle glow, visible eyes, correct species facial features. Pixar-quality anatomical visualization. Clean blue gradient laboratory background. Soft studio lighting, subtle rim light. Centered composition, full body visible, cinematic depth of field.

TOPIC: ${v.scientificTopic} — every scene must visually explain a specific stage of this biological mechanism IN the ${v.animalSpecies}. Make it curiosity-driven and viral.

LANGUAGE: All narration in ${v.language}.

VOICE MODE: ${v.voiceMode === 'narration inside video prompt' ? `Include voice narration INSIDE each video prompt (5–6 seconds, ${v.language})` : `Generate all image prompts first, then all video prompts, then a separate voice story script in ${v.language}`}.

MANDATORY 8–10 SCENE STRUCTURE:
Scene 1 — HOOK: ${v.animalSpecies} faces camera, performs species-specific behavior directly related to ${v.scientificTopic}. Anatomy illuminates related to ${v.scientificTopic}. Camera centered on full body.
Scene 2 — EXPLANATION: Specific anatomy related to ${v.scientificTopic} highlighted and animated — relevant organs or structures pulse, expand, or illuminate. Camera pushes in toward the relevant anatomical area of the ${v.animalSpecies}.
Scene 3 — DRAMATIC REVEAL: Most dramatic moment of ${v.scientificTopic} — maximum anatomical activity in the ${v.animalSpecies}, multiple systems illuminated simultaneously. Camera pulls back to show full body.
Scenes 4–8+: Continue explaining ${v.scientificTopic} progressively — each scene shows the next biological stage in the ${v.animalSpecies}. End on a curiosity-driving final frame.

IMAGE PROMPT FORMAT (12–18 elements): Pixar-quality anatomical visualization of a transparent ${v.animalSpecies} — exact body proportions, translucent biological skin, internal skeleton glowing ivory-white, [scene-specific pose or anatomy relevant to ${v.scientificTopic}]. Clean blue gradient laboratory background, soft studio lighting, subtle rim light, centered composition, full body visible, cinematic depth of field, ultra detailed anatomical clarity. 9:16 vertical.

VIDEO PROMPT FORMAT (6–8 elements): Pixar-quality anatomical visualization of a transparent ${v.animalSpecies}, exact body proportions, translucent skin, ivory-white glowing skeleton. [Scene-specific motion showing ${v.scientificTopic}]. [Anatomy illuminates, activates, or responds related to ${v.scientificTopic}]. [Camera movement]. Clean blue gradient laboratory background, soft studio lighting, subtle rim light.${v.voiceMode === 'narration inside video prompt' ? ` Voice narration in ${v.language} (5–6 seconds): "[narration explaining this stage of ${v.scientificTopic} in the ${v.animalSpecies}]"` : ''} Single continuous shot, no text overlay. 9:16 vertical. 8 seconds.

OUTPUT ORDER: All IMAGE PROMPTS first (IMAGE 1 through IMAGE 8–10), then all VIDEO PROMPTS (VIDEO 1 through VIDEO 8–10)${v.voiceMode === 'separate narration script' ? `, then VOICE STORY SCRIPT in ${v.language} (one narration line per scene)` : ''}.

Format all prompts as single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE — Character Reference (Transparent Skeleton)',
          prompt: `Pixar-quality anatomical visualization of a transparent ${v.animalSpecies} — exact real species body proportions and correct anatomy, slightly milky translucent biological skin, internal skeleton clearly visible with ivory-white bones and subtle glow, visible eyes, correct species facial features. Centered composition, full body visible, clean blue gradient laboratory background, soft studio lighting from above, subtle rim light, soft ground shadow. Cinematic depth of field, ultra detailed anatomical clarity. 9:16 vertical.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO 1 — Hook Scene (0:00–0:08)',
          prompt: `Pixar-quality anatomical visualization of a transparent ${v.animalSpecies} — exact body proportions, translucent biological skin, internal skeleton glowing ivory-white, alive and biological. Clean blue gradient laboratory background, soft studio lighting, subtle rim light. The ${v.animalSpecies} faces camera, performs a natural species behavior relevant to ${v.scientificTopic} — eyes widen, specific anatomy illuminates or activates related to the topic. Camera centered, full body visible, cinematic depth of field.${v.voiceMode === 'narration inside video prompt' ? ` Voice narration (${v.language}, 5–6 seconds): "Did you know the ${v.animalSpecies} can ${v.scientificTopic}? Here's what's actually happening inside."` : ''} Single continuous shot, no cuts, no text overlay. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 2 — Explanation Scene (0:08–0:16)',
          prompt: `Pixar-quality anatomical visualization of a transparent ${v.animalSpecies} — same design as character reference, translucent skin, ivory-white glowing skeleton. The specific anatomy related to ${v.scientificTopic} is highlighted and animated — relevant organs or structures pulse, expand, or illuminate to show the biological mechanism in action. Camera pushes in slowly toward the relevant anatomical area. Clean blue gradient laboratory background, soft studio lighting.${v.voiceMode === 'narration inside video prompt' ? ` Voice narration (${v.language}, 5–6 seconds): "Inside the ${v.animalSpecies}, this specialized structure works by..."` : ''} Single continuous shot, no text overlay. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 3 — Mind-Blowing Fact (0:16–0:24)',
          prompt: `Pixar-quality anatomical visualization of the transparent ${v.animalSpecies} — same consistent design. The most dramatic moment of ${v.scientificTopic} is visualized — maximum anatomical activity, multiple systems illuminated simultaneously, the biological mechanism at peak operation. Camera pulls back slowly to show full body as all relevant systems glow together in synchronized display. Clean blue gradient laboratory background.${v.voiceMode === 'narration inside video prompt' ? ` Voice narration (${v.language}, 5–6 seconds): "The result? The ${v.animalSpecies} can... — a capability that still baffles scientists today."` : ''} Single continuous shot, no text overlay. 9:16 vertical. 8 seconds.`,
        },
        ...(v.voiceMode === 'separate narration script' ? [{
          label: '📝 NARRATION SCRIPT (separate)',
          prompt: `[${v.language} narration script for ${v.scientificTopic} in a ${v.animalSpecies}]\n\nHook: Open with a powerful curiosity-driving question about ${v.scientificTopic}.\n\nCuriosity paragraph: Set up what viewers think they know — and hint that it's wrong.\n\nExplanation paragraph: Walk through the biological mechanism in simple, friend-explaining-to-friend language. Zero jargon.\n\nSurprise fact: The most unexpected detail about how ${v.animalSpecies} ${v.scientificTopic}.\n\nMind-blowing ending: Close with a statement of awe that reframes the entire video. Total word count: 60–80 words.`,
        }] : []),
      ],
      notes: [
        `Generate the CHARACTER REFERENCE IMAGE first — upload it as a reference image in Veo 3.1 for all video clips.`,
        `The same transparent ${v.animalSpecies} design must be used consistently in every scene.`,
        `Use the previous clip's ending frame as the starting frame for the next clip.`,
      ],
    }),
  },

  // ── 11. Backyard Animal Pond Timelapse ────────────────────────────────────
  {
    id: 'backyard-pond-timelapse',
    title: 'Backyard Pond Build Timelapse',
    emoji: '🏗️',
    category: 'Construction',
    platform: 'Veo 3',
    duration: '13 images + 12 video clips',
    description: 'Aerial timelapse of two workers building an animal-shaped decorative pond from empty lawn to finished water feature with fish.',
    imageRequirements: [],
    variables: [
      {
        id: 'pondShape',
        label: 'Pond Shape',
        type: 'text',
        default: 'Turtle',
        placeholder: 'e.g. Butterfly, Frog, Dolphin, Duck, Teddy Bear, Starfish',
        helpText: 'The animal or recognizable shape the pond will form when viewed from above.',
      },
      {
        id: 'backyardStyle',
        label: 'Backyard Style',
        type: 'select',
        default: 'manicured suburban lawn with classic wooden fence, neighboring homes in background',
        options: [
          'manicured suburban lawn with classic wooden fence, neighboring homes in background',
          'open farmland with aged timber fencing and wide countryside horizon',
          'coastal backyard with whitewashed fencing and ocean visible in distance',
          'forested mountain retreat with heavy timber perimeter and dense pine canopy beyond',
          'arid desert estate with weathered adobe walls under open sky',
        ],
      },
      {
        id: 'fishType',
        label: 'Fish Type',
        type: 'select',
        default: 'colorful koi fish',
        options: ['colorful koi fish', 'bright goldfish', 'tropical fish mix', 'small colorful pond fish'],
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a complete 13-image + 12-video timelapse construction sequence for a ${v.pondShape}-shaped decorative pond.

CONSTRUCTION SUBJECT: ${v.pondShape}-shaped decorative pond built in ${v.backyardStyle}. Fish: ${v.fishType}. The ${v.pondShape} shape must be clearly recognizable from aerial view in every shot.

CAMERA: Fixed 90-degree true overhead aerial, height 12–15 feet, 18–22mm drone lens. Shows ${v.pondShape} pond centered in lawn, ${v.backyardStyle}, garden plants, patio area. FULLY STATIONARY — no panning, rotation, zoom. EXCEPTION: Only the final VIDEO 12 may include one slow cinematic zoom.

WORKERS: Exactly two workers. Yellow construction helmets, orange reflective safety vests, blue denim work pants, brown construction boots, work gloves. All timelapse videos show workers in fast accelerated motion — never idle. Sun shadow shifts across lawn indicating time passage.

EXCAVATION: ${v.pondShape}-shaped excavation minimum 1.5 feet deep, maximum 2 feet. Deep carved soil walls with visible soil layers, clean shaped ${v.pondShape} edges.

13 IMAGE STAGES (all locked aerial, no camera movement):
1 — Natural ${v.backyardStyle} lawn untouched, workers at center
2 — Workers marking ${v.pondShape} shape outline with white paint
3 — Workers digging ${v.pondShape} excavation
4 — Full ${v.pondShape} excavation completed (1.5–2 feet deep)
5 — Pipe system installed inside ${v.pondShape} excavation
6 — White waterproof sheet lining the ${v.pondShape}
7 — Black pond liner inside ${v.pondShape}
8 — Stone and pebble flooring laid inside ${v.pondShape}
9 — Water pump installed in ${v.pondShape}
10 — Water filling the ${v.pondShape} pond
11 — Aquatic plants and lily pads added to ${v.pondShape} pond
12 — ${v.fishType} released into the ${v.pondShape} pond
13 — Finished ${v.pondShape} pond, night scene, warm amber decorative lighting, ${v.fishType} visible swimming

12 VIDEO STAGES (8 seconds each, locked aerial, accelerated timelapse):
Videos 1–12 follow the same stage order as images. Final VIDEO 12: night scene, slow cinematic zoom-in as the ONLY camera movement in the entire sequence, warm decorative LED lighting illuminating the finished ${v.pondShape} pond, ${v.fishType} catching the light, functioning water feature.

Output all 13 IMAGE PROMPTS first, then all 12 VIDEO PROMPTS. Single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE 1 — Untouched Lawn (Starting Frame)',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. Pristine green lawn fills the frame with no marks or excavation. Two workers stand at the center — one holding a white marking canister, facing downward. Wooden fence boundary visible, house behind fence, garden plants, small patio area, garden hose on grass. Clear midday light, hard shadows. Camera fully locked, no movement. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 2 — Shape Outline Marked',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. Two workers stand inside a freshly marked ${v.pondShape} outline on the grass — bright white spray paint clearly defines the full ${v.pondShape} boundary. The shape is geometrically clean and centered in the lawn. Workers hold marking canisters. No digging yet. Clear midday light, hard shadows. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 3 — Excavation Begins',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. Two workers inside the ${v.pondShape} outline — early-stage digging in progress. Shallow pit visible, maybe 20cm deep. Loose dark soil piled neatly just outside the ${v.pondShape} boundary. Workers hold spades and pickaxes. White outline still partially visible on the unexcavated edges. Clear afternoon light. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 4 — Full Excavation Completed',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. A perfectly shaped ${v.pondShape} pit is fully excavated — 1.5 to 2 feet deep, clean vertical earthen walls showing visible soil stratification layers, flat base. Large mounds of excavated soil stacked outside the pit. Two workers stand inside the pit, their heads just below ground level. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 5 — Pipe System Installed',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. Inside the ${v.pondShape}-shaped excavation: grey PVC pipe network laid along the base and walls — inlet and outlet pipes visible, connections sealed with fittings. Workers crouching inside the pit adjusting pipe positions. Bare earthen walls, no liner yet. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 6 — White Waterproof Sheet Lining',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. The entire ${v.pondShape}-shaped excavation is now lined with a white waterproof geotextile membrane — draped over the walls and base, pipe cutouts visible. Workers smooth out the white fabric folds from inside. Clean bright white lining fills the ${v.pondShape} pit. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 7 — Black Pond Liner',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. The ${v.pondShape}-shaped pit is now lined with a thick black EPDM pond liner — deep matte black surface draped smoothly over the walls and base, overlapping the white geotextile beneath. Workers press and fold the liner into the corners. Clean black ${v.pondShape} interior visible. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 8 — Stone and Pebble Floor',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. Inside the ${v.pondShape} pit: smooth river pebbles and flat stones cover the entire base of the black liner in a natural mosaic arrangement — grey, tan, and white stones, varied sizes. Workers arrange final stones. Walls still showing black liner. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 9 — Water Pump Installed',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. Inside the ${v.pondShape} pond: a submersible water pump sits centrally on the stone floor, connected to a black flexible pipe that runs up and over the pond edge. Electrical cable exits the pond toward a weatherproof socket. Workers check connections. No water yet. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 10 — Water Filling',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. Garden hose pouring water into the ${v.pondShape}-shaped pond — water level about half full. Clear water reveals the stone floor and pump beneath. Black liner walls visible above the water line. Workers monitor the fill. Sky reflects softly in the water surface. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 11 — Aquatic Plants Added',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. The ${v.pondShape} pond is filled to the brim with clear water. Aquatic plants and lily pads are placed along the edges and center — green lily pads float on the surface, emergent plants at the margins. Water feature fountain jet active, small ripple pattern visible. Workers add final plants. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 12 — Fish Released',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. Workers tip a bucket of ${v.fishType} into the completed ${v.pondShape} pond — fish disperse into the clear water, their colors and shapes visible from above. Lily pads and plants frame the pond. Water surface slightly disturbed from the release. Workers stand at the pond edge watching. Camera fully locked. 9:16 vertical.`,
        },
        {
          label: 'IMAGE 13 — Finished Pond (Final Frame)',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.backyardStyle}. A completed premium decorative ${v.pondShape}-shaped pond centered in the lawn — the shape clearly recognizable from above. Water surface reflects the sky, ${v.fishType} visible swimming inside. Aquatic plants, lily pads, and water feature jets visible. Surrounding lawn pristine and fully restored. Warm decorative lighting around the pond edges catches in the water. Night scene — warm amber pond lighting creates a beautiful glow across the lawn. Camera locked. 9:16 vertical.`,
        },
      ],
      videoPrompts: [
        {
          label: `VIDEO 1 — ${v.pondShape} Shape Marking`,
          prompt: `Time-lapse format. ${v.backyardStyle}. True 90-degree locked aerial camera. Worker moves rapidly around the full perimeter of a large ${v.pondShape} outline, spraying white marking paint onto the grass in accelerated bursts. Motion blur on worker's arm and canister. Sun shadow shifts across the lawn surface indicating real-time passage. The ${v.pondShape} shape closes precisely with no gap or overlap, geometrically clean and centered. End frame: complete white ${v.pondShape} boundary marked on the grass, worker standing just outside the line. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 2 — Excavation Begins',
          prompt: `Time-lapse format. Locked aerial view. Two workers begin digging inside the ${v.pondShape} outline at fast-forward speed — spades and pickaxes striking the earth in rapid alternating motion. Shallow pit forms progressively, dark excavated soil piling up just outside the ${v.pondShape} boundary. Sun shadow shifts across the lawn. Workers' movements blurred from accelerated pace. End frame: shallow pit roughly 30cm deep, white outline still partially visible. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 3 — Midway Excavation',
          prompt: `Time-lapse format. Locked aerial view. Both workers continue digging inside the growing ${v.pondShape} pit at fast-forward pace — pit now 60–80cm deep, soil mounds outside growing steadily larger. Workers disappear into the pit and re-emerge repeatedly, tossing soil upward. Pickaxe and shovel alternating with motion blur. Sun position shifts substantially across the frame. The ${v.pondShape} shape clearly defined from above as a deep growing void. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 4 — Deep Excavation Continues',
          prompt: `Time-lapse format. Locked aerial view. Workers now mostly inside the ${v.pondShape} pit — only their heads, arms and tool handles visible above the rim at accelerated speed. Soil removed via rope bucket system — one worker digs below while the other hauls soil out in rapid succession. Large soil mounds now substantial. ${v.pondShape} shape clearly a deep pit from above. Sun moves noticeably across the overhead frame indicating hours of elapsed work. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 5 — Excavation Finishing',
          prompt: `Time-lapse format. Locked aerial view. Workers refine and level the ${v.pondShape} pit walls and base at accelerated speed — scraping, smoothing, and shaping the earthen walls with flat spades. Clean ${v.pondShape} edges being precisely defined, corners shaped. Loose soil removed from base to reveal a clean flat floor. The pit's ${v.pondShape} geometry becomes crisply defined from above. Soil mounds now complete and neatly stacked. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 6 — Deep Excavation Complete',
          prompt: `Time-lapse format. Locked aerial view. Both workers descend via rope ladder repeatedly in accelerated bursts, doing final checks inside the ${v.pondShape}-shaped excavation. Earth removal fully complete — soil volume outside the ${v.pondShape} boundary in stacked mounds. Workers use tools to smooth the base at rapid pace. Sun position shifts across the overhead frame indicating hours of elapsed work. ${v.pondShape} shape clearly visible as a deep pit — clean earthen walls showing soil stratification layers, flat base, minimum 1.5 metres deep. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 7 — Pipe System Installation',
          prompt: `Time-lapse format. Locked aerial view. Two workers rapidly lay grey PVC pipe sections inside the ${v.pondShape} excavation — connecting inlet and outlet sections, sealing joints. Pipe runs along the base and up the walls in accelerated bursts. Workers crouch and stand repeatedly, tools moving fast. End frame: complete pipe network installed inside the bare earth ${v.pondShape} pit, ready for lining. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 8 — Liner Installation',
          prompt: `Time-lapse format. Locked aerial view. Workers rapidly unroll and drape white geotextile fabric into the ${v.pondShape} pit — smoothing folds against the earth walls and base at fast-forward speed. Then black EPDM pond liner unfurls over the white layer, workers pressing it into corners and trimming excess at the rim. End frame: fully lined ${v.pondShape} pit — black interior ready for stone floor. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 9 — Stone Floor Laying',
          prompt: `Time-lapse format. Locked aerial view. Workers rapidly place river pebbles and flat stones across the black liner base of the ${v.pondShape} pond — pouring, spreading and arranging at accelerated speed. Stones fill from the center outward in natural mosaic patterns. Workers reposition stones rapidly for even coverage. Water pump placed centrally near the end of the sequence. End frame: complete stone floor covering the entire pond base, pump installed. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 10 — Water Filling',
          prompt: `Time-lapse format. Locked aerial view. Garden hose runs water into the completed ${v.pondShape}-shaped pond — water level rises progressively at accelerated speed, filling from the center outward. Black pond liner and stone floor visible through the clear water as it fills. Workers monitor and adjust hose position at rapid pace. Sky reflects progressively in the growing water surface. End frame: pond filled to the brim, water surface flat and clear. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 11 — Aquatic Plants and Fish Added',
          prompt: `Time-lapse format. Locked aerial view. Workers rapidly add aquatic plants, lily pads, and decorative stones around the filled ${v.pondShape} pond at fast-forward speed — potted plants placed at margins, lily pads floated on the water surface, submerged plants positioned with long tools. Water fountain jet activated, sending ripple patterns across the surface. End frame: complete planted pond, water feature active, lily pads and plants in final arrangement. 9:16 vertical, 8 seconds.`,
        },
        {
          label: 'VIDEO 12 — Fish Release & Final Night Scene',
          prompt: `Time-lapse format transitioning to a cinematic night scene. Aerial locked camera. Workers tip a bucket of ${v.fishType} into the completed pond — fish disperse immediately into the clear water, visible from above. Water plants and lily pads sway. Then slow smooth cinematic zoom-in begins — the only camera movement in the entire sequence — descending toward the finished ${v.pondShape} pond at night. Warm decorative LED lighting illuminates the pond edges and water surface, ${v.fishType} catch the light as they swim, water fountain jets active. Final frame: the completed illuminated ${v.pondShape} pond close up, perfect and glowing. 9:16 vertical, 8 seconds.`,
        },
      ],
      notes: [
        `Generate IMAGE 1 first — upload as starting frame for VIDEO 1.`,
        `Generate IMAGE 13 — use as ending frame reference for VIDEO 12.`,
        `For each intermediate video, generate the corresponding stage image (scenes 2–12) and use as starting/ending frame pairs.`,
        `The ${v.pondShape} shape must be clearly recognizable from the aerial perspective in all clips.`,
        `Only the final video (VIDEO 12) is allowed any camera movement — all others stay fully locked.`,
      ],
    }),
  },

  // ── 12. Underwater Discovery ──────────────────────────────────────────────
  {
    id: 'underwater-discovery',
    title: 'Underwater Discovery',
    emoji: '🤿',
    category: 'Mystery',
    platform: 'Veo 3',
    duration: '8 seconds',
    description: 'Handheld POV underwater. Single continuous shot. Immediate visual shock hook in the first 3 seconds. No music, no color grade — feels like real field footage.',
    imageRequirements: [],
    variables: [
      {
        id: 'hookType',
        label: 'Hook Type',
        type: 'select',
        default: 'TREASURE REVEAL',
        options: ['TREASURE REVEAL', 'SCALE SHOCK', 'WRONG DETAIL', 'PREDATOR CLOSE', 'ATTACK', 'DISCOVERY'],
        helpText: 'The type of immediate visual shock in the first 3 seconds.',
      },
      {
        id: 'setting',
        label: 'Underwater Setting',
        type: 'text',
        default: 'interior of a Spanish Galleon wreck at 40 metres depth',
        placeholder: 'e.g. ocean trench wall, WWII submarine, ancient sunken temple, dark reef cave',
      },
      {
        id: 'mainDiscovery',
        label: 'Main Discovery / Encounter',
        type: 'text',
        default: 'a cabin floor entirely covered in gold coins two inches deep',
        placeholder: 'e.g. giant moray eel at zero distance, perfectly preserved WWII pilot in cockpit, wooden door set in solid rock face',
      },
      {
        id: 'creatureOrElement',
        label: 'Secondary Creature or Element',
        type: 'text',
        default: 'a human spine arranged in a perfect line under the coins',
        placeholder: 'e.g. charging barracuda, wolf eel ambush, impossible warm light source',
        helpText: 'The thing that makes this unforgettable — twist, attack or impossible detail.',
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate one Veo 3.1 underwater documentary prompt for this specific dive scene.

DIVE SCENE:
- Hook type: [${v.hookType}]
- Setting: ${v.setting}
- Main discovery: ${v.mainDiscovery}
- Twist / encounter: ${v.creatureOrElement}

STRICT RULES:
- Handheld action camera POV footage only
- One single continuous shot — no cuts, no edits, no filters, no color grading, no stabilization, zero post-production
- Natural diegetic audio only: regulator breathing, water ambience, object contact sounds. Absolutely no music.
- Single handheld torch beam as only light source (unless naturally lit by ${v.setting} conditions)
- Camera movement physically real — slight shake, bubbles passing lens, physical push forward

HOOK [0–3 seconds]: [${v.hookType}] — ${v.mainDiscovery} is immediately visible as the camera enters frame, zero context needed, makes stopping the video psychologically difficult.

SCENE [3–6 seconds]: Camera pushes forward into ${v.setting} — torch beam sweeping methodically, ${v.mainDiscovery} revealed in full detail as camera advances, tension builds progressively.

ENCOUNTER [6–8 seconds]: ${v.creatureOrElement} — changes everything the viewer thought they understood about the scene. Breathing pattern changes explicitly in the audio.

AUDIO: Regulator breathing rhythm throughout entire shot, water pressure ambience, ${v.setting} specific ambient sounds, ${v.creatureOrElement.toLowerCase().includes('creature') || v.creatureOrElement.toLowerCase().includes('eel') || v.creatureOrElement.toLowerCase().includes('shark') ? 'fast water displacement as creature moves, breathing accelerates sharply at encounter' : 'breathing slows significantly as diver processes the discovery'}. No music. No score. No sound design.

VISUAL: Single torch beam from right hand, water color and visibility depth-appropriate for ${v.setting}. Zero post-production.

Write the complete prompt as a single continuous line in this format: [TITLE] / Handheld action camera POV, one single continuous shot, no cuts, no edits, no filters, no color grading, no stabilization, zero post-production, authentic underwater documentary feel. HOOK [0–3s]: [content]. SCENE: [content]. DISCOVERY/ENCOUNTER: [content]. AUDIO: [content]. VISUAL NOTE: [content]. Single continuous handheld shot. Zero post-production.

Generate immediately.`,
      imagePrompts: [],
      videoPrompts: [
        {
          label: 'VIDEO — Underwater Discovery (8 seconds)',
          prompt: `Handheld action camera POV. One single continuous shot. No cuts. No edits. No filters. No color grading. No stabilization. No post-production of any kind. Authentic underwater documentary feel. HOOK [0-3s]: [${v.hookType}] — ${v.mainDiscovery} is immediately visible as the camera enters frame, requiring zero context to understand the impact — makes stopping the video psychologically difficult. SCENE: Camera pushes forward slowly into the ${v.setting} — single handheld torch beam as the only light source, slight camera shake and bubbles passing the lens, regulator breathing audible throughout. The environment builds progressively — ${v.mainDiscovery} revealed in full detail as camera advances, torch sweeping methodically. ENCOUNTER: ${v.creatureOrElement} — changes everything the viewer thought they understood about the scene. Breathing pattern changes explicitly in the audio. AUDIO: Veo generate — regulator breathing rhythm throughout, water pressure ambience, torch sounds, specific object contact sounds where relevant, ${v.creatureOrElement.toLowerCase().includes('creature') || v.creatureOrElement.toLowerCase().includes('eel') || v.creatureOrElement.toLowerCase().includes('shark') ? 'fast water displacement as creature moves, breathing accelerates sharply' : 'breathing slows significantly as diver processes the discovery'}. No music. No score. Only ambient sound. VISUAL NOTE: Single torch beam from right hand, water color and visibility appropriate for ${v.setting} depth and conditions. Single continuous handheld shot. Zero post-production.`,
        },
      ],
      notes: [
        `No starting or ending frame images are required for this prompt — the handheld POV style means continuity comes from Veo's generation.`,
        `Hook must land in the first 3 seconds with zero context needed.`,
        `Generate multiple variations using different hook types to build a content series.`,
      ],
    }),
  },

  // ── 13. Decomposition Time-Lapse ─────────────────────────────────────────
  {
    id: 'decomposition-timelapse',
    title: 'Decomposition Time-Lapse',
    emoji: '☠️',
    category: 'Education',
    platform: 'Veo 3',
    duration: '4 images + 3 videos, 9:16',
    description: 'Scientific specimen documentation — small animal from fresh to full skeleton via beetle decomposition. Locked camera, lab setting.',
    imageRequirements: [
      {
        id: 'image1Reference',
        label: 'IMAGE 1 Reference',
        description: 'After generating IMAGE 1, upload it here. It will be referenced in the IMAGE 2, IMAGE 3, IMAGE 4 and all 3 video prompts to maintain exact size and position.',
        required: true,
        usedFor: 'reference',
        referencedIn: ['IMAGE 2', 'IMAGE 3', 'IMAGE 4', 'VIDEO 1', 'VIDEO 2', 'VIDEO 3'],
      },
    ],
    variables: [
      {
        id: 'animalSubject',
        label: 'Animal Subject',
        type: 'text',
        default: 'frog',
        placeholder: 'e.g. gecko, small mouse, beetle, goldfish, lizard, small snake',
        helpText: 'Choose a small animal appropriate for scientific documentation.',
      },
      {
        id: 'orientation',
        label: 'Specimen Orientation',
        type: 'select',
        default: 'dorsal side up (back facing camera)',
        options: ['dorsal side up (back facing camera)', 'ventral side up (belly facing camera)', 'lateral view (side facing camera)'],
      },
      {
        id: 'animalDescription',
        label: 'Specific Anatomy Notes',
        type: 'text',
        default: 'broad triangular head, large prominent round eyes, four limbs with spread toe pads, olive-green to dark brown-green dorsal coloration',
        placeholder: 'Key anatomy visible from the chosen orientation...',
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate 4 image prompts and 3 video prompts for a scientific specimen decomposition documentation of a ${v.animalSubject}.

SPECIMEN: ${v.animalSubject}, ${v.orientation}${v.animalDescription ? '. Key visible anatomy: ' + v.animalDescription : ''}.

CRITICAL RULES (cannot be overridden):
- The ${v.animalSubject} body size and scale NEVER changes across all 4 images and 3 videos
- The ${v.animalSubject} is always 100% dead, static, zero reaction, pinned flat in position
- All movement belongs EXCLUSIVELY to insects (beetles and larvae)
- Camera always locked top-down 90 degrees, flat neutral laboratory lighting
- No audio in any video. All prompts as single continuous lines.

IMAGE 1 — Fresh Dead Specimen: Ultra-realistic scientific specimen documentation photograph of a dead ${v.animalSubject} pinned flat inside a clean white plastic laboratory specimen tray, ${v.orientation}${v.animalDescription ? ', ' + v.animalDescription : ''}. Perfect top-down 90-degree overhead camera. ${v.animalSubject} body secured with thin stainless steel entomology pins through limb joints and body sides. Absolutely ZERO insects anywhere on body or tray. White tray surface completely clean. Flat neutral overhead laboratory lighting. Professional DSLR, 50mm macro lens, f/8, ISO 200. 9:16 vertical. Negative: no insects, no beetles, no larvae, no cartoon, no CGI, no blurry, no dramatic lighting.

IMAGE 2 — Early Decomposition (upload IMAGE 1 as reference): Use the uploaded reference image as the base. The dead ${v.animalSubject} body must be exactly the same size, exactly the same proportions, exactly the same scale as the reference image. Do not make the body larger or smaller in any way. Dead ${v.animalSubject} pinned static in same position, ${v.orientation}. Skin color shifting and discoloring, eyes sunken and cloudy. Very large number of black beetles densely covering the entire ${v.animalSubject} body surface and scattered across the tray. Minor feeding damage at face, eye sockets, and joint areas. Larvae clusters at damage areas. Dark fluid stains on tray. 9:16 vertical. Negative: no size change, no living appearance.

IMAGE 3 — Mid Decomposition (upload IMAGE 1 as reference): Use the uploaded reference image as the base. Same ${v.animalSubject} size, same proportions, same scale. Dead ${v.animalSubject} pinned static, ${v.orientation}. Large portions of ${v.animalSubject} flesh consumed — bones clearly exposed. Remaining skin darkened to brown-black. Beetles ONLY on remaining flesh areas, completely absent from clean bones. Heavy dark biological staining, thick frass, shed beetle casings across tray. 9:16 vertical. Negative: no size change, no insects on bones.

IMAGE 4 — Full Skeleton (upload IMAGE 1 as reference): Use the uploaded reference image as the base. The ${v.animalSubject} skeleton must be exactly the same size, exactly the same proportions, exactly the same total dimensions as the reference image body. Every bone must sit in the exact same position as reference. Zero soft tissue anywhere on the ${v.animalSubject} skeleton. All ${v.animalSubject} bones clean dry ivory-white. Zero insects on skeleton — only 4–6 dead beetles stationary on tray away from bones. Tray permanently heavily stained, thick frass, empty beetle casings. 9:16 vertical. Negative: no soft tissue, no skin, no flesh, no insects on bones.

VIDEO 1 (IMAGE 1 → IMAGE 2): First frame must exactly match uploaded IMAGE 1, last frame must exactly match uploaded IMAGE 2. Maintain exact ${v.animalSubject} body size, exact position, exact tray, exact camera angle throughout. ${v.animalSubject} completely dead, zero movement, zero reaction, pinned static. Skin slowly shifting and discoloring. Black beetles entering from tray edges, multiplying rapidly, spreading across tray and onto dead ${v.animalSubject} body. Larvae appearing at face and joint areas. No audio. Camera locked top-down. 9:16 vertical.

VIDEO 2 (IMAGE 2 → IMAGE 3): First frame must exactly match uploaded IMAGE 2, last frame must exactly match uploaded IMAGE 3. Exact ${v.animalSubject} body size, position, tray, camera angle maintained. ${v.animalSubject} completely dead, zero movement. Black beetles massively covering entire ${v.animalSubject} body, actively consuming flesh — ${v.animalSubject} bones slowly revealed as beetles consume tissue. Beetles only present on flesh, completely absent from clean bones. No audio. Camera locked. 9:16 vertical.

VIDEO 3 (IMAGE 3 → IMAGE 4): First frame must exactly match uploaded IMAGE 3, last frame must exactly match uploaded IMAGE 4. Exact ${v.animalSubject} body size, position, tray, camera angle maintained. ${v.animalSubject} completely dead, zero movement. Beetle population slowly decreasing and dispersing — clean dry ivory-white ${v.animalSubject} bones progressively revealed as beetles depart. Dead beetles and empty casings remaining stationary on the heavily stained tray. No audio. Camera locked. 9:16 vertical.

Output all 4 IMAGE PROMPTS first, then all 3 VIDEO PROMPTS. Single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE 1 — Fresh Specimen (Generate first, then upload as reference)',
          prompt: `Ultra-realistic scientific specimen documentation photograph of a dead ${v.animalSubject} pinned flat and completely static inside a clean white plastic laboratory specimen tray, ${v.orientation}, ${v.animalDescription}. Perfect top-down 90-degree overhead camera angle, specimen centered in frame. Body secured with multiple thin stainless steel entomology pins through limb joints and body sides holding it flat. Absolutely zero insects anywhere on body or tray. White tray surface completely clean. Flat neutral overhead laboratory lighting, no shadows. Professional DSLR, 50mm macro lens, f/8, ISO 200. Aspect ratio 9:16 vertical. Negative: no insects, no beetles, no larvae, no cartoon, no CGI, no blurry, no dramatic lighting, no living appearance.`,
        },
        {
          label: 'IMAGE 2 — Early Decomposition (Upload IMAGE 1 as reference)',
          prompt: `Use the uploaded reference image as the base. The dead ${v.animalSubject} body must be exactly the same size, exactly the same proportions, exactly the same scale as the reference image. Do not make the body larger or smaller in any way. Ultra-realistic scientific specimen documentation photograph, dead static pinned ${v.animalSubject}, ${v.orientation}, white specimen tray, top-down 90-degree angle, early decomposition stage. Skin color shifted and discoloring, eyes sunken and cloudy. Very large number of black beetles densely covering the entire body surface and scattered densely across the tray. Minor feeding damage at face, eye sockets, and joint areas with small exposed raw patches. Thick larvae clusters at damage areas. Dark fluid stains forming on tray surface. Flat neutral lab lighting. Professional DSLR, 50mm macro, f/8, ISO 200. Aspect ratio 9:16 vertical. Negative: no size change, no living appearance, no cartoon, no CGI.`,
        },
        {
          label: 'IMAGE 3 — Mid Decomposition (Upload IMAGE 1 as reference)',
          prompt: `Use the uploaded reference image as the base. The dead ${v.animalSubject} body must be exactly the same size, exactly the same proportions, exactly the same scale as the reference image. Do not make the body larger or smaller in any way. Ultra-realistic scientific specimen documentation photograph, dead static pinned ${v.animalSubject}, ${v.orientation}, white specimen tray, top-down 90-degree angle, mid decomposition stage. Large portions of flesh consumed and gone — bones clearly exposed and visible in consumed areas. Remaining skin darkened to brown and black, desiccated. Black beetles densely clustered exclusively on remaining flesh areas only, completely absent from clean bone areas. Dense larvae at tissue and bone boundaries. Heavy dark biological staining, thick frass, shed beetle casings covering tray. Professional DSLR, 50mm macro, f/8, ISO 200. Aspect ratio 9:16 vertical. Negative: no size change, no insects on bones.`,
        },
        {
          label: 'IMAGE 4 — Full Skeleton (Upload IMAGE 1 as reference)',
          prompt: `Use the uploaded reference image as the base. The skeleton must be exactly the same size, exactly the same proportions, exactly the same total dimensions as the reference image ${v.animalSubject} body. Every bone must sit in exact same position as reference. Skeleton dimensions must be pixel perfect match. Ultra-realistic scientific specimen documentation photograph, complete fully articulated clean dry ${v.animalSubject} skeleton, ${v.orientation}, white specimen tray, top-down 90-degree angle, final decomposition stage. Zero soft tissue remaining anywhere. ${v.animalDescription.replace('skin', 'skeleton').replace('coloration', 'bone structure')}. All bones clean dry ivory-white. Zero insects on skeleton — only 4 to 6 dead beetles stationary on tray surface away from bones. Tray surface permanently heavily stained, thick frass, empty beetle casings, dried larvae casings covering entire surface. Professional DSLR, 50mm macro, f/8, ISO 200. Aspect ratio 9:16 vertical. Negative: no soft tissue, no skin, no flesh, no insects on bones.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO 1 — IMAGE 1 → IMAGE 2 (Upload both as start/end frames)',
          prompt: `First frame must exactly match uploaded reference image one, last frame must exactly match uploaded reference image two. Maintain exact ${v.animalSubject} body size, exact position, exact tray, exact camera angle throughout. ${v.animalSubject} completely dead, zero movement, zero reaction, pinned static entire video. Skin color slowly shifting and discoloring. Black beetles entering from tray edges, multiplying rapidly and spreading across tray and onto dead ${v.animalSubject} body, beetle numbers dramatically increasing covering body in dense layer. Larvae appearing at face and joint areas. No audio, no music, no sound. Camera locked, no movement. Aspect ratio 9:16. Negative: no ${v.animalSubject} movement, no sound, no camera movement.`,
        },
        {
          label: 'VIDEO 2 — IMAGE 2 → IMAGE 3 (Upload both as start/end frames)',
          prompt: `First frame must exactly match uploaded reference image two, last frame must exactly match uploaded reference image three. Maintain exact ${v.animalSubject} body size, exact position, exact tray, exact camera angle throughout. ${v.animalSubject} completely dead, zero movement, zero reaction, pinned static entire video. Black beetles massively covering entire body in thick dense layer, actively consuming flesh — bones slowly revealed as beetles consume tissue, beetles only present on flesh areas and completely absent from clean bones. Dense larvae feeding at tissue edges. No audio, no music, no sound. Camera locked, no movement. Aspect ratio 9:16. Negative: no ${v.animalSubject} movement, no insects on clean bones.`,
        },
        {
          label: 'VIDEO 3 — IMAGE 3 → IMAGE 4 (Upload both as start/end frames)',
          prompt: `First frame must exactly match uploaded reference image three, last frame must exactly match uploaded reference image four. Maintain exact ${v.animalSubject} body size, exact position, exact tray, exact camera angle throughout. ${v.animalSubject} completely dead, zero movement, zero reaction, pinned static entire video. Beetle population slowly decreasing and dispersing — clean dry ivory-white bones progressively revealed as beetles depart, bones appearing fully clean one area at a time. Dead beetles and empty casings remaining stationary on the heavily stained tray. No audio, no music, no sound. Camera locked, no movement. Aspect ratio 9:16. Negative: no ${v.animalSubject} movement, no insects on clean bones.`,
        },
      ],
      notes: [
        `⚠️ WORKFLOW: Generate IMAGE 1 first → upload it → then generate IMAGES 2, 3, 4 with it as reference.`,
        `For each video: upload the corresponding starting and ending images as frame references in Veo 3.`,
        `VIDEO 1: starting frame = IMAGE 1, ending frame = IMAGE 2.`,
        `VIDEO 2: starting frame = IMAGE 2, ending frame = IMAGE 3.`,
        `VIDEO 3: starting frame = IMAGE 3, ending frame = IMAGE 4.`,
        `All beetle and larvae movement is the only motion in the entire sequence — the ${v.animalSubject} body never moves.`,
      ],
    }),
  },

  // ── 14. Underground Room Build ────────────────────────────────────────────
  {
    id: 'underground-room-build',
    title: 'Underground Room Build',
    emoji: '🏚️',
    category: 'Construction',
    platform: 'Veo 3',
    duration: '1 image + 12 videos',
    description: 'Aerial to interior timelapse of one worker building a perfect circular underground room — from open lawn through descent into a fully finished space.',
    imageRequirements: [],
    variables: [
      {
        id: 'roomConcept',
        label: 'Room Type',
        type: 'select',
        default: 'Gaming Den',
        options: ['Gaming Den', 'Luxury Bedroom', 'Home Theater', 'Survival Bunker', 'Private Library', 'Wellness Spa', 'Underground Gym', 'Executive Office', 'Classroom', "Artist's Studio"],
      },
      {
        id: 'siteLocation',
        label: 'Surface Location',
        type: 'select',
        default: 'manicured suburban lawn enclosed by a classic wooden fence, neighboring residential homes in background',
        options: [
          'manicured suburban lawn enclosed by a classic wooden fence, neighboring residential homes in background',
          'open farmland with aged timber fencing and wide countryside stretching into the horizon',
          'coastal backyard with whitewashed fencing and the ocean visible in the distance',
          'forested mountain retreat with heavy timber perimeter and dense pine canopy beyond',
          'arid desert estate enclosed by weathered adobe walls under open sky',
        ],
      },
      {
        id: 'workerDescription',
        label: 'Worker Appearance',
        type: 'text',
        default: 'adult male, fitted neutral-tone t-shirt, dark work jeans, steel-toe boots, heavy-duty gloves',
        placeholder: 'Keep consistent — this description is used in every scene',
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a complete underground build sequence: 1 establishing image + 12 video prompts for an underground ${v.roomConcept}.

BUILD CONCEPT: ${v.roomConcept}
SITE: ${v.siteLocation}
WORKER: Single ${v.workerDescription} — physical build and clothing unchanged across every scene. In aerial shots, occupies no more than 1–3% of frame height.

CIRCULAR GEOMETRY (CANNOT BE OVERRIDDEN): Every element — surface marking, excavation, structural framing, paneling, finished interior — follows a PERFECT CIRCULAR form. No corners. No rectangles. No straight edges. Circular entrance. Circular underground ${v.roomConcept}. Zero exceptions.

CAMERA SYSTEM:
- ESTABLISHING IMAGE through VIDEO 7: Fixed 90-degree true overhead aerial. No zoom. No reframing.
- VIDEO 8 ONLY: Single smooth camera descent through circular entrance into interior. Camera locks at mid-height permanently.
- VIDEOS 9–12: Interior camera fully locked at mid-height. No movement.

TIME-LAPSE VISUAL STYLE (ALL 12 VIDEOS): ${v.workerDescription} movement visibly accelerated with motion blur on body and tools. Sun shadow shifts position across frame indicating time passage. Rapid high-efficiency construction motion.

ESTABLISHING IMAGE: Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.siteLocation}. Pristine lawn, no marks or excavation. ${v.workerDescription} stands at center holding white marking canister. Clear midday light, hard shadows. Camera fully locked. 9:16 vertical.

12-STAGE BUILD SEQUENCE:
Video 1 — Circular boundary marking: ${v.workerDescription} rapidly sprays clean white circle on ${v.siteLocation.split(',')[0]} surface. Circle geometrically clean and centered.
Video 2 — Surface layer removal: ${v.workerDescription} removes grass inside the circular boundary.
Video 3 — Perimeter channel excavation: circular channel dug around inside edge.
Video 4 — Primary dig first depth: ${v.workerDescription} excavates circular pit to ~1 metre depth.
Video 5 — Deep excavation second depth: circular pit deepens to ~1.8 metres, clean curved earthen walls.
Video 6 — Structural roof framework: circular framework installed at ground level over the pit.
Video 7 — Surface concealment and lawn restoration: framework concealed, ${v.siteLocation.split(',')[0]} surface restored, appears undisturbed.
Video 8 — Camera descent into interior: smooth camera descends vertically through circular entrance, raw circular underground chamber revealed, single portable lantern on floor, camera locks at mid-height.
Video 9 — Interior: raw walls, ${v.workerDescription} begins interior framing.
Video 10 — Interior: wall panels and flooring installed in circular ${v.roomConcept} space.
Video 11 — Interior: electrical, lighting fixtures, and utilities installed.
Video 12 — Final ${v.roomConcept} fitout: ${
  v.roomConcept === 'Gaming Den' ? 'curved gaming desk, triple-monitor setup, high-back performance chair, RGB LED strips, console shelving, acoustic panels' :
  v.roomConcept === 'Luxury Bedroom' ? 'king platform bed against the curvature, integrated bedside alcoves, built-in wardrobe panels, premium textile layering, soft LED perimeter strips' :
  v.roomConcept === 'Home Theater' ? 'tiered reclining seating, ceiling-mounted projector, surround sound speaker array across curved walls, cinema-grade atmospheric lighting' :
  v.roomConcept === 'Survival Bunker' ? 'metal bunk units along curved walls, industrial shelving with supply containers, tactical equipment racks, central operational table, water storage units' :
  v.roomConcept === 'Private Library' ? 'continuous floor-to-ceiling curved bookshelves spanning full circumference, filled volumes, two deep reading chairs, round reading table, warm pendant lighting' :
  v.roomConcept === 'Underground Gym' ? 'rubber impact flooring, free weight rack, functional cable rig, full-length mirror panels on curved wall, padded training bench' :
  v.roomConcept === 'Wellness Spa' ? 'professional treatment table, stone-effect wall panels, tiered towel shelving, treatment trolley, candle sconce lighting, soft ambient LED strips' :
  v.roomConcept === 'Executive Office' ? 'large executive desk with dual-monitor setup, ergonomic task chair, built-in shelving along curved wall, round meeting table with chairs' :
  v.roomConcept === "Artist's Studio" ? 'drafting tables, supply shelving along curved walls, display panels, task lighting rigs, art storage organized around the circular space' :
  'uniform student desks facing wall-mounted interactive display, teacher desk, educational panels on curved walls, overhead grid lighting'
}. ${v.workerDescription} exits. All lighting active. Fully realized underground ${v.roomConcept} complete. 9:16 vertical. 8 seconds.

Output ESTABLISHING IMAGE PROMPT + VIDEO PROMPTS 1 through 12 as single continuous lines. Generate immediately.`,
      imagePrompts: [
        {
          label: 'IMAGE — Establishing Shot (Starting Frame)',
          prompt: `Photorealistic 4K aerial overhead shot, true 90-degree downward angle. ${v.siteLocation}. Pristine green lawn fills the frame completely. A single ${v.workerDescription} stands at the center holding a white marking canister, facing downward. No marks on the ground yet. Clear midday light. Hard shadows. Camera fully locked. 9:16 vertical.`,
        },
      ],
      videoPrompts: [
        {
          label: 'VIDEO 1 — Circular Boundary Marking',
          prompt: `Time-lapse format. Worker movement accelerated throughout. ${v.siteLocation}. True 90-degree locked aerial camera. Sun shadow shifts across the ${v.siteLocation.split(',')[0]} surface indicating real time passage. Motion blur on worker's arm and canister during movement. ${v.workerDescription} moves rapidly around the full circumference of a large circle, spraying clean white paint onto the grass in accelerated bursts. Circle closes precisely with no gap or overlap — geometrically clean and centered. End frame: sharp white circular boundary on grass, worker standing just outside the line, shadows slightly shifted. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 2 — Surface Layer Removal',
          prompt: `Time-lapse format. Locked aerial camera. ${v.workerDescription} rapidly removes grass and surface material from inside the white circular boundary using a flat spade — slicing and lifting turf in accelerated repeated motions with motion blur. Exposed dark earth fills the circle progressively from the center outward. Removed grass stacked just outside boundary. Sun shadow shifts slightly. End frame: bare earth circle fully exposed, white boundary still visible at edge, worker standing outside. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 3 — Perimeter Channel Excavation',
          prompt: `Time-lapse format. Locked aerial camera. ${v.workerDescription} digs a narrow channel around the inside perimeter of the circular boundary at fast-forward speed — following the curved line precisely with a narrow spade, motion blur heavy on arms and tool. Channel depth about 30cm, following the perfect circle. Soil removed and piled neatly. End frame: clean circular channel defines the perimeter of the full dig zone from above, worker at one side of the circle. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 4 — Primary Dig First Depth',
          prompt: `Time-lapse format. Full excavation compressed into high-speed visual progression. Locked aerial camera. ${v.workerDescription} alternates between pickaxe and spade in rapid accelerated bursts, motion blur heavy on tools. Earth removal from circular interior at fast-forward pace — soil volume outside circle grows in stacked mounds. Sun position shifts across overhead frame indicating hours of elapsed work. Circular pit deepens progressively to approximately 1 metre in compressed time. End frame: circular pit at uniform 1m depth, flat base, clean curved earthen walls, long shadows indicating late afternoon. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 5 — Deep Excavation Second Depth',
          prompt: `Time-lapse format. Locked aerial camera. ${v.workerDescription} uses rope-and-bucket system to remove deeper earth — descending into the pit and emerging repeatedly at fast-forward speed, bucket hauled rapidly to surface. Circular pit deepens from 1m to 1.8m, clean curved earthen walls showing visible soil stratification layers. Worker becomes less visible as pit deepens — only arms and bucket appearing at rim. Substantial soil mounds outside circle. End frame: pit at full 1.8m depth, worker standing inside visible at shoulder height. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 6 — Structural Roof Framework',
          prompt: `Time-lapse format. Locked aerial camera. ${v.workerDescription} rapidly assembles circular structural roof framework directly over the excavated pit — metal or timber radial beams placed from center outward, following the circular geometry precisely. Worker moves across the framework at accelerated pace, securing joints and connections. Framework clearly circular from the aerial perspective. End frame: complete circular structural roof frame sitting directly over the pit, worker standing on the outer edge. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 7 — Surface Concealment & Lawn Restoration',
          prompt: `Time-lapse format. Locked aerial camera. ${v.workerDescription} covers the roof framework with soil, turf, and lawn material at accelerated speed — layering and pressing the surface flat, filling gaps and tamping edges. Circular entrance hatch remains as the only visible indication of the underground structure below. Fresh grass/turf placed over the restored area. End frame: ${v.siteLocation.split(',')[0]} surface appears almost completely undisturbed — only a clean circular hatch visible at center. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 8 — Camera Descent into Interior (Transition)',
          prompt: `Time-lapse format suspended for camera descent only — camera movement is smooth and deliberate, not accelerated. The single controlled transition in the entire sequence. Camera descends vertically through the circular surface entrance at cinematic pace — curved earthen shaft walls pass through frame. Underground chamber opens below. A single portable lantern rests on the floor emitting warm amber light. Camera settles at interior mid-height and locks permanently in position. End frame: stable mid-height interior view of the raw circular underground chamber, lantern glowing on floor. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 9 — Interior Framing Begins',
          prompt: `Time-lapse format. Interior camera locked at mid-height. ${v.workerDescription} rapidly installs structural framing along the circular interior walls — vertical studs curved to follow the chamber geometry, motion blur heavy on movement. Raw earth walls visible behind the emerging frame. Circular entrance shaft visible above. Worker moves rapidly around the perimeter. End frame: full circular perimeter framed with structural skeleton, worker at center with materials. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 10 — Wall Panels and Flooring',
          prompt: `Time-lapse format. Interior camera locked at mid-height. ${v.workerDescription} installs wall panels over the circular framing and lays flooring at accelerated speed — panels curved to follow the chamber arc, secured rapidly, motion blur on all movement. Flooring material rolled out and fixed across the full circular floor. End frame: finished circular walls and clean floor — the underground ${v.roomConcept} space clearly defined, worker standing at center. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 11 — Electrical, Lighting and Utilities',
          prompt: `Time-lapse format. Interior camera locked at mid-height. ${v.workerDescription} runs cables and conduit along the curved ceiling and walls at accelerated speed, installs light fixtures at even intervals around the circular perimeter, and fits utility connections. Motion blur on all movement. Individual lights flicker on as connected. End frame: fully wired and lit circular chamber interior, ambient lighting active across the space, worker making final adjustments. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 12 — Final Fitout Reveal',
          prompt: `Time-lapse format. Interior camera fully locked at mid-height. All ${v.roomConcept.toLowerCase()} furniture and equipment delivery, positioning and arrangement fully accelerated — items enter frame and move rapidly to final positions in compressed bursts. Motion blur on worker and objects during movement. ${
            v.roomConcept === 'Gaming Den' ? 'Curved gaming desk following room arc, triple-monitor setup on arm rigs, high-back performance chair, RGB LED strips along ceiling perimeter, console shelving, acoustic panels in curved walls.' :
            v.roomConcept === 'Luxury Bedroom' ? 'King platform bed with upholstered headboard against the curvature, integrated bedside alcoves with ambient lighting, built-in wardrobe panels, premium textile layering, soft LED perimeter strips.' :
            v.roomConcept === 'Home Theater' ? 'Tiered seating with reclining chairs facing projection wall, ceiling-mounted projector, surround sound speaker array across curved walls, low-level aisle floor lighting, cinema-grade atmospheric overhead lighting.' :
            v.roomConcept === 'Survival Bunker' ? 'Heavy-duty metal bunk units along curved walls, industrial shelving loaded with supply containers, tactical equipment racks, central operational table with map surface, water storage units, emergency signage.' :
            v.roomConcept === 'Private Library' ? 'Continuous floor-to-ceiling curved bookshelves spanning full interior circumference, shelves filled with organized volumes, two deep reading chairs, round reading table between them, warm pendant lighting from ceiling center.' :
            v.roomConcept === 'Underground Gym' ? 'Rubber impact flooring tiles laid rapidly across circular surface, free weight rack and barbell station, functional cable training rig at opposite arc, full-length mirror panels on curved wall, padded training bench at center.' :
            v.roomConcept === 'Wellness Spa' ? 'Professional treatment table at room center, stone-effect wall panels over curved surface, tiered towel and product shelving, treatment trolley beside table, candle sconce lighting at even intervals, soft ambient LED strips.' :
            v.roomConcept === 'Executive Office' ? 'Large executive desk with dual-monitor setup facing the entrance arc, ergonomic task chair, built-in shelving and filing units following curved wall, round meeting table with two chairs, clean overhead task lighting.' :
            'Uniform rows of student desks facing wall-mounted interactive display, teacher desk and lectern at front arc, educational panels on curved walls, overhead grid lighting.'
          } Lights activate at the start of this clip. Worker exits frame at accelerated pace. End frame: fully realized, professionally finished underground ${v.roomConcept} — premium fitout complete, all lighting active, worker absent. 9:16 vertical. 8 seconds.`,
        },
      ],
      notes: [
        `Generate the IMAGE first — use it as the starting frame for VIDEO 1.`,
        `Camera stays at true 90-degree locked aerial for VIDEOS 1–7.`,
        `VIDEO 8 is the ONLY video with camera movement — the smooth descent through the entrance.`,
        `VIDEOS 9–12 stay at interior mid-height — camera never moves again after VIDEO 8 locks in.`,
        `All construction motion in VIDEOS 1–7 and 9–12 must look like accelerated timelapse.`,
      ],
    }),
  },

  // ── 15. Transparent Skeleton Health Shorts ────────────────────────────────
  {
    id: 'skeleton-health-shorts',
    title: 'Skeleton Health Shorts',
    emoji: '💀',
    category: 'Health',
    platform: 'Veo 3',
    duration: '60 seconds total (8-second scenes)',
    description: 'Transparent skeleton character demonstrates "what if" health scenarios in 3D animation. Educational, viral short-form health content. Requires reference image.',
    imageRequirements: [
      {
        id: 'skeletonReference',
        label: 'Transparent Skeleton Character Reference',
        description: 'Upload your transparent skeleton character image. This reference will be used in every scene to maintain consistent character design.',
        required: true,
        usedFor: 'character-sheet',
        referencedIn: ['VIDEO 1', 'VIDEO 2', 'VIDEO 3', 'VIDEO 4', 'VIDEO 5', 'VIDEO 6', 'VIDEO 7'],
      },
    ],
    variables: [
      {
        id: 'healthScenario',
        label: 'Health Scenario ("What If…")',
        type: 'text',
        default: '7 days without drinking water',
        placeholder: 'e.g. eating only sugar for 30 days, running 10km every day for a month, sleeping only 4 hours a night',
      },
      {
        id: 'bodyFocus',
        label: 'Primary Body Parts / Organs',
        type: 'text',
        default: 'kidneys, brain, and circulatory system',
        placeholder: 'e.g. liver and digestive system, heart and lungs, muscles and joints',
      },
      {
        id: 'tone',
        label: 'Tone',
        type: 'select',
        default: 'shocking and urgent',
        options: ['shocking and urgent', 'calm and educational', 'motivational and positive', 'dark and cautionary'],
      },
      {
        id: 'characterName',
        label: 'Character Name (optional)',
        type: 'text',
        default: '',
        placeholder: 'e.g. Dr Bones, Skelly, leave blank for unnamed',
      },
    ],
    generate: (v) => ({
      chatPrompt: `Generate a complete 7-scene Veo 3 health short video sequence for the scenario: What if ${v.healthScenario}?

SCENARIO: What if ${v.healthScenario}?
PRIMARY BODY PARTS AFFECTED: ${v.bodyFocus}
TONE: ${v.tone}${v.characterName ? '\nCHARACTER: ' + v.characterName + ' — transparent skeleton character (use the provided reference image in every scene)' : '\nCHARACTER: Transparent skeleton character (use the provided reference image in every scene)'}

VISUAL REQUIREMENTS FOR ALL SCENES:
- Use the provided reference image of the transparent skeleton character in 3D animation style throughout
- ${v.bodyFocus} must be visually animated in each scene — glowing, dimming, or showing stress/recovery
- No on-screen text, no captions, no background music, no generated voice
- Voice-over only (human narration over the video)
- Educational purposes only — all content Veo 3 policy compliant

7-SCENE STRUCTURE (each scene = 8 seconds, 9:16 vertical, single continuous shot):
Scene 1 (0:00–0:08) — HOOK: Skeleton in neutral standing pose → immediate dramatic change caused by ${v.healthScenario}. First organ in ${v.bodyFocus} dims or shows visible distress. ${v.tone} tone. Voice-Over: [powerful opening hook — what happens to the body when ${v.healthScenario}].
Scene 2 (0:08–0:16) — EARLY EFFECTS: Early impact on ${v.bodyFocus.split(',')[0].trim()} — slight dimming, color change, or first stress signal. Skeleton moves sluggishly, posture slightly deteriorated. Voice-Over: [first visible physical effects the body experiences].
Scene 3 (0:16–0:24) — MIDPOINT CRISIS: ${v.bodyFocus} all visibly impaired — glowing at much lower intensity than normal, visible stress patterns. Skeleton slumps or drops. Most critical organ in ${v.bodyFocus} pulses with warning glow. Voice-Over: [most dramatic ${v.tone} moment — what the body is doing to compensate].
Scene 4 (0:24–0:32) — BODY'S DESPERATE RESPONSE: Full crisis from ${v.healthScenario}. All ${v.bodyFocus} at critical state inside transparent body. Secondary organs now affected — multiple systems failing simultaneously. Skeleton in survival behavior. Voice-Over: [chain reaction — how one failing system begins to affect the others].
Scene 5 (0:32–0:40) — RECOVERY BEGINS: Turning point. The first of ${v.bodyFocus} begins to reactivate — warm glow returns progressively, spreading outward. Skeleton's posture begins to improve. Voice-Over: [moment of recovery — what the body does first when given what it needs].
Scene 6 (0:40–0:48) — FULL RECOVERY: All ${v.bodyFocus} glowing at full intensity, synchronized and healthy. Skeleton stands fully upright, energized. Every organ system in ${v.bodyFocus} at optimal capacity. Transparent body radiates health. Voice-Over: [powerful transformation — how the body has recovered and what it's capable of now].
Scene 7 (0:48–0:56) — CALL TO ACTION: Skeleton faces camera directly, fully healthy, all ${v.bodyFocus} glowing vibrantly. Final visual demonstration of the key lesson from ${v.healthScenario} — one organ does a final pulse summarizing the message. Voice-Over: [closing call to action — simple, direct, memorable, drives shares and saves].

FORMAT FOR EACH SCENE (single continuous line): Scene [N] (time): Voice-Over: [narration line about ${v.healthScenario} effect on ${v.bodyFocus}]. Veo Prompt: Use the provided reference image of the transparent skeleton character in a 3D animation style; [visual description of what ${v.bodyFocus} does at this stage of ${v.healthScenario}]; no on-screen text, no audio, educational purposes only.

Output all 7 scenes. Each scene as a single continuous line. Generate immediately.`,
      imagePrompts: [],
      videoPrompts: [
        {
          label: 'VIDEO 1 — Hook Scene (0:00–0:08)',
          prompt: `Use the provided reference image of the transparent skeleton character in a 3D animation style throughout. Scene opens with the skeleton in a neutral standing pose — then something changes immediately and dramatically related to ${v.healthScenario}. The first organ to be affected — one of the ${v.bodyFocus} — begins to dim or show distress visually. The skeleton's posture shifts to reflect the beginning of the health change. ${v.tone} tone. No on-screen text, no captions, no background music. Educational purposes only. Voice-Over: [HOOK LINE — powerful opening statement about what happens to the body during ${v.healthScenario}]. Single continuous shot. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 2 — Day 1-2 Effects (0:08–0:16)',
          prompt: `Use the provided reference image of the transparent skeleton character in a 3D animation style; consistent character design throughout. The skeleton shows early stage effects of ${v.healthScenario} — initial impact on ${v.bodyFocus.split(',')[0].trim()} visible as slight dimming or color change inside the transparent body. The skeleton moves sluggishly, posture slightly deteriorated from neutral. Internal organs begin showing visual stress markers. No on-screen text, no captions, no background music. Educational purposes only. Voice-Over: [Explain the first visible physical effects the body experiences]. Single continuous shot. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 3 — Mid-Point Crisis (0:16–0:24)',
          prompt: `Use the provided reference image of the transparent skeleton character in a 3D animation style. The ${v.healthScenario} crisis reaches its midpoint — ${v.bodyFocus} all visibly impaired inside the transparent body, glowing at much lower intensity than normal, with visible stress patterns or discoloration. The skeleton drops or slumps, energy clearly depleted. The most critical organ in the ${v.bodyFocus} group pulses with a warning glow. No on-screen text, no captions, no background music. Educational purposes only. Voice-Over: [The most dramatic and ${v.tone} moment — what the body is doing to compensate or failing to do]. Single continuous shot. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 4 — Body\'s Desperate Response (0:24–0:32)',
          prompt: `Use the provided reference image of the transparent skeleton character in a 3D animation style. The skeleton's body is now in full crisis response from ${v.healthScenario}. All ${v.bodyFocus} are at critical state, visible inside the transparent body as darkened or desperately pulsing structures. The skeleton performs a survival behavior — reaching, struggling, showing extreme fatigue. Secondary organs now affected, multiple systems showing distress simultaneously. No on-screen text, no captions, no background music. Educational purposes only. Voice-Over: [Explain the chain reaction — how one failing system begins to affect others]. Single continuous shot. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 5 — The Recovery Begins (0:32–0:40)',
          prompt: `Use the provided reference image of the transparent skeleton character in a 3D animation style. A turning point — the skeleton receives or makes the change needed to reverse ${v.healthScenario}. The first of the ${v.bodyFocus} begins to reactivate — a warm glow returns to it progressively, spreading outward. The skeleton's posture begins to improve. Internal organs light up one by one as recovery begins. No on-screen text, no captions, no background music. Educational purposes only. Voice-Over: [The moment of recovery — what the body does first when given what it needs]. Single continuous shot. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 6 — Full Recovery (0:40–0:48)',
          prompt: `Use the provided reference image of the transparent skeleton character in a 3D animation style. Full recovery underway — all ${v.bodyFocus} now glowing at full intensity inside the transparent body, synchronized and healthy. The skeleton stands upright, energized, posture fully restored. Every major organ system illuminated at optimal capacity. The transparent body radiates health. No on-screen text, no captions, no background music. Educational purposes only. Voice-Over: [The powerful transformation statement — how the body has recovered and what it's capable of now]. Single continuous shot. 9:16 vertical. 8 seconds.`,
        },
        {
          label: 'VIDEO 7 — Call to Action / Final Message (0:48–0:56)',
          prompt: `Use the provided reference image of the transparent skeleton character in a 3D animation style. The skeleton faces camera directly, fully healthy, all ${v.bodyFocus} glowing vibrantly inside the transparent body. A final visual demonstration of the key lesson from ${v.healthScenario} — one organ does a final pulse or movement that summarizes the message. The skeleton performs a subtle acknowledgment gesture — a nod or slight stance shift. Clean and confident final frame. No on-screen text, no captions, no background music. Educational purposes only. Voice-Over: [Closing call to action — simple, direct, memorable statement that drives shares and saves]. Single continuous shot. 9:16 vertical. 8 seconds.`,
        },
      ],
      notes: [
        `⚠️ Upload your transparent skeleton character reference image before generating any video.`,
        `Reference this uploaded image in EVERY video prompt — consistent character design is essential.`,
        `Replace the Voice-Over placeholders with your actual narration script before generating in Veo.`,
        `Each video clip is 8 seconds — use the ending frame of each as the starting frame of the next for continuity.`,
        `Total runtime: 7 clips × 8 seconds = 56 seconds (edit together for a 60-second short with hook overlay).`,
      ],
    }),
  },
]

// ─────────────────────────────────────────────────────────────────────────────

export const VIRAL_PROMPT_CATEGORIES = [
  'All', 'Satisfying', 'ASMR', 'Nature', 'Epic', 'Education', 'Health', 'Construction', 'Mystery',
] as const

export type ViralCategory = typeof VIRAL_PROMPT_CATEGORIES[number]

export function getViralPrompt(id: string): ViralVideoPrompt | undefined {
  return VIRAL_VIDEO_PROMPTS.find((p) => p.id === id)
}

export function getViralPromptsByCategory(category: ViralCategory): ViralVideoPrompt[] {
  if (category === 'All') return VIRAL_VIDEO_PROMPTS
  return VIRAL_VIDEO_PROMPTS.filter((p) => p.category === category)
}
