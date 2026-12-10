"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Database,
  ExternalLink,
  Github,
  Globe,
  MapPin,
  Menu,
  MessageSquare,
  Pause,
  Play,
  Terminal,
  Volume2,
  X,
} from "lucide-react"
import { racingAudio } from "@/lib/audio"
import { FR3ON_IDENTITY, TECH_CATEGORIES, VERIFIED_PROJECTS } from "@/lib/portfolio-data"
import { TikTokIcon } from "@/components/tiktok-icon"

const NAV_CHAPTERS = [
  { id: "identity", index: "01", label: "IDENTITY" },
  { id: "builds", index: "02", label: "BUILDS" },
  { id: "stack", index: "03", label: "STACK" },
  { id: "zavero", index: "04", label: "ZAVERO" },
  { id: "console", index: "05", label: "CONSOLE" },
]

const CAT_ICON: Record<string, typeof Code2> = {
  languages: Code2,
  frontend: Globe,
  backend: Database,
  "database-tools": Terminal,
}

type ConsoleCommand = "all" | "whoami" | "builds" | "stack" | "links"

export function Fr3onPortfolio() {
  const [navOpen, setNavOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string>(VERIFIED_PROJECTS[0].id)
  const [colorPreview, setColorPreview] = useState(false)
  const [activeCommand, setActiveCommand] = useState<ConsoleCommand>("all")
  const [activeChapter, setActiveChapter] = useState<string>("identity")
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    racingAudio.init()
    const syncAudio = () => setIsPlaying(racingAudio.isPlaying)
    const unsubscribe = racingAudio.subscribe(syncAudio)
    syncAudio()

    // Ensure muted racing background video plays smoothly on browsers requiring explicit play call
    const vid = videoRef.current
    if (vid) {
      vid.play().catch(() => {})
    }

    return () => {
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    const sections = NAV_CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    )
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
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.4] },
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  const scrollToSection = useCallback((id: string) => {
    setNavOpen(false)
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [])

  const handleSelectProjectFromHero = useCallback(
    (projectId: string) => {
      setSelectedProjectId(projectId)
      scrollToSection("builds")
    },
    [scrollToSection],
  )

  const selectedProject =
    VERIFIED_PROJECTS.find((p) => p.id === selectedProjectId) ?? VERIFIED_PROJECTS[0]

  return (
    <div className="relative min-h-screen bg-[#050505] text-[#f4f4f2]">
      {/* Fixed Full-Viewport Monochrome Racing Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050505]" aria-hidden="true">
        <video
          ref={videoRef}
          className="race-video-media"
          src="/media/racing-bg.mp4"
          poster="/media/racing-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
        {/* High-contrast editorial monochrome vignettes for effortless readability on all screens */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(5,5,5,0.78) 0%, rgba(5,5,5,0.28) 46%, rgba(5,5,5,0.68) 100%), linear-gradient(180deg, rgba(5,5,5,0.62) 0%, rgba(5,5,5,0.12) 38%, rgba(5,5,5,0.88) 100%)",
          }}
        />
        <div className="bg-telemetry-grid absolute inset-0 opacity-40" />
      </div>

      {/* Fixed Minimalist Top Header */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#050505]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
          <a
            href="#top"
            className="group flex items-center gap-3 text-[#f4f4f2] focus-visible:outline-none"
            aria-label="Fr3on home"
          >
            <span className="block h-10 w-10 shrink-0 overflow-hidden border border-white/40 bg-[#0d0d0d] transition-transform duration-300 group-hover:scale-105">
              <img
                src={FR3ON_IDENTITY.avatar}
                alt="Fr3on"
                className="h-full w-full object-cover grayscale"
              />
            </span>
            <span className="leading-none">
              <strong className="font-display block text-base font-extrabold tracking-[0.18em]">
                FR3ON
              </strong>
              <small className="mt-1 block font-mono text-[9px] tracking-[0.22em] text-neutral-400">
                EG // BUILDER
              </small>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_CHAPTERS.map((ch) => {
              const isActive = activeChapter === ch.id
              return (
                <button
                  key={ch.id}
                  onClick={() => scrollToSection(ch.id)}
                  className={`flex h-10 items-center gap-2 border px-3.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                    isActive
                      ? "border-[#f4f4f2] bg-[#f4f4f2] text-[#050505] font-semibold"
                      : "border-transparent text-neutral-300 hover:border-white/25 hover:text-[#f4f4f2]"
                  }`}
                >
                  <span className={isActive ? "text-[#050505]/70" : "text-neutral-500"}>
                    {ch.index}
                  </span>
                  {ch.label}
                </button>
              )
            })}
          </nav>

          {/* Actions: Audio Track + Socials + Mobile Drawer */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => racingAudio.togglePlay()}
              className={`flex h-10 items-center gap-2.5 border px-3 font-mono text-[10px] tracking-[0.16em] uppercase ${
                isPlaying
                  ? "border-[#f4f4f2] bg-[#f4f4f2] text-[#050505]"
                  : "border-white/25 bg-[#0a0a0a]/80 text-[#f4f4f2] hover:border-[#f4f4f2]"
              }`}
              aria-label={isPlaying ? "Pause soundtrack" : "Play soundtrack"}
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              <span className="hidden sm:inline">{isPlaying ? "PLAYING" : "SOUND"}</span>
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
              className="hidden h-10 w-10 items-center justify-center border border-white/20 text-neutral-300 transition-colors hover:border-[#f4f4f2] hover:bg-[#f4f4f2] hover:text-[#050505] sm:flex"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={FR3ON_IDENTITY.socials.tiktok}
              target="_blank"
              rel="noreferrer"
              aria-label="Fr3on on TikTok"
              className="hidden h-10 w-10 items-center justify-center border border-white/20 text-neutral-300 transition-colors hover:border-[#f4f4f2] hover:bg-[#f4f4f2] hover:text-[#050505] sm:flex"
            >
              <TikTokIcon size={15} />
            </a>

            <button
              onClick={() => setNavOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center border border-white/30 bg-[#0a0a0a] text-[#f4f4f2] lg:hidden"
              aria-label={navOpen ? "Close menu" : "Open menu"}
              aria-expanded={navOpen}
            >
              {navOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {navOpen && (
          <div className="border-t border-white/15 bg-[#050505]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
            <div className="grid gap-1.5">
              {NAV_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => scrollToSection(ch.id)}
                  className="flex items-center justify-between border border-white/15 bg-[#0c0c0c] px-4 py-3 text-left font-mono text-xs tracking-[0.2em] text-[#f4f4f2] uppercase hover:border-white"
                >
                  <span>
                    <span className="mr-3 text-neutral-500">{ch.index}</span>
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
                className="flex flex-1 items-center justify-center gap-2 border border-white/20 py-2.5 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase"
              >
                <Github className="h-3.5 w-3.5" /> GitHub
              </a>
              <a
                href={FR3ON_IDENTITY.socials.tiktok}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-2 border border-white/20 py-2.5 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase"
              >
                <TikTokIcon size={13} /> TikTok
              </a>
              <a
                href={FR3ON_IDENTITY.socials.discordServer}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-2 border border-white/20 py-2.5 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Discord
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="relative z-10 w-full min-w-0">
        {/* ══════════════════════ HERO STAGE ══════════════════════ */}
        <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1440px] flex-col justify-between border-x border-white/10 px-4 py-6 sm:px-8 sm:py-10">
          {/* Top Telemetry Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4 font-mono text-[10px] tracking-[0.18em] text-neutral-300 uppercase sm:tracking-[0.22em]">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 shrink-0 bg-[#f4f4f2]" />
              <span>{FR3ON_IDENTITY.status}</span>
              <span className="text-neutral-600">{"//"}</span>
              <span>{FR3ON_IDENTITY.location}</span>
            </div>
            <div className="flex items-center gap-3 text-neutral-400">
              <span>{FR3ON_IDENTITY.focus}</span>
              <span className="hidden text-neutral-600 sm:inline">•</span>
              <span className="hidden sm:inline">EST. 2024—2026</span>
            </div>
          </div>

          {/* Asymmetric Split Hero Composition */}
          <div className="my-auto grid w-full min-w-0 items-end gap-8 py-8 lg:grid-cols-12 lg:gap-10 lg:py-10">
            {/* Left Dominant Typography */}
            <div className="min-w-0 lg:col-span-7">
              <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-neutral-300 uppercase sm:mb-4 sm:text-[11px] sm:tracking-[0.28em]">
                SOFTWARE DEVELOPER &amp; PROJECT BUILDER
              </p>

              <h1 className="font-display max-w-full text-[clamp(2.75rem,12.5vw,4.5rem)] font-extrabold leading-[0.86] tracking-[-0.04em] uppercase lg:text-[clamp(3.8rem,6.4vw,6.8rem)]">
                <span className="text-[#f4f4f2]">FR</span>
                <span className="text-stroke-white">3ON</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-neutral-200 sm:mt-6 sm:text-base">
                I build software, digital tools, and ideas made to stand apart — focused on fast web experiences and reliable Discord applications.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
                <button
                  onClick={() => scrollToSection("builds")}
                  className="inline-flex min-h-12 items-center gap-3 bg-[#f4f4f2] px-5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#050505] uppercase transition-colors hover:bg-neutral-300 sm:px-6 sm:text-[11px] sm:tracking-[0.2em]"
                >
                  EXPLORE BUILDS <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => scrollToSection("identity")}
                  className="inline-flex min-h-12 items-center gap-3 border border-white/35 bg-[#050505]/65 px-5 font-mono text-[10px] font-medium tracking-[0.18em] text-[#f4f4f2] uppercase backdrop-blur-sm transition-colors hover:border-[#f4f4f2] hover:bg-[#f4f4f2] hover:text-[#050505] sm:px-6 sm:text-[11px] sm:tracking-[0.2em]"
                >
                  PROFILE DOSSIER <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Right Floating Telemetry Dock */}
            <div className="min-w-0 lg:col-span-5">
              <div className="w-full overflow-hidden border border-white/20 bg-[#070707]/80 backdrop-blur-md">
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
                      <span className="font-display text-lg font-bold tracking-[0.12em]">
                        {FR3ON_IDENTITY.name}
                      </span>
                      <span className="border border-white/30 px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] text-neutral-300">
                        EG-01
                      </span>
                    </div>
                    <p className="mt-1 truncate font-mono text-[10px] tracking-[0.16em] text-neutral-400 uppercase">
                      OWNER // {FR3ON_IDENTITY.studio.name}
                    </p>
                  </div>
                </div>

                {/* Quick Build Jump Links */}
                <div className="divide-y divide-white/10">
                  {VERIFIED_PROJECTS.map((proj, idx) => (
                    <button
                      key={proj.id}
                      onClick={() => handleSelectProjectFromHero(proj.id)}
                      className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#f4f4f2] hover:text-[#050505] sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="font-mono text-[10px] text-neutral-500 group-hover:text-[#050505]/70">
                          0{idx + 1}
                        </span>
                        <span className="truncate font-display text-xs font-bold tracking-[0.14em] uppercase">
                          {proj.title}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden font-mono text-[9px] tracking-[0.14em] text-neutral-400 uppercase group-hover:text-[#050505]/75 sm:inline">
                          {proj.category}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 group-hover:text-[#050505]" />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Audio Hint Footer */}
                <div className="flex items-center justify-between border-t border-white/15 bg-[#0b0b0b]/90 px-4 py-2.5 font-mono text-[9px] tracking-[0.18em] text-neutral-400 uppercase sm:px-5">
                  <span className="flex items-center gap-2">
                    <Volume2 className="h-3.5 w-3.5 text-[#f4f4f2]" />
                    SOUNDTRACK: {isPlaying ? "ACTIVE" : "READY"}
                  </span>
                  <button
                    onClick={() => racingAudio.togglePlay()}
                    className="text-[#f4f4f2] underline underline-offset-4 hover:text-neutral-300"
                  >
                    {isPlaying ? "PAUSE" : "PLAY TRACK"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Scroll Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 font-mono text-[10px] tracking-[0.18em] text-neutral-400 uppercase sm:tracking-[0.2em]">
            <span className="min-w-0">{FR3ON_IDENTITY.motto}</span>
            <button
              onClick={() => scrollToSection("identity")}
              className="inline-flex shrink-0 items-center gap-2 text-[#f4f4f2] transition-colors hover:text-neutral-300"
            >
              SCROLL <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* ══════════════════════ 01 // IDENTITY ══════════════════════ */}
        <section
          id="identity"
          className="scroll-mt-16 border-t border-white/15 bg-[#050505]/92 backdrop-blur-sm"
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
              <div>
                <span className="font-mono text-[10px] tracking-[0.26em] text-neutral-400 uppercase">
                  01 // IDENTITY
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight uppercase sm:text-5xl">
                  WHO IS FR3ON
                </h2>
              </div>
              <span className="font-mono text-[10px] tracking-[0.22em] text-neutral-400 uppercase">
                INDEPENDENT DEVELOPER · EGYPT
              </span>
            </div>

            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Column: Portrait & Spec Table */}
              <div className="min-w-0 lg:col-span-4">
                <div className="relative border border-white/25 bg-[#0a0a0a] p-3">
                  <div className="relative aspect-square w-full overflow-hidden border border-white/15 bg-[#121212]">
                    <img
                      src={FR3ON_IDENTITY.avatar}
                      alt={FR3ON_IDENTITY.name}
                      className="h-full w-full object-cover grayscale contrast-125"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                    <span>FR3ON // PORTRAIT</span>
                    <span className="flex items-center gap-1.5 text-[#f4f4f2]">
                      <MapPin className="h-3 w-3" /> {FR3ON_IDENTITY.location}
                    </span>
                  </div>
                </div>

                <dl className="mt-4 divide-y divide-white/15 border border-white/15 bg-[#080808] font-mono text-[11px] tracking-[0.14em] uppercase">
                  <div className="flex justify-between px-4 py-3">
                    <dt className="text-neutral-500">TITLE</dt>
                    <dd className="text-right text-[#f4f4f2]">Software Developer</dd>
                  </div>
                  <div className="flex justify-between px-4 py-3">
                    <dt className="text-neutral-500">STATUS</dt>
                    <dd className="text-right text-[#f4f4f2]">{FR3ON_IDENTITY.status}</dd>
                  </div>
                  <div className="flex justify-between px-4 py-3">
                    <dt className="text-neutral-500">FOCUS</dt>
                    <dd className="text-right text-[#f4f4f2]">{FR3ON_IDENTITY.focus}</dd>
                  </div>
                  <div className="flex justify-between px-4 py-3">
                    <dt className="text-neutral-500">STUDIO</dt>
                    <dd className="text-right text-[#f4f4f2]">{FR3ON_IDENTITY.studio.name}</dd>
                  </div>
                </dl>
              </div>

              {/* Right Column: Manifesto, Bio & Architectural Statements */}
              <div className="flex min-w-0 flex-col justify-between gap-8 lg:col-span-8">
                <div>
                  <blockquote className="border-l-2 border-[#f4f4f2] pl-5 sm:pl-7">
                    <p className="font-display text-2xl font-bold leading-tight tracking-tight text-[#f4f4f2] uppercase sm:text-4xl">
                      &ldquo;{FR3ON_IDENTITY.motto}&rdquo;
                    </p>
                  </blockquote>

                  <div className="mt-8 grid gap-5 text-sm font-light leading-relaxed text-neutral-300 sm:grid-cols-2 sm:text-base">
                    {FR3ON_IDENTITY.bioParagraphs.map((paragraph, index) => (
                      <p key={index} className="border border-white/10 bg-[#090909] p-5">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-neutral-400 uppercase">
                    CORE PRINCIPLES
                  </p>
                  <ul className="divide-y divide-white/15 border border-white/15 bg-[#080808]">
                    {FR3ON_IDENTITY.typingLines.map((line, index) => (
                      <li
                        key={index}
                        className="flex items-center justify-between gap-4 px-4 py-3.5 font-mono text-xs tracking-[0.16em] text-neutral-200 transition-colors hover:bg-[#f4f4f2] hover:text-[#050505] sm:px-5"
                      >
                        <span>{line}</span>
                        <span className="text-[10px] opacity-60">0{index + 1}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════ 02 // INTERACTIVE BUILDS STAGE ══════════════════════ */}
        <section
          id="builds"
          className="scroll-mt-16 border-t border-white/15 bg-[#060606]/95 backdrop-blur-sm"
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
              <div>
                <span className="font-mono text-[10px] tracking-[0.26em] text-neutral-400 uppercase">
                  02 // SELECTED BUILDS
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight uppercase sm:text-5xl">
                  MADE TO STAND APART
                </h2>
              </div>
              <span className="font-mono text-[10px] tracking-[0.22em] text-neutral-400 uppercase">
                SELECT A PROJECT TO INSPECT
              </span>
            </div>

            {/* Split Interactive Dossier (Different from generic 3-column card grid) */}
            <div className="grid border border-white/20 bg-[#080808] lg:grid-cols-12">
              {/* Left Selector List */}
              <div className="min-w-0 divide-y divide-white/15 border-b border-white/15 lg:col-span-5 lg:border-b-0 lg:border-r">
                {VERIFIED_PROJECTS.map((project, index) => {
                  const active = project.id === selectedProject.id
                  return (
                    <button
                      key={project.id}
                      onClick={() => setSelectedProjectId(project.id)}
                      className={`flex w-full flex-col justify-between gap-4 p-6 text-left transition-colors sm:p-7 ${
                        active
                          ? "bg-[#f4f4f2] text-[#050505]"
                          : "bg-transparent text-[#f4f4f2] hover:bg-[#111111]"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
                        <span className={active ? "text-[#050505]/70" : "text-neutral-500"}>
                          0{index + 1} / 03
                        </span>
                        <span
                          className={`border px-2 py-0.5 ${
                            active
                              ? "border-[#050505]/30 text-[#050505]"
                              : "border-white/20 text-neutral-400"
                          }`}
                        >
                          {project.category}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-2xl font-extrabold tracking-tight uppercase">
                          {project.title}
                        </h3>
                        <p
                          className={`mt-1 font-mono text-[10px] tracking-[0.18em] uppercase ${
                            active ? "text-[#050505]/75" : "text-neutral-400"
                          }`}
                        >
                          {project.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 font-mono text-[10px] tracking-[0.18em] uppercase">
                        <span>{project.technologies.slice(0, 3).join(" · ")}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Right Live Dossier Viewport */}
              <div className="flex min-w-0 flex-col justify-between p-5 sm:p-8 lg:col-span-7">
                <div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden border border-white/20 bg-[#111111]">
                    {selectedProject.previewImage && (
                      <img
                        src={selectedProject.previewImage}
                        alt={selectedProject.title}
                        className={`h-full w-full object-cover transition-all duration-500 ${
                          colorPreview ? "grayscale-0" : "grayscale contrast-125 hover:grayscale-0"
                        }`}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setColorPreview((v) => !v)}
                      className="absolute bottom-3 right-3 border border-white/40 bg-[#050505]/85 px-3 py-1.5 font-mono text-[9px] tracking-[0.2em] text-[#f4f4f2] uppercase backdrop-blur-sm transition-colors hover:bg-[#f4f4f2] hover:text-[#050505]"
                    >
                      {colorPreview ? "MONO FILTER" : "ORIGINAL COLOR"}
                    </button>
                  </div>

                  <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/15 pb-4">
                    <h3 className="font-display text-2xl font-extrabold tracking-tight uppercase sm:text-3xl">
                      {selectedProject.title}
                    </h3>
                    <span className="font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                      {selectedProject.category}
                    </span>
                  </div>

                  <p className="mt-4 text-sm font-light leading-relaxed text-neutral-300 sm:text-base">
                    {selectedProject.description}
                  </p>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <h4 className="mb-2.5 font-mono text-[10px] tracking-[0.24em] text-neutral-400 uppercase">
                        CAPABILITIES
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProject.tags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-white/20 bg-[#0e0e0e] px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-[#f4f4f2]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="mb-2.5 font-mono text-[10px] tracking-[0.24em] text-neutral-400 uppercase">
                        TECHNOLOGIES
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProject.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="border border-white/10 px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-neutral-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3 border-t border-white/15 pt-6">
                  {selectedProject.websiteUrl && (
                    <a
                      href={selectedProject.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 bg-[#f4f4f2] px-5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#050505] uppercase transition-colors hover:bg-neutral-300"
                    >
                      VISIT PROJECT <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {selectedProject.supportServerUrl && (
                    <a
                      href={selectedProject.supportServerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 border border-white/30 px-5 font-mono text-[10px] font-medium tracking-[0.2em] text-[#f4f4f2] uppercase transition-colors hover:border-[#f4f4f2] hover:bg-[#f4f4f2] hover:text-[#050505]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> SUPPORT SERVER
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════ 03 // TECH STACK MATRIX ══════════════════════ */}
        <section
          id="stack"
          className="scroll-mt-16 border-t border-white/15 bg-[#050505]/95 backdrop-blur-sm"
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
              <div>
                <span className="font-mono text-[10px] tracking-[0.26em] text-neutral-400 uppercase">
                  03 // ARCHIVES &amp; STACK
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight uppercase sm:text-5xl">
                  TECHNICAL ARSENAL
                </h2>
              </div>
              <span className="font-mono text-[10px] tracking-[0.22em] text-neutral-400 uppercase">
                WEB SYSTEMS &amp; DISCORD ENGINEERING
              </span>
            </div>

            <div className="grid gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
              {TECH_CATEGORIES.map((category) => {
                const Icon = CAT_ICON[category.id] ?? Code2
                return (
                  <div key={category.id} className="flex flex-col justify-between bg-[#070707] p-6">
                    <div>
                      <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
                        <h3 className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#f4f4f2] uppercase">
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
                            <span className="font-mono text-[9px] tracking-[0.14em] text-neutral-400 uppercase">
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
          className="scroll-mt-16 border-t border-white/15 bg-[#060606]/95 backdrop-blur-sm"
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="flex min-w-0 flex-col justify-between lg:col-span-5">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.26em] text-neutral-400 uppercase">
                    04 // STUDIO HOME
                  </span>
                  <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight uppercase sm:text-5xl">
                    {FR3ON_IDENTITY.studio.name}
                  </h2>
                  <p className="mt-4 text-sm font-light leading-relaxed text-neutral-300 sm:text-base">
                    {FR3ON_IDENTITY.studio.summary}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap gap-2.5">
                  <a
                    href={FR3ON_IDENTITY.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 border border-white/25 bg-[#0b0b0b] px-4 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase transition-colors hover:border-[#f4f4f2] hover:bg-[#f4f4f2] hover:text-[#050505]"
                  >
                    <Github className="h-3.5 w-3.5" /> GITHUB
                  </a>
                  <a
                    href={FR3ON_IDENTITY.socials.tiktok}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 border border-white/25 bg-[#0b0b0b] px-4 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase transition-colors hover:border-[#f4f4f2] hover:bg-[#f4f4f2] hover:text-[#050505]"
                  >
                    <TikTokIcon size={14} /> TIKTOK
                  </a>
                  <a
                    href={FR3ON_IDENTITY.socials.discordServer}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 border border-white/25 bg-[#0b0b0b] px-4 font-mono text-[10px] tracking-[0.18em] text-[#f4f4f2] uppercase transition-colors hover:border-[#f4f4f2] hover:bg-[#f4f4f2] hover:text-[#050505]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> DISCORD
                  </a>
                </div>
              </div>

              <div className="grid min-w-0 gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3">
                {FR3ON_IDENTITY.extraInfo.map((info, index) => (
                  <div
                    key={index}
                    className="flex flex-col justify-between bg-[#080808] p-5 transition-colors hover:bg-[#111111]"
                  >
                    <span className="font-mono text-[9px] tracking-[0.22em] text-neutral-500 uppercase">
                      {info.label}
                    </span>
                    <strong className="font-display mt-4 block text-sm font-bold tracking-wide text-[#f4f4f2] uppercase">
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
          className="scroll-mt-16 border-t border-white/15 bg-[#050505]/95 backdrop-blur-sm"
        >
          <div className="mx-auto max-w-[1440px] border-x border-white/10 px-4 py-16 sm:px-8 sm:py-24">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] tracking-[0.26em] text-neutral-400 uppercase">
                  05 // THE ORACLE
                </span>
                <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight uppercase sm:text-4xl">
                  PROFILE CONSOLE
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["all", "whoami", "builds", "stack", "links"] as ConsoleCommand[]).map((cmd) => (
                  <button
                    key={cmd}
                    onClick={() => setActiveCommand(cmd)}
                    className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                      activeCommand === cmd
                        ? "border-[#f4f4f2] bg-[#f4f4f2] text-[#050505] font-semibold"
                        : "border-white/20 text-neutral-300 hover:border-white"
                    }`}
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </div>

            <div className="border border-white/20 bg-[#080808] font-mono text-xs text-neutral-300">
              <div className="flex items-center justify-between border-b border-white/15 bg-[#0e0e0e] px-4 py-2.5 text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                <span>fr3on@monolith:~</span>
                <span>READ-ONLY DOSSIER // {FR3ON_IDENTITY.status}</span>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                {(activeCommand === "all" || activeCommand === "whoami") && (
                  <div>
                    <div className="text-neutral-500">
                      <span className="text-[#f4f4f2]">$</span> whoami
                    </div>
                    <div className="mt-1 pl-4 text-[#f4f4f2]">
                      {FR3ON_IDENTITY.name} — {FR3ON_IDENTITY.title} · {FR3ON_IDENTITY.location}
                    </div>
                    <div className="mt-2 space-y-1 pl-4 text-neutral-400">
                      {FR3ON_IDENTITY.typingLines.map((line, i) => (
                        <div key={i}>› {line}</div>
                      ))}
                    </div>
                  </div>
                )}

                {(activeCommand === "all" || activeCommand === "builds") && (
                  <div>
                    <div className="text-neutral-500">
                      <span className="text-[#f4f4f2]">$</span> ls builds/
                    </div>
                    <div className="mt-1 space-y-1 pl-4">
                      {VERIFIED_PROJECTS.map((proj) => (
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
                  <div>
                    <div className="text-neutral-500">
                      <span className="text-[#f4f4f2]">$</span> cat stack.json
                    </div>
                    <div className="mt-1 pl-4 text-neutral-300">
                      {TECH_CATEGORIES.flatMap((c) => c.items.map((i) => i.name)).join(" · ")}
                    </div>
                  </div>
                )}

                {(activeCommand === "all" || activeCommand === "links") && (
                  <div>
                    <div className="text-neutral-500">
                      <span className="text-[#f4f4f2]">$</span> cat socials.txt
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 pl-4">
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

                <div className="pt-1 text-[#f4f4f2]">
                  $ <span className="inline-block h-3.5 w-2 animate-pulse bg-[#f4f4f2] align-middle" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════ FOOTER ══════════════════════ */}
        <footer className="border-t border-white/15 bg-[#050505]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-x border-white/10 px-4 py-6 font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase sm:px-8">
            <div className="flex items-center gap-5">
              <a
                href={FR3ON_IDENTITY.socials.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-[#f4f4f2] transition-colors hover:text-neutral-300"
              >
                <Github className="h-3.5 w-3.5" /> GITHUB
              </a>
              <a
                href={FR3ON_IDENTITY.socials.tiktok}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-[#f4f4f2] transition-colors hover:text-neutral-300"
              >
                <TikTokIcon size={13} /> TIKTOK
              </a>
              <a
                href={FR3ON_IDENTITY.socials.discordServer}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-[#f4f4f2] transition-colors hover:text-neutral-300"
              >
                <MessageSquare className="h-3.5 w-3.5" /> DISCORD
              </a>
            </div>
            <span className="hidden sm:inline">{FR3ON_IDENTITY.footerMotto}</span>
            <span className="text-[#f4f4f2]">{FR3ON_IDENTITY.copyright}</span>
          </div>
        </footer>
      </main>
    </div>
  )
}
