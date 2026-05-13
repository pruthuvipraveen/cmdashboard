'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { signOut, useSession } from 'next-auth/react'
import { useState, useEffect } from 'react'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { LogoSymbol } from '@/components/ui/LogoSymbol'
import {
  Image,
  Video,
  FileText,
  Feather,
  Database,
  Settings,
  LogOut,
  LayoutDashboard,
  ChevronRight,
  BarChart3,
  Users,
  History,
  Palette,
  Layers,
  Lightbulb,
  Clapperboard,
} from 'lucide-react'

type NavItem = {
  href: string
  label: string
  icon: React.ElementType
  match?: (pathname: string) => boolean
  badge?: string
}

const studioNav: NavItem[] = [
  {
    href: '/',
    label: 'Workflows',
    icon: LayoutDashboard,
    match: (p) => p === '/',
  },
  { href: '/studio/image', label: 'Image', icon: Image },
  { href: '/studio/video', label: 'Video', icon: Video },
  { href: '/studio/content', label: 'Image + Content', icon: FileText },
  { href: '/studio/rewrite', label: 'Rewrite', icon: Feather },
  { href: '/studio/brainstorm', label: 'Brainstorm', icon: Lightbulb },
  { href: '/studio/viral-video', label: 'Viral Video', icon: Clapperboard },
]

const libraryNav: NavItem[] = [
  { href: '/overview', label: 'Overview', icon: BarChart3 },
  { href: '/history', label: 'History', icon: History },
  { href: '/samples', label: 'Content Library', icon: Database },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  const isAdmin = mounted && session?.user?.role === 'admin'

  return (
    <aside
      className="flex flex-col h-full w-60 shrink-0"
      style={{ background: 'var(--bg-2)', borderRight: '1px solid var(--border)' }}
    >
      <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
        >
          <LogoSymbol className="w-5 h-5 text-white" />
        </div>
        <span className="font-semibold text-sm gradient-text">Content Studio</span>
      </div>

      <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
        <NavGroup title="Studio" items={studioNav} pathname={pathname} />
        <Separator className="my-2" />
        <NavGroup title="Library" items={libraryNav} pathname={pathname} />
      </nav>

      <div className="p-3 border-t space-y-0.5" style={{ borderColor: 'var(--border)' }}>
        {isAdmin && (
          <>
            <NavLink
              item={{ href: '/users', label: 'Users', icon: Users }}
              pathname={pathname}
            />
            <NavLink
              item={{ href: '/settings', label: 'Settings', icon: Settings, badge: 'Admin' }}
              pathname={pathname}
            />
            <NavLink
              item={{ href: '/brands', label: 'Brands', icon: Layers }}
              pathname={pathname}
            />
            <NavLink
              item={{ href: '/studio/styles', label: 'Style Presets', icon: Palette }}
              pathname={pathname}
            />
          </>
        )}
        <motion.button
          whileHover={{ x: 2 }}
          onClick={() => signOut({ callbackUrl: `${window.location.origin}/login` })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
          style={{ color: 'var(--fg-muted)' }}
          onMouseEnter={(e) => {
            ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--danger)'
            ;(e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.08)'
          }}
          onMouseLeave={(e) => {
            ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--fg-muted)'
            ;(e.currentTarget as HTMLButtonElement).style.background = 'transparent'
          }}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign out
        </motion.button>
      </div>
    </aside>
  )
}

function NavGroup({ title, items, pathname }: { title: string; items: NavItem[]; pathname: string }) {
  return (
    <div className="space-y-0.5">
      <p className="px-3 pt-2 pb-1.5 text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--fg-subtle)' }}>
        {title}
      </p>
      {items.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
    </div>
  )
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = item.match ? item.match(pathname) : pathname.startsWith(item.href)
  const Icon = item.icon

  return (
    <Link href={item.href}>
      <motion.div
        whileHover={{ x: 2 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors relative',
          active
            ? 'bg-primary/10 text-primary font-medium'
            : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
        )}
      >
        {active && (
          <motion.div
            layoutId="active-pill"
            className="absolute inset-0 rounded-xl"
            style={{
              background: 'var(--primary-glow)',
              border: '1px solid rgba(239,76,74,0.2)',
            }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
          />
        )}
        <Icon className="w-4 h-4 relative z-10 shrink-0" />
        <span className="relative z-10">{item.label}</span>
        {item.badge && (
          <Badge variant="outline" className="ml-auto relative z-10 text-[10px] py-0 px-1.5">
            {item.badge}
          </Badge>
        )}
        {active && <ChevronRight className="w-3 h-3 ml-auto relative z-10 opacity-60" />}
      </motion.div>
    </Link>
  )
}
