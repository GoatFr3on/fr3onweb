"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronDown, FastForward, Volume2, VolumeX } from "lucide-react"
import { imperialAudio } from "@/lib/audio"

const STORAGE_KEY = "fr3on:eternal-empire:gate-seen"

interface GateScene {
  id: string
  kicker: string
  title: string
  sub: string
  kind: "image" | "video" | "title"
  src?: string
  duration: number
}

const SCENES: GateScene[] = [
  {
    id: "awakening",
    kicker: "SCENE I",
    title: "THE AWAKENING",
    sub: "Ancient stone remembers.",
    kind: "image",
    src: "/images/empire/kriol-nebula.webp",
    duration: 2100,
  },
  {
    id: "empire",
    kicker: "SCENE II",
    title: "THE ETERNAL EMPIRE",
    sub: "A realm forged in gold and starlight.",
    kind: "video",
    duration: 3400,
  },
  {
    id: "fr3on",
    kicker: "SCENE III",
    title: "FR3ON",
    sub: "THE ETERNAL EMPIRE",
    kind: "title",
    duration: 2600,
  },
]

const FADE_MS = 1200

interface CinematicGateProps {
  onComplete: () => void
  /** replay always plays the full cinematic, ignoring session memory */
  forceFull?: boolean
}

/**
 * Cinematic entrance — three scenes (awakening → living empire video →
 * FR3ON title card) that resolve into the double-door portal reveal.
 * Plays in full on the first visit of a session; a shortened door-only
 * variant plays on return visits. Always skippable.
 */
export function CinematicGate({ onComplete, forceFull = false }: CinematicGateProps) {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<"scenes" | "doors">("scenes")
  const [isMuted, setIsMuted] = useState(false)
  const [soundBlocked, setSoundBlocked] = useState(false)
  const timers = useRef<number[]>([])
  const finished = useRef(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const [shortMode] = useState(() => {
    if (forceFull) return false
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "1"
    } catch {
      return false
    }
  })

  const markSeen = useCallback(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1")
    } catch {
      /* storage unavailable */
    }
  }, [])

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    timers.current.forEach((t) => window.clearTimeout(t))
    markSeen()
    onComplete()
  }, [markSeen, onComplete])

  // Reduced-motion: skip the cinematic entirely
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(finish, 60)
      return () => window.clearTimeout(t)
    }
  }, [finish])

  // Scene timeline (full mode) / doors-only timeline (return visits)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (shortMode) {
      const t1 = window.setTimeout(() => setPhase("doors"), 60)
      const t2 = window.setTimeout(finish, 1750)
      timers.current.push(t1, t2)
      return () => {
        window.clearTimeout(t1)
        window.clearTimeout(t2)
      }
    }

    let elapsed = 0
    SCENES.forEach((scene, i) => {
      elapsed += scene.duration
      const t = window.setTimeout(() => setIndex(i + 1), elapsed)
      timers.current.push(t)
    })
    const doorsTimer = window.setTimeout(() => setPhase("doors"), elapsed)
    timers.current.push(doorsTimer)
    // doors animation ~1.5s then reveal
    const doneTimer = window.setTimeout(finish, elapsed + 1750)
    timers.current.push(doneTimer)

    return () => {
      timers.current.forEach((t) => window.clearTimeout(t))
      timers.current = []
    }
  }, [shortMode, finish])

  // Audio state
  useEffect(() => {
    imperialAudio.init()
    const sync = () => {
      setIsMuted(imperialAudio.isMuted)
      setSoundBlocked(imperialAudio.autoplayBlocked && !imperialAudio.isPlaying)
    }
    sync()
    return imperialAudio.subscribe(sync)
  }, [])

  const handleSkip = useCallback(() => {
    void imperialAudio.play()
    setPhase("doors")
    const t = window.setTimeout(finish, 1500)
    timers.current.push(t)
  }, [finish])

  const handleToggleSound = () => {
    if (!imperialAudio.isPlaying) void imperialAudio.play()
    else imperialAudio.toggleMute()
  }

  const scene = SCENES[Math.min(index, SCENES.length - 1)]
  const progressPct = shortMode
    ? 100
    : Math.min(96, ((index + (phase === "doors" ? 1 : 0)) / (SCENES.length + 1)) * 100)

  return (
    <div className="fixed inset-0 z-[75] overflow-hidden bg-[#05030a]" role="dialog" aria-label="Cinematic introduction">
      {/* ══ SCENES ══ */}
      {!shortMode && phase === "scenes" && (
        <>
          {SCENES.map((s, i) => {
            const isActive = i === index
            if (!isActive && i !== index - 1) return null
            return (
              <div
                key={s.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                  isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                }`}
                aria-hidden={!isActive}
              >
                {s.kind === "image" && s.src && (
                  <>
                    <img src={s.src} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05030a] via-[#05030a]/30 to-[#05030a]/60" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(5,3,10,0.6)_100%)]" />
                  </>
                )}

                {s.kind === "video" && (
                  <>
                    <video
                      ref={isActive ? videoRef : undefined}
                      className="absolute inset-0 h-full w-full object-cover"
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      poster="/images/empire/kriol-nebula.webp"
                    >
                      <source src="/fr3on.mp4" type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05030a] via-transparent to-[#05030a]/55" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#05030a]/65 via-transparent to-[#05030a]/45" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(5,3,10,0.55)_100%)]" />
                  </>
                )}

                {s.kind === "title" && (
                  <div className="absolute inset-0 bg-[#07030f]">
                    <img
                      src="/images/empire/kriol-nebula.webp"
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-25"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#07030f] via-[#07030f]/75 to-[#07030f]" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                      <p className="anim-gate-caption font-mono text-[10px] sm:text-xs tracking-[0.6em] text-[#e9b76b] uppercase mb-6">
                        {s.kicker}
                      </p>
                      <h1 className="anim-gate-title font-serif text-7xl sm:text-9xl font-black tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-b from-[#fff3ce] via-[#e9b76b] to-[#a85035] leading-none">
                        {s.title}
                      </h1>
                      <div className="mt-6 flex items-center gap-4">
                        <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#e9b76b]" />
                        <span className="font-serif text-xs sm:text-sm tracking-[0.55em] text-[#f0bc71] uppercase">
                          {s.sub}
                        </span>
                        <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#e9b76b]" />
                      </div>
                    </div>
                  </div>
                )}

                {/* caption for image/video scenes */}
                {s.kind !== "title" && (
                  <div className="absolute bottom-24 left-6 sm:left-14 z-20 max-w-lg">
                    <div className="anim-gate-caption" key={s.id}>
                      <div className="mb-3 flex items-center gap-4">
                        <span className="h-px w-10 bg-[#e9b76b]/70" />
                        <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.5em] text-[#e9b76b] uppercase">
                          {s.kicker}
                        </span>
                        <span className="h-px w-10 bg-[#e9b76b]/70" />
                      </div>
                      <h2 className="font-serif text-2xl font-black tracking-[0.18em] text-[#f6d49a] uppercase drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] sm:text-4xl">
                        {s.title}
                      </h2>
                      <p className="mt-2.5 font-sans text-[11px] font-light tracking-[0.14em] text-[#f0bc71]/85 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-xs">
                        {s.sub}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          {/* letterbox */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[6vh] min-h-[40px] bg-black" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[6vh] min-h-[40px] bg-black" />
        </>
      )}

      {/* ══ DOORS — portal reveal (also the return-visit intro) ══ */}
      {(phase === "doors" || shortMode) && (
        <div className={`imperial-intro ${phase === "doors" ? "is-closing" : ""}`}>
          <div className="imperial-intro-door imperial-intro-door-left" />
          <div className="imperial-intro-door imperial-intro-door-right" />
          {!shortMode && (
            <div className="imperial-intro-center">
              <div className="imperial-portal"><span>☥</span></div>
              <p>THE GATES OF ETERNITY</p>
              <strong>FR3ON</strong>
              <small>THE ETERNAL EMPIRE</small>
            </div>
          )}
        </div>
      )}

      {/* ══ Controls ══ */}
      <div className="absolute inset-x-0 top-0 z-[80] flex items-center justify-between px-5 pt-5 sm:px-10">
        <span className="font-serif text-[10px] sm:text-xs font-bold tracking-[0.45em] text-[#f0bc71] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
          FR3ON
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSound}
            className="flex h-9 w-9 items-center justify-center border border-[#e9b76b]/40 bg-[#07030f]/85 text-[#e9b76b] backdrop-blur-md transition-all hover:border-[#e9b76b] hover:text-[#f6d49a]"
            title={isMuted ? "Unmute" : "Mute"}
            aria-label={isMuted ? "Unmute soundtrack" : "Mute soundtrack"}
          >
            {soundBlocked || isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          {!shortMode && phase === "scenes" && (
            <button
              onClick={handleSkip}
              className="group flex items-center gap-2 border border-[#e9b76b]/50 bg-[#07030f]/85 px-4 py-2 font-serif text-[9px] font-bold tracking-[0.3em] text-[#f0bc71] uppercase backdrop-blur-md transition-all hover:border-[#e9b76b] hover:text-[#f6d49a]"
            >
              <span>Skip Intro</span>
              <FastForward className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
          {shortMode && (
            <button
              onClick={handleSkip}
              className="flex items-center gap-2 border border-[#e9b76b]/50 bg-[#07030f]/85 px-4 py-2 font-serif text-[9px] font-bold tracking-[0.3em] text-[#f0bc71] uppercase backdrop-blur-md"
            >
              Enter <ChevronDown className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* ══ Progress ══ */}
      {!shortMode && phase === "scenes" && (
        <div className="absolute inset-x-0 bottom-0 z-[80] px-5 pb-5 sm:px-10 sm:pb-7">
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-mono text-[9px] tracking-[0.4em] text-[#e9b76b]/70 uppercase">
              {String(Math.min(index + 1, SCENES.length)).padStart(2, "0")} / {String(SCENES.length).padStart(2, "0")}
            </span>
            <span className="font-mono text-[9px] tracking-[0.4em] text-[#e9b76b]/70 uppercase hidden sm:block">
              {scene.title}
            </span>
          </div>
          <div className="h-px w-full bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#70408e] via-[#e9b76b] to-[#ffd99a] transition-[width] duration-500"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>
      )}

      {/* autoplay-blocked sound prompt */}
      {soundBlocked && phase === "scenes" && (
        <button
          onClick={() => void imperialAudio.play()}
          className="absolute bottom-16 left-1/2 z-[80] -translate-x-1/2 animate-pulse border border-[#e9b76b]/70 bg-[#07030f]/95 px-5 py-2.5 font-serif text-[10px] font-bold tracking-[0.3em] text-[#f6d49a] uppercase shadow-[0_0_30px_rgba(233,183,107,0.3)]"
        >
          Enter the Empire — Enable Sound
        </button>
      )}
    </div>
  )
}
