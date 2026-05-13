'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Bell, Check, ChevronDown, Plus, User } from 'lucide-react'
import { useBrand } from '@/components/brand/useBrand'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface HeaderProps {
  title: string
  description?: string
}

export default function Header({ title, description }: HeaderProps) {
  const { data: session } = useSession()
  const { brands, activeBrand, setActiveBrand, loading } = useBrand()
  const isAdmin = session?.user?.role === 'admin'

  return (
    <header
      className="flex items-center justify-between px-8 py-5 border-b shrink-0"
      style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}
    >
      <div>
        <h1 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>
          {title}
        </h1>
        {description && (
          <p className="text-sm mt-0.5" style={{ color: 'var(--fg-muted)' }}>
            {description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {!loading && brands.length === 0 ? (
          <div
            className="flex items-center gap-2 h-8 px-3 rounded-md text-sm border"
            style={{ color: 'var(--fg-muted)', borderColor: 'var(--border)' }}
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: 'var(--fg-subtle)' }}
            />
            No brands assigned
          </div>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 h-8">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: activeBrand?.color ?? 'var(--fg-subtle)' }}
                />
                <span className="text-sm">
                  {loading ? 'Loading…' : activeBrand?.name ?? 'Select Brand'}
                </span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Active Brand</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {brands.map((brand) => (
                <DropdownMenuItem
                  key={brand.id}
                  onClick={() => setActiveBrand(brand)}
                  className="gap-2"
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: brand.color }} />
                  <span className="flex-1 truncate">{brand.name}</span>
                  {activeBrand?.id === brand.id && <Check className="w-3.5 h-3.5 text-primary" />}
                </DropdownMenuItem>
              ))}
              {isAdmin && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/brands" className="gap-2">
                      <Plus className="w-3.5 h-3.5" />
                      Manage Brands
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Bell className="w-4 h-4" />
        </Button>

        <Button variant="outline" size="sm" className="gap-2 h-8">
          <div
            className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
          >
            {session?.user?.name?.[0]?.toUpperCase() ?? <User className="w-3 h-3" />}
          </div>
          {session?.user?.name ?? 'User'}
        </Button>
      </div>
    </header>
  )
}
