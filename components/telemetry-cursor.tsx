"use client"

import { useEffect, useRef } from "react"

/**
 * Custom angular cyber-telemetry pointer for desktop mouse devices only.
 * Never activates on coarse/touch screens (phones & tablets).
 */
export function TelemetryCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const finePointer = window.matchMedia("(any-pointer: fine)").matches
    const primaryCoarse = window.matchMedia("(pointer: coarse)").matches
    if (!finePointer || primaryCoarse) return

    const cursor = cursorRef.current
    if (!cursor) return

    const root = document.documentElement
    let active = false
    let raf = 0
    let x = -100
    let y = -100

    const hide = () => {
      if (raf) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
      cursor.style.opacity = "0"
      cursor.classList.remove("is-hovering", "is-pressed")
      root.classList.remove("custom-cursor-active")
      active = false
    }

    const render = () => {
      raf = 0
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`
      cursor.style.opacity = "1"
      const target = document.elementFromPoint(x, y)
      cursor.classList.toggle(
        "is-hovering",
        Boolean(target?.closest("button, a, [role='button'], [role='tab'], input")),
      )
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        if (active) hide()
        return
      }
      x = event.clientX
      y = event.clientY
      if (!active) {
        root.classList.add("custom-cursor-active")
        active = true
      }
      if (!raf) {
        raf = window.requestAnimationFrame(render)
      }
    }

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        cursor.classList.add("is-pressed")
      }
    }

    const onUp = () => {
      cursor.classList.remove("is-pressed")
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("blur", hide)
    document.documentElement.addEventListener("mouseleave", hide)

    return () => {
      hide()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("blur", hide)
      document.documentElement.removeEventListener("mouseleave", hide)
    }
  }, [])

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      <div ref={cursorRef} className="custom-cursor-pointer">
        {/* Sharp geometric cyber-chevron blade (non-traditional, zero circles) */}
        <svg
          width="26"
          height="26"
          viewBox="0 0 26 26"
          fill="none"
          className="custom-cursor-svg"
        >
          <polygon
            points="2,2 21,9 12,12 9,21"
            fill="#f4f4f2"
            stroke="#050505"
            strokeWidth="1.4"
            strokeLinejoin="miter"
          />
          <line x1="12" y1="12" x2="22" y2="22" stroke="#f4f4f2" strokeWidth="1.6" />
          <polyline points="17,22 22,22 22,17" stroke="#f4f4f2" strokeWidth="1.5" fill="none" />
        </svg>
      </div>
    </div>
  )
}
