import React from 'react'
import { ArrowRight, Gavel, Timer, ShieldCheck, UserCheck, Bell, BarChart3 } from 'lucide-react'

const features = [
  {
    title: 'Live Bidding Rooms',
    description: 'Experience the thrill of real-time auctions with instant bid synchronization and live updates.',
    icon: <Gavel className="h-10 w-10 text-primary" />,
  },
  {
    title: 'Timed Auctions',
    description: 'Participate in extended biddings with automatic timers and fair closing rules.',
    icon: <Timer className="h-10 w-10 text-primary" />,
  },
  {
    title: 'Secure Escrow',
    description: 'We safeguard your funds until you receive and verify the products you won.',
    icon: <ShieldCheck className="h-10 w-10 text-primary" />,
  },
  {
    title: 'Verified Participants',
    description: 'All buyers and sellers undergo strict background checks for a safe environment.',
    icon: <UserCheck className="h-10 w-10 text-primary" />,
  },
  {
    title: 'Smart Notifications',
    description: 'Never miss an outbid or event start with our real-time notification engine.',
    icon: <Bell className="h-10 w-10 text-primary" />,
  },
  {
    title: 'Seller Analytics',
    description: 'Comprehensive insights for sellers to track event performance and bidding behavior.',
    icon: <BarChart3 className="h-10 w-10 text-primary" />,
  },
]

export const ServicesSection = () => {
  return (
    <section className="py-32 bg-secondary relative overflow-hidden">
      {/* Visual background accents */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-stone-100 rounded-full blur-[100px] z-0 opacity-50"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] z-0 opacity-50"></div>

      <div className="container mx-auto px-4 text-center mb-24 relative z-10">
        <h5 className="text-primary font-semibold text-xs mb-6 inline-flex items-center gap-3">
          <span className="w-12 h-[2px] bg-primary"></span> PLATFORM FEATURES
        </h5>
        <h2 className="text-4xl md:text-6xl text-foreground">
          Tools for Professional <br />
          <span className="text-primary">Bidding & Selling</span>
        </h2>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {features.map((feature, idx) => (
            <div key={idx} className="bg-white p-12 rounded-[32px] shadow-lg shadow-foreground/5 hover:shadow-lg shadow-foreground/5 transition-all duration-500 group border border-stone-50 flex flex-col items-center text-center transform hover:-translate-y-2">
              <div className="mb-10 p-6 rounded-3xl bg-stone-50 group-hover:bg-ink group-hover:text-white transition-all duration-500">
                {React.cloneElement(feature.icon as React.ReactElement, {
                  className: `h-10 w-10 group-hover:text-primary transition-colors`
                })}
              </div>
              <h3 className="text-2xl text-foreground mb-4 group-hover:text-primary transition-colors">{feature.title}</h3>
              <p className="text-muted-foreground font-medium mb-10 leading-relaxed text-base">
                {feature.description}
              </p>
              <button className="flex items-center gap-3 text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                Explore More
                <ArrowRight className="h-4 w-4 transform group-hover:translate-x-2 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
