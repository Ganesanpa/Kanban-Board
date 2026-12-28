import { ArrowRight } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { LinkButton } from '@/components/ui/LinkButton'
import { scrollToSection } from './scrollToSection'

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      {/* One soft glow of the brand color. The only decoration on the page. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem]"
        style={{
          backgroundImage:
            'radial-gradient(60% 50% at 50% 0%, color-mix(in oklab, var(--primary) 10%, transparent), transparent)',
        }}
      />

      <div className="relative mx-auto max-w-3xl animate-pop-in px-4 pb-10 pt-14 text-center sm:px-6 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground shadow-card">
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
          Free to use · Your data stays in your browser
        </p>

        <h1
          id="hero-heading"
          className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl"
        >
          Organize Your Work.{' '}
          <span className="block text-primary">Simplify Your Workflow.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
          Plan projects on flexible boards, move tasks from idea to done with a
          drag, and keep your whole team on the same page. Simple enough to
          start in seconds, capable enough to run real work.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <LinkButton to="/dashboard" size="lg" className="group w-full sm:w-auto">
            Get Started
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </LinkButton>
          <a
            href="#features"
            onClick={(event) => scrollToSection(event, 'features')}
            className={buttonStyles({
              variant: 'secondary',
              size: 'lg',
              className: 'w-full sm:w-auto',
            })}
          >
            Explore Features
          </a>
        </div>
      </div>
    </section>
  )
}