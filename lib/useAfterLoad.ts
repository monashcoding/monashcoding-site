import { useEffect, useState } from 'react'

/** Don't wait forever on one slow image. */
const MAX_WAIT_MS = 4000

/** True once the page has finished loading, for work that shouldn't compete with the first view. */
export function useAfterLoad(): boolean {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const done = () => setLoaded(true)

    if (document.readyState === 'complete') {
      done()

      return
    }

    const timer = window.setTimeout(done, MAX_WAIT_MS)

    window.addEventListener('load', done, { once: true })

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('load', done)
    }
  }, [])

  return loaded
}
