// An invite link opened while signed out is remembered here, so signing in or
// signing up (even via the confirmation email, in the same browser) comes
// back to it. Storage can be unavailable (private windows), so every access
// is guarded; without it, the member just opens the link again.
const KEY = 'tt-pending-invite'

export function rememberInvite(code: string) {
  try {
    localStorage.setItem(KEY, code)
  }
  catch {
    // Not remembered: the member opens the link again after signing in.
  }
}

/** The remembered invite code, removed as it's read. */
export function takePendingInvite(): string | null {
  try {
    const code = localStorage.getItem(KEY)
    localStorage.removeItem(KEY)
    return code
  }
  catch {
    return null
  }
}
