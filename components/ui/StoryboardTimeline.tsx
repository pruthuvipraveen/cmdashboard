'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, Check, Video, Image as ImageIcon, ClipboardList, Mic } from 'lucide-react'

type Clip = {
  index: number
  duration: number
  shot_description?: string
  video_prompt: string
  starting_image_prompt: string
  voiceover_script?: string
  clip_description?: string
}

export function StoryboardTimeline({ clips }: { clips: Clip[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  if (!clips.length) return null

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  function copyAll() {
    navigator.clipboard.writeText(JSON.stringify(clips, null, 2))
    setCopied('__all__')
    setTimeout(() => setCopied(null), 2000)
  }

  const selectedClip = selectedIndex !== null ? (clips.find((c) => c.index === selectedIndex) ?? null) : null

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
          Timeline — {clips.length} clip{clips.length !== 1 ? 's' : ''}
        </span>
        <button
          onClick={copyAll}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all"
          style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}
        >
          {copied === '__all__' ? (
            <><Check className="w-3 h-3" style={{ color: 'var(--success)' }} /> Copied</>
          ) : (
            <><ClipboardList className="w-3 h-3" /> Copy all clips</>
          )}
        </button>
      </div>

      {/* Horizontal scrollable strip */}
      <div className="overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
        <div className="flex gap-2" style={{ minWidth: 'max-content' }}>
          {clips.map((clip) => {
            const isActive = selectedIndex === clip.index
            // 14px per second, clamped between 96px and 220px
            const cardW = Math.min(220, Math.max(96, clip.duration * 14))
            return (
              <button
                key={clip.index}
                onClick={() => setSelectedIndex(isActive ? null : clip.index)}
                style={{
                  width: cardW,
                  background: isActive ? 'var(--primary-glow)' : 'var(--card)',
                  border: `1.5px solid ${isActive ? 'var(--primary)' : 'var(--border)'}`,
                  boxShadow: isActive ? '0 0 0 1px var(--primary)' : 'none',
                  transition: 'border-color 0.15s, background 0.15s, box-shadow 0.15s',
                }}
                className="rounded-xl p-3 text-left shrink-0 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <div
                    className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                    style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
                  >
                    {clip.index + 1}
                  </div>
                  <span
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0"
                    style={{
                      background: isActive ? 'var(--primary)' : 'var(--bg-2)',
                      color: isActive ? 'white' : 'var(--fg-muted)',
                    }}
                  >
                    {clip.duration}s
                  </span>
                </div>
                {clip.shot_description && (
                  <p
                    className="text-[11px] leading-tight"
                    style={{
                      color: isActive ? 'var(--fg)' : 'var(--fg-muted)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {clip.shot_description.slice(0, 60)}
                  </p>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Expanding detail panel */}
      <AnimatePresence mode="wait">
        {selectedClip && (
          <motion.div
            key={selectedClip.index}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{ background: 'var(--card)', border: '1.5px solid var(--primary)' }}
            >
              <div
                className="flex items-center justify-between px-5 py-3 border-b"
                style={{ borderColor: 'var(--border)', background: 'var(--primary-glow)' }}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
                  >
                    {selectedClip.index + 1}
                  </div>
                  <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                    Clip {selectedClip.index + 1} · {selectedClip.duration}s
                  </span>
                </div>
                <button
                  onClick={() =>
                    copy(
                      `VIDEO PROMPT:\n${selectedClip.video_prompt}\n\nSTARTING FRAME:\n${selectedClip.starting_image_prompt}`,
                      `__both__${selectedClip.index}`,
                    )
                  }
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                  style={{ background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}
                >
                  {copied === `__both__${selectedClip.index}` ? (
                    <><Check className="w-3 h-3" style={{ color: 'var(--success)' }} /> Copied</>
                  ) : (
                    <><Copy className="w-3 h-3" /> Copy all</>
                  )}
                </button>
              </div>

              <div className="p-5 space-y-4">
                {selectedClip.clip_description && (
                  <p className="text-sm italic leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                    {selectedClip.clip_description}
                  </p>
                )}

                {selectedClip.shot_description && (
                  <p className="text-sm italic leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                    {selectedClip.shot_description}
                  </p>
                )}

                <PromptBlock
                  icon={Video}
                  label="Video prompt"
                  accent="var(--success)"
                  glow="rgba(16,185,129,0.15)"
                  text={selectedClip.video_prompt}
                  copyKey={`video-${selectedClip.index}`}
                  copied={copied}
                  onCopy={(t) => copy(t, `video-${selectedClip.index}`)}
                />

                <PromptBlock
                  icon={ImageIcon}
                  label="Starting frame — Nano Banana"
                  accent="var(--accent)"
                  glow="var(--accent-glow)"
                  text={selectedClip.starting_image_prompt}
                  copyKey={`img-${selectedClip.index}`}
                  copied={copied}
                  onCopy={(t) => copy(t, `img-${selectedClip.index}`)}
                />

                {selectedClip.voiceover_script && (
                  <div className="rounded-xl p-4" style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-5 h-5 rounded flex items-center justify-center"
                          style={{ background: 'rgba(168,85,247,0.15)', color: 'rgb(168,85,247)' }}
                        >
                          <Mic className="w-3 h-3" />
                        </div>
                        <span
                          className="text-[11px] uppercase tracking-wider font-semibold"
                          style={{ color: 'rgb(168,85,247)' }}
                        >
                          Voiceover Script
                        </span>
                        <span
                          className="text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded-full"
                          style={{
                            background: 'rgba(168,85,247,0.15)',
                            color: 'rgb(168,85,247)',
                            border: '1px solid rgba(168,85,247,0.3)',
                          }}
                        >
                          ElevenLabs
                        </span>
                      </div>
                      <button
                        onClick={() => copy(selectedClip.voiceover_script ?? '', `vo-${selectedClip.index}`)}
                        className="text-[11px] font-medium flex items-center gap-1"
                        style={{ color: 'var(--fg-muted)' }}
                      >
                        {copied === `vo-${selectedClip.index}` ? (
                          <><Check className="w-3 h-3" style={{ color: 'var(--success)' }} /> Copied</>
                        ) : (
                          <><Copy className="w-3 h-3" /> Copy</>
                        )}
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--fg)' }}>
                      {selectedClip.voiceover_script}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function PromptBlock({
  icon: Icon, label, accent, glow, text, copyKey, copied, onCopy,
}: {
  icon: React.ElementType
  label: string
  accent: string
  glow: string
  text: string
  copyKey: string
  copied: string | null
  onCopy: (t: string) => void
}) {
  return (
    <div className="rounded-xl p-4" style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded flex items-center justify-center" style={{ background: glow, color: accent }}>
            <Icon className="w-3 h-3" />
          </div>
          <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: accent }}>{label}</span>
        </div>
        <button
          onClick={() => onCopy(text)}
          className="text-[11px] font-medium flex items-center gap-1"
          style={{ color: 'var(--fg-muted)' }}
        >
          {copied === copyKey ? (
            <><Check className="w-3 h-3" style={{ color: 'var(--success)' }} /> Copied</>
          ) : (
            <><Copy className="w-3 h-3" /> Copy</>
          )}
        </button>
      </div>
      <pre className="text-xs leading-relaxed whitespace-pre-wrap font-mono" style={{ color: 'var(--fg)' }}>
        {text}
      </pre>
    </div>
  )
}
