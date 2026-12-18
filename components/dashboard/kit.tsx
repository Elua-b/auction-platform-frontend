import React from 'react'
import Link from 'next/link'
import { ArrowRight, ImageIcon, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:px-8 md:py-10">{children}</div>
}

interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  actions?: React.ReactNode
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: React.ReactNode
  hint?: string
  highlight?: boolean
}

export function StatCard({ icon: Icon, label, value, hint, highlight }: StatCardProps) {
  return (
    <Card
      className={cn(
        'flex items-start gap-4 rounded-2xl p-5',
        highlight ? 'border-primary bg-primary text-primary-foreground' : 'surface',
      )}
    >
      <span
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
          highlight ? 'bg-white/10 text-primary-foreground' : 'bg-accent text-primary',
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className={cn('text-sm', highlight ? 'text-primary-foreground/75' : 'text-muted-foreground')}>{label}</p>
        <p className="mt-1 truncate font-serif text-[1.75rem] leading-tight">{value}</p>
        {hint && <p className={cn('mt-0.5 text-xs', highlight ? 'text-primary-foreground/60' : 'text-muted-foreground')}>{hint}</p>}
      </div>
    </Card>
  )
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
}

/* ------------------------------------------------------------------ */
/* Panels & lists                                                      */
/* ------------------------------------------------------------------ */

interface PanelProps {
  title: string
  description?: string
  action?: { label: string; href: string }
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}

export function Panel({ title, description, action, children, className, bodyClassName }: PanelProps) {
  return (
    <Card className={cn('surface min-w-0 overflow-hidden', className)}>
      <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
        <div>
          <h2 className="font-sans text-base font-semibold tracking-normal">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        {action && (
          <Link
            href={action.href}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            {action.label}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
      <div className={bodyClassName}>{children}</div>
    </Card>
  )
}

export function ListRow({ children, href }: { children: React.ReactNode; href?: string }) {
  const cls = 'flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-secondary/50'
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <div className={cls}>{children}</div>
  )
}

export function List({ children }: { children: React.ReactNode }) {
  return <div className="divide-y divide-border">{children}</div>
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  compact?: boolean
}

export function EmptyState({ icon: Icon, title, description, action, compact }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center text-center', compact ? 'px-6 py-10' : 'px-6 py-16')}>
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
        <Icon className="h-5 w-5" />
      </span>
      <p className="font-medium text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Status pill                                                         */
/* ------------------------------------------------------------------ */

type Tone = 'live' | 'success' | 'info' | 'warning' | 'danger' | 'neutral'

const TONES: Record<Tone, string> = {
  live: 'bg-primary text-primary-foreground',
  success: 'bg-success/10 text-success',
  info: 'bg-accent text-accent-foreground',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  neutral: 'bg-secondary text-muted-foreground',
}

const STATUS: Record<string, { label: string; tone: Tone }> = {
  ACTIVE: { label: 'Live', tone: 'live' },
  LIVE: { label: 'Live', tone: 'live' },
  UPCOMING: { label: 'Upcoming', tone: 'info' },
  SCHEDULED: { label: 'Scheduled', tone: 'info' },
  ENDED: { label: 'Ended', tone: 'neutral' },
  FINISHED: { label: 'Ended', tone: 'neutral' },
  COMPLETED: { label: 'Completed', tone: 'neutral' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
  AVAILABLE: { label: 'Available', tone: 'success' },
  AUCTIONED: { label: 'In auction', tone: 'info' },
  SOLD: { label: 'Sold', tone: 'neutral' },
  PAID: { label: 'Paid', tone: 'success' },
  PENDING: { label: 'Payment pending', tone: 'warning' },
  FAILED: { label: 'Payment failed', tone: 'danger' },
  WINNING: { label: 'Winning', tone: 'success' },
  OUTBID: { label: 'Outbid', tone: 'warning' },
  WON: { label: 'Won', tone: 'success' },
  LOST: { label: 'Not won', tone: 'neutral' },
}

export function StatusPill({ status, className }: { status?: string; className?: string }) {
  const key = (status || '').toUpperCase()
  const s = STATUS[key] || { label: key ? key.charAt(0) + key.slice(1).toLowerCase() : 'Unknown', tone: 'neutral' as Tone }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium',
        TONES[s.tone],
        className,
      )}
    >
      {s.tone === 'live' && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {s.label}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export function Thumb({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  return (
    <span
      className={cn(
        'flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary to-ink text-white/40',
        className,
      )}
    >
      {src ? <img src={src} alt={alt} className="h-full w-full object-cover" /> : <ImageIcon className="h-5 w-5" />}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function timeLeft(end: string | Date, now = Date.now()): string {
  const ms = new Date(end).getTime() - now
  if (ms <= 0) return 'Ended'
  const m = Math.floor(ms / 60000)
  const d = Math.floor(m / 1440)
  const h = Math.floor((m % 1440) / 60)
  if (d > 0) return `${d}d ${h}h left`
  if (h > 0) return `${h}h ${m % 60}m left`
  return `${Math.max(m, 1)}m left`
}

export function formatDate(d: string | Date, withTime = false): string {
  return new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

export function greeting(): string {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export function DateBadge({ date }: { date: string }) {
  const d = new Date(date)
  return (
    <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-accent text-primary">
      <span className="text-[10px] font-semibold uppercase leading-none">{d.toLocaleDateString('en-GB', { month: 'short' })}</span>
      <span className="font-serif text-xl leading-none">{d.getDate()}</span>
    </span>
  )
}

/* Table primitives with consistent styling */
export function DataTable({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            {head.map((h, i) => (
              <th key={h || i} className={cn('px-6 py-3 font-medium', i === head.length - 1 && 'text-right')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  )
}

export const td = 'px-6 py-4 align-middle'
