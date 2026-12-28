import { useEffect } from 'react'

/** Sets the browser tab title. Each page calls it, so history and tabs stay readable. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}