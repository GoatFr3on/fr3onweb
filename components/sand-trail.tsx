"use client"

import { useEffect, useRef } from "react"

/**
 * Golden and violet sand follows desktop pointers and active touch movement.
 *
 * Canvas-based particle system with gravity, wind drift, fade-out and
 * warm gold, lilac and moonlit-white particles. Respects reduced motion.
 */
export function SandTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0
    const MAX_PARTICLES = isTouch ? 160 : 360

    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let running = true

    // pointer target (smoothed for a trailing feel)
    let targetX = -200
    let targetY = -200
    let px = -200
    let py = -200
    let lastEmit = 0
    let isActive = false
    let musicEnergy = 0
    let analysisFrame = 0

    interface Grain {
      x: number
      y: number
      vx: number
      vy: number
      size: number
      life: number
      maxLife: number
      hue: number
      light: number
      alpha: number
    }

    const grains: Grain[] = []

    // Gold dust and violet sparks.
    const PALETTE = [
      { h: 42, l: 68 },
      { h: 47, l: 78 },
      { h: 276, l: 83 },
      { h: 267, l: 66 },
      { h: 38, l: 91 },
    ]

    const spawn = (x: number, y: number, intensity = 1) => {
      const count = Math.min(7, Math.ceil(intensity * 1.6))
      for (let i = 0; i < count; i++) {
        if (grains.length >= MAX_PARTICLES) grains.shift()
        const p = PALETTE[(Math.random() * PALETTE.length) | 0]
        const angle = Math.random() * Math.PI * 2
        const speed = Math.random() * 1.4 + 0.2
        grains.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed - 0.3, // slight leftward wind
          vy: Math.sin(angle) * speed - 0.4,
          size: Math.random() * 2.2 + 0.4 + intensity * 0.18,
          life: 0,
          maxLife: 60 + Math.random() * 70,
          hue: p.h,
          light: p.l,
          alpha: Math.min(0.9, Math.random() * 0.5 + 0.3 + intensity * 0.025),
        })
      }
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      // canvas is fixed inset-0 → size matches the viewport
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onMove = (clientX: number, clientY: number) => {
      targetX = clientX
      targetY = clientY
      isActive = true
    }

    const onMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY)
    const onMouseDown = (e: MouseEvent) => {
      for (let i = 0; i < 8; i++) spawn(e.clientX, e.clientY, 1.5)
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        onMove(e.touches[0].clientX, e.touches[0].clientY)
      }
    }
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const t = e.touches[0]
        isActive = true
        targetX = t.clientX
        targetY = t.clientY
        px = t.clientX
        py = t.clientY
        // burst on touch
        for (let i = 0; i < 10; i++) spawn(t.clientX, t.clientY, 1.5)
      }
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        isActive = false
        targetX = -200
        targetY = -200
      } else {
        onMove(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    const tick = (now: number) => {
      if (!running) return
      ctx.clearRect(0, 0, w, h)
      if (++analysisFrame % 6 === 0) {
        musicEnergy = Number.parseFloat(document.documentElement.style.getPropertyValue("--music-energy")) || 0
      }

      // smooth the pointer position for a natural trailing motion
      px += (targetX - px) * 0.35
      py += (targetY - py) * 0.35

      // emit sand at the smoothed pointer while it's inside the viewport
      if (isActive && px > -50 && px < w + 50 && py > -50 && py < h + 50) {
        if (now - lastEmit > 14) {
          spawn(px, py, 1 + musicEnergy * 2.5)
          lastEmit = now
        }
      }

      // update + draw
      for (let i = grains.length - 1; i >= 0; i--) {
        const g = grains[i]
        g.life++
        const t = g.life / g.maxLife

        // physics: gravity + wind + slight turbulence
        g.vy += 0.045
        g.vx += (Math.random() - 0.5) * 0.02 - 0.004
        g.x += g.vx
        g.y += g.vy

        // fade out near end of life
        const alpha = g.alpha * (1 - t) * (t < 0.1 ? t / 0.1 : 1)
        if (g.life >= g.maxLife) {
          grains.splice(i, 1)
          continue
}
        ctx.beginPath()
        ctx.arc(g.x, g.y, g.size * (1 - t * 0.4), 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${g.hue}, 72%, ${g.light}%, ${alpha.toFixed(3)})`
        ctx.fill()

        // subtle glow for the brighter grains
        if (g.size > 1.4) {
          ctx.beginPath()
          ctx.arc(g.x, g.y, g.size * 2.4, 0, Math.PI * 2)
          ctx.fillStyle = `hsla(${g.hue}, 72%, ${Math.min(100, g.light + 10)}%, ${alpha * 0.12})`
          ctx.fill()
        }
      }

      raf = requestAnimationFrame(tick)
    }

    resize()
    // catch final viewport size after layout settles (headless/slow environments)
    const rafResize = requestAnimationFrame(resize)
    const fallbackTimer = window.setTimeout(resize, 250)
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    window.addEventListener("resize", resize)
    window.addEventListener("mousemove", onMouseMove, { passive: true })
    window.addEventListener("mousedown", onMouseDown)
    window.addEventListener("touchmove", onTouchMove, { passive: true })
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchend", onTouchEnd, { passive: true })
    window.addEventListener("touchcancel", onTouchEnd, { passive: true })

    // hide pointer when it leaves the window
    const onLeave = () => {
      isActive = false
      targetX = -200
      targetY = -200
    }
    window.addEventListener("mouseleave", onLeave)

    raf = requestAnimationFrame(tick)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      cancelAnimationFrame(rafResize)
      window.clearTimeout(fallbackTimer)
      ro.disconnect()
      window.removeEventListener("resize", resize)
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("mousedown", onMouseDown)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchend", onTouchEnd)
      window.removeEventListener("touchcancel", onTouchEnd)
      window.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[45] h-full w-full"
      aria-hidden="true"
    />
  )
}
