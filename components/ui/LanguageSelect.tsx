'use client'

import { LANGUAGES, type LanguageCode } from '@/lib/languages'
import { motion } from 'framer-motion'

export function LanguageSelect({
  value,
  onChange,
}: {
  value: LanguageCode | ''
  onChange: (code: LanguageCode) => void
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {LANGUAGES.map((lang) => {
        const selected = value === lang.code
        return (
          <motion.button
            key={lang.code}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onChange(lang.code)}
            className="rounded-2xl p-5 text-left transition-all relative overflow-hidden"
            style={{
              background: selected ? 'var(--primary-glow)' : 'var(--card)',
              border: `1px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
            }}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl leading-none">{lang.flag}</span>
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{lang.label}</p>
                <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>{lang.nativeLabel}</p>
              </div>
            </div>
            <p className="text-[10px] uppercase tracking-wider font-mono mt-2"
              style={{ color: selected ? 'var(--primary-hover)' : 'var(--fg-subtle)' }}>
              {lang.code}
            </p>
          </motion.button>
        )
      })}
    </div>
  )
}
