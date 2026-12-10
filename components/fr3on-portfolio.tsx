"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Database,
  ExternalLink,
  Gamepad2,
  Github,
  Globe,
  Languages,
  MapPin,
  Menu,
  MessageSquare,
  Pause,
  Play,
  Terminal,
  Volume2,
  X,
} from "lucide-react"
import { racingAudio, type RacingMediaPair } from "@/lib/audio"
import { FR3ON_IDENTITY, PORTFOLIO_COPY, TECH_CATEGORIES, type Locale } from "@/lib/portfolio-data"
import dynamic from "next/dynamic"
import { TikTokIcon } from "@/components/tiktok-icon"

const Guardian3D = dynamic(
  () => import("@/components/guardian-3d").then((m) => m.Guardian3D),
  { ssr: false }
)

const LOCALE_STORAGE_KEY = "fr3on_locale"

const CAT_ICON: Record<string, typeof Code2> = {
  languages: Code2,
  frontend: Globe,
  backend: Database,
  "database-tools": Terminal,
}

type ConsoleCommand = "all" | "whoami" | "builds" | "stack" | "links"

const SCRAMBLE_CHARS_EN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#$%"
const SCRAMBLE_CHARS_AR = "أبتثجحخدذرزسشصضطظعغفقكلمنهوي0123456789#%"

function ScrambleHeading({
  text,
  triggerKey,
  locale = "en",
  className = "",
}: {
  text: string
  triggerKey?: string | number | boolean
  locale?: Locale
  className?: string
}) {
  const [display, setDisplay] = useState(text)

  useEffect(() => {
    const pool = locale === "ar" ? SCRAMBLE_CHARS_AR : SCRAMBLE_CHARS_EN
    let step = 0
    const totalSteps = Math.max(10, text.length)
    const timer = window.setInterval(() => {
      step += 1
      const progress = step / totalSteps
      const revealedCount = Math.floor(progress * text.length)
      const next = text
        .split("")
        .map((char, idx) => {
          if (char === " ") return " "
          if (idx < revealedCount) return char
          return pool[(idx * 7 + step * 3) % pool.length]
        })
        .join("")
      setDisplay(next)
      if (step >= totalSteps) {
        window.clearInterval(timer)
        setDisplay(text)
      }
    }, 28)

    return () => window.clearInterval(timer)
  }, [text, triggerKey, locale])

  return (
    <span className={`glitch-title ${className}`} data-text={text}>
      {display}
    </span>
  )
}

export function Fr3onPortfolio() {
  const [locale, setLocale] = useState<Locale>("en")
  const [langBanner, setLangBanner] = useState<{ id: number; label: string } | null>(null)
  const [isLangMorphing, setIsLangMorphing] = useState(false)
  const [introStage, setIntroStage] = useState<"booting" | "exiting" | "done">("booting")
  const [introPercent, setIntroPercent] = useState(0)
  const [navOpen, setNavOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeMedia, setActiveMedia] = useState<RacingMediaPair | null>(null)
  const [selectedProjectId, setSelectedProjectId] = useState<string>("zavero-studio-hub")
  const [activeCommand, setActiveCommand] = useState<ConsoleCommand>("all")
  const [activeChapter, setActiveChapter] = useState<string>("identity")
  const [warpBanner, setWarpBanner] = useState<{ id: number; label: string } | null>(null)
  const [warpedSectionId, setWarpedSectionId] = useState<string | null>(null)
  const [headingPulse, setHeadingPulse] = useState<Record<string, number>>({})
  const [prankShaking, setPrankShaking] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const introStageRef = useRef(introStage)
  introStageRef.current = introStage
  const warpTimerRef = useRef<number | null>(null)
  const warpScrollTimerRef = useRef<number | null>(null)
  const langTimerRef = useRef<number | null>(null)
  const sectionPulseTimerRef = useRef<number | null>(null)

  const t = PORTFOLIO_COPY[locale]
  const isRtl = locale === "ar"

  // Restore saved user language preference from localStorage (defaults to "en")
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
      if (saved === "ar" || saved === "en") {
        setLocale(saved)
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, [])

  // Sync <html lang> and <html dir> cleanly whenever locale changes
  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr"
  }, [locale])

  const switchLocale = useCallback(
    (nextLocale: Locale) => {
      if (nextLocale === locale) return
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale)
      } catch {
        // Ignore storage errors
      }
      if (langTimerRef.current) window.clearTimeout(langTimerRef.current)
      const notice = PORTFOLIO_COPY[nextLocale].localeSwitchNotice
      setLangBanner({ id: Date.now(), label: notice })
      setIsLangMorphing(false)
      window.requestAnimationFrame(() => setIsLangMorphing(true))
      setLocale(nextLocale)
      setHeadingPulse((prev) => ({
        identity: (prev.identity ?? 0) + 1,
        builds: (prev.builds ?? 0) + 1,
        stack: (prev.stack ?? 0) + 1,
        zavero: (prev.zavero ?? 0) + 1,
        console: (prev.console ?? 0) + 1,
      }))
      langTimerRef.current = window.setTimeout(() => {
        setLangBanner(null)
        setIsLangMorphing(false)
      }, 580)
    },
    [locale],
  )

  // Automatic ~5s cinematic glitch preloader (no click required)
  useEffect(() => {
    const duration = 4250
    const start = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const elapsed = now - start
      const ratio = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - ratio, 1.8)
      setIntroPercent(Math.round(eased * 100))
      if (ratio < 1) {
        raf = window.requestAnimationFrame(tick)
      } else {
        setIntroStage("exiting")
      }
    }

    raf = window.requestAnimationFrame(tick)
    const finishTimer = window.setTimeout(() => {
      setIntroStage("done")
    }, duration + 750)

    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(finishTimer)
    }
  }, [])

  // Initialize synced multi-track audio & paired racing background video
  useEffect(() => {
    racingAudio.init()
    const syncAudio = () => {
      setIsPlaying(racingAudio.isPlaying)
      setActiveMedia(racingAudio.getCurrentPair())
    }
    const unsubscribe = racingAudio.subscribe(syncAudio)
    syncAudio()

    return () => {
      unsubscribe()
    }
  }, [])

  // Play paired background video cleanly whenever the active media pair switches
  useEffect(() => {
    if (!activeMedia) return
    const vid = videoRef.current
    if (vid) {
      vid.play().catch(() => {})
    }
  }, [activeMedia])

  // Track active navigation chapter
  useEffect(() => {
    const sections = PORTFOLIO_COPY.en.nav
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveChapter(visible[0].target.id)
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.08, 0.35] },
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  // Bidirectional Appear & Disappear Scroll Engine (IntersectionObserver + rAF scroll sync)
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"))
    if (!targets.length) return

    const syncVisibility = () => {
      const vh = window.innerHeight || 800
      const topCut = vh * 0.08
      const bottomCut = vh * 0.92

      targets.forEach((el) => {
        if (introStageRef.current === "booting" && el.hasAttribute("data-hero-reveal")) {
          if (el.getAttribute("data-visible") !== "false") {
            el.setAttribute("data-visible", "false")
          }
          return
        }

        const rect = el.getBoundingClientRect()
        const inView = rect.bottom > topCut && rect.top < bottomCut
        const prev = el.getAttribute("data-visible")

        if (inView && prev !== "true") {
          el.setAttribute("data-visible", "true")
          const sectionId = el.getAttribute("data-section-title")
          if (sectionId) {
            setHeadingPulse((p) => ({
              ...p,
              [sectionId]: (p[sectionId] ?? 0) + 1,
            }))
          }
        } else if (!inView && prev !== "false") {
          el.setAttribute("data-visible", "false")
        }
      })
    }

    let rafId = 0
    const scheduleSync = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        syncVisibility()
      })
    }

    const revealObserver = new IntersectionObserver(scheduleSync, {
      threshold: [0, 0.1, 0.25],
      rootMargin: "-6% 0px -6% 0px",
    })

    targets.forEach((el) => revealObserver.observe(el))
    window.addEventListener("scroll", scheduleSync, { passive: true })
    window.addEventListener("resize", scheduleSync, { passive: true })
    syncVisibility()

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      revealObserver.disconnect()
      window.removeEventListener("scroll", scheduleSync)
      window.removeEventListener("resize", scheduleSync)
    }
  }, [])

  // Release Hero reveal stagger once the glitch intro curtain opens
  useEffect(() => {
    if (introStage === "booting") return
    const heroTargets = Array.from(document.querySelectorAll<HTMLElement>("[data-hero-reveal]"))
    heroTargets.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.setAttribute("data-visible", "true")
      }
    })
  }, [introStage])

  // Dramatic Navbar / CTA Glitch-Portal Transfer Navigation
  const scrollToSection = useCallback(
    (id: string, labelOverride?: string) => {
      setNavOpen(false)
      const chapter = t.nav.find((c) => c.id === id)
      const bannerLabel = labelOverride ?? (chapter ? `${chapter.index} // ${chapter.label}` : id.toUpperCase())

      if (warpTimerRef.current) window.clearTimeout(warpTimerRef.current)
      if (warpScrollTimerRef.current) window.clearTimeout(warpScrollTimerRef.current)
      if (sectionPulseTimerRef.current) window.clearTimeout(sectionPulseTimerRef.current)

      setWarpBanner({ id: Date.now(), label: bannerLabel })

      const target = document.getElementById(id)
      if (target) {
        // Jump seamlessly while portal overlay peaks, then burst open into fresh reveals
        warpScrollTimerRef.current = window.setTimeout(() => {
          const reveals = Array.from(target.querySelectorAll<HTMLElement>("[data-reveal]"))
          reveals.forEach((el) => el.setAttribute("data-visible", "false"))

          target.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" })
          setWarpedSectionId(id)
          setHeadingPulse((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))

          window.requestAnimationFrame(() => {
            reveals.forEach((el) => el.setAttribute("data-visible", "true"))
          })
        }, 280)

        sectionPulseTimerRef.current = window.setTimeout(() => {
          setWarpedSectionId((cur) => (cur === id ? null : cur))
        }, 1050)
      }

      warpTimerRef.current = window.setTimeout(() => setWarpBanner(null), 920)
    },
    [t.nav],
  )

  const handleSelectProjectFromHero = useCallback(
    (projectId: string, projectTitle: string) => {
      setSelectedProjectId(projectId)
      scrollToSection("builds", `${t.hero.loadPrefix} // ${projectTitle}`)
    },
    [scrollToSection, t.hero.loadPrefix],
  )

  const selectedProject =
    t.builds.projects.find((p) => p.id === selectedProjectId) ?? t.builds.projects[0]

  const introStatus =
    introPercent < 25
      ? t.intro.sysBoot
      : introPercent < 55
        ? t.intro.loadingTelemetry
        : introPercent < 80
          ? t.intro.calibratingMatrix
          : introPercent < 98
            ? t.intro.syncingArchives
            : t.intro.accessGranted

  const revealDelay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as React.CSSProperties

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="relative min-h-screen bg-[#050505] text-[#f4f4f2]">
      {/* ══════════════════════ AUTO CINEMATIC GLITCH PRELOADER ══════════════════════ */}
      {introStage !== "done" && (
        <div
          className={`intro-gate ${introStage === "exiting" ? "is-exiting" : ""}`}
          aria-hidden={introStage === "exiting"}
        >
          <div className="intro-curtain-top" />
          <div className="intro-curtain-bottom" />
          <div className="glitch-scanlines pointer-events-none absolute inset-0 z-[1]" />

          <div className="intro-core flex w-[min(90vw,440px)] flex-col items-center border border-white/25 bg-[#070707]/95 p-7 text-center shadow-[0_0_80px_rgba(255,255,255,0.08)] sm:p-9">
            <div className="mb-5 flex w-full items-center justify-between border-b border-white/15 pb-3 font-mono text-[9px] tracking-[0.2em] text-neutral-400 uppercase">
              <span className="intro-glitch-flicker">{t.intro.sysBadge}</span>
              <span>{t.intro.ageBadge}</span>
            </div>

            <div className="mb-4 h-16 w-16 overflow-hidden border border-white/40 bg-[#111111]">
              <img
                src={FR3ON_IDENTITY.avatar}
                alt="Fr3on"
                className="h-full w-full object-cover grayscale contrast-125"
              />
            </div>

            <div className="font-display text-4xl font-extrabold tracking-[0.16em] uppercase sm:text-5xl">
              <ScrambleHeading text="FR3ON" triggerKey={Math.floor(introPercent / 25)} locale="en" />
            </div>

            <p className="mt-2 font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
              {introStatus}
            </p>

            <div className="mt-6 w-full">
              <div className="mb-2 flex justify-between font-mono text-[10px] tracking-[0.2em] text-neutral-300">
                <span>{t.intro.progress}</span>
                <span dir="ltr">{String(introPercent).padStart(2, "0")}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden border border-white/20 bg-[#0d0d0d]">
                <div
                  className="h-full bg-[#f4f4f2] transition-[width] duration-75"
                  style={{ width: `${introPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════ LANGUAGE GLITCH SWITCH OVERLAY ══════════════════════ */}
      {langBanner && (
        <div key={langBanner.id} className="lang-warp-overlay" aria-hidden="true">
          <div className="flex items-center gap-3 border border-white/60 bg-[#050505]/95 px-7 py-3 font-mono text-xs font-bold tracking-[0.26em] text-[#f4f4f2] uppercase shadow-[0_0_48px_rgba(244,244,242,0.28)]">
            <Languages className="h-4 w-4" />
            <span>{langBanner.label}</span>
          </div>
        </div>
      )}

      {/* ══════════════════════ NAVBAR WARP TRANSITION OVERLAY ══════════════════════ */}
      {warpBanner && (
        <div key={warpBanner.id} className="nav-warp-flash" aria-hidden="true">
          <span className="font-mono text-[10px] tracking-[0.28em] text-neutral-400 uppercase">
            {t.intro.transferring}
          </span>
          <div className="border border-white/60 bg-[#050505] px-7 py-3 font-mono text-sm font-bold tracking-[0.26em] text-[#f4f4f2] uppercase shadow-[0_0_40px_rgba(244,244,242,0.3)]">
            {warpBanner.label}
          </div>
          <div className="nav-warp-bar" />
        </div>
      )}

      {/* ══════════════════════ FIXED MONOCHROME RACING VIDEO BACKDROP ══════════════════════ */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050505]" aria-hidden="true">
        {activeMedia && (
          <video
            key={activeMedia.videoSrc}
            ref={videoRef}
            className="race-video-media"
            src={activeMedia.videoSrc}
            poster={activeMedia.posterSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(5,5,5,0.78) 0%, rgba(5,5,5,0.28) 46%, rgba(5,5,5,0.68) 100%), linear-gradient(180deg, rgba(5,5,5,0.62) 0%, rgba(5,5,5,0.12) 38%, rgba(5,5,5,0.88) 100%)",
          }}
        />
        <div className="bg-telemetry-grid absolute inset-0 opacity-40" />
        <div className="glitch-scanlines absolute inset-0 opacity-60" />
      </div>

      {/* ══════════════════════ FIXED MINIMALIST TOP HEADER ══════════════════════ */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#050505]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
          <button
            type="button"
            onClick={() => scrollToSection("top", t.header.topLabel)}
            className="group flex min-w-0 items-center gap-3 text-start text-[#f4f4f2] focus-visible:outline-none"
            aria-label="Fr3on home"
          >
            <span className="block h-10 w-10 shrink-0 overflow-hidden border border-white/40 bg-[#0d0d0d] transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
              <img
                src={FR3ON_IDENTITY.avatar}
                alt="Fr3on"
                className="h-full w-full object-cover grayscale"
              />
            </span>
            <span className="min-w-0 leading-none">
              <strong
                className="font-display glitch-title block truncate text-base font-extrabold tracking-[0.18em]"
                data-text={t.header.brandName}
              >
                {t.header.brandName}
              </strong>
              <small className="mt-1 block truncate font-mono text-[9px] tracking-[0.18em] text-neutral-400">
                {t.header.brandSub}
              </small>
            </span>
          </button>

          {/* Desktop Navigation with Kinetic Glitch Buttons */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {t.nav.map((ch) => {
              const isActive = activeChapter === ch.id
              return (
                <button
                  key={ch.id}
                  onClick={() => scrollToSection(ch.id)}
                  className={`flex h-10 items-center gap-2 border px-3.5 font-mono text-[10px] tracking-[0.16em] uppercase ${
                    isActive
                      ? "glitch-btn-solid border-[#f4f4f2] bg-[#f4f4f2] font-semibold text-[#050505]"
                      : "glitch-btn border-transparent text-neutral-300"
                  }`}
                >
                  <span className={isActive ? "text-[#050505]/70" : "text-neutral-500"} dir="ltr">
                    {ch.index}
                  </span>
                  {ch.label}
                </button>
              )
            })}
          </nav>

          {/* Actions: Language Switcher + Audio Track + Socials + Mobile Drawer */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Animated Segmented EN / AR Switcher */}
            <div
              dir="ltr"
              className="relative grid h-10 grid-cols-2 border border-white/25 bg-[#0a0a0a]/90 p-0.5 font-mono text-[10px] tracking-[0.14em]"
              role="group"
              aria-label="Language switcher"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] bg-[#f4f4f2] transition-transform duration-300 ease-out ${
                  locale === "ar" ? "translate-x-full" : "translate-x-0"
                }`}
              />
              <button
                type="button"
                onClick={() => switchLocale("en")}
                className={`relative z-10 px-2.5 font-semibold transition-colors duration-200 ${
                  locale === "en" ? "text-[#050505]" : "text-neutral-300 hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => switchLocale("ar")}
                className={`relative z-10 px-2.5 font-semibold transition-colors duration-200 ${
                  locale === "ar" ? "text-[#050505]" : "text-neutral-300 hover:text-white"
                }`}
              >
                AR
              </button>
            </div>

            <button
              onClick={() => racingAudio.togglePlay()}
              className={`flex h-10 items-center gap-2 border px-2.5 font-mono text-[10px] tracking-[0.14em] uppercase sm:px-3 ${
                isPlaying
                  ? "glitch-btn-solid border-[#f4f4f2] bg-[#f4f4f2] text-[#050505]"
                  : "glitch-btn border-white/25 bg-[#0a0a0a]/80 text-[#f4f4f2]"
              }`}
              aria-label={isPlaying ? "Pause soundtrack" : "Play soundtrack"}
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              <span className="hidden md:inline">
                {isPlaying ? t.header.soundPlaying : t.header.soundPlay}
              </span>
              <span className={`track-eq flex items-end gap-[2px] ${isPlaying ? "is-active" : ""}`} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </button>

            <a
              href={FR3ON_IDENTITY.socials.github}
              target="_blank"
              rel="noreferrer"
              aria-label="Fr3on on GitHub"
              className="glitch-btn hidden h-10 w-10 items-center justify-center border border-white/20 text-neutral-300 sm:flex"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={FR3ON_IDENTITY.socials.tiktok}
              target="_blank"
              rel="noreferrer"
              aria-label="Fr3on on TikTok"
              className="glitch-btn hidden h-10 w-10 items-center justify-center border border-white/20 text-neutral-300 sm:flex"
            >
              <TikTokIcon size={15} />
            </a>

            <button
              onClick={() => setNavOpen((v) => !v)}
              className="glitch-btn flex h-10 w-10 items-center justify-center border border-white/30 bg-[#0a0a0a] text-[#f4f4f2] lg:hidden"
              aria-label={navOpen ? "Close menu" : "Open menu"}
              aria-expanded={navOpen}
            >
              {navOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Animated Mobile Navigation Drawer */}
        <div
          className={`mobile-drawer border-t border-white/15 bg-[#050505]/95 backdrop-blur-xl lg:hidden ${
            navOpen ? "is-open border-t" : "border-t-0"
          }`}
        >
          <div className="mobile-drawer-inner">
            <div className="px-4 py-4">
              <div className="grid gap-1.5">
                {t.nav.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => scrollToSection(ch.id)}
                    className="mobile-drawer-item glitch-btn flex items-center justify-between border border-white/15 bg-[#0c0c0c] px-4 py-3 text-start font-mono text-xs tracking-[0.18em] text-[#f4f4f2] uppercase"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-neutral-500" dir="ltr">
                        {ch.index}
                      </span>
                      {ch.label}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400" />
                  </button>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <a
                  href={FR3ON_IDENTITY.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="glitch-btn flex flex-1 items-center justify-center gap-2 border border-white/20 py-2.5 font-mono text-[10px] tracking-[0.16em] text-[#f4f4f2] uppercase"
                >
                  <Github className="h-3.5 w-3.5" /> {t.socials.github}
                </a>
                <a
                  href={FR3ON_IDENTITY.socials.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="glitch-btn flex flex-1 items-center justify-center gap-2 border border-white/20 py-2.5 font-mono text-[10px] tracking-[0.16em] text-[#f4f4f2] uppercase"
                >
                  <TikTokIcon size={13} /> {t.socials.tiktok}
                </a>
                <a
                  href={FR3ON_IDENTITY.socials.discordServer}
                  target="_blank"
                  rel="noreferrer"
                  className="glitch-btn flex flex-1 items-center justify-center gap-2 border border-white/20 py-2.5 font-mono text-[10px] tracking-[0.16em] text-[#f4f4f2] uppercase"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> {t.socials.discord}
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main
        id="top"
        className={`relative z-10 w-full min-w-0 ${isLangMorphing ? "lang-morph-flash" : ""} ${
          warpedSectionId === "top" ? "section-warp-target" : ""
        } ${prankShaking ? "prank-screen-shake" : ""}`}
      >
        {/* ══════════════════════ HERO STAGE ══════════════════════ */}
        <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1440px] flex-col justify-between border-x border-white/10 px-4 py-6 sm:px-8 sm:py-10">
          {/* Top Telemetry Strip */}
          <div
            data-reveal="top"
            data-hero-reveal
            style={revealDelay(40)}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4 font-mono text-[10px] tracking-[0.16em] text-neutral-300 uppercase sm:tracking-[0.2em]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block h-2 w-2 shrink-0 animate-pulse bg-[#f4f4f2]" />
              <span>{t.hero.status}</span>
              <span className="text-neutral-600">{"//"}</span>
              <span>{t.hero.location}</span>
              <span className="text-neutral-600">{"//"}</span>
              <span>{t.hero.ageLabel}</span>
            </div>
            <div className="flex items-center gap-3 text-neutral-400">
              <span>{t.hero.focus}</span>
              <span className="hidden text-neutral-600 sm:inline">•</span>
              <span className="hidden sm:inline" dir="ltr">
                {t.hero.est}
              </span>
            </div>
          </div>

          {/* Asymmetric Split Hero Composition */}
          <div className="my-auto grid w-full min-w-0 items-end gap-8 py-8 lg:grid-cols-12 lg:gap-10 lg:py-10">
            {/* Left Dominant Glitch Typography */}
            <div className="min-w-0 lg:col-span-7" data-reveal="left" data-hero-reveal style={revealDelay(90)}>
              <p className="mb-3 font-mono text-[10px] tracking-[0.18em] text-neutral-300 uppercase sm:mb-4 sm:text-[11px] sm:tracking-[0.24em]">
                {t.hero.kicker}
              </p>

              <h1
                dir="ltr"
                className={`font-display glitch-title max-w-full text-[clamp(2.75rem,12.5vw,4.5rem)] font-extrabold leading-[0.86] tracking-[-0.04em] uppercase lg:text-[clamp(3.8rem,6.4vw,6.8rem)] ${
                  isRtl ? "text-right" : "text-left"
                }`}
                data-text="FR3ON"
              >
                <span className="text-[#f4f4f2]">FR</span>
                <span className="text-stroke-white">3ON</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-neutral-200 sm:mt-6 sm:text-base">
                {t.hero.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
                <button
                  onClick={() => scrollToSection("builds")}
                  className="glitch-btn-solid inline-flex min-h-12 items-center gap-3 bg-[#f4f4f2] px-5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#050505] uppercase sm:px-6 sm:text-[11px] sm:tracking-[0.18em]"
                >
                  {t.hero.exploreBtn} <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => scrollToSection("identity")}
                  className="glitch-btn inline-flex min-h-12 items-center gap-3 border border-white/35 bg-[#050505]/65 px-5 font-mono text-[10px] font-medium tracking-[0.16em] text-[#f4f4f2] uppercase backdrop-blur-sm sm:px-6 sm:text-[11px] sm:tracking-[0.18em]"
                >
                  {t.hero.profileBtn} <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Right Floating Telemetry Dock */}
            <div className="min-w-0 lg:col-span-5" data-reveal="right" data-hero-reveal style={revealDelay(160)}>
              <div className="w-full overflow-hidden border border-white/20 bg-[#070707]/85 backdrop-blur-md">
                {/* Identity Strip */}
                <div className="flex items-center gap-4 border-b border-white/15 p-4 sm:p-5">
                  <div className="h-14 w-14 shrink-0 overflow-hidden border border-white/35 bg-[#101010]">
                    <img
                      src={FR3ON_IDENTITY.avatar}
                      alt={FR3ON_IDENTITY.name}
                      className="h-full w-full object-cover grayscale"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-display glitch-title text-lg font-bold tracking-[0.12em]"
                        data-text={t.header.brandName}
                      >
                        {t.header.brandName}
                      </span>
                      <span className="border border-white/30 px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-neutral-200">
                        {t.hero.ageLabel}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
                      {t.hero.ownerLabel}
                    </p>
                  </div>
                </div>

                {/* Quick Build Jump Links */}
                <div className="divide-y divide-white/10">
                  {t.builds.projects.map((proj, idx) => (
                    <button
                      key={proj.id}
                      onClick={() => handleSelectProjectFromHero(proj.id, proj.title)}
                      className="glitch-btn group flex w-full items-center justify-between gap-3 px-4 py-3 text-start sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="font-mono text-[10px] text-neutral-500 group-hover:text-[#050505]/70" dir="ltr">
                          0{idx + 1}
                        </span>
                        <span className="truncate font-display text-xs font-bold tracking-[0.14em] uppercase">
                          {proj.title}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden font-mono text-[9px] tracking-[0.12em] text-neutral-400 uppercase group-hover:text-[#050505]/75 sm:inline">
                          {proj.category}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#050505]" />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Audio Hint Footer */}
                <div className="flex items-center justify-between border-t border-white/15 bg-[#0b0b0b]/90 px-4 py-2.5 font-mono text-[9px] tracking-[0.16em] text-neutral-400 uppercase sm:px-5">
                  <span className="flex items-center gap-2">
                    <Volume2 className="h-3.5 w-3.5 text-[#f4f4f2]" />
                    {t.hero.soundtrack}: {isPlaying ? t.hero.active : t.hero.ready}
                  </span>
                  <button
                    onClick={() => racingAudio.togglePlay()}
                    className="glitch-btn border border-white/25 px-2.5 py-1 text-[#f4f4f2]"
                  >
                    {isPlaying ? t.hero.pause : t.hero.playTrack}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Scroll Bar */}
          <div
            data-reveal="bottom"
            data-hero-reveal
            style={revealDelay(220)}
            className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 font-mono text-[10px] tracking-[0.16em] text-neutral-400 uppercase sm:tracking-[0.2em]"
          >
            <span className="min-w-0">{t.hero.motto}</span>
            <button
              onClick={() => scrollToSection("identity")}
              className="glitch-btn inline-flex shrink-0 items-center gap-2 border border-white/25 px-3 py-1.5 text-[#f4f4f2]"
            >
              {t.hero.scroll} <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* ══════════════════════ 01 // IDENTITY (NO PORTRAIT IMAGE + AGE 17 + ROBLOX QA) ══════════════════════ */}
        <section
          id="identity"
          className={`scroll-mt-16 border-t border-white/15 bg-[#050505]/95 md:bg-[#050505]/92 md:backdrop-blur-sm ${
            warpedSectionId === "identity" ? "section-warp-target" : ""
          }`}
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div
              data-reveal="slice"
              data-section-title="identity"
              className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6"
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.24em] text-neutral-400 uppercase">
                  {t.identity.eyebrow}
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight uppercase sm:text-5xl">
                  <ScrambleHeading
                    text={t.identity.heading}
                    triggerKey={headingPulse.identity ?? 0}
                    locale={locale}
                  />
                </h2>
              </div>
              <span className="font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                {t.identity.subMeta}
              </span>
            </div>

            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Column: Clean Spec Dossier Card (Portrait Image Removed) */}
              <div className="min-w-0 lg:col-span-4" data-reveal="blood" style={revealDelay(80)}>
                <div className="border border-white/25 bg-[#0a0a0a] p-5">
                  <div className="flex items-center justify-between border-b border-white/15 pb-4">
                    <div>
                      <span className="font-mono text-[9px] tracking-[0.22em] text-neutral-500 uppercase">
                        {t.identity.recordEyebrow}
                      </span>
                      <h3
                        className="font-display glitch-title mt-1 text-2xl font-extrabold tracking-wide uppercase"
                        data-text={t.identity.recordTitle}
                      >
                        {t.identity.recordTitle}
                      </h3>
                    </div>
                    <span className="bg-[#f4f4f2] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.16em] text-[#050505]">
                      {t.identity.ageBadge}
                    </span>
                  </div>

                  <p className="mt-4 font-mono text-[11px] leading-relaxed tracking-[0.06em] text-neutral-300">
                    {t.identity.recordSummary}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 font-mono text-[10px] tracking-[0.18em] text-neutral-400 uppercase">
                    <span className="flex items-center gap-2 text-[#f4f4f2]">
                      <span className="h-2 w-2 animate-pulse bg-[#f4f4f2]" />
                      {t.identity.status}
                    </span>
                    <span className="flex items-center gap-1.5 text-neutral-300">
                      <MapPin className="h-3 w-3" /> {t.identity.location}
                    </span>
                  </div>
                </div>

                <dl className="mt-4 divide-y divide-white/15 border border-white/15 bg-[#080808] font-mono text-[11px] tracking-[0.12em] uppercase">
                  {t.identity.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#111111]"
                    >
                      <dt className="text-neutral-500">{spec.label}</dt>
                      <dd className="text-end text-[#f4f4f2]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Right Column: Manifesto, Bio, Roblox Game Tester & QA, Principles */}
              <div className="flex min-w-0 flex-col justify-between gap-7 lg:col-span-8">
                <div>
                  <blockquote
                    data-reveal="right"
                    style={revealDelay(110)}
                    className={`border-[#f4f4f2] ${isRtl ? "border-r-2 pr-5 sm:pr-7" : "border-l-2 pl-5 sm:pl-7"}`}
                  >
                    <p className="font-display text-2xl font-bold leading-tight tracking-tight text-[#f4f4f2] uppercase sm:text-4xl">
                      &ldquo;{t.identity.motto}&rdquo;
                    </p>
                  </blockquote>

                  <div className="mt-7 grid gap-4 text-sm font-light leading-relaxed text-neutral-300 sm:grid-cols-2 sm:text-base">
                    {t.identity.bioParagraphs.map((paragraph, index) => (
                      <p
                        key={index}
                        data-reveal={index % 2 === 0 ? "top" : "bottom"}
                        style={revealDelay(140 + index * 80)}
                        className="border border-white/10 bg-[#090909] p-5 transition-colors hover:border-white/30"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Dedicated Roblox Game Tester & QA Feature Panel */}
                <div
                  data-reveal="crazy"
                  style={revealDelay(200)}
                  className="border border-white/30 bg-[#0b0b0b] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Gamepad2 className="h-4 w-4 text-[#f4f4f2]" />
                      <h3 className="font-display text-lg font-extrabold tracking-wide text-[#f4f4f2] uppercase sm:text-xl">
                        {t.identity.robloxQa.title}
                      </h3>
                    </div>
                    <span className="border border-white/30 bg-[#f4f4f2] px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.16em] text-[#050505] uppercase">
                      {t.identity.robloxQa.badge}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-sm font-light leading-relaxed text-neutral-200">
                    {t.identity.robloxQa.paragraphs.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {t.identity.robloxQa.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-white/20 bg-[#121212] px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-[#f4f4f2] uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div data-reveal="slice" style={revealDelay(240)}>
                  <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-neutral-400 uppercase">
                    {t.identity.principlesTitle}
                  </p>
                  <ul className="divide-y divide-white/15 border border-white/15 bg-[#080808]">
                    {t.identity.typingLines.map((line, index) => (
                      <li
                        key={index}
                        className="glitch-btn flex items-center justify-between gap-4 px-4 py-3 font-mono text-xs tracking-[0.14em] text-neutral-200 sm:px-5"
                      >
                        <span>{line}</span>
                        <span className="text-[10px] opacity-60" dir="ltr">
                          0{index + 1}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════ 02 // COMPACT BUILDS SHOWCASE (FULL COLOR FROM START) ══════════════════════ */}
        <section
          id="builds"
          className={`scroll-mt-16 border-t border-white/15 bg-[#060606]/96 md:bg-[#060606]/94 md:backdrop-blur-sm ${
            warpedSectionId === "builds" ? "section-warp-target" : ""
          }`}
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-14 sm:px-8 sm:py-20">
            <div
              data-reveal="top"
              data-section-title="builds"
              className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-5"
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.24em] text-neutral-400 uppercase">
                  {t.builds.eyebrow}
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight uppercase sm:text-5xl">
                  <ScrambleHeading
                    text={t.builds.heading}
                    triggerKey={headingPulse.builds ?? 0}
                    locale={locale}
                  />
                </h2>
              </div>
              <span className="font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                {t.builds.subMeta}
              </span>
            </div>

            {/* Compact Segmented Horizontal Selector Rail */}
            <div
              data-reveal="zoom"
              style={revealDelay(60)}
              className="grid gap-px border border-white/20 bg-white/20 sm:grid-cols-3"
              role="tablist"
              aria-label="Project selector"
            >
              {t.builds.projects.map((project, index) => {
                const active = project.id === selectedProject.id
                return (
                  <button
                    key={project.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 text-start sm:px-5 ${
                      active
                        ? "glitch-btn-solid bg-[#f4f4f2] text-[#050505]"
                        : "glitch-btn bg-[#090909] text-[#f4f4f2]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.16em] uppercase">
                        <span className={active ? "text-[#050505]/70" : "text-neutral-500"} dir="ltr">
                          0{index + 1}
                        </span>
                        <span className={active ? "text-[#050505]/75" : "text-neutral-400"}>
                          {project.category}
                        </span>
                      </div>
                      <div className="font-display mt-0.5 truncate text-sm font-extrabold tracking-wide uppercase sm:text-base">
                        {project.title}
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </button>
                )
              })}
            </div>

            {/* Compact Balanced Preview & Details Frame */}
            <div
              data-reveal="crazy"
              style={revealDelay(120)}
              className="border-x border-b border-white/20 bg-[#080808] p-4 sm:p-6"
            >
              <div key={`${selectedProject.id}-${locale}`} className="glitch-swap-in grid items-center gap-6 lg:grid-cols-12">
                {/* Full Real-Color Project Artwork */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="relative aspect-[16/9] w-full overflow-hidden border border-white/20 bg-[#111111]">
                    {selectedProject.previewImage && (
                      <img
                        src={selectedProject.previewImage}
                        alt={selectedProject.title}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    )}
                  </div>
                </div>

                {/* Compact Project Metadata & Actions */}
                <div className="flex min-w-0 flex-col justify-between gap-4 lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                      <h3
                        className="font-display glitch-title text-2xl font-extrabold tracking-tight uppercase"
                        data-text={selectedProject.title}
                      >
                        {selectedProject.title}
                      </h3>
                      <span className="border border-white/25 px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-neutral-300 uppercase">
                        {selectedProject.category}
                      </span>
                    </div>

                    <p className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-neutral-400 uppercase">
                      {selectedProject.subtitle}
                    </p>

                    <p className="mt-3 text-sm font-light leading-relaxed text-neutral-300">
                      {selectedProject.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="mb-1.5 font-mono text-[9px] tracking-[0.2em] text-neutral-400 uppercase">
                        {t.builds.capabilities}
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProject.tags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-white/20 bg-[#0e0e0e] px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#f4f4f2]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-1.5 font-mono text-[9px] tracking-[0.2em] text-neutral-400 uppercase">
                        {t.builds.technologies}
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProject.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="border border-white/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-neutral-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 border-t border-white/15 pt-4">
                    {selectedProject.websiteUrl && (
                      <a
                        href={selectedProject.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="glitch-btn-solid inline-flex min-h-10 items-center gap-2 bg-[#f4f4f2] px-4 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#050505] uppercase"
                      >
                        {t.builds.visitProject} <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {selectedProject.supportServerUrl && (
                      <a
                        href={selectedProject.supportServerUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="glitch-btn inline-flex min-h-10 items-center gap-2 border border-white/30 px-4 font-mono text-[10px] font-medium tracking-[0.16em] text-[#f4f4f2] uppercase"
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> {t.builds.supportServer}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════ 03 // TECH STACK MATRIX ══════════════════════ */}
        <section
          id="stack"
          className={`scroll-mt-16 border-t border-white/15 bg-[#050505]/96 md:bg-[#050505]/94 md:backdrop-blur-sm ${
            warpedSectionId === "stack" ? "section-warp-target" : ""
          }`}
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div
              data-reveal="right"
              data-section-title="stack"
              className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6"
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.24em] text-neutral-400 uppercase">
                  {t.stack.eyebrow}
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight uppercase sm:text-5xl">
                  <ScrambleHeading
                    text={t.stack.heading}
                    triggerKey={headingPulse.stack ?? 0}
                    locale={locale}
                  />
                </h2>
              </div>
              <span className="font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                {t.stack.subMeta}
              </span>
            </div>

            <div className="grid gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
              {t.stack.categories.map((category, idx) => {
                const Icon = CAT_ICON[category.id] ?? Code2
                return (
                  <div
                    key={category.id}
                    data-reveal={["left", "top", "blood", "bottom"][idx % 4]}
                    style={revealDelay(idx * 80)}
                    className="flex flex-col justify-between bg-[#070707] p-6 transition-colors hover:bg-[#0d0d0d]"
                  >
                    <div>
                      <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
                        <h3 className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#f4f4f2] uppercase">
                          {category.title}
                        </h3>
                        <Icon className="h-4 w-4 text-neutral-400" />
                      </div>
                      <ul className="space-y-3">
                        {category.items.map((item) => (
                          <li key={item.name} className="flex items-baseline justify-between gap-2">
                            <span className="font-display text-sm font-bold tracking-wide text-[#f4f4f2]">
                              {item.name}
                            </span>
                            <span className="font-mono text-[9px] tracking-[0.1em] text-neutral-400 uppercase">
                              {item.role}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ══════════════════════ 04 // ZAVERO STUDIO ══════════════════════ */}
        <section
          id="zavero"
          className={`scroll-mt-16 border-t border-white/15 bg-[#060606]/96 md:bg-[#060606]/94 md:backdrop-blur-sm ${
            warpedSectionId === "zavero" ? "section-warp-target" : ""
          }`}
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-12">
              <div
                data-reveal="blood"
                data-section-title="zavero"
                className="flex min-w-0 flex-col justify-between lg:col-span-5"
              >
                <div>
                  <span className="font-mono text-[10px] tracking-[0.24em] text-neutral-400 uppercase">
                    {t.zavero.eyebrow}
                  </span>
                  <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight uppercase sm:text-5xl">
                    <ScrambleHeading
                      text={t.zavero.title}
                      triggerKey={headingPulse.zavero ?? 0}
                      locale={locale}
                    />
                  </h2>
                  <p className="mt-4 text-sm font-light leading-relaxed text-neutral-300 sm:text-base">
                    {t.zavero.summary}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap gap-2.5">
                  <a
                    href={FR3ON_IDENTITY.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="glitch-btn inline-flex min-h-11 items-center gap-2 border border-white/25 bg-[#0b0b0b] px-4 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase"
                  >
                    <Github className="h-3.5 w-3.5" /> {t.socials.github}
                  </a>
                  <a
                    href={FR3ON_IDENTITY.socials.tiktok}
                    target="_blank"
                    rel="noreferrer"
                    className="glitch-btn inline-flex min-h-11 items-center gap-2 border border-white/25 bg-[#0b0b0b] px-4 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase"
                  >
                    <TikTokIcon size={14} /> {t.socials.tiktok}
                  </a>
                  <a
                    href={FR3ON_IDENTITY.socials.discordServer}
                    target="_blank"
                    rel="noreferrer"
                    className="glitch-btn inline-flex min-h-11 items-center gap-2 border border-white/25 bg-[#0b0b0b] px-4 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> {t.socials.discord}
                  </a>
                </div>
              </div>

              <div className="grid min-w-0 gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3">
                {t.zavero.extraInfo.map((info, index) => (
                  <div
                    key={index}
                    data-reveal={["top", "crazy", "right", "bottom", "left", "slice"][index % 6]}
                    style={revealDelay(index * 65)}
                    className="glitch-btn flex flex-col justify-between bg-[#080808] p-5"
                  >
                    <span className="font-mono text-[9px] tracking-[0.18em] text-neutral-500 uppercase">
                      {info.label}
                    </span>
                    <strong className="font-display mt-4 block text-sm font-bold tracking-wide uppercase">
                      {info.value}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════ 05 // INTERACTIVE CONSOLE ══════════════════════ */}
        <section
          id="console"
          className={`scroll-mt-16 border-t border-white/15 bg-[#050505]/96 md:bg-[#050505]/94 md:backdrop-blur-sm ${
            warpedSectionId === "console" ? "section-warp-target" : ""
          }`}
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div
              data-reveal="left"
              data-section-title="console"
              className="mb-8 flex flex-wrap items-end justify-between gap-4"
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.24em] text-neutral-400 uppercase">
                  {t.console.eyebrow}
                </span>
                <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight uppercase sm:text-4xl">
                  <ScrambleHeading
                    text={t.console.heading}
                    triggerKey={headingPulse.console ?? 0}
                    locale={locale}
                  />
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {t.console.commands.map((cmd) => (
                  <button
                    key={cmd.id}
                    onClick={() => setActiveCommand(cmd.id)}
                    className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase ${
                      activeCommand === cmd.id
                        ? "glitch-btn-solid border-[#f4f4f2] bg-[#f4f4f2] font-semibold text-[#050505]"
                        : "glitch-btn border-white/20 text-neutral-300"
                    }`}
                  >
                    {cmd.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              data-reveal="crazy"
              style={revealDelay(100)}
              className="border border-white/20 bg-[#080808] font-mono text-xs text-neutral-300"
            >
              <div className="flex items-center justify-between border-b border-white/15 bg-[#0e0e0e] px-4 py-2.5 text-[10px] tracking-[0.18em] text-neutral-400 uppercase">
                <span dir="ltr">fr3on@monolith:~</span>
                <span>{t.console.statusRight}</span>
              </div>

              <div key={`${activeCommand}-${locale}`} className="space-y-4 p-5 sm:p-6">
                {(activeCommand === "all" || activeCommand === "whoami") && (
                  <div className="console-line-in">
                    <div className="text-neutral-500" dir="ltr">
                      <span className="text-[#f4f4f2]">$</span> whoami
                    </div>
                    <div className="mt-1 px-4 text-[#f4f4f2]">{t.console.whoamiLine}</div>
                    <div className="mt-2 space-y-1 px-4 text-neutral-400">
                      {t.console.typingLines.map((line, i) => (
                        <div key={i}>› {line}</div>
                      ))}
                    </div>
                  </div>
                )}

                {(activeCommand === "all" || activeCommand === "builds") && (
                  <div className="console-line-in">
                    <div className="text-neutral-500" dir="ltr">
                      <span className="text-[#f4f4f2]">$</span> ls builds/
                    </div>
                    <div className="mt-1 space-y-1 px-4">
                      {t.builds.projects.map((proj) => (
                        <div key={proj.id} className="flex flex-wrap gap-x-4">
                          <span className="text-[#f4f4f2]">{proj.title}</span>
                          <span className="text-neutral-500">[{proj.category}]</span>
                          <span className="text-neutral-400">{proj.subtitle}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(activeCommand === "all" || activeCommand === "stack") && (
                  <div className="console-line-in">
                    <div className="text-neutral-500" dir="ltr">
                      <span className="text-[#f4f4f2]">$</span> cat stack.json
                    </div>
                    <div className="mt-1 px-4 text-neutral-300" dir="ltr">
                      {TECH_CATEGORIES.flatMap((c) => c.items.map((i) => i.name)).join(" · ")}
                    </div>
                  </div>
                )}

                {(activeCommand === "all" || activeCommand === "links") && (
                  <div className="console-line-in">
                    <div className="text-neutral-500" dir="ltr">
                      <span className="text-[#f4f4f2]">$</span> cat socials.txt
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 px-4" dir="ltr">
                      <a
                        href={FR3ON_IDENTITY.socials.github}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#f4f4f2] underline underline-offset-4 hover:text-neutral-300"
                      >
                        github.com/goatfr3on
                      </a>
                      <a
                        href={FR3ON_IDENTITY.socials.tiktok}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#f4f4f2] underline underline-offset-4 hover:text-neutral-300"
                      >
                        tiktok.com/@goatfr3on
                      </a>
                      <a
                        href={FR3ON_IDENTITY.socials.discordServer}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#f4f4f2] underline underline-offset-4 hover:text-neutral-300"
                      >
                        discord.gg/tUhrNaGPCK
                      </a>
                    </div>
                  </div>
                )}

                <div className="pt-1 text-[#f4f4f2]" dir="ltr">
                  $ <span className="inline-block h-3.5 w-2 animate-pulse bg-[#f4f4f2] align-middle" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════ FOOTER ══════════════════════ */}
        <footer className="border-t border-white/15 bg-[#050505]">
          <div
            data-reveal="bottom"
            className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-x border-white/10 px-4 py-6 font-mono text-[10px] tracking-[0.18em] text-neutral-400 uppercase sm:px-8"
          >
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={FR3ON_IDENTITY.socials.github}
                target="_blank"
                rel="noreferrer"
                className="glitch-btn flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-[#f4f4f2]"
              >
                <Github className="h-3.5 w-3.5" /> {t.socials.github}
              </a>
              <a
                href={FR3ON_IDENTITY.socials.tiktok}
                target="_blank"
                rel="noreferrer"
                className="glitch-btn flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-[#f4f4f2]"
              >
                <TikTokIcon size={13} /> {t.socials.tiktok}
              </a>
              <a
                href={FR3ON_IDENTITY.socials.discordServer}
                target="_blank"
                rel="noreferrer"
                className="glitch-btn flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-[#f4f4f2]"
              >
                <MessageSquare className="h-3.5 w-3.5" /> {t.socials.discord}
              </a>
            </div>
            <span className="hidden sm:inline">{t.footer.motto}</span>
            <span className="text-[#f4f4f2]">
              {t.footer.copyright}
            </span>
          </div>
        </footer>
      </main>
      <Guardian3D
        locale={locale}
        activeChapter={activeChapter}
        introDone={introStage === "done"}
        onPrankShake={setPrankShaking}
      />
    </div>
  )
}
