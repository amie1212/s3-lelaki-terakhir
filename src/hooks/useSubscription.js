import { useEffect, useState } from 'react'

// One hook for any "subscribeTo…" service function. deps = the arguments it needs.
export function useSubscription(subscribe, deps, initial = null) {
  const [data, setData] = useState(initial)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const depsKey = JSON.stringify(deps)

  useEffect(() => {
    const args = JSON.parse(depsKey)
    if (args.some((arg) => arg == null)) return // wait until e.g. user.uid exists
    const unsubscribe = subscribe(
      ...args,
      (value) => {
        setData(value)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )
    return unsubscribe
  }, [subscribe, depsKey])

  return { data, loading, error }
}
