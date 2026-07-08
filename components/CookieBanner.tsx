"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "ppl-cookie-consent-accepted"

export function CookieBanner() {
  const [accepted, setAccepted] = useState(true)

  useEffect(() => {
    try {
      setAccepted(window.localStorage.getItem(STORAGE_KEY) === "true")
    } catch {
      setAccepted(false)
    }
  }, [])

  function handleAccept() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "true")
    } catch {
      // Silently ignore storage errors; still hide the banner
    }
    setAccepted(true)
  }

  if (accepted) {
    return null
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-brand-dark px-6 py-4 text-sm text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <p>
          We use cookies to improve your experience on our site. By continuing to browse, you agree to our
          use of cookies.
        </p>
        <button
          type="button"
          onClick={handleAccept}
          className="inline-flex shrink-0 items-center justify-center rounded bg-brand-gradient px-6 py-2 text-sm font-medium uppercase tracking-wide text-white transition-opacity hover:opacity-90"
        >
          Accept
        </button>
      </div>
    </div>
  )
}
