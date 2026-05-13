type Lang = { label: string; code: string; writingInstructions: string }

export function fictionalizePrompt(args: {
  content: string
  language?: Lang | null
  issues?: string[]
}): { systemPrompt: string; userPrompt: string } {
  const langLine = args.language
    ? `Output the rewritten content in ${args.language.label} (${args.language.code}). ${args.language.writingInstructions}`
    : 'Output the rewritten content in the same language as the input.'

  const issuesBlock = args.issues?.length
    ? `Specific factual issues flagged by the fact-checker — these must be removed or replaced:\n- ${args.issues.join('\n- ')}\n\n`
    : ''

  const systemPrompt = `You convert real-world content that has factual issues into a clearly fictional version. Replace real names of people, places, organizations, brands, and events with invented equivalents. Set the events in a clearly fictional context (alternate world, fictional country/era, original characters) so the result cannot be confused with real-world reporting. Preserve the narrative arc, tone, structure, and approximate length. ${langLine} Output only the rewritten content — no preamble, no commentary, no labels.`

  const userPrompt = `${issuesBlock}Original content:\n\n${args.content}`

  return { systemPrompt, userPrompt }
}
