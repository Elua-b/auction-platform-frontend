import Link from 'next/link'
import { Gavel } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  /** "dark" for light backgrounds (default), "light" for dark backgrounds */
  tone?: 'dark' | 'light'
  size?: 'sm' | 'md' | 'lg'
  href?: string | null
  className?: string
}

const SIZES = {
  sm: { mark: 'h-8 w-8 rounded-lg', icon: 'h-4 w-4', text: 'text-xl' },
  md: { mark: 'h-9 w-9 rounded-xl', icon: 'h-[18px] w-[18px]', text: 'text-2xl' },
  lg: { mark: 'h-12 w-12 rounded-2xl', icon: 'h-6 w-6', text: 'text-3xl' },
}

export function BrandLogo({ tone = 'dark', size = 'md', href = '/', className }: BrandLogoProps) {
  const s = SIZES[size]
  const content = (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'flex items-center justify-center',
          s.mark,
          tone === 'dark' ? 'bg-primary text-primary-foreground' : 'bg-white text-[hsl(146_33%_18%)]',
        )}
      >
        <Gavel className={s.icon} strokeWidth={2.25} />
      </span>
      <span className={cn('font-serif leading-none', s.text, tone === 'dark' ? 'text-foreground' : 'text-white')}>
        Cungura
      </span>
    </span>
  )
  return href ? (
    <Link href={href} aria-label="Cungura home" className="inline-flex">
      {content}
    </Link>
  ) : (
    content
  )
}
