'use client'

import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, Play, Gavel } from 'lucide-react'

interface HeroSectionAutoBidProps {
  heroImage: string
}

const STATS = [
  { label: 'Active Protocols', val: '24' },
  { label: 'Asset Liquidity', val: '$85M+' },
  { label: 'Verified Agents', val: '12K' },
  { label: 'Success Rate', val: '98%' },
]

export function HeroSectionAutoBid({ heroImage }: HeroSectionAutoBidProps) {
  return (
    <section className="relative overflow-hidden bg-background">
      <div className="container mx-auto grid items-center gap-12 px-4 pb-16 pt-14 md:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pb-24 lg:pt-20">
        {/* Copy */}
        <div className="max-w-xl space-y-7">
          <p className="eyebrow">Global Liquidation Engine</p>

          <h1 className="text-5xl leading-[1.05] md:text-6xl lg:text-7xl">
            Elite Theatre <br className="hidden sm:block" />
            <span className="text-primary">Auctions.</span>
          </h1>

          <p className="max-w-md text-base leading-relaxed text-muted-foreground">
            Witness the convergence of high-value assets and serious acquisition protocols. The definitive platform
            for institutional-grade liquidations.
          </p>

          <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="gap-3">
              <Link href="/events">
                Enter The Arena
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Link href="/browse" className="group inline-flex items-center gap-3 text-sm font-medium text-foreground">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card transition-colors group-hover:border-primary">
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              </span>
              How It Operates
            </Link>
          </div>
        </div>

        {/* Visual */}
        <div className="relative">
          <div
            aria-hidden
            className="absolute -right-6 -top-6 hidden h-28 w-28 text-primary/25 bg-dots lg:block"
          />
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] shadow-2xl shadow-foreground/10 lg:rounded-tl-[6rem]">
            <img src={heroImage} alt="Bidder in a premium vehicle" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
          </div>

          <div className="absolute -bottom-6 left-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-primary px-6 py-5 text-primary-foreground shadow-xl md:bottom-8 md:left-auto md:right-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <Gavel className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-serif text-3xl leading-none">24/7</span>
              <span className="mt-1 block text-xs text-primary-foreground/70">Live bidding</span>
            </span>
          </div>
        </div>
      </div>

      {/* Stats band */}
      <div className="container mx-auto px-4 pb-16 md:px-6">
        <div className="grid grid-cols-2 gap-y-8 rounded-3xl bg-primary px-6 py-8 text-primary-foreground md:grid-cols-4 md:px-10">
          {STATS.map((stat, i) => (
            <div key={stat.label} className={`text-center md:text-left ${i > 0 ? 'md:border-l md:border-white/15 md:pl-10' : ''}`}>
              <p className="font-serif text-3xl leading-none md:text-4xl">{stat.val}</p>
              <p className="mt-2 text-sm text-primary-foreground/70">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
