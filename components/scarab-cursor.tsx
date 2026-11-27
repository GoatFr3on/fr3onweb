"use client"

import { useEffect, useRef } from "react"

/** A fine-pointer ankh cursor. Touch devices keep their native pointer. */
export function ScarabCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null)
  const haloRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!finePointer || reducedMotion) return

    const cursor = cursorRef.current
    const halo = haloRef.current
    if (!cursor || !halo) return

    document.documentElement.classList.add("realm-cursor")
    let x = -100
    let y = -100
    let hx = -100
    let hy = -100
    let frame = 0

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      x = event.clientX
      y = event.clientY
      cursor.style.opacity = "1"
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      const target = event.target as HTMLElement | null
      cursor.classList.toggle("is-hovering", Boolean(target?.closest("button, a, input, [role='button'], .interactive")))
    }
    const down = () => cursor.classList.add("is-pressed")
    const up = () => cursor.classList.remove("is-pressed")
    const leave = () => { cursor.style.opacity = "0"; halo.style.opacity = "0" }
    const enter = () => { halo.style.opacity = "1" }

    const tick = () => {
      hx += (x - hx) * 0.16
      hy += (y - hy) * 0.16
      halo.style.transform = `translate3d(${hx}px, ${hy}px, 0) translate(-50%, -50%)`
      frame = requestAnimationFrame(tick)
    }

    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", down)
    window.addEventListener("pointerup", up)
    document.addEventListener("mouseleave", leave)
    document.addEventListener("mouseenter", enter)
    frame = requestAnimationFrame(tick)

    return () => {
      document.documentElement.classList.remove("realm-cursor")
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
      document.removeEventListener("mouseleave", leave)
      document.removeEventListener("mouseenter", enter)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="scarab-cursor-layer" aria-hidden="true">
      <div ref={haloRef} className="scarab-cursor-halo" />
      <div ref={cursorRef} className="scarab-cursor-glyph">☥</div>
    </div>
  )
}
