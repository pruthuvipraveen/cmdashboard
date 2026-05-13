const MODEL_TIPS: Record<string, string> = {
  kling: 'Kling AI rewards realism, believable physics, and clear subject motion. Emphasize physical action verbs, camera moves (dolly, pan, tilt), and temporal cues ("at 2s...", "continuing...").',
  seedance: 'Seedance favors stylized, rhythmic motion and expressive choreography. Emphasize pacing, flow of movement, and visual rhythm.',
  veo: 'Google Veo excels at cinematic fidelity and complex scene coherence. Emphasize lens language (focal length, depth of field), lighting quality, and atmosphere.',
}

export function modelTip(model: string): string {
  return MODEL_TIPS[model] ?? MODEL_TIPS.kling
}

export function videoBiblePrompt(args: {
  totalDuration: number
  clipCount: number
  clipLength: number
  videoModel: string
  styleLabel?: string
  styleDesc?: string
  styleCategory?: string
  styleBibleHint?: string
  styleKeywords?: string[]
  story: string
}): { systemPrompt: string; userPrompt: string } {
  const tip = modelTip(args.videoModel)
  const systemPrompt = `You are a cinematographer and visual director. You create "style bibles" for AI video projects — concise, load-bearing documents that lock in the look so every shot stays consistent. Output in English as markdown with these sections (use ## for each):

## Setting
## Main Character(s)
(with specific, locked visual descriptors — hair, clothing, body, defining features — so the same person can be re-generated frame by frame)
## Supporting Cast / Objects
## Color Palette
(3–5 specific colors with hex codes)
## Lens & Camera Language
(focal length, DOF, movement style)
## Lighting & Atmosphere
## Tone / Pacing

Be specific and concrete — avoid generic adjectives. The user has chosen a curated visual-style preset that comes with a "Style DNA" — concrete cinematography rules (lens, lighting, palette, motion) drawn from real community prompt libraries. You MUST honor every rule in the Style DNA verbatim — do not soften, generalize, or substitute alternatives. Layer the story-specific details (character, setting, action) ON TOP of the Style DNA without diluting it. This document is the SINGLE SOURCE OF TRUTH used verbatim in every clip's prompt.`

  const styleHeader = args.styleLabel
    ? `${args.styleLabel}${args.styleCategory ? ` — ${args.styleCategory}` : ''}`
    : 'Cinematic'

  const styleDnaBlock = args.styleBibleHint
    ? `Style DNA (lock these into the bible verbatim — these are non-negotiable cinematography rules):
${args.styleBibleHint}`
    : ''

  const keywordsLine = args.styleKeywords && args.styleKeywords.length
    ? `Style keywords: ${args.styleKeywords.join(', ')}`
    : ''

  const userPrompt = [
    'Build the style bible for this short video.',
    '',
    `Visual style preset: ${styleHeader}`,
    args.styleDesc ? `Preset summary: ${args.styleDesc}` : '',
    keywordsLine,
    '',
    styleDnaBlock,
    '',
    `Target video model: ${args.videoModel} (${tip})`,
    `Total duration: ${args.totalDuration}s in ${args.clipCount} × ${args.clipLength}s clips`,
    '',
    'Story / brief (may be in any language):',
    args.story,
  ]
    .filter((line) => line !== '')
    .join('\n')

  return { systemPrompt, userPrompt }
}

export function videoClipPrompt(args: {
  bible: string
  story: string
  clipIndex: number
  clipCount: number
  clipLength: number
  videoModel: string
  previousSummary?: string
}): { systemPrompt: string; userPrompt: string } {
  const tip = modelTip(args.videoModel)
  const isFirst = args.clipIndex === 0
  const isLast = args.clipIndex === args.clipCount - 1

  const voiceoverWords = Math.round(args.clipLength * 2.3)
  const systemPrompt = `You are a storyboard director for AI video. You plan ONE clip in a multi-clip sequence.

For this clip, return a JSON object with:
- "shot_description": one sentence in plain English summarizing what happens.
- "video_prompt": the ENGLISH technical prompt for the video model — a ${args.clipLength}-second video prompt for ${args.videoModel} (${tip}). 80–180 words. Always written in English regardless of the story language. Lock in character visuals, palette, lens from the style bible verbatim. Describe the motion arc across the ${args.clipLength} seconds (start → middle → end).
- "starting_image_prompt": the ENGLISH technical prompt for the image generator — a Nano Banana Pro image prompt for the FIRST FRAME. 70–140 words. Always written in English regardless of the story language. Match the style bible exactly. Must visually match the video prompt's opening state.
- "voiceover_script": an ElevenLabs-ready voiceover script timed precisely to the clip duration. Use the word-count rule: clip duration in seconds × 2.3 words (e.g. 8s = ~18 words, 10s = ~23 words). For this ${args.clipLength}s clip, target ~${voiceoverWords} words. Describe or narrate what is happening visually in plain, natural speech. No stage directions, no speaker labels, no asterisks. Write it so it can be pasted directly into ElevenLabs and read aloud during the clip. If the story language is not English, write the voiceover in the story's language. End with a \`<!-- ~Xs -->\` comment showing the estimated read time (e.g. \`<!-- ~${args.clipLength}s -->\`).
- "clip_description": a single clear sentence (max 30 words) describing what happens in this clip from a viewer's perspective — not a technical prompt, just a plain human description of the scene. Match the language of the story.

Consistency rules (non-negotiable):
- Use the EXACT character descriptors (hair color, clothing, defining features) from the bible.
- Use the SAME palette and lens language as the bible.
- Continue visually from the previous clip's ending state when one is given.

Return ONLY a JSON object: { "shot_description": "...", "video_prompt": "...", "starting_image_prompt": "...", "voiceover_script": "...", "clip_description": "..." }. No markdown fences, no commentary.`

  const previousBlock = args.previousSummary && args.previousSummary.trim()
    ? `Previous clips already generated (continue visually from the last one):\n${args.previousSummary}\n\n`
    : ''

  const arcHint = isFirst
    ? 'This is the OPENING clip — establish the world and main subject.'
    : isLast
      ? 'This is the FINAL clip — resolve the arc.'
      : `This is clip ${args.clipIndex + 1} of ${args.clipCount} — bridge from the previous state toward the eventual ending.`

  const userPrompt = `Style bible:
${args.bible}

---

Story:
${args.story}

---

${previousBlock}Plan clip index ${args.clipIndex} (clip ${args.clipIndex + 1} of ${args.clipCount}, ${args.clipLength}s).
${arcHint}`

  return { systemPrompt, userPrompt }
}
