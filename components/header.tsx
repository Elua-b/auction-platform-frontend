'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search, Menu, User, LogOut, LayoutDashboard, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand-logo'
import { useAuth } from '@/lib/auth-context'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function Header() {
  const { user, logout, isAuthenticated } = useAuth()
  const pathname = usePathname()
  const dashboardHref = user?.userType === 'SELLER' ? '/seller/dashboard' : '/buyer/dashboard'

  const links = [
    { href: '/', label: 'The Stage' },
    { href: '/browse', label: 'Inventory' },
    { href: '/events', label: 'Live Theatre' },
    ...(isAuthenticated ? [{ href: dashboardHref, label: 'Control Center' }] : []),
  ]

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname?.startsWith(href))

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex h-20 items-center justify-between gap-6">
          <BrandLogo />

          <nav className="hidden items-center gap-9 lg:flex">
            {links.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-2 text-sm font-medium transition-colors ${
                  isActive(link.href) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute -bottom-0.5 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-primary" />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              aria-label="Search"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:flex"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-3 rounded-full py-1 pl-1 pr-1 transition-colors hover:bg-secondary md:pl-4">
                    <span className="hidden text-right md:block">
                      <span className="block text-sm font-medium leading-tight text-foreground">{user?.name}</span>
                      <span className="block text-xs capitalize leading-tight text-muted-foreground">
                        {user?.userType?.toLowerCase()}
                      </span>
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">
                      <User className="h-[18px] w-[18px]" />
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="mt-2 w-56 rounded-2xl border-border p-2 shadow-xl">
                  <DropdownMenuLabel className="px-3 py-2 text-xs font-medium text-muted-foreground">My account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={dashboardHref} className="flex cursor-pointer items-center gap-3 rounded-xl p-3 text-sm">
                      <LayoutDashboard className="h-4 w-4" />
                      Command Center
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={logout}
                    className="flex cursor-pointer items-center gap-3 rounded-xl p-3 text-sm text-destructive focus:text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="hidden px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
                >
                  Sign In
                </Link>
                <Button asChild className="h-11 gap-2 px-6">
                  <Link href="/auth/register">
                    Register Port
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </>
            )}

            <button aria-label="Menu" className="text-foreground lg:hidden">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
