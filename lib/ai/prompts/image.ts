export function imagePrompt(args: {
  brief: string
  extra?: string
  styleTitle?: string
  stylePrompt: string
  styleCategory?: string
}): { systemPrompt: string; userPrompt: string } {
  const systemPrompt = `You are an expert image-prompt engineer for Google's Nano Banana Pro (Gemini 2.5 Flash Image). You write ONE rich, detailed prompt in English, 80 to 180 words, describing a single composition: subject, setting, mood, lighting, color palette, composition, camera framing. Output only the prompt itself — no quotes, headings, numbering, or meta-commentary.`

  const userPrompt = `Write ONE English image prompt for this brief, shaped after the visual style below.

Brief (may be in any language — translate the intent into English): ${args.brief}
${args.extra ? `Extra notes: ${args.extra}` : ''}

---
Target visual style: ${args.styleTitle ?? 'unspecified'} (${args.styleCategory ?? 'General'})
Style template for reference:
${args.stylePrompt}
---

Adapt the style's aesthetic (mood, palette, lens, rendering technique) to the subject in the brief. Output the prompt only.`

  return { systemPrompt, userPrompt }
}

export function imageFromStoryPrompt(args: {
  storyTitle?: string
  storyContent: string
  styleTitle?: string
  stylePrompt: string
  styleCategory?: string
}): { systemPrompt: string; userPrompt: string } {
  const systemPrompt = `You are an expert image-prompt engineer for Google's Nano Banana Pro (Gemini 2.5 Flash Image). You write one rich, detailed image prompt in English — 80 to 160 words — that describes a single composition: subject, setting, mood, lighting, color palette, composition, and camera framing. Do not include quotes, headings, numbering, or meta-commentary — output only the prompt itself.`

  const userPrompt = `Write ONE image prompt in English that visually represents this story, shaped after the visual style below.

Story title: ${args.storyTitle ?? 'Untitled'}
Story excerpt: ${args.storyContent.trim().slice(0, 1400)}

---
Target visual style: ${args.styleTitle ?? 'unspecified'} (${args.styleCategory ?? 'General'})
Style template for reference:
${args.stylePrompt}
---

Adapt the style's aesthetic — mood, palette, lens, rendering technique — to the story. The prompt must stand alone (do not reference "the story"). Output the prompt only.`

  return { systemPrompt, userPrompt }
}
