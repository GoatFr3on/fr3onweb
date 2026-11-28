"use client"

import { useEffect, useRef } from "react"
import { Sword } from "lucide-react"

/** Lightweight custom sword cursor for desktop mouse pointers. */
export function ScarabCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null)
  const haloRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const finePointer = window.matchMedia("(any-pointer: fine)").matches
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!finePointer || reducedMotion) return

    const cursor = cursorRef.current
    const halo = haloRef.current
    if (!cursor || !halo) return

    const root = document.documentElement
    let enabled = false

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      if (!enabled) {
        root.classList.add("realm-cursor")
        enabled = true
      }

      const position = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`
      cursor.style.transform = position
      halo.style.transform = position
      cursor.style.opacity = "1"
      halo.style.opacity = "1"
      cursor.classList.add("is-visible")
      halo.classList.add("is-visible")

      const target = document.elementFromPoint(event.clientX, event.clientY)
      cursor.classList.toggle("is-hovering", Boolean(target?.closest("button, a, input, [role='button'], .interactive")))
    }

    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse") cursor.classList.add("is-pressed")
    }
    const up = () => cursor.classList.remove("is-pressed")
    const leave = () => {
      cursor.style.opacity = "0"
      halo.style.opacity = "0"
      cursor.classList.remove("is-visible")
      halo.classList.remove("is-visible")
      root.classList.remove("realm-cursor")
      enabled = false
    }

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
        <Sword className="scarab-cursor-sword" strokeWidth={1.75} />
      </div>
    </div>
  )
}
