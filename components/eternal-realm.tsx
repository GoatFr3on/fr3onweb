"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowRight,
  BookOpen,
  Bot,
  ChevronDown,
  Github,
  Landmark,
  Layers3,
  MessageSquare,
  Pause,
  Play,
  Sparkles,
  X,
} from "lucide-react"
import { imperialAudio } from "@/lib/audio"

interface EternalRealmProps {
  onOpenSection: (section: string) => void
}

const destinations = [
  { id: "palace", label: "THE PALACE", detail: "Meet Fr3on", icon: Landmark },
  { id: "kingdoms", label: "THE KINGDOMS", detail: "Selected projects", icon: Layers3 },
  { id: "archives", label: "THE ARCHIVES", detail: "Skills & experience", icon: BookOpen },
  { id: "oracle", label: "THE ORACLE", detail: "Profile console", icon: Bot },
  { id: "zavero", label: "ZAVERO STUDIO", detail: "Creative studio", icon: Sparkles },
]

const stars = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 61 + 7) % 100}%`,
  delay: `${(i % 9) * -0.7}s`,
  duration: `${3 + (i % 5)}s`,
}))

export function EternalRealm({ onOpenSection }: EternalRealmProps) {
  const [navOpen, setNavOpen] = useState(true)
  // Keep the server render and the first browser render identical; audio state
  // is read and synchronized only after hydration in the effect below.
  const [isPlaying, setIsPlaying] = useState(false)
  const [autoplayBlocked, setAutoplayBlocked] = useState(false)
  const [introState, setIntroState] = useState<"opening" | "closing" | "closed">("opening")
  const screenRef = useRef<HTMLElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video || introState === "opening") return

    const navigatorInfo = navigator as Navigator & {
      deviceMemory?: number
      connection?: { saveData?: boolean; effectiveType?: string }
    }
    const deviceMemory = navigatorInfo.deviceMemory ?? 8
    const cpuCores = navigator.hardwareConcurrency || 8
    const veryLowPower =
      deviceMemory <= 2 || cpuCores <= 2
    const lowPower = deviceMemory <= 4 || cpuCores <= 4
    const reducedData =
      navigatorInfo.connection?.saveData ||
      navigatorInfo.connection?.effectiveType === "slow-2g" ||
      navigatorInfo.connection?.effectiveType === "2g"

    const chooseVideo = () => {
      if (veryLowPower || reducedData) {
        if (video.dataset.activeSource !== "static") {
          video.pause()
          video.removeAttribute("src")
          video.dataset.activeSource = "static"
          video.load()
        }
        return
      }

      const width = window.innerWidth
      const source = width <= 767
        ? "/fr3on_mobile.mp4"
        : width <= 1366 || lowPower
          ? "/fr3on_tablet.mp4"
          : "/fr3on.mp4"

      if (video.dataset.activeSource !== source) {
        video.dataset.activeSource = source
        video.src = source
        video.load()
      }
      void video.play().catch(() => undefined)
    }

    let frame = 0
    const scheduleVideoChoice = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        frame = 0
        chooseVideo()
      })
    }

    chooseVideo()
    window.addEventListener("resize", scheduleVideoChoice, { passive: true })
    window.addEventListener("orientationchange", scheduleVideoChoice, { passive: true })
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener("resize", scheduleVideoChoice)
      window.removeEventListener("orientationchange", scheduleVideoChoice)
    }
  }, [introState])

  useEffect(() => {
    imperialAudio.init()

    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
    const lowPower =
      window.matchMedia("(pointer: coarse)").matches ||
      (navigator.hardwareConcurrency || 8) <= 4 ||
      deviceMemory <= 4
    const screenElement = screenRef.current
    const equalizerBars = screenElement?.querySelectorAll<HTMLElement>(".imperial-equalizer i")
    screenElement?.classList.toggle("is-low-power", lowPower)
    const updateAudio = () => {
      const bands = imperialAudio.updateAnalysis()
      const screen = screenRef.current
      const audioStyles: [string, string][] = [
        ["--music-bass", bands.bass.toFixed(3)],
        ["--music-energy", bands.overall.toFixed(3)],
        ["--music-saturation", (1.04 + bands.overall * 0.62).toFixed(3)],
        ["--music-brightness", (0.68 + bands.overall * 0.25).toFixed(3)],
        ["--music-star-opacity", (0.12 + bands.overall * 0.88).toFixed(3)],
        ["--music-aurora-opacity", (0.35 + bands.overall * 0.65).toFixed(3)],
        ["--music-violet-alpha", (0.09 + bands.overall * 0.52).toFixed(3)],
        ["--music-blue-alpha", (0.06 + bands.bass * 0.55).toFixed(3)],
        ["--music-logo-alpha", (0.1 + bands.overall * 0.72).toFixed(3)],
      ]
      for (const [name, value] of audioStyles) screen?.style.setProperty(name, value)
      document.documentElement.style.setProperty("--music-cursor-glow", `${12 + bands.overall * 42}px`)
      equalizerBars?.forEach((bar, index) => {
        const band = [bands.bass, bands.lowMid, bands.mid, bands.high][index % 4]
        bar.style.setProperty("--audio-bar-height", `${3 + band * 23}px`)
      })
    }
    let audioTimer: number | null = null
    const stopAudioUpdates = () => {
      if (audioTimer === null) return
      window.clearInterval(audioTimer)
      audioTimer = null
    }
    const startAudioUpdates = () => {
      if (audioTimer !== null || document.hidden || !imperialAudio.isPlaying) return
      updateAudio()
      audioTimer = window.setInterval(updateAudio, lowPower ? 180 : 42)
    }
    const syncAudioVisibility = () => {
      if (document.hidden) stopAudioUpdates()
      else startAudioUpdates()
    }
    const sync = () => {
      setIsPlaying(imperialAudio.isPlaying)
      setAutoplayBlocked(imperialAudio.autoplayBlocked)
      if (imperialAudio.isPlaying) startAudioUpdates()
      else stopAudioUpdates()
    }
    const unsubscribe = imperialAudio.subscribe(sync)
    sync()
    startAudioUpdates()
    document.addEventListener("visibilitychange", syncAudioVisibility)

    const closeTimer = window.setTimeout(() => setIntroState("closing"), 4000)
    const finishTimer = window.setTimeout(() => setIntroState("closed"), 4700)
    return () => {
      unsubscribe()
      stopAudioUpdates()
      document.removeEventListener("visibilitychange", syncAudioVisibility)
      screenElement?.classList.remove("is-low-power")
      window.clearTimeout(closeTimer)
      window.clearTimeout(finishTimer)
    }
  }, [])

  const skipIntro = useCallback(() => {
    setIntroState("closing")
    window.setTimeout(() => setIntroState("closed"), 750)
  }, [])

  const openDestination = useCallback((section: string) => {
    setNavOpen(false)
    onOpenSection(section)
  }, [onOpenSection])

  const toggleMusic = () => imperialAudio.togglePlay()

  return (
    <main
      ref={screenRef}
      className="imperial-screen relative isolate flex w-full flex-col overflow-hidden bg-[#08050c] text-[#f8ebd0]"
    >
      <div className="imperial-backdrop absolute inset-0" aria-hidden="true">
        <video
          ref={videoRef}
          className="imperial-backdrop-video"
          muted
          loop
          playsInline
          preload="none"
          poster="/images/empire/kriol-nebula.webp"
          aria-hidden="true"
          disablePictureInPicture
        >
        </video>
        <div className="imperial-color-grade absolute inset-0" />
        <div className="imperial-stars absolute inset-0">
          {stars.map((star, i) => (
            <i key={i} style={{ left: star.left, top: star.top, animationDelay: star.delay, animationDuration: star.duration }} />
          ))}
        </div>
        <div className="imperial-aurora absolute inset-0" />
        <div className="imperial-vignette absolute inset-0" />
      </div>

      <header className="imperial-header relative z-20 flex h-[78px] shrink-0 items-center justify-between border-b border-[#d59b53]/20 px-5 sm:px-8 xl:px-12">
        <a className="imperial-brand flex items-center gap-3" href="#home" aria-label="FR3ON home">
          <span className="imperial-mark flex h-12 w-12 items-center justify-center overflow-hidden rounded-full">
            <img src="/images/empire/fr3on-avatar.webp" alt="" className="h-full w-full object-cover" />
          </span>
          <span className="leading-none">
            <span className="block font-condensed text-[21px] tracking-[0.18em] text-[#f3bd6f]">FR3ON</span>
            <span className="mt-1.5 block font-mono text-[8px] tracking-[0.23em] text-[#e3c89c]/75">THE ETERNAL EMPIRE</span>
          </span>
        </a>

        <button
          className="imperial-mobile-toggle"
          onClick={() => setNavOpen((open) => !open)}
          aria-label={navOpen ? "Close destinations" : "Open destinations"}
          aria-expanded={navOpen}
          aria-controls="empire-map"
        >
          <span className="imperial-portal-button-orbit" aria-hidden="true" />
          <span className="imperial-portal-button-icon" aria-hidden="true">
            {navOpen ? <X className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          </span>
          <span>THE PORTAL</span>
        </button>
      </header>

      <section id="home" className="imperial-content relative z-10 flex min-h-0 flex-1 items-center">
        <div className="imperial-copy">
          <div className="imperial-eyebrow"><span /> A WORLD BUILT BY FR3ON <span /></div>
          <h1 className="imperial-wordmark">FR3ON</h1>
          <p className="imperial-subtitle">THE ETERNAL <span>EMPIRE</span></p>
          <p className="imperial-tagline">Ideas become experiences.</p>
          <div className="imperial-divider"><i /><span>✧</span><i /></div>
          <button className="imperial-enter-button" onClick={() => openDestination("palace")}>
            <span className="imperial-ankh" aria-hidden="true">☥</span>
            ENTER THE EMPIRE
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <aside
          id="empire-map"
          className={`imperial-map ${navOpen ? "is-open" : "is-closed"}`}
          aria-label="Empire destinations"
          aria-hidden={!navOpen}
        >
          <div className="imperial-map-heading">
            <span>THE EMPIRE MAP</span>
            <small>CHOOSE YOUR DESTINATION</small>
            <i />
          </div>
          <nav aria-label="Empire destinations">
            {destinations.map(({ id, label, detail, icon: Icon }, index) => (
              <button
                key={id}
                className="imperial-destination"
                onClick={() => openDestination(id)}
                style={{ animationDelay: `${0.12 + index * 0.075}s` }}
                tabIndex={navOpen ? 0 : -1}
              >
                <span className="imperial-destination-glyph"><Icon className="h-6 w-6" strokeWidth={1.15} /></span>
                <span className="imperial-destination-copy"><strong>{label}</strong><small>{detail}</small></span>
                <ArrowRight className="imperial-destination-arrow h-4 w-4" />
              </button>
            ))}
          </nav>
          <div className="imperial-map-foot"><span /> A REALM IN MOTION</div>
        </aside>
      </section>

      <footer className="imperial-footer relative z-20 flex h-[72px] shrink-0 items-center justify-between border-t border-[#d59b53]/25 px-5 sm:px-8 xl:px-12">
        <div className={`imperial-player flex items-center gap-3 ${isPlaying ? "is-playing" : ""}`}>
          <span className="imperial-player-orbit" aria-hidden="true"><i /><i /></span>
          <button className="imperial-player-toggle" onClick={toggleMusic} aria-label={isPlaying ? "Pause soundtrack" : "Play soundtrack"}>
            {isPlaying ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="h-4 w-4" fill="currentColor" />}
          </button>
          <div className="hidden min-w-[132px] sm:block">
            <div className="font-condensed text-[11px] tracking-[0.12em] text-[#f3e7d0]">THE AWAKENING</div>
            <div className="mt-1 font-mono text-[8px] tracking-[0.12em] text-[#d8ad6f]/80">EMPIRE SOUNDTRACK</div>
          </div>
          <div className={`imperial-equalizer ${isPlaying ? "is-playing" : ""}`} aria-hidden="true">
            {Array.from({ length: 20 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * -0.11}s` }} />)}
          </div>
        </div>

        <div className="imperial-footer-links">
          <a href="https://github.com/goatfr3on" target="_blank" rel="noreferrer"><Github className="h-3.5 w-3.5" /> GitHub</a>
          <a href="https://discord.gg/tUhrNaGPCK" target="_blank" rel="noreferrer"><MessageSquare className="h-3.5 w-3.5" /> Discord</a>
        </div>
      </footer>

      {introState !== "closed" && (
        <div className={`imperial-intro ${introState === "closing" ? "is-closing" : ""}`} aria-label="FR3ON cinematic introduction">
          <div className="imperial-intro-door imperial-intro-door-left" />
          <div className="imperial-intro-door imperial-intro-door-right" />
          <div className="imperial-intro-center">
            <div className="imperial-portal" aria-hidden="true">
              <img src="/images/empire/fr3on-avatar.webp" alt="" />
            </div>
            <p>THE GATES OF ETERNITY</p>
            <strong>FR3ON</strong>
            <small>THE ETERNAL EMPIRE</small>
          </div>
          <button
            className="imperial-intro-skip"
            onClick={() => {
              void imperialAudio.play()
              skipIntro()
            }}
          >
            {autoplayBlocked ? "TAP TO ENTER · ENABLE SOUND" : "SKIP INTRO"}
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </main>
  )
}
