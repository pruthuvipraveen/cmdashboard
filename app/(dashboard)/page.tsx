import { auth } from '@/lib/auth'
import Header from '@/components/dashboard/Header'
import {
  Image as ImageIcon, Video, FileText, Feather, Rows, ArrowRight,
  Sparkles, Lightbulb, Palette, Database, History, BarChart3, Clapperboard,
} from 'lucide-react'
import Link from 'next/link'

const workflows = [
  {
    href: '/studio/image',
    title: 'Image',
    tagline: 'Style-driven image prompts',
    description:
      'Pick a language, choose a style from the library, and describe what you need. Get a ready-to-paste prompt for Nano Banana.',
    icon: ImageIcon,
    gradient: 'linear-gradient(135deg, #ef4c4a 0%, #f48257 100%)',
    accent: '#ef4c4a',
    glow: 'rgba(239,76,74,0.18)',
  },
  {
    href: '/studio/video',
    title: 'Video',
    tagline: 'Multi-clip storyboarding',
    description:
      'Plan sequences with a locked style bible so characters, palette and tone stay consistent across Kling, Seedance, or Veo.',
    icon: Video,
    gradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
    accent: '#10b981',
    glow: 'rgba(16,185,129,0.18)',
  },
  {
    href: '/studio/content',
    title: 'Image + Content',
    tagline: 'Rewrite + matching image',
    description:
      'Pick a story, rewrite it in your target language, and get a matching image prompt for your chosen visual style.',
    icon: FileText,
    gradient: 'linear-gradient(135deg, #f48257 0%, #facc15 100%)',
    accent: '#f48257',
    glow: 'rgba(244,130,87,0.18)',
  },
  {
    href: '/studio/rewrite',
    title: 'Rewrite',
    tagline: 'Original-voice paraphrasing',
    description:
      'Transform any source text into a fresh version. Choose intensity from light paraphrase to full restructure, with optional GPT-4o writing styles.',
    icon: Feather,
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
    accent: '#f59e0b',
    glow: 'rgba(245,158,11,0.18)',
  },
  {
    href: '/studio/brainstorm',
    title: 'Brainstorm',
    tagline: 'Creative ideation with GPT-4o',
    description:
      'Generate story concepts, content angles, and creative ideas. Choose a writing lens — narrative architect, blog post, marketing copy, and more.',
    icon: Lightbulb,
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    accent: '#8b5cf6',
    glow: 'rgba(139,92,246,0.18)',
  },
  {
    href: '/studio/viral-video',
    title: 'Viral Video',
    tagline: 'Proven Veo 3 templates with variables',
    description:
      'Pick from 15 viral video formats. Customise characters, objects, and styles — get ready-to-paste Veo 3 prompts with image requirements.',
    icon: Clapperboard,
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%)',
    accent: '#0ea5e9',
    glow: 'rgba(14,165,233,0.18)',
  },
  {
    href: '/studio/batch',
    title: 'Batch',
    tagline: 'CSV → bulk image prompts',
    description:
      'Upload a CSV of briefs, pick a visual style, and generate a ready-to-use Nano Banana prompt for every row. Download results as CSV.',
    icon: Rows,
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #ef4c4a 100%)',
    accent: '#0ea5e9',
    glow: 'rgba(14,165,233,0.18)',
  },
]

const tools = [
  { href: '/studio/styles', label: 'Style Presets', icon: Palette, description: 'Manage image & video style templates' },
  { href: '/samples', label: 'Content Library', icon: Database, description: 'Browse and manage source content' },
  { href: '/history', label: 'History', icon: History, description: 'Review all generated outputs' },
  { href: '/overview', label: 'Overview', icon: BarChart3, description: 'Stats and recent activity' },
]

export default async function StudioHubPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const firstName = session.user.name?.split(' ')[0] ?? 'there'

  return (
    <div className="flex flex-col h-full overflow-auto">
      <Header
        title={`Good ${getGreeting()}, ${firstName}`}
        description="Choose a workflow to get started"
      />

      <div className="flex-1 px-8 py-10 animate-fade-in space-y-12">
        <div className="max-w-5xl mx-auto">

          {/* ── Workflows ─────────────────────────────────────────── */}
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--fg-muted)' }}>
              Studio Workflows
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {workflows.map(({ href, title, tagline, description, icon: Icon, gradient, accent, glow }) => (
              <Link key={href} href={href}>
                <div
                  className="group rounded-2xl p-6 h-full flex flex-col card-glow cursor-pointer transition-all relative overflow-hidden"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    minHeight: '240px',
                  }}
                >
                  {/* Glow blob */}
                  <div
                    className="absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-25 blur-3xl transition-opacity group-hover:opacity-55"
                    style={{ background: glow }}
                  />

                  {/* Icon */}
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 relative z-10 shrink-0"
                    style={{ background: gradient, boxShadow: `0 6px 20px ${glow}` }}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>

                  <h2 className="text-lg font-semibold mb-1 relative z-10" style={{ color: 'var(--fg)' }}>
                    {title}
                  </h2>
                  <p className="text-xs font-semibold mb-3 relative z-10" style={{ color: accent }}>
                    {tagline}
                  </p>
                  <p className="text-sm leading-relaxed mb-5 relative z-10 flex-1" style={{ color: 'var(--fg-muted)' }}>
                    {description}
                  </p>

                  <div
                    className="flex items-center gap-1.5 text-sm font-medium mt-auto relative z-10 transition-transform group-hover:translate-x-1"
                    style={{ color: accent }}
                  >
                    Start workflow <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* ── Tools & Library ───────────────────────────────────── */}
          <div>
            <div className="flex items-center gap-2 mb-5 mt-2">
              <span className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--fg-muted)' }}>
                Tools & Library
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {tools.map(({ href, label, icon: Icon, description }) => (
                <Link key={href} href={href}>
                  <div
                    className="group rounded-xl p-4 flex flex-col gap-2 cursor-pointer transition-all hover:border-[var(--primary)]"
                    style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}
                    >
                      <Icon className="w-4 h-4 transition-colors group-hover:text-[var(--primary)]" />
                    </div>
                    <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{label}</span>
                    <span className="text-xs leading-snug" style={{ color: 'var(--fg-subtle)' }}>{description}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
