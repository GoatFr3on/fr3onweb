"use client"

import { useEffect, useRef } from "react"

/** A small, on-demand dust trail for mouse and touch movement. */
export function SandTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    const coarsePointer = window.matchMedia("(pointer: coarse)").matches
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
    const lowPower = coarsePointer || (navigator.hardwareConcurrency || 8) <= 4 || deviceMemory <= 4
    const maxParticles = coarsePointer ? (reducedMotion ? 6 : 10) : lowPower ? 40 : reducedMotion ? 34 : 72
    const emitEvery = coarsePointer ? (reducedMotion ? 90 : 70) : lowPower ? 40 : reducedMotion ? 34 : 22
    const maxDpr = coarsePointer || lowPower ? 1 : 1.5
    const minFrameTime = coarsePointer ? 1000 / (reducedMotion ? 15 : 20) : lowPower ? 1000 / 36 : reducedMotion ? 1000 / 30 : 0

    let width = 0
    let height = 0
    let dpr = 1
    let frame = 0
    let lastFrame = 0
    let lastMove = 0
    let lastEmit = 0
    let targetX = -100
    let targetY = -100

    interface Grain {
      x: number
      y: number
      vx: number
      vy: number
      size: number
      age: number
      lifetime: number
      hue: number
      lightness: number
      alpha: number
    }

    const grains: Grain[] = []
    const palette = [
      { hue: 42, lightness: 72 },
      { hue: 48, lightness: 82 },
      { hue: 276, lightness: 82 },
      { hue: 267, lightness: 68 },
    ]

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const requestFrame = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw)
    }

    const spawn = (x: number, y: number, count: number) => {
      const energy = Number.parseFloat(
        document.documentElement.style.getPropertyValue("--music-energy"),
      ) || 0
      const amount = Math.min(coarsePointer ? 2 : 3, count + Math.round(energy * 0.7))
      for (let i = 0; i < amount; i++) {
        if (grains.length >= maxParticles) grains.shift()
        const color = palette[(Math.random() * palette.length) | 0]
        const angle = Math.random() * Math.PI * 2
        const speed = Math.random() * 0.7 + 0.15
        grains.push({
          x: x + (Math.random() - 0.5) * 5,
          y: y + (Math.random() - 0.5) * 5,
          vx: Math.cos(angle) * speed - 0.12,
          vy: Math.sin(angle) * speed - 0.18,
          size: Math.random() * 1.5 + 0.45,
          age: 0,
          lifetime: 28 + Math.random() * 20,
          hue: color.hue,
          lightness: color.lightness,
          alpha: 0.35 + Math.random() * 0.35,
        })
      }
      requestFrame()
    }

    const draw = (now: number) => {
      frame = 0
      const elapsed = lastFrame ? now - lastFrame : 16.67
      if (lastFrame && elapsed < minFrameTime) {
        requestFrame()
        return
      }
      const delta = Math.min(1.8, elapsed / 16.67)
      lastFrame = now

      if (now - lastMove < 100 && now - lastEmit >= emitEvery) {
        spawn(targetX, targetY, coarsePointer ? 1 : 2)
        lastEmit = now
      }

      ctx.clearRect(0, 0, width, height)
      for (let i = grains.length - 1; i >= 0; i--) {
        const grain = grains[i]
        grain.age += delta
        grain.vy += 0.018 * delta
        grain.x += grain.vx * delta
        grain.y += grain.vy * delta

        const progress = grain.age / grain.lifetime
        if (progress >= 1) {
          grains.splice(i, 1)
          continue
        }

        const alpha = grain.alpha * Math.min(1, progress * 8) * (1 - progress)
        ctx.beginPath()
        ctx.arc(grain.x, grain.y, grain.size * (1 - progress * 0.25), 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${grain.hue}, 75%, ${grain.lightness}%, ${alpha.toFixed(2)})`
        ctx.fill()
      }

      if (grains.length || now - lastMove < 100) requestFrame()
      else lastFrame = 0
    }

    const move = (event: PointerEvent) => {
      if (!event.isPrimary) return
      targetX = event.clientX
      targetY = event.clientY
      lastMove = performance.now()
      requestFrame()
    }

    const down = (event: PointerEvent) => {
      if (!event.isPrimary) return
      targetX = event.clientX
      targetY = event.clientY
      lastMove = performance.now()
      spawn(targetX, targetY, coarsePointer ? 3 : 5)
    }

    const up = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") lastMove = 0
    }

    const clear = () => {
      lastMove = 0
      targetX = -100
      targetY = -100
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (frame) cancelAnimationFrame(frame)
        frame = 0
        grains.length = 0
        ctx.clearRect(0, 0, width, height)
      } else if (grains.length) {
        requestFrame()
      }
    }

    resize()
    window.addEventListener("resize", resize, { passive: true })
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", down, { passive: true })
    window.addEventListener("pointerup", up, { passive: true })
    window.addEventListener("blur", clear)
    document.addEventListener("visibilitychange", onVisibilityChange)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("blur", clear)
      document.removeEventListener("visibilitychange", onVisibilityChange)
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
