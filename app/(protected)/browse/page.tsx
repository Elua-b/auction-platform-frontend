'use client'

import { useEffect, useState } from 'react'
import Header from '@/components/header'
import { useAuth } from '@/lib/auth-context'
import { eventAPI, auctionAPI, categoryAPI, productAPI } from '@/lib/api'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Calendar, Clock, Zap, Search, Filter, Gavel, Timer } from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface Event {
  id: string
  title: string
  description?: string
  date: string
  startTime: string
  status: string
}

interface Auction {
  id: string
  productId: string
  product: {
    id: string
    title: string
    description: string
    image?: string
    startingPrice: number
  }
  startTime: string
  endTime: string
  status: string
}

interface Category {
  id: string
  name: string
}

export default function BrowsePage() {
  const { user, logout } = useAuth()
  const [events, setEvents] = useState<Event[]>([])
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState<'ALL' | 'LIVE' | 'TIMED'>('ALL')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [eventsData, auctionsData, categoriesData] = await Promise.all([
        eventAPI.getAll(),
        auctionAPI.getAll('ACTIVE'),
        categoryAPI.getAll(),
      ])
      setEvents(eventsData.filter((e: Event) => e.status !== 'COMPLETED'))
      setAuctions(auctionsData)
      setCategories(categoriesData)
    } catch (error) {
      console.error('Failed to load browse data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredAuctions = auctions.filter(a => 
    a.product.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-secondary p-8 md:p-12">
      <main className="mx-auto max-w-7xl space-y-12">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
               <span className="text-xs font-semibold text-muted-foreground leading-none">Market Discovery</span>
               <div className="h-px w-8 bg-stone-200"></div>
            </div>
            <h1 className="text-4xl text-foreground mb-2 leading-none">Global Portfolio</h1>
            <p className="text-xs font-bold text-muted-foreground mt-3">Explore curated collections and live timed auctions</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="SEARCH REGISTRY..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 bg-white border-none text-foreground placeholder:text-stone-200 rounded-sm h-14 font-semibold text-xs focus-visible:ring-1 focus-visible:ring-primary shadow-sm transition-all"
              />
            </div>
            <Button variant="outline" className="w-full sm:w-auto border-stone-200 text-muted-foreground hover:bg-white hover:text-foreground h-14 px-8 font-semibold text-xs transition-all bg-white shadow-sm">
              <Filter className="w-4 h-4 mr-3" />
              Configure Filter
            </Button>
          </div>
        </div>

        {/* Filter Navigation */}
        <div className="flex gap-2 border-b border-stone-200 overflow-x-auto no-scrollbar">
          {[
            { id: 'ALL', label: 'All Inventory', icon: null },
            { id: 'LIVE', label: 'Live Theatres', icon: Zap },
            { id: 'TIMED', label: 'Timed Bidding', icon: Timer },
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-8 py-4 font-semibold text-xs transition-all relative ${filter === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-stone-600'}`}
            >
              <div className="flex items-center gap-2">
                {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                {tab.label}
              </div>
              {filter === tab.id && <div className="absolute bottom-0 left-0 w-full h-1 bg-primary" />}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xs font-semibold text-muted-foreground">Optimizing Global Feed...</p>
          </div>
        ) : (
          <div className="space-y-20">
            {/* Live Events Section */}
            {(filter === 'ALL' || filter === 'LIVE') && filteredEvents.length > 0 && (
              <section className="space-y-8">
                <div className="flex items-center gap-4">
                  <h2 className="text-[13px] text-foreground whitespace-nowrap">Live Entry Open</h2>
                  <div className="h-px bg-stone-200 flex-1"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredEvents.map(event => (
                    <Link key={event.id} href={`/events/${event.id}`} className="group h-full">
                      <Card className="bg-white border-none overflow-hidden rounded-sm shadow-sm hover:shadow-xl transition-all duration-500 h-full flex flex-col relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-primary animate-pulse" />
                        <div className="bg-gradient-to-br from-primary to-ink p-8 h-40 flex flex-col justify-end relative overflow-hidden">
                           <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/20 to-transparent pointer-events-none" />
                           <div className="flex justify-between items-center mb-4 relative z-10">
                              <Badge className="bg-primary/20 text-primary border-none rounded-full px-2 text-[11px] font-semibold uppercase tracking-wider">Active session</Badge>
                              <Zap className="w-4 h-4 text-primary animate-pulse" />
                           </div>
                           <h3 className="text-xl text-white group-hover:scale-[1.02] transition-transform duration-500 leading-tight relative z-10">{event.title}</h3>
                        </div>
                        <div className="p-8 flex-1 flex flex-col justify-between space-y-8">
                          <p className="text-[13px] text-muted-foreground font-bold leading-relaxed line-clamp-2">{event.description || 'Exclusive curated collection auction. Real-time bidding enabled.'}</p>
                          
                          <div className="space-y-4">
                            <div className="flex items-center justify-between pt-6 border-t border-stone-50">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs font-semibold text-stone-600">{new Date(event.date).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs font-semibold text-stone-600">{event.startTime}</span>
                              </div>
                            </div>
                            <Button className="w-full bg-primary hover:bg-primary/90 text-white font-semibold uppercase tracking-wider text-[11px] h-14 shadow-md transition-all group-hover:translate-y-[-2px]">
                              Enter Live Theatre
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Timed Auctions Section */}
            {(filter === 'ALL' || filter === 'TIMED') && filteredAuctions.length > 0 && (
              <section className="space-y-8">
                <div className="flex items-center gap-4">
                  <h2 className="text-[13px] text-muted-foreground whitespace-nowrap">Direct Acquisitions</h2>
                  <div className="h-px bg-stone-100 flex-1"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {filteredAuctions.map(auction => (
                    <Link key={auction.id} href={`/products/${auction.productId}`} className="group h-full">
                      <Card className="h-full bg-white border-none overflow-hidden rounded-sm shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col relative">
                        <div className="relative h-52 bg-stone-50 overflow-hidden border-b border-stone-50">
                          {auction.product.image ? (
                            <img src={auction.product.image} alt={auction.product.title} className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Gavel className="w-10 h-10 text-stone-100" />
                            </div>
                          )}
                          <div className="absolute top-4 right-4">
                             <Badge className="bg-white/90 backdrop-blur shadow-sm text-foreground text-[11px] font-semibold uppercase rounded-full px-2 py-1 border-none tracking-wider">TIMED</Badge>
                          </div>
                          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-stone-900/40 to-transparent p-4">
                            <div className="flex items-center gap-2 text-white text-[11px] font-semibold uppercase tracking-wider">
                              <Timer className="w-3.5 h-3.5 text-primary animate-pulse" />
                              <span className="bg-stone-900/80 px-2 py-1 rounded-sm">Ends {formatDistanceToNow(new Date(auction.endTime), { addSuffix: true }).toUpperCase()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="p-6 flex-1 flex flex-col flex-grow">
                          <h3 className="text-foreground text-[15px] leading-tight group-hover:text-primary transition-colors mb-2">{auction.product.title}</h3>
                          <p className="text-xs text-muted-foreground font-bold line-clamp-2 leading-relaxed mb-6">{auction.product.description}</p>
                          
                          <div className="mt-auto">
                            <div className="pt-4 border-t border-stone-50 flex items-center justify-between mb-4">
                               <div>
                                 <p className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider mb-0.5">Valuation Status</p>
                                 <p className="text-xl font-semibold text-foreground tracking-tight leading-none">{formatCurrency(auction.product.startingPrice)}</p>
                               </div>
                               <div className="w-8 h-8 rounded-sm bg-stone-50 flex items-center justify-center text-stone-200 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                                 <Gavel className="w-4 h-4" />
                               </div>
                            </div>
                            <Button className="w-full bg-white border border-stone-200 text-foreground hover:bg-primary hover:border-primary hover:text-white font-semibold uppercase tracking-wider text-[11px] h-12 transition-all">
                              Place Secure Bid
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {filteredEvents.length === 0 && filteredAuctions.length === 0 && (
              <div className="text-center py-32 bg-white border-2 border-stone-100 border-dashed rounded-sm">
                <Search className="w-16 h-16 text-stone-50 mx-auto mb-6" />
                <h2 className="text-xl text-foreground mb-4">No Asset Matches Identified</h2>
                <p className="text-xs text-muted-foreground font-bold max-w-xs mx-auto leading-relaxed">The requested parameters did not yield any registry results. Refine your discovery criteria.</p>
                <Button variant="link" className="text-primary mt-8 font-semibold text-xs" onClick={() => setSearchTerm('')}>Reset Parameters</Button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
