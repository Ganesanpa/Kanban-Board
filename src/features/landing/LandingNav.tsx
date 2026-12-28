import { Link } from 'react-router-dom'
import { Columns3 } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { LinkButton } from '@/components/ui/LinkButton'
import { ThemeToggle } from '@/features/theme/ThemeToggle'
import { cn } from '@/lib/utils'
import { scrollToSection } from './scrollToSection'

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          aria-label="Kanban home"
          className="flex items-center gap-2.5 rounded-lg"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Columns3 className="size-4" aria-hidden />
          </span>
          <span className="text-base font-semibold tracking-tight">Kanban</span>
        </Link>

        <div className="flex-1" />

        <a
          href="#features"
          onClick={(event) => scrollToSection(event, 'features')}
          className={cn(buttonStyles({ variant: 'ghost' }), 'hidden sm:inline-flex')}
        >
          Features
        </a>
        <ThemeToggle />
        <LinkButton to="/dashboard" size="sm">
          Get Started
        </LinkButton>
      </nav>
    </header>
  )
}