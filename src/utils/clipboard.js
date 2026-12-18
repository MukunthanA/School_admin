/**
 * Build an absolute URL for an in-app Vue Router target using the current origin.
 */
export function resolveAppUrl(router, target) {
  const resolved = router.resolve(target)
  if (typeof window === 'undefined') {
    return resolved.href
  }
  return new URL(resolved.href, window.location.origin).href
}

/**
 * Copy text to the system clipboard, falling back to execCommand when
 * navigator.clipboard is unavailable (e.g. non-HTTPS local origins).
 */
export async function copyToClipboard(text) {
  if (!text) return false

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to textarea fallback
    }
  }

  if (typeof document === 'undefined') return false

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.left = '-9999px'
  textarea.style.top = '-9999px'
  document.body.appendChild(textarea)
  textarea.select()

  try {
    return document.execCommand('copy')
  } finally {
    document.body.removeChild(textarea)
  }
}
