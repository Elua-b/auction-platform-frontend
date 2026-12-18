'use client'

import React, { useEffect, useState } from "react"
import { useAuth } from '@/lib/auth-context'
import { usePathname, useRouter } from 'next/navigation'
import DashboardSidebar from "@/components/dashboard-sidebar"
import { BrandLogo } from "@/components/brand-logo"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isAuthenticated, loading, user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push(`/auth?redirect=${encodeURIComponent(pathname || '/')}`)
    }
  }, [isAuthenticated, loading, pathname, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading your account…</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <DashboardSidebar user={user} onLogout={logout} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur lg:hidden">
          <BrandLogo size="sm" />
          <Button
            variant="ghost"
            size="icon"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsMobileMenuOpen(open => !open)}
            className="rounded-full"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </header>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-border bg-card pb-6 lg:hidden">
            <DashboardSidebar user={user} onLogout={logout} mobile onNavigate={() => setIsMobileMenuOpen(false)} />
          </div>
        )}

        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  )
}
