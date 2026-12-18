'use client'

import { useEffect, useMemo, useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { productAPI, categoryAPI, auctionAPI, eventAPI, bidAPI, orderAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Gavel, Trophy, Wallet, Heart, Calendar, Clock, Package, Search, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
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
  categoryId: string
  category?: { id: string; name: string }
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
  _count?: { bids: number }
}

interface Category {
  id: string
  name: string
}

interface Bid {
  id: string
  amount: number
  createdAt: string
  auctionId?: string
  eventProductId?: string
  auction?: { id: string; status: string; endTime: string; product: Product }
  eventProduct?: { id: string; product: Product; event: { id: string; title: string; status: string } }
}

interface Order {
  id: string
  amount: number
  paymentStatus: string
  shippingStatus: string
  product: Product
  createdAt: string
}

interface EventItem {
  id: string
  title: string
  description?: string
  date: string
  startTime: string
  status: string
  _count?: { products: number }
}

/** One row per item the buyer has bid on, with their highest bid and standing. */
interface MyBid {
  key: string
  product: Product
  myBid: number
  currentPrice: number
  standing: 'WINNING' | 'OUTBID' | 'WON' | 'LOST'
  status: string
  endTime?: string
  href: string
  source: string
  lastBidAt: string
}

const SECTIONS: Record<string, { title: string; description: string }> = {
  stats: { title: '', description: '' },
  events: { title: 'Live events', description: 'Join scheduled live auctions and bid in real time.' },
  products: { title: 'Browse items', description: 'Items currently open for timed bidding.' },
  bids: { title: 'My bids', description: 'Every item you have bid on and where you stand.' },
  orders: { title: 'Orders', description: 'Items you have won and their payment status.' },
}

function BuyerDashboardContent() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const tab = SECTIONS[searchParams.get('tab') || ''] ? searchParams.get('tab')! : 'stats'

  const [products, setProducts] = useState<Product[]>([])
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [events, setEvents] = useState<EventItem[]>([])
  const [bids, setBids] = useState<Bid[]>([])
  const [watchlist, setWatchlist] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    try {
      setWatchlist(JSON.parse(localStorage.getItem('watchlist') || '[]'))
    } catch {
      setWatchlist([])
    }
  }, [])

  useEffect(() => {
    if (!user?.id) return
    const load = async () => {
      setLoading(true)
      try {
        const [p, c, a, o, e, b] = await Promise.all([
          productAPI.getAll({ standalone: true }),
          categoryAPI.getAll(),
          auctionAPI.getAll(),
          orderAPI.getMyOrders(),
          eventAPI.getAll(),
          bidAPI.getByUser(user.id),
        ])
        setProducts(Array.isArray(p) ? p : [])
        setCategories(Array.isArray(c) ? c : [])
        setAuctions(Array.isArray(a) ? a : [])
        setOrders(Array.isArray(o) ? o : [])
        setEvents(Array.isArray(e) ? e : [])
        setBids(Array.isArray(b) ? b : [])
      } catch (error) {
        console.error('Failed to load dashboard:', error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user?.id])

  /* ---------- derived data ---------- */

  const wonProductIds = useMemo(() => new Set(orders.map(o => o.product?.id)), [orders])

  const myBids: MyBid[] = useMemo(() => {
    const byItem = new Map<string, MyBid>()
    for (const bid of bids) {
      const product = bid.auction?.product || bid.eventProduct?.product
      if (!product) continue
      const key = bid.auctionId || bid.eventProductId || product.id
      const status = bid.auction?.status || bid.eventProduct?.event?.status || ''
      const existing = byItem.get(key)
      const myBid = Math.max(existing?.myBid || 0, bid.amount)
      const currentPrice = Math.max(product.currentPrice || 0, product.startingPrice || 0, myBid)
      const ended = ['ENDED', 'FINISHED', 'COMPLETED'].includes(status)
      const leading = myBid >= currentPrice
      const standing: MyBid['standing'] = ended
        ? wonProductIds.has(product.id) || leading ? 'WON' : 'LOST'
        : leading ? 'WINNING' : 'OUTBID'
      byItem.set(key, {
        key,
        product,
        myBid,
        currentPrice,
        standing,
        status,
        endTime: bid.auction?.endTime,
        href: bid.auctionId ? `/auction/${product.id}` : `/events/${bid.eventProduct?.event?.id}`,
        source: bid.auctionId ? 'Timed auction' : bid.eventProduct?.event?.title || 'Live event',
        lastBidAt: existing && existing.lastBidAt > bid.createdAt ? existing.lastBidAt : bid.createdAt,
      })
    }
    return [...byItem.values()].sort((a, b) => b.lastBidAt.localeCompare(a.lastBidAt))
  }, [bids, wonProductIds])

  const activeBids = myBids.filter(b => b.standing === 'WINNING' || b.standing === 'OUTBID')
  const winningCount = activeBids.filter(b => b.standing === 'WINNING').length
  const totalSpent = orders.reduce((sum, o) => sum + (o.amount || 0), 0)

  const liveAuctions = useMemo(
    () =>
      auctions
        .filter(a => a.status === 'ACTIVE' && a.product)
        .sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime()),
    [auctions],
  )

  const upcomingEvents = useMemo(
    () =>
      events
        .filter(e => ['LIVE', 'SCHEDULED', 'UPCOMING'].includes(e.status))
        .sort((a, b) => (a.status === 'LIVE' ? -1 : b.status === 'LIVE' ? 1 : new Date(a.date).getTime() - new Date(b.date).getTime())),
    [events],
  )

  const auctionByProduct = useMemo(() => new Map(auctions.map(a => [a.productId, a])), [auctions])

  const browseItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter(
      p =>
        (category === 'all' || p.categoryId === category) &&
        (!q || p.title.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)),
    )
  }, [products, search, category])

  const firstName = user?.name?.split(' ')[0] || 'there'

  if (loading) return <DashboardSkeleton />

  return (
    <DashboardShell>
      {tab === 'stats' ? (
        <PageHeader
          eyebrow="Buyer dashboard"
          title={`${greeting()}, ${firstName}`}
          description="Track your bids, follow live events and manage the items you have won."
          actions={
            <Button asChild className="gap-2">
              <Link href="/buyer/dashboard?tab=products">
                Browse items <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          }
        />
      ) : (
        <PageHeader eyebrow="Buyer dashboard" title={SECTIONS[tab].title} description={SECTIONS[tab].description} />
      )}

      {/* ---------------- Overview ---------------- */}
      {tab === 'stats' && (
        <>
          <StatGrid>
            <StatCard icon={Gavel} label="Active bids" value={activeBids.length} hint={`${winningCount} currently winning`} highlight />
            <StatCard icon={Trophy} label="Items won" value={orders.length} hint="All time" />
            <StatCard icon={Wallet} label="Total spent" value={formatCurrency(totalSpent)} hint="Across all orders" />
            <StatCard icon={Heart} label="Watchlist" value={watchlist.length} hint="Saved items" />
          </StatGrid>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="min-w-0 space-y-6 lg:col-span-2">
              <Panel title="Your bids" description="Your highest bid on each item" action={{ label: 'View all', href: '/buyer/dashboard?tab=bids' }}>
                {myBids.length === 0 ? (
                  <EmptyState
                    compact
                    icon={Gavel}
                    title="You haven't placed any bids yet"
                    description="Find something you like and place your first bid."
                    action={<Button asChild size="sm"><Link href="/buyer/dashboard?tab=products">Browse items</Link></Button>}
                  />
                ) : (
                  <List>
                    {myBids.slice(0, 5).map(b => (
                      <ListRow key={b.key} href={b.href}>
                        <Thumb src={b.product.image} alt={b.product.title} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{b.product.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {b.source}
                            {b.endTime && b.standing !== 'WON' && b.standing !== 'LOST' ? ` · ${timeLeft(b.endTime)}` : ''}
                          </p>
                        </div>
                        <div className="hidden text-right sm:block">
                          <p className="font-medium">{formatCurrency(b.myBid)}</p>
                          <p className="text-xs text-muted-foreground">Top: {formatCurrency(b.currentPrice)}</p>
                        </div>
                        <StatusPill status={b.standing} />
                      </ListRow>
                    ))}
                  </List>
                )}
              </Panel>

              <Panel title="Ending soon" description="Timed auctions closing next" action={{ label: 'Browse all', href: '/buyer/dashboard?tab=products' }}>
                {liveAuctions.length === 0 ? (
                  <EmptyState compact icon={Clock} title="No live auctions right now" description="Check back soon or join an upcoming live event." />
                ) : (
                  <List>
                    {liveAuctions.slice(0, 4).map(a => (
                      <ListRow key={a.id} href={`/auction/${a.productId}`}>
                        <Thumb src={a.product?.image} alt={a.product?.title || ''} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{a.product?.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {a.product?.category?.name || 'Auction'} · {a._count?.bids ?? 0} {a._count?.bids === 1 ? 'bid' : 'bids'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(Math.max(a.product?.currentPrice || 0, a.product?.startingPrice || 0))}</p>
                          <p className="text-xs font-medium text-warning">{timeLeft(a.endTime)}</p>
                        </div>
                      </ListRow>
                    ))}
                  </List>
                )}
              </Panel>
            </div>

            <div className="min-w-0 space-y-6">
              <Panel title="Upcoming live events" action={{ label: 'All events', href: '/buyer/dashboard?tab=events' }}>
                {upcomingEvents.length === 0 ? (
                  <EmptyState compact icon={Calendar} title="No events scheduled" />
                ) : (
                  <List>
                    {upcomingEvents.slice(0, 3).map(e => (
                      <ListRow key={e.id} href={`/events/${e.id}`}>
                        <DateBadge date={e.date} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{e.title}</p>
                          <p className="text-xs text-muted-foreground">Starts {e.startTime}</p>
                        </div>
                        {e.status === 'LIVE' && <StatusPill status="LIVE" />}
                      </ListRow>
                    ))}
                  </List>
                )}
              </Panel>

              <Panel title="Recent orders" action={{ label: 'All orders', href: '/buyer/dashboard?tab=orders' }}>
                {orders.length === 0 ? (
                  <EmptyState compact icon={ShoppingBag} title="No orders yet" description="Items you win will appear here." />
                ) : (
                  <List>
                    {orders.slice(0, 3).map(o => (
                      <ListRow key={o.id}>
                        <Thumb src={o.product?.image} alt={o.product?.title} className="h-10 w-10" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{o.product?.title}</p>
                          <p className="text-xs text-muted-foreground">{formatCurrency(o.amount)}</p>
                        </div>
                        <StatusPill status={o.paymentStatus} />
                      </ListRow>
                    ))}
                  </List>
                )}
              </Panel>

              <Card className="rounded-2xl border-none bg-primary p-6 text-primary-foreground">
                <Sparkles className="mb-3 h-5 w-5 text-primary-foreground/70" />
                <p className="font-serif text-xl leading-snug">Never miss the final seconds.</p>
                <p className="mt-1 text-sm text-primary-foreground/70">Save items to your watchlist and we'll keep them one click away.</p>
              </Card>
            </div>
          </div>
        </>
      )}

      {/* ---------------- Live events ---------------- */}
      {tab === 'events' && (
        upcomingEvents.length === 0 ? (
          <Card className="surface"><EmptyState icon={Calendar} title="No live events scheduled" description="New events are announced regularly. Check back soon." /></Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.map(e => (
              <Card key={e.id} className="surface flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <DateBadge date={e.date} />
                  <StatusPill status={e.status} />
                </div>
                <h3 className="mt-5 text-2xl">{e.title}</h3>
                {e.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{e.description}</p>}
                <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> {e.startTime}</span>
                  {e._count && <span className="inline-flex items-center gap-1.5"><Package className="h-4 w-4" /> {e._count.products} {e._count.products === 1 ? 'lot' : 'lots'}</span>}
                </div>
                <Button asChild className="mt-6 w-full" variant={e.status === 'LIVE' ? 'default' : 'outline'}>
                  <Link href={`/events/${e.id}`}>{e.status === 'LIVE' ? 'Join live now' : 'View event'}</Link>
                </Button>
              </Card>
            ))}
          </div>
        )
      )}

      {/* ---------------- Browse ---------------- */}
      {tab === 'products' && (
        <>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative md:w-72 md:shrink-0">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search items"
                className="h-11 rounded-full border-border bg-card pl-11"
              />
            </div>
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1">
              {[{ id: 'all', name: 'All' }, ...categories].map(c => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`h-11 shrink-0 rounded-full border px-4 text-sm transition-colors ${
                    category === c.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {browseItems.length === 0 ? (
            <Card className="surface"><EmptyState icon={Search} title="No items match your search" description="Try another keyword or category." /></Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {browseItems.map(p => {
                const a = auctionByProduct.get(p.id)
                const saved = watchlist.includes(p.id)
                return (
                  <Link key={p.id} href={`/products/${p.id}`} className="group">
                    <Card className="surface h-full overflow-hidden transition-shadow group-hover:shadow-lg">
                      <div className="relative aspect-[4/3]">
                        <Thumb src={p.image} alt={p.title} className="h-full w-full rounded-none" />
                        <div className="absolute left-3 top-3 flex gap-2">{a && <StatusPill status={a.status} />}</div>
                        {saved && (
                          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-card text-primary shadow">
                            <Heart className="h-4 w-4 fill-current" />
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <p className="text-xs text-muted-foreground">{p.category?.name || categories.find(c => c.id === p.categoryId)?.name}</p>
                        <p className="mt-1 truncate font-medium">{p.title}</p>
                        <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
                          <div>
                            <p className="text-xs text-muted-foreground">{(p.currentPrice || 0) > p.startingPrice ? 'Current bid' : 'Starting price'}</p>
                            <p className="font-serif text-xl">{formatCurrency(Math.max(p.currentPrice || 0, p.startingPrice))}</p>
                          </div>
                          {a && a.status === 'ACTIVE' && <p className="text-xs font-medium text-warning">{timeLeft(a.endTime)}</p>}
                          {a && a.status === 'UPCOMING' && <p className="text-xs text-muted-foreground">Opens {formatDate(a.startTime)}</p>}
                        </div>
                      </div>
                    </Card>
                  </Link>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* ---------------- My bids ---------------- */}
      {tab === 'bids' && (
        <Card className="surface overflow-hidden">
          {myBids.length === 0 ? (
            <EmptyState
              icon={Gavel}
              title="No bids yet"
              description="When you bid on an item, you'll see here whether you're winning."
              action={<Button asChild><Link href="/buyer/dashboard?tab=products">Browse items</Link></Button>}
            />
          ) : (
            <DataTable head={['Item', 'Your bid', 'Highest bid', 'Status', '']}>
              {myBids.map(b => (
                <tr key={b.key} className="transition-colors hover:bg-secondary/40">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Thumb src={b.product.image} alt={b.product.title} className="h-10 w-10" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{b.product.title}</p>
                        <p className="text-xs text-muted-foreground">{b.source}</p>
                      </div>
                    </div>
                  </td>
                  <td className={`${td} font-medium`}>{formatCurrency(b.myBid)}</td>
                  <td className={`${td} text-muted-foreground`}>{formatCurrency(b.currentPrice)}</td>
                  <td className={td}><StatusPill status={b.standing} /></td>
                  <td className={`${td} text-right`}>
                    <Button asChild size="sm" variant={b.standing === 'OUTBID' ? 'default' : 'outline'}>
                      <Link href={b.href}>{b.standing === 'OUTBID' ? 'Bid again' : 'View'}</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </Card>
      )}

      {/* ---------------- Orders ---------------- */}
      {tab === 'orders' && (
        <Card className="surface overflow-hidden">
          {orders.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No orders yet" description="Items you win at auction will appear here with their payment status." />
          ) : (
            <DataTable head={['Item', 'Amount', 'Payment', 'Date', '']}>
              {orders.map(o => (
                <tr key={o.id} className="transition-colors hover:bg-secondary/40">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Thumb src={o.product?.image} alt={o.product?.title} className="h-10 w-10" />
                      <p className="truncate font-medium">{o.product?.title}</p>
                    </div>
                  </td>
                  <td className={`${td} font-medium`}>{formatCurrency(o.amount)}</td>
                  <td className={td}><StatusPill status={o.paymentStatus} /></td>
                  <td className={`${td} text-muted-foreground`}>{formatDate(o.createdAt)}</td>
                  <td className={`${td} text-right`}>
                    <Button size="sm" variant="outline" onClick={() => setSelectedOrder(o)}>Details</Button>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </Card>
      )}

      <Dialog open={!!selectedOrder} onOpenChange={open => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-md overflow-hidden rounded-3xl p-0">
          {selectedOrder && (
            <>
              <DialogHeader className="border-b border-border p-6 text-left">
                <DialogTitle className="font-serif text-2xl font-normal">Order details</DialogTitle>
                <DialogDescription className="text-xs">Order #{selectedOrder.id.slice(0, 8).toUpperCase()}</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 p-6">
                <div className="flex gap-4">
                  <Thumb src={selectedOrder.product?.image} alt={selectedOrder.product?.title} className="h-20 w-20" />
                  <div className="min-w-0">
                    <p className="font-medium">{selectedOrder.product?.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{selectedOrder.product?.description}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-secondary/60 p-4 text-sm">
                  <div><dt className="text-xs text-muted-foreground">Amount</dt><dd className="mt-1 font-serif text-xl">{formatCurrency(selectedOrder.amount)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Date</dt><dd className="mt-1 font-medium">{formatDate(selectedOrder.createdAt)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Payment</dt><dd className="mt-1"><StatusPill status={selectedOrder.paymentStatus} /></dd></div>
                  <div><dt className="text-xs text-muted-foreground">Delivery</dt><dd className="mt-1 font-medium capitalize">{selectedOrder.shippingStatus?.replace('_', ' ').toLowerCase()}</dd></div>
                </dl>
                <Button className="w-full" onClick={() => setSelectedOrder(null)}>Close</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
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

export default function BuyerDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <BuyerDashboardContent />
    </Suspense>
  )
}
