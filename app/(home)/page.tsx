"use client"

import { useCallback, useEffect, useState } from "react"
import { ScarabCursor } from "@/components/scarab-cursor"
import { SandTrail } from "@/components/sand-trail"
import { EternalRealm } from "@/components/eternal-realm"
import { SectionModal } from "@/components/section-modal"

export default function EternalEmpirePage() {
  const [activeSection, setActiveSection] = useState<string | null>(null)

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

  const handleOpenSection = useCallback((section: string) => {
    setActiveSection(section)
  }, [])

  const handleCloseSection = useCallback(() => {
    setActiveSection(null)
  }, [])

  return (
    <div className="font-sans antialiased">
      <ScarabCursor />
      <SandTrail />
      <EternalRealm onOpenSection={handleOpenSection} />
      <SectionModal section={activeSection} onClose={handleCloseSection} />
    </div>
  )
}
