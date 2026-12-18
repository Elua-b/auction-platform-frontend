'use client'

import { useEffect, useMemo, useState, Suspense, useCallback } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { productAPI, auctionAPI, eventAPI, orderAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Plus, Wallet, ShoppingBag, Gavel, Package, Calendar, Clock, Trash2, BarChart3, Settings2 } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { formatCurrency } from '@/lib/utils'
import {
  DashboardShell,
  PageHeader,
  StatCard,
  StatGrid,
  Panel,
  List,
  ListRow,
  EmptyState,
  StatusPill,
  Thumb,
  DataTable,
  td,
  timeLeft,
  formatDate,
  greeting,
  DateBadge,
} from '@/components/dashboard/kit'

interface Product {
  id: string
  title: string
  description: string
  image?: string
  startingPrice: number
  currentPrice?: number
  category?: { name: string }
  status: string
  createdAt: string
}

interface Auction {
  id: string
  productId: string
  startTime: string
  endTime: string
  status: string
  product?: Product
}

interface EventItem {
  id: string
  title: string
  date: string
  startTime: string
  status: string
  _count?: { products: number }
}

interface Sale {
  id: string
  amount: number
  paymentStatus: string
  createdAt: string
  product: Product
  user: { name: string; email: string }
}

const SECTIONS: Record<string, { title: string; description: string }> = {
  stats: { title: '', description: '' },
  events: { title: 'Auctions & events', description: 'Your timed auctions and scheduled live events.' },
  products: { title: 'Products', description: 'Everything you have listed for sale.' },
  sales: { title: 'Sales', description: 'Items sold and their payment status.' },
}

function SellerDashboardContent() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const tab = SECTIONS[searchParams.get('tab') || ''] ? searchParams.get('tab')! : 'stats'

  const [products, setProducts] = useState<Product[]>([])
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [events, setEvents] = useState<EventItem[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [confirm, setConfirm] = useState<{ kind: 'delete-event' | 'end-event'; id: string; name: string } | null>(null)

  const loadData = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const [p, a, e, s] = await Promise.all([
        productAPI.getAll({ sellerId: user.id }),
        auctionAPI.getBySeller(user.id),
        eventAPI.getAll(user.id),
        orderAPI.getSellerOrders(),
      ])
      setProducts(Array.isArray(p) ? p : [])
      setAuctions(Array.isArray(a) ? a : [])
      setEvents(Array.isArray(e) ? e : [])
      setSales(Array.isArray(s) ? s : [])
    } catch (error) {
      console.error('Failed to load dashboard:', error)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleConfirm = async () => {
    if (!confirm) return
    try {
      if (confirm.kind === 'end-event') await eventAPI.end(confirm.id)
      else await eventAPI.delete(confirm.id)
      await loadData()
    } catch (error) {
      console.error('Action failed:', error)
    } finally {
      setConfirm(null)
    }
  }

  /* ---------- derived data ---------- */

  const revenue = sales.reduce((sum, s) => sum + (s.amount || 0), 0)
  const paidRevenue = sales.filter(s => s.paymentStatus === 'PAID').reduce((sum, s) => sum + s.amount, 0)
  const liveAuctions = auctions.filter(a => a.status === 'ACTIVE')
  const upcomingAuctions = auctions.filter(a => a.status === 'UPCOMING')
  const activeListings = useMemo(
    () => [...liveAuctions, ...upcomingAuctions].sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime()),
    [liveAuctions, upcomingAuctions],
  )
  const upcomingEvents = events.filter(e => ['LIVE', 'SCHEDULED', 'UPCOMING'].includes(e.status))
  const pastEvents = events.filter(e => !['LIVE', 'SCHEDULED', 'UPCOMING'].includes(e.status))

  const chartData = useMemo(() => {
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - (29 - i))
      return d
    })
    return days.map(d => {
      const key = d.toDateString()
      const total = sales.filter(s => new Date(s.createdAt).toDateString() === key).reduce((sum, s) => sum + s.amount, 0)
      return { name: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), value: total }
    })
  }, [sales])
  const hasRecentSales = chartData.some(d => d.value > 0)

  const firstName = user?.name?.split(' ')[0] || 'there'

  if (loading) return <DashboardSkeleton />

  const newButtons = (
    <>
      <Button asChild variant="outline" className="gap-2">
        <Link href="/seller/events/create"><Calendar className="h-4 w-4" /> New event</Link>
      </Button>
      <Button asChild className="gap-2">
        <Link href="/seller/products/create"><Plus className="h-4 w-4" /> New product</Link>
      </Button>
    </>
  )

  return (
    <DashboardShell>
      {tab === 'stats' ? (
        <PageHeader
          eyebrow="Seller dashboard"
          title={`${greeting()}, ${firstName}`}
          description="Here's how your listings and sales are doing."
          actions={newButtons}
        />
      ) : (
        <PageHeader eyebrow="Seller dashboard" title={SECTIONS[tab].title} description={SECTIONS[tab].description} actions={newButtons} />
      )}

      {/* ---------------- Overview ---------------- */}
      {tab === 'stats' && (
        <>
          <StatGrid>
            <StatCard icon={Wallet} label="Total sales" value={formatCurrency(revenue)} hint={`${formatCurrency(paidRevenue)} paid`} highlight />
            <StatCard icon={ShoppingBag} label="Items sold" value={sales.length} hint="All time" />
            <StatCard icon={Gavel} label="Live auctions" value={liveAuctions.length} hint={`${upcomingAuctions.length} upcoming`} />
            <StatCard icon={Package} label="Products listed" value={products.length} hint={`${products.filter(p => p.status === 'AVAILABLE').length} available`} />
          </StatGrid>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Panel title="Sales" description="Last 30 days" className="lg:col-span-2" bodyClassName="p-6">
              {hasRecentSales ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} interval={6} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip
                        cursor={{ fill: 'hsl(var(--secondary))' }}
                        formatter={(v: number) => [formatCurrency(v), 'Sales']}
                        contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', fontSize: 12 }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={18} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState compact icon={BarChart3} title="No sales in the last 30 days" description="Sales will appear here as soon as your items sell." />
              )}
            </Panel>

            <Panel title="Upcoming events" action={{ label: 'Manage', href: '/seller/dashboard?tab=events' }}>
              {upcomingEvents.length === 0 ? (
                <EmptyState
                  compact
                  icon={Calendar}
                  title="No events scheduled"
                  action={<Button asChild size="sm" variant="outline"><Link href="/seller/events/create">Schedule an event</Link></Button>}
                />
              ) : (
                <List>
                  {upcomingEvents.slice(0, 4).map(e => (
                    <ListRow key={e.id} href={`/seller/events/${e.id}/manage`}>
                      <DateBadge date={e.date} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{e.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {e.startTime}
                          {e._count ? ` · ${e._count.products} ${e._count.products === 1 ? 'lot' : 'lots'}` : ''}
                        </p>
                      </div>
                      {e.status === 'LIVE' && <StatusPill status="LIVE" />}
                    </ListRow>
                  ))}
                </List>
              )}
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel title="Active auctions" description="Live and upcoming timed auctions" action={{ label: 'View all', href: '/seller/dashboard?tab=events' }}>
              {activeListings.length === 0 ? (
                <EmptyState compact icon={Gavel} title="No active auctions" description="Start an auction from any of your products." />
              ) : (
                <List>
                  {activeListings.slice(0, 4).map(a => (
                    <ListRow key={a.id} href={`/seller/auctions/${a.id}`}>
                      <Thumb src={a.product?.image} alt={a.product?.title || ''} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{a.product?.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {a.status === 'ACTIVE' ? timeLeft(a.endTime) : `Opens ${formatDate(a.startTime, true)}`}
                        </p>
                      </div>
                      <div className="hidden text-right sm:block">
                        <p className="font-medium">{formatCurrency(Math.max(a.product?.currentPrice || 0, a.product?.startingPrice || 0))}</p>
                        <p className="text-xs text-muted-foreground">{(a.product?.currentPrice || 0) > (a.product?.startingPrice || 0) ? 'Top bid' : 'Starting price'}</p>
                      </div>
                      <StatusPill status={a.status} />
                    </ListRow>
                  ))}
                </List>
              )}
            </Panel>

            <Panel title="Recent sales" action={{ label: 'View all', href: '/seller/dashboard?tab=sales' }}>
              {sales.length === 0 ? (
                <EmptyState compact icon={ShoppingBag} title="No sales yet" description="Completed auctions will show up here." />
              ) : (
                <List>
                  {sales.slice(0, 4).map(s => (
                    <ListRow key={s.id}>
                      <Thumb src={s.product?.image} alt={s.product?.title} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{s.product?.title}</p>
                        <p className="text-xs text-muted-foreground">Sold to {s.user?.name} · {formatDate(s.createdAt)}</p>
                      </div>
                      <p className="hidden font-medium sm:block">{formatCurrency(s.amount)}</p>
                      <StatusPill status={s.paymentStatus} />
                    </ListRow>
                  ))}
                </List>
              )}
            </Panel>
          </div>
        </>
      )}

      {/* ---------------- Auctions & events ---------------- */}
      {tab === 'events' && (
        <>
          <Panel title="Timed auctions" description={`${liveAuctions.length} live · ${upcomingAuctions.length} upcoming`}>
            {auctions.length === 0 ? (
              <EmptyState
                icon={Gavel}
                title="No auctions yet"
                description="Open a product and start a timed auction for it."
                action={<Button asChild variant="outline"><Link href="/seller/dashboard?tab=products">Go to products</Link></Button>}
              />
            ) : (
              <DataTable head={['Item', 'Status', 'Timing', 'Price', '']}>
                {auctions.map(a => (
                  <tr key={a.id} className="transition-colors hover:bg-secondary/40">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <Thumb src={a.product?.image} alt={a.product?.title || ''} className="h-10 w-10" />
                        <p className="truncate font-medium">{a.product?.title}</p>
                      </div>
                    </td>
                    <td className={td}><StatusPill status={a.status} /></td>
                    <td className={`${td} text-muted-foreground`}>
                      {a.status === 'ACTIVE' ? timeLeft(a.endTime) : a.status === 'UPCOMING' ? `Opens ${formatDate(a.startTime, true)}` : `Ended ${formatDate(a.endTime)}`}
                    </td>
                    <td className={`${td} font-medium`}>{formatCurrency(Math.max(a.product?.currentPrice || 0, a.product?.startingPrice || 0))}</td>
                    <td className={`${td} text-right`}>
                      <Button asChild size="sm" variant="outline"><Link href={`/seller/auctions/${a.id}`}>Manage</Link></Button>
                    </td>
                  </tr>
                ))}
              </DataTable>
            )}
          </Panel>

          <Panel title="Live events" description={`${upcomingEvents.length} upcoming · ${pastEvents.length} past`}>
            {events.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No events yet"
                description="Host a live event to auction several items in one session."
                action={<Button asChild><Link href="/seller/events/create">Schedule your first event</Link></Button>}
              />
            ) : (
              <DataTable head={['Event', 'Date', 'Status', '']}>
                {[...upcomingEvents, ...pastEvents].map(e => (
                  <tr key={e.id} className="transition-colors hover:bg-secondary/40">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <DateBadge date={e.date} />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{e.title}</p>
                          {e._count && <p className="text-xs text-muted-foreground">{e._count.products} {e._count.products === 1 ? 'lot' : 'lots'}</p>}
                        </div>
                      </div>
                    </td>
                    <td className={`${td} text-muted-foreground`}>{formatDate(e.date)} · {e.startTime}</td>
                    <td className={td}><StatusPill status={e.status} /></td>
                    <td className={`${td} text-right`}>
                      <div className="flex justify-end gap-2">
                        <Button asChild size="sm" variant="outline" className="gap-1.5">
                          <Link href={`/seller/events/${e.id}/manage`}><Settings2 className="h-3.5 w-3.5" /> Manage</Link>
                        </Button>
                        <Button asChild size="sm">
                          <Link href={`/events/${e.id}`}>{e.status === 'LIVE' ? 'Open live room' : 'Preview'}</Link>
                        </Button>
                        {e.status === 'LIVE' && (
                          <Button size="sm" variant="outline" className="text-destructive" onClick={() => setConfirm({ kind: 'end-event', id: e.id, name: e.title })}>
                            End
                          </Button>
                        )}
                        {['SCHEDULED', 'UPCOMING'].includes(e.status) && (
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${e.title}`}
                            className="h-9 w-9 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setConfirm({ kind: 'delete-event', id: e.id, name: e.title })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </DataTable>
            )}
          </Panel>
        </>
      )}

      {/* ---------------- Products ---------------- */}
      {tab === 'products' && (
        <Card className="surface overflow-hidden">
          {products.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No products yet"
              description="Add your first product to start selling."
              action={<Button asChild className="gap-2"><Link href="/seller/products/create"><Plus className="h-4 w-4" /> New product</Link></Button>}
            />
          ) : (
            <DataTable head={['Product', 'Category', 'Status', 'Listed', 'Price', '']}>
              {products.map(p => (
                <tr key={p.id} className="transition-colors hover:bg-secondary/40">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Thumb src={p.image} alt={p.title} className="h-10 w-10" />
                      <p className="truncate font-medium">{p.title}</p>
                    </div>
                  </td>
                  <td className={`${td} text-muted-foreground`}>{p.category?.name || '—'}</td>
                  <td className={td}><StatusPill status={p.status} /></td>
                  <td className={`${td} text-muted-foreground`}>{formatDate(p.createdAt)}</td>
                  <td className={`${td} font-medium`}>{formatCurrency(Math.max(p.currentPrice || 0, p.startingPrice))}</td>
                  <td className={`${td} text-right`}>
                    <Button asChild size="sm" variant="outline"><Link href={`/seller/products/${p.id}`}>Manage</Link></Button>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </Card>
      )}

      {/* ---------------- Sales ---------------- */}
      {tab === 'sales' && (
        <Card className="surface overflow-hidden">
          {sales.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No sales yet" description="When an auction ends with a winning bid, the sale appears here." />
          ) : (
            <DataTable head={['Item', 'Buyer', 'Amount', 'Date', 'Payment']}>
              {sales.map(s => (
                <tr key={s.id} className="transition-colors hover:bg-secondary/40">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Thumb src={s.product?.image} alt={s.product?.title} className="h-10 w-10" />
                      <p className="truncate font-medium">{s.product?.title}</p>
                    </div>
                  </td>
                  <td className={td}>
                    <p className="font-medium">{s.user?.name}</p>
                    <p className="text-xs text-muted-foreground">{s.user?.email}</p>
                  </td>
                  <td className={`${td} font-medium`}>{formatCurrency(s.amount)}</td>
                  <td className={`${td} text-muted-foreground`}>{formatDate(s.createdAt)}</td>
                  <td className={`${td} text-right`}><StatusPill status={s.paymentStatus} /></td>
                </tr>
              ))}
            </DataTable>
          )}
        </Card>
      )}

      <ConfirmDialog
        isOpen={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleConfirm}
        title={confirm?.kind === 'end-event' ? 'End live event?' : 'Delete event?'}
        message={
          confirm?.kind === 'end-event'
            ? `Bidding on "${confirm?.name}" will close for everyone. This can't be undone.`
            : `"${confirm?.name}" will be permanently deleted.`
        }
        confirmText={confirm?.kind === 'end-event' ? 'End event' : 'Delete'}
      />
    </DashboardShell>
  )
}

function DashboardSkeleton() {
  return (
    <DashboardShell>
      <div className="h-16 w-72 animate-pulse rounded-xl bg-card" />
      <StatGrid>
        {[0, 1, 2, 3].map(i => <div key={i} className="h-28 animate-pulse rounded-2xl bg-card" />)}
      </StatGrid>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-80 animate-pulse rounded-2xl bg-card lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-2xl bg-card" />
      </div>
    </DashboardShell>
  )
}

export default function SellerDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <SellerDashboardContent />
    </Suspense>
  )
}
