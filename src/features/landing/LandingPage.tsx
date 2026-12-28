import { FinalCta } from './FinalCta'
import { Features } from './Features'
import { Hero } from './Hero'
import { LandingNav } from './LandingNav'
import { ProductPreview } from './ProductPreview'

export default function LandingPage() {
  return (
    // This page isn't inside AppLayout, so it handles the safe-area insets itself.
    <div className="min-h-dvh bg-background pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <LandingNav />

      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <ProductPreview />
        <Features />
        <FinalCta />
      </main>
    </div>
  )
}