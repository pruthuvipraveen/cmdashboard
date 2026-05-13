export type LanguageCode = 'en' | 'fr' | 'it' | 'es-MX' | 'es-ES'

export const LANGUAGES: {
  code: LanguageCode
  label: string
  nativeLabel: string
  flag: string
  writingInstructions: string
}[] = [
  {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    flag: '🇬🇧',
    writingInstructions: 'Write in natural, fluent English.',
  },
  {
    code: 'fr',
    label: 'French',
    nativeLabel: 'Français',
    flag: '🇫🇷',
    writingInstructions: 'Écris en français naturel et fluide, avec une grammaire et une syntaxe soignées.',
  },
  {
    code: 'it',
    label: 'Italian',
    nativeLabel: 'Italiano',
    flag: '🇮🇹',
    writingInstructions: 'Scrivi in italiano naturale e fluente, con grammatica e sintassi curate.',
  },
  {
    code: 'es-MX',
    label: 'Mexican Spanish',
    nativeLabel: 'Español (México)',
    flag: '🇲🇽',
    writingInstructions: 'Escribe en español mexicano coloquial y natural. Usa vocabulario, modismos y expresiones propios de México. Evita giros castellanos (de España).',
  },
  {
    code: 'es-ES',
    label: 'European Spanish',
    nativeLabel: 'Español (España)',
    flag: '🇪🇸',
    writingInstructions: 'Escribe en español de España (castellano) natural y culto. Usa el vosotros cuando sea apropiado y vocabulario típico peninsular. Evita mexicanismos.',
  },
]

export function getLanguage(code: string): (typeof LANGUAGES)[number] {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0]
}
