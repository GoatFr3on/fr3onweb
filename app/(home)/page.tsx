"use client"

import { useEffect } from "react"
import { Fr3onPortfolio } from "@/components/fr3on-portfolio"
import { TelemetryCursor } from "@/components/telemetry-cursor"

export default function HomePage() {
  useEffect(() => {
    const blockClipboard = (event: Event) => event.preventDefault()
    const blockCopyShortcuts = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && ["c", "x"].includes(event.key.toLowerCase())) {
        event.preventDefault()
      }
    }

    window.addEventListener("contextmenu", blockClipboard, true)
    window.addEventListener("copy", blockClipboard, true)
    window.addEventListener("cut", blockClipboard, true)
    window.addEventListener("keydown", blockCopyShortcuts, true)
    document.addEventListener("selectstart", blockClipboard, true)

    return () => {
      window.removeEventListener("contextmenu", blockClipboard, true)
      window.removeEventListener("copy", blockClipboard, true)
      window.removeEventListener("cut", blockClipboard, true)
      window.removeEventListener("keydown", blockCopyShortcuts, true)
      document.removeEventListener("selectstart", blockClipboard, true)
    }
  }, [])

  return (
    <div className="font-sans antialiased">
      <TelemetryCursor />
      <Fr3onPortfolio />
    </div>
  )
}
