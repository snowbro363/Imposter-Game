import { useEffect } from 'react'

export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined
    let disposed = false
    async function request() {
      if (document.hidden || !navigator.wakeLock) return
      try {
        const acquired = await navigator.wakeLock.request('screen')
        if (disposed || document.hidden) void acquired.release()
        else {
          void lock?.release()
          lock = acquired
        }
      } catch { /* Optional, e.g. battery saver or missing permission. */ }
    }
    void request()
    document.addEventListener('visibilitychange', request)
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [])
}
