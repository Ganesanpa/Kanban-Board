import { ArrowRight } from 'lucide-react'
import { LinkButton } from '@/components/ui/LinkButton'

export function FinalCta() {
  return (
    <section aria-labelledby="cta-heading" className="px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-4xl rounded-2xl border border-primary/20 bg-primary/5 px-6 py-12 text-center sm:px-12 sm:py-16">
        <h2
          id="cta-heading"
          className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Ready to get organized?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground sm:text-lg">
          Create your first board in seconds. No account, no setup.
        </p>
        <LinkButton to="/dashboard" size="lg" className="group mt-8">
          Get Started
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </LinkButton>
      </div>
    </section>
  )
}