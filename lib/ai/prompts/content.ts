type Lang = { label: string; code: string; writingInstructions: string }

export function storyRewritePrompt(args: {
  language: Lang
  storyTitle?: string
  storyContent: string
}): { systemPrompt: string; userPrompt: string } {
  const systemPrompt = `You are a professional multilingual writer. Rewrite stories while preserving the core narrative, characters, and emotional beats — but improving prose, pacing, and clarity. ${args.language.writingInstructions} Output only the rewritten story (title on the first line, then the body). No meta-commentary.`

  const userPrompt = `Rewrite this story in ${args.language.label} (${args.language.code}). Keep it roughly the same length.

Title: ${args.storyTitle ?? 'Untitled'}

---

${args.storyContent.trim()}`

  return { systemPrompt, userPrompt }
}
