"use client"

import { useEffect, useRef, useState } from "react"
import { RefreshCw, X } from "lucide-react"
import { useGazpacho } from "@/contexts/gazpacho-context"
import { Button } from "@/components/ui/button"

// basePath the app is served under (empty in dev, "/gazpachator-v0" in prod).
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

// Registers the generated service worker (production only) and surfaces an
// amber/serif prompt when a new SW version is waiting. Accepting it tells the
// waiting worker to activate and reloads the page onto the fresh assets.
export function PwaUpdatePrompt() {
  const { t } = useGazpacho()
  const [needRefresh, setNeedRefresh] = useState(false)
  const waitingRef = useRef<ServiceWorker | null>(null)
  // Guards the controllerchange reload so it only fires after the user accepts
  // (the very first SW activation also fires controllerchange).
  const reloadingRef = useRef(false)

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return

    let updateTimer: ReturnType<typeof setInterval> | undefined

    const promptForWaiting = (worker: ServiceWorker | null) => {
      if (!worker) return
      waitingRef.current = worker
      setNeedRefresh(true)
    }

    navigator.serviceWorker
      .register(`${BASE_PATH}/sw.js`, { scope: `${BASE_PATH}/` })
      .then((reg) => {
        // A worker already waiting from a previous visit.
        if (reg.waiting && navigator.serviceWorker.controller) {
          promptForWaiting(reg.waiting)
        }

        // A new worker started installing while the page is open.
        reg.addEventListener("updatefound", () => {
          const installing = reg.installing
          if (!installing) return
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              promptForWaiting(reg.waiting ?? installing)
            }
          })
        })

        // Periodically poll for a new deployment (hourly), matching the sibling app.
        updateTimer = setInterval(() => void reg.update(), 60 * 60 * 1000)
      })
      .catch(() => {
        // Registration failures are non-fatal — the app still works online.
      })

    const onControllerChange = () => {
      if (!reloadingRef.current) return
      window.location.reload()
    }
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange)

    return () => {
      if (updateTimer) clearInterval(updateTimer)
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange)
    }
  }, [])

  const handleReload = () => {
    reloadingRef.current = true
    waitingRef.current?.postMessage({ type: "SKIP_WAITING" })
  }

  if (!needRefresh) return null

  return (
    <div
      data-testid="pwa-update-prompt"
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-lg border-2 border-amber-300 bg-amber-50 px-4 py-3 font-serif shadow-xl dark:border-amber-700 dark:bg-amber-950 print:hidden"
    >
      <RefreshCw className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
      <span className="text-sm text-amber-900 dark:text-amber-100">{t("updateAvailable")}</span>
      <Button
        data-testid="pwa-update-reload"
        size="sm"
        onClick={handleReload}
        className="bg-gradient-to-r from-amber-600 to-orange-600 font-serif text-white hover:from-amber-700 hover:to-orange-700"
      >
        {t("reload")}
      </Button>
      <button
        data-testid="pwa-update-dismiss"
        type="button"
        onClick={() => setNeedRefresh(false)}
        aria-label={t("dismissUpdate")}
        className="text-amber-500 hover:text-amber-700 dark:hover:text-amber-300"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
