import { useEffect, useState } from 'react'

// One hook for any "subscribeTo…" service function. deps = the arguments it needs.
// Key-tagged state resets automatically when deps change and clears error on data.
export function useSubscription(subscribe, deps, initial = null) {
  const [state, setState] = useState({
    key: null,
    settled: false,
    hasData: false,
    data: null,
    error: null,
  })
  const depsKey = JSON.stringify(deps)

  useEffect(() => {
    const args = JSON.parse(depsKey)
    if (args.some((arg) => arg == null)) return undefined // wait until e.g. user.uid exists
    const unsubscribe = subscribe(
      ...args,
      (value) =>
        setState({ key: depsKey, settled: true, hasData: true, data: value, error: null }),
      (err) =>
        setState({
          key: depsKey,
          settled: true,
          hasData: false,
          data: null,
          error: err?.message || 'Could not load data.',
        }),
    )
    return unsubscribe
  }, [subscribe, depsKey])

  const current = state.key === depsKey
  return {
    data: current && state.hasData ? state.data : initial,
    loading: !current || !state.settled,
    error: current ? state.error : null,
  }
}
