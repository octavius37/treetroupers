export interface LatLng { lat: number, lng: number }

// What went wrong, in words a member can act on. Codes are the browser's
// GeolocationPositionError codes.
const MESSAGES: Record<number, string> = {
  1: 'Location access is blocked for this site. Allow it in your browser or phone settings, or tap the map instead.',
  2: 'Your location isn\'t available right now (location services may be off). Tap the map instead.',
  3: 'Finding your location took too long. Try again, or tap the map instead.',
}

/**
 * "Use my location", with feedback. The browser's geolocation call fails
 * silently unless an error callback is given, which is why the button used to
 * seem to do nothing: refused permission, location services off and timeouts
 * all now say so in `error`, and `locating` drives a "Finding…" state.
 */
export function useCurrentLocation() {
  const locating = ref(false)
  const error = ref('')

  function locate(): Promise<LatLng | null> {
    error.value = ''
    if (!import.meta.client || !navigator.geolocation) {
      error.value = 'Your browser can\'t share its location. Tap the map instead.'
      return Promise.resolve(null)
    }
    locating.value = true
    return new Promise((resolve) => {
      let settled = false
      let guard: ReturnType<typeof setTimeout> | undefined
      function finish(point: LatLng | null, message = '') {
        if (settled) { return }
        settled = true
        clearTimeout(guard)
        locating.value = false
        error.value = message
        resolve(point)
      }
      // The browser's own timeout only starts once permission is given, so a
      // permission prompt that is ignored or hidden would leave "Finding…"
      // spinning for ever. Give up after 30 seconds either way.
      guard = setTimeout(() => finish(null, MESSAGES[3]), 30000)
      navigator.geolocation.getCurrentPosition(
        pos => finish({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        err => finish(null, MESSAGES[err.code] ?? 'Your location couldn\'t be found. Tap the map instead.'),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
      )
    })
  }

  return { locate, locating, error }
}
