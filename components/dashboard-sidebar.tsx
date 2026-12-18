'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import {
  LayoutDashboard,
  Package,
  Gavel,
  Calendar,
  LogOut,
  ShoppingBag,
  Plus,
  Store,
  Search,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand-logo'
import { cn } from '@/lib/utils'

interface SidebarProps {
  user: {
    name: string
    email: string
    userType: string
  } | null
  onLogout: () => void
  /** Render inside the mobile menu instead of as the fixed desktop column */
  mobile?: boolean
  onNavigate?: () => void
}

interface NavLink {
  label: string
  icon: LucideIcon
  href: string
}

const LINKS: Record<string, NavLink[]> = {
  BUYER: [
    { label: 'Overview', icon: LayoutDashboard, href: '/buyer/dashboard' },
    { label: 'Browse items', icon: Search, href: '/buyer/dashboard?tab=products' },
    { label: 'Live events', icon: Calendar, href: '/buyer/dashboard?tab=events' },
    { label: 'My bids', icon: Gavel, href: '/buyer/dashboard?tab=bids' },
    { label: 'Orders', icon: ShoppingBag, href: '/buyer/dashboard?tab=orders' },
  ],
  SELLER: [
    { label: 'Overview', icon: LayoutDashboard, href: '/seller/dashboard' },
    { label: 'Products', icon: Package, href: '/seller/dashboard?tab=products' },
    { label: 'Auctions & events', icon: Calendar, href: '/seller/dashboard?tab=events' },
    { label: 'Sales', icon: ShoppingBag, href: '/seller/dashboard?tab=sales' },
  ],
  ADMIN: [{ label: 'Overview', icon: LayoutDashboard, href: '/admin/dashboard' }],
}

function NavLinks({ links, onNavigate }: { links: NavLink[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const isActive = (href: string) => {
    const [path, query] = href.split('?')
    if (pathname !== path) return false
    const tab = new URLSearchParams(query || '').get('tab')
    return (searchParams.get('tab') || null) === tab
  }

  return (
    <>
      {links.map(link => {
        const active = isActive(link.href)
        return (
          <Link
            key={link.label}
            href={link.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
              active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
            )}
          >
            <link.icon className="h-[18px] w-[18px]" />
            {link.label}
          </Link>
        )
      })}
    </>
  )
}

export default function DashboardSidebar({ user, onLogout, mobile, onNavigate }: SidebarProps) {
  const role = (user?.userType || 'BUYER').toUpperCase()
  const links = LINKS[role] || LINKS.BUYER
  const initials = (user?.name || '?')
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <aside
      className={cn(
        'flex flex-col bg-card',
        mobile ? 'h-full w-full' : 'sticky top-0 z-40 hidden h-screen w-64 shrink-0 border-r border-border lg:flex',
      )}
    >
      {!mobile && (
        <div className="px-6 pb-4 pt-7">
          <BrandLogo />
        </div>
      )}

      {/* Account */}
      <div className="mx-4 mt-2 flex items-center gap-3 rounded-2xl bg-secondary/60 p-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{user?.name || 'My account'}</p>
          <p className="text-xs capitalize text-muted-foreground">{role.toLowerCase()} account</p>
        </div>
      </div>

      <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-3">
        <p className="mb-2 px-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Menu</p>
        <Suspense fallback={null}>
          <NavLinks links={links} onNavigate={onNavigate} />
        </Suspense>
      </nav>

      <div className="space-y-2 border-t border-border p-4">
        {role === 'SELLER' ? (
          <Button asChild className="w-full gap-2">
            <Link href="/seller/products/create" onClick={onNavigate}>
              <Plus className="h-4 w-4" /> New product
            </Link>
          </Button>
        ) : (
          <Button asChild variant="outline" className="w-full gap-2">
            <Link href="/" onClick={onNavigate}>
              <Store className="h-4 w-4" /> Visit marketplace
            </Link>
          </Button>
        )}
        <Button
          onClick={onLogout}
          variant="ghost"
          className="w-full justify-start gap-3 rounded-xl text-sm text-muted-foreground hover:bg-destructive/5 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </div>
    </aside>
  )
}
