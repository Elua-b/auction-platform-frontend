'use client'

import React from 'react'

interface TeamMember {
  name: string
  role: string
  image: string
}

interface TeamSectionProps {
  members: TeamMember[]
}

export function TeamSection({ members }: TeamSectionProps) {
  return (
    <section className="py-24 bg-secondary">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-4xl text-foreground mb-16">
          The Team Behind the Business
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {members.map((member, idx) => (
            <div key={idx} className="group">
              <div className="relative mb-6 overflow-hidden rounded-[40px] rounded-tl-none bg-stone-100 shadow-lg shadow-foreground/5 group-hover:shadow-lg shadow-foreground/5 transition-all duration-700">
                <img 
                  src={member.image} 
                  alt={member.name} 
                  className="w-full h-auto aspect-[4/5] object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110"
                />
              </div>
              <h3 className="text-2xl text-foreground mb-2 group-hover:text-primary transition-colors">
                {member.name}
              </h3>
              <p className="text-xs font-semibold text-primary opacity-60 group-hover:opacity-100 transition-opacity">
                {member.role}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
