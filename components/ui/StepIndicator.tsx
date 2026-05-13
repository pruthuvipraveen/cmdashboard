'use client'

import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

export function StepIndicator({
  steps,
  current,
  onStepClick,
}: {
  steps: string[]
  current: number
  onStepClick?: (index: number) => void
}) {
  return (
    <div className="flex items-center gap-1.5 px-8 py-4 border-b shrink-0"
      style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        const clickable = !!onStepClick && done
        return (
          <div key={i} className="flex items-center gap-1.5">
            <button
              onClick={() => clickable && onStepClick(i)}
              disabled={!clickable}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
              style={{
                background: active ? 'var(--primary-glow)' : 'transparent',
                color: active ? 'var(--primary-hover)' : done ? 'var(--fg)' : 'var(--fg-muted)',
                cursor: clickable ? 'pointer' : 'default',
              }}
            >
              <motion.span
                initial={false}
                animate={{ scale: active ? 1.05 : 1 }}
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                style={{
                  background: done ? 'var(--success)' : active ? 'var(--primary)' : 'var(--bg)',
                  color: done || active ? 'white' : 'var(--fg-muted)',
                  border: done || active ? 'none' : '1px solid var(--border)',
                }}
              >
                {done ? <Check className="w-3 h-3" /> : i + 1}
              </motion.span>
              {label}
            </button>
            {i < steps.length - 1 && (
              <div className="w-6 h-px" style={{ background: done ? 'var(--success)' : 'var(--border)' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}
