'use client'

import React from 'react'

// Text wordmarks (the old placeholder-image service no longer exists).
const PARTNERS = [
  { name: 'Cartal', className: 'font-serif text-2xl' },
  { name: 'Design Studio', className: 'font-sans text-lg font-semibold tracking-tight' },
  { name: 'Cooperate', className: 'font-serif text-2xl italic' },
  { name: 'MINIMAL', className: 'font-sans text-base font-medium tracking-[0.3em]' },
  { name: 'minim', className: 'font-sans text-2xl font-bold lowercase' },
  { name: 'Sunshi', className: 'font-serif text-2xl' },
]

export function PartnersSection() {
  return (
    <section className="border-y border-border bg-card py-16">
      <div className="container mx-auto px-4 md:px-6">
        <p className="eyebrow mb-10 text-center text-muted-foreground">Our trustworthy partners</p>
        <div className="grid grid-cols-2 items-center gap-10 md:grid-cols-3 lg:grid-cols-6">
          {PARTNERS.map(partner => (
            <div
              key={partner.name}
              className={`text-center text-foreground/35 transition-colors hover:text-primary ${partner.className}`}
            >
              {partner.name}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
