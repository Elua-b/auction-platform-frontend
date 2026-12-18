import React from 'react'
import Link from 'next/link'
import { Facebook, Twitter, Instagram, Youtube, Linkedin, Mail, Phone, Clock, ArrowRight, Gavel } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand-logo'

const COLUMNS = [
  { title: 'Latest Items', items: ['iPhone 15 Pro', 'MacBook M3', 'Rolex Submariner', 'Tesla Model 3', 'PlayStation 5', 'DJI Mavic 3'] },
  { title: 'Platform', items: ['Browse', 'Live Events', 'How to Bid', 'FAQ', 'Pricing'] },
  { title: 'Account', items: ['My Dashboard', 'Bid History', 'Seller Portal', 'Contact'] },
]

const SOCIALS = [Facebook, Twitter, Linkedin, Instagram, Youtube]

export function AutoBidFooter() {
  return (
    <footer className="overflow-hidden">
      {/* Call to action */}
      <div className="bg-secondary">
        <div className="container mx-auto flex flex-col items-center gap-6 px-4 py-12 text-center md:flex-row md:text-left md:px-6">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Gavel className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <h3 className="text-3xl">Ready to place your next bid?</h3>
            <p className="mt-1 text-sm text-muted-foreground">Join thousands of collectors buying and selling through live auctions.</p>
          </div>
          <Button asChild size="lg" className="gap-2">
            <Link href="/auth/register">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="bg-ink pb-10 pt-16 text-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-14 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div className="space-y-6">
              <BrandLogo tone="light" />
              <p className="max-w-xs text-sm leading-relaxed text-white/60">
                A trusted marketplace for live and timed auctions of exceptional items.
              </p>
              <ul className="space-y-3 text-sm text-white/70">
                <li className="flex items-center gap-3"><Phone className="h-4 w-4 text-white/40" /> 07884201287 · 0788420127</li>
                <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-white/40" /> bugingoeloi@gmail.com</li>
                <li className="flex items-center gap-3"><Clock className="h-4 w-4 text-white/40" /> Monday – Friday, 08:00 – 18:00</li>
              </ul>
            </div>

            {COLUMNS.map(col => (
              <div key={col.title}>
                <h4 className="mb-5 font-sans text-sm font-semibold text-white">{col.title}</h4>
                <ul className="space-y-3 text-sm text-white/60">
                  {col.items.map(item => (
                    <li key={item} className="cursor-pointer transition-colors hover:text-white">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 md:flex-row">
            <p>© 2026 Cungura. All rights reserved.</p>
            <div className="flex items-center gap-2">
              {SOCIALS.map((Icon, i) => (
                <span key={i} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-white/30 hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
