"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Bot,
  Github,
  Landmark,
  Layers3,
  MessageSquare,
  Pause,
  Play,
  Sparkles,
  X,
  Menu,
} from "lucide-react"
import { imperialAudio } from "@/lib/audio"
import { VERIFIED_PROJECTS } from "@/lib/portfolio-data"

interface EternalRealmProps {
  onOpenSection: (section: string) => void
}

const destinations = [
  { id: "palace", label: "PROFILE", icon: Landmark },
  { id: "kingdoms", label: "PROJECTS", icon: Layers3 },
  { id: "archives", label: "SKILLS", icon: BookOpen },
  { id: "oracle", label: "ORACLE", icon: Bot },
  { id: "zavero", label: "ZAVERO", icon: Sparkles },
]

export function EternalRealm({ onOpenSection }: EternalRealmProps) {
  const [navOpen, setNavOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [autoplayBlocked, setAutoplayBlocked] = useState(false)
  const [introState, setIntroState] = useState<"opening" | "closing" | "closed">("opening")
  const screenRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    imperialAudio.init()

    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
    const lowPower =
      window.matchMedia("(pointer: coarse)").matches ||
      (navigator.hardwareConcurrency || 8) <= 4 ||
      deviceMemory <= 4
    const screenElement = screenRef.current
    const equalizerBars = screenElement?.querySelectorAll<HTMLElement>(".citadel-equalizer i")

    const updateAudio = () => {
      const bands = imperialAudio.updateAnalysis()
      const screen = screenRef.current
      screen?.style.setProperty("--music-energy", bands.overall.toFixed(3))
      screen?.style.setProperty("--music-star-opacity", (0.18 + bands.overall * 0.74).toFixed(3))
      screen?.style.setProperty("--music-aurora-opacity", (0.18 + bands.overall * 0.42).toFixed(3))
      screen?.style.setProperty("--music-red-alpha", (0.08 + bands.bass * 0.44).toFixed(3))
      equalizerBars?.forEach((bar, index) => {
        const band = [bands.bass, bands.lowMid, bands.mid, bands.high, bands.overall][index]
        bar.style.setProperty("--bar-level", `${3 + band * 15}px`)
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
      audioTimer = window.setInterval(updateAudio, lowPower ? 260 : 80)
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
      window.clearTimeout(closeTimer)
      window.clearTimeout(finishTimer)
    }
  }, [])

  const skipIntro = useCallback(() => {
    setIntroState("closing")
    window.setTimeout(() => setIntroState("closed"), 500)
  }, [])

  const openDestination = useCallback((section: string) => {
    setNavOpen(false)
    onOpenSection(section)
  }, [onOpenSection])

  const toggleMusic = () => imperialAudio.togglePlay()

  return (
    <main ref={screenRef} className="citadel-site" id="home">
      <section className="citadel-hero" aria-label="Fr3on portfolio">
        <div className="citadel-art" aria-hidden="true">
          <picture>
            <source media="(max-width: 700px)" srcSet="/images/empire/citadel-mobile.svg" />
            <source media="(orientation: portrait) and (max-width: 1100px)" srcSet="/images/empire/citadel-mobile.svg" />
            <img src="/images/empire/citadel-wide.svg" alt="" fetchPriority="high" decoding="async" />
          </picture>
          <div className="citadel-art-shade" />
          <div className="citadel-audio-glow" />
        </div>

        <header className="citadel-header">
          <a className="citadel-brand" href="#home" aria-label="Fr3on home">
            <span className="citadel-brand-seal"><img src="/images/empire/fr3on-avatar.webp" alt="" /></span>
            <span><strong>FR3ON</strong><small>THE ETERNAL EMPIRE</small></span>
          </a>

          <nav className={"citadel-nav" + (navOpen ? " is-open" : "")} aria-label="Main navigation">
            {destinations.map(({ id, label }, index) => (
              <button key={id} onClick={() => openDestination(id)}>
                <span>0{index + 1}</span>{label}
              </button>
            ))}
          </nav>

          <div className="citadel-actions">
            <button className={"citadel-music" + (isPlaying ? " is-playing" : "")} onClick={toggleMusic} aria-label={isPlaying ? "Pause soundtrack" : "Play soundtrack"}>
              <span className="citadel-music-icon">{isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}</span>
              <span className="citadel-music-label">SOUNDTRACK</span>
              <span className="citadel-equalizer" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <i key={index} />)}</span>
            </button>
            <a className="citadel-github" href="https://github.com/goatfr3on" target="_blank" rel="noreferrer" aria-label="Fr3on on GitHub"><Github size={17} /></a>
            <button className="citadel-menu-toggle" onClick={() => setNavOpen((open) => !open)} aria-label={navOpen ? "Close menu" : "Open menu"} aria-expanded={navOpen}>
              {navOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </header>

        <div className="citadel-hero-content">
          <div className="citadel-kicker"><span /> SOFTWARE DEVELOPER <i /> EGYPT</div>
          <h1><span>FR</span><strong>3ON</strong></h1>
          <p className="citadel-title">THE ETERNAL <b>EMPIRE</b></p>
          <div className="citadel-rule"><span />✦<span /></div>
          <p className="citadel-description">I build software, digital tools, and ideas made to stand apart.</p>
          <div className="citadel-hero-actions">
            <button className="citadel-primary" onClick={() => openDestination("kingdoms")}>EXPLORE MY WORK <ArrowRight size={16} /></button>
            <button className="citadel-secondary" onClick={() => openDestination("palace")}>MEET FR3ON <ArrowDownRight size={15} /></button>
          </div>
          <div className="citadel-signature"><span>01</span><i /> INDEPENDENT BUILDER · EST. EGYPT</div>
        </div>

        <div className="citadel-vertical-note" aria-hidden="true">IDEAS MADE REAL <span>✦</span> DIGITAL WORLDS BUILT BY FR3ON</div>
        <a className="citadel-scroll-cue" href="#work"><span>SCROLL TO EXPLORE</span><ArrowDownRight size={15} /></a>
      </section>

      <section className="citadel-work" id="work" aria-labelledby="citadel-work-title">
        <div className="citadel-work-heading">
          <div><span className="citadel-section-kicker">SELECTED BUILDS <i /> 2024—26</span><h2 id="citadel-work-title">Made in the <b>Empire.</b></h2></div>
          <button className="citadel-all-work" onClick={() => openDestination("kingdoms")}>VIEW PROJECT ARCHIVE <ArrowRight size={15} /></button>
        </div>
        <div className="citadel-project-grid">
          {VERIFIED_PROJECTS.map((project, index) => (
            <article className="citadel-project" key={project.id}>
              <button className="citadel-project-art" onClick={() => openDestination(project.id === "zavero-studio-hub" ? "zavero" : "kingdoms")} aria-label={`Explore ${project.title}`}>
                {project.previewImage ? <img src={project.previewImage} alt="" loading="lazy" decoding="async" /> : null}
                <span className="citadel-project-index">0{index + 1} / 03</span>
                <span className="citadel-project-arrow"><ArrowDownRight size={20} /></span>
              </button>
              <div className="citadel-project-meta"><span>{project.category}</span><span>FR3ON / {String(index + 1).padStart(2, "0")}</span></div>
              <h3>{project.title}</h3>
              <p>{project.subtitle}</p>
            </article>
          ))}
        </div>
        <footer className="citadel-footer">
          <a href="https://discord.gg/tUhrNaGPCK" target="_blank" rel="noreferrer"><MessageSquare size={14} /> CONNECT</a>
          <span>LESS TALK. MORE BUILDING.</span>
          <span>FR3ON © 2026</span>
        </footer>
      </section>

      {introState !== "closed" && (
        <div className={"citadel-intro" + (introState === "closing" ? " is-closing" : "")} aria-label="Fr3on introduction">
          <div className="citadel-intro-card">
            <span className="citadel-intro-avatar"><img src="/images/empire/fr3on-avatar.webp" alt="" /></span>
            <span className="citadel-intro-mark">A NEW REALM AWAITS</span>
            <strong>FR3ON</strong>
            <span className="citadel-intro-sub">THE ETERNAL EMPIRE</span>
            <i className="citadel-intro-line" />
          </div>
          <button className="citadel-intro-skip" onClick={() => { void imperialAudio.play(); skipIntro() }}>
            {autoplayBlocked ? "TAP TO ENTER · ENABLE SOUND" : "ENTER THE EMPIRE"}<ArrowRight size={15} />
          </button>
        </div>
      )}
    </main>
  )
}
