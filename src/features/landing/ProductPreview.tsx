import { BoardPreview } from './BoardPreview'

/**
 * Sits directly under the hero copy, so the two read as one first screen.
 * The heading is for screen readers and the page outline only.
 */
export function ProductPreview() {
  return (
    <section aria-labelledby="preview-heading" className="pb-20 sm:pb-28">
      <h2 id="preview-heading" className="sr-only">
        Product preview
      </h2>
      <div className="mx-auto max-w-5xl animate-pop-in px-4 [animation-delay:150ms] [animation-fill-mode:backwards] sm:px-6">
        <BoardPreview />
      </div>
    </section>
  )
}