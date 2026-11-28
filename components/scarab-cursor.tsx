"use client"

import { useEffect, useRef } from "react"
import { Sword } from "lucide-react"

/** Lightweight custom sword cursor for desktop mouse pointers. */
export function ScarabCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null)
  const haloRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!window.matchMedia("(any-pointer: fine)").matches) return

    const cursor = cursorRef.current
    const halo = haloRef.current
    if (!cursor || !halo) return

    const root = document.documentElement
    let enabled = false
    let frame = 0
    let x = 0
    let y = 0

    const leave = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      cursor.style.opacity = "0"
      halo.style.opacity = "0"
      cursor.classList.remove("is-visible", "is-hovering", "is-pressed")
      halo.classList.remove("is-visible")
      root.classList.remove("realm-cursor")
      enabled = false
    }

    const draw = () => {
      frame = 0
      const haloPosition = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      const glyphPosition = `translate3d(${x}px, ${y}px, 0) translate(-4px, -4px)`
      cursor.style.transform = glyphPosition
      halo.style.transform = haloPosition
      cursor.style.opacity = "1"
      halo.style.opacity = "1"
      cursor.classList.add("is-visible")
      halo.classList.add("is-visible")

      const target = document.elementFromPoint(x, y)
      cursor.classList.toggle("is-hovering", Boolean(target?.closest("button, a, input, [role='button'], .interactive")))
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        if (enabled) leave()
        return
      }

      x = event.clientX
      y = event.clientY
      if (!enabled) {
        root.classList.add("realm-cursor")
        enabled = true
      }
      if (!frame) frame = window.requestAnimationFrame(draw)
    }

    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse") cursor.classList.add("is-pressed")
    }
    const up = () => cursor.classList.remove("is-pressed")

    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", down, { passive: true })
    window.addEventListener("pointerup", up, { passive: true })
    window.addEventListener("blur", leave)
    document.documentElement.addEventListener("mouseleave", leave)

    return () => {
      root.classList.remove("realm-cursor")
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("blur", leave)
      document.documentElement.removeEventListener("mouseleave", leave)
    }
  }, [])

  return (
    <div className="scarab-cursor-layer" aria-hidden="true">
      <div ref={haloRef} className="scarab-cursor-halo" />
      <div ref={cursorRef} className="scarab-cursor-glyph">
        <Sword className="scarab-cursor-sword" size={34} strokeWidth={1.5} aria-hidden="true" />
      </div>
    </div>
  )
}
