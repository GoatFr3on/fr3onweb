"use client"

// Synchronized Night Highway Multi-Car Video & Trap Racing Audio Pairs for FR3ON
// Starts a random pair on each visit, advances to next random pair on track end,
// and maximizes mobile autoplay compatibility with synchronous gesture unlock + ducking.

export interface RacingMediaPair {
  id: string
  audioSrc: string
  videoSrc: string
  posterSrc: string
  title: string
}

export const RACING_MEDIA_PAIRS: RacingMediaPair[] = [
  {
    id: "night-1",
    audioSrc: "/media/racing-trap-1.mp3",
    videoSrc: "/media/racing-bg-night-1.mp4",
    posterSrc: "/media/racing-poster.jpg",
    title: "MIDNIGHT HIGHWAY",
  },
  {
    id: "night-2",
    audioSrc: "/media/racing-trap-2.mp3",
    videoSrc: "/media/racing-bg-night-2.mp4",
    posterSrc: "/media/racing-poster.jpg",
    title: "NEED FOR SPEED",
  },
  {
    id: "night-3",
    audioSrc: "/media/racing-trap-3.mp3",
    videoSrc: "/media/racing-bg-night-3.mp4",
    posterSrc: "/media/racing-poster.jpg",
    title: "THUNDER RUSH",
  },
  {
    id: "night-4",
    audioSrc: "/media/racing-trap-4.mp3",
    videoSrc: "/media/racing-bg-night-4.mp4",
    posterSrc: "/media/racing-poster.jpg",
    title: "NIGHT DRIFT",
  },
]

const LAST_MEDIA_STORAGE_KEY = "fr3on_last_media_idx"

class RacingAudioManager {
  private audio: HTMLAudioElement | null = null
  private isInitialized = false
  private userPaused = false
  private currentIndex = 0
  private shuffleBag: number[] = []
  private ducked = false
  private duckFactor = 0.14
  private fadeTimer: number | null = null

  public isPlaying = false
  public autoplayBlocked = false
  public volume = 0.36

  private listeners: Set<() => void> = new Set()

  private pickInitialIndex(): number {
    const count = RACING_MEDIA_PAIRS.length
    let lastIdx = -1
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(LAST_MEDIA_STORAGE_KEY)
        if (stored !== null) lastIdx = Number.parseInt(stored, 10)
      } catch {
        // Ignore storage restrictions
      }
    }
    const candidates = Array.from({ length: count }, (_, i) => i).filter((i) => i !== lastIdx)
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? 0
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LAST_MEDIA_STORAGE_KEY, String(chosen))
      } catch {
        // Ignore storage restrictions
      }
    }
    return chosen
  }

  private refillBag(excludeIdx: number) {
    const bag = Array.from({ length: RACING_MEDIA_PAIRS.length }, (_, i) => i).filter(
      (i) => i !== excludeIdx
    )
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = bag[i]
      bag[i] = bag[j]
      bag[j] = tmp
    }
    this.shuffleBag = bag
  }

  private pickNextRandomIndex(): number {
    if (this.shuffleBag.length === 0) {
      this.refillBag(this.currentIndex)
    }
    return this.shuffleBag.shift() ?? ((this.currentIndex + 1) % RACING_MEDIA_PAIRS.length)
  }

  public getCurrentPair(): RacingMediaPair {
    return RACING_MEDIA_PAIRS[this.currentIndex] ?? RACING_MEDIA_PAIRS[0]
  }

  private targetVolume(): number {
    return this.ducked ? this.volume * this.duckFactor : this.volume
  }

  private rampVolume(toVol: number, durationMs = 220) {
    if (!this.audio || typeof window === "undefined") return
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer)
      this.fadeTimer = null
    }
    const startVol = this.audio.volume
    const diff = toVol - startVol
    if (Math.abs(diff) < 0.005) {
      this.audio.volume = toVol
      return
    }
    const steps = Math.max(4, Math.round(durationMs / 20))
    let step = 0
    this.fadeTimer = window.setInterval(() => {
      step++
      if (!this.audio) {
        if (this.fadeTimer !== null) window.clearInterval(this.fadeTimer)
        this.fadeTimer = null
        return
      }
      const progress = Math.min(1, step / steps)
      this.audio.volume = Math.max(0, Math.min(1, startVol + diff * progress))
      if (progress >= 1 && this.fadeTimer !== null) {
        window.clearInterval(this.fadeTimer)
        this.fadeTimer = null
      }
    }, 20)
  }

  private advanceToNextPair() {
    if (!this.audio) return
    const nextIdx = this.pickNextRandomIndex()
    this.currentIndex = nextIdx
    const nextPair = this.getCurrentPair()
    this.audio.src = nextPair.audioSrc
    this.audio.volume = this.targetVolume()
    this.notify()

    if (!this.userPaused) {
      const p = this.audio.play()
      if (p) {
        p.catch(() => {
          this.autoplayBlocked = true
          this.isPlaying = false
          this.notify()
        })
      }
    }
  }

  public init() {
    if (typeof window === "undefined" || this.isInitialized) return
    try {
      this.currentIndex = this.pickInitialIndex()
      this.refillBag(this.currentIndex)
      const initialPair = this.getCurrentPair()

      const audio = new Audio(initialPair.audioSrc)
      audio.loop = false
      audio.autoplay = true
      audio.volume = this.targetVolume()
      audio.preload = "auto"
      audio.setAttribute("playsinline", "true")
      this.audio = audio

      audio.addEventListener("play", () => {
        this.isPlaying = true
        this.autoplayBlocked = false
        this.notify()
      })

      audio.addEventListener("pause", () => {
        if (audio.ended) return
        this.isPlaying = false
        this.notify()
      })

      audio.addEventListener("ended", () => {
        this.advanceToNextPair()
      })

      this.isInitialized = true
      this.notify()

      const tryStartSync = () => {
        if (!this.audio || this.userPaused) return false
        if (!this.audio.paused) return true
        this.audio.volume = this.targetVolume()
        try {
          const p = this.audio.play()
          if (p) {
            p.then(() => {
              this.isPlaying = true
              this.autoplayBlocked = false
              this.notify()
            }).catch(() => {
              this.autoplayBlocked = true
              this.isPlaying = false
              this.notify()
            })
          }
          return true
        } catch {
          return false
        }
      }

      // Immediate desktop autoplay check + retry on ready
      tryStartSync()
      audio.addEventListener("canplaythrough", tryStartSync, { once: true })
      if (document.readyState !== "complete") {
        window.addEventListener("load", tryStartSync, { once: true })
      }

      // Mobile iOS Safari & Android Chrome require touchend / click / pointerup for synchronous audio activation
      const gestureEvents: Array<keyof WindowEventMap> = [
        "touchend",
        "touchstart",
        "pointerup",
        "pointerdown",
        "click",
        "keydown",
      ]

      const unlockAudio = () => {
        if (this.userPaused) {
          gestureEvents.forEach((evt) => window.removeEventListener(evt, unlockAudio, true))
          return
        }
        tryStartSync()
        if (this.audio && !this.audio.paused) {
          gestureEvents.forEach((evt) => window.removeEventListener(evt, unlockAudio, true))
        }
      }

      gestureEvents.forEach((evt) => {
        window.addEventListener(evt, unlockAudio, { capture: true, passive: true })
      })
    } catch (err) {
      console.warn("[RacingAudio] Audio init error:", err)
    }
  }

  public async play() {
    this.init()
    if (!this.audio) return
    this.userPaused = false
    this.audio.volume = this.targetVolume()
    try {
      await this.audio.play()
      this.isPlaying = true
      this.autoplayBlocked = false
      this.notify()
    } catch {
      this.autoplayBlocked = true
      this.isPlaying = false
      this.notify()
    }
  }

  public pause() {
    this.userPaused = true
    if (!this.audio) return
    this.audio.pause()
    this.isPlaying = false
    this.notify()
  }

  public togglePlay() {
    if (this.isPlaying) {
      this.pause()
    } else {
      void this.play()
    }
  }

  /** Smoothly dips music while the 3D character speaks or shoots */
  public setDucked(ducked: boolean) {
    if (this.ducked === ducked) return
    this.ducked = ducked
    this.rampVolume(this.targetVolume(), ducked ? 140 : 380)
  }

  public subscribe(callback: () => void) {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  private notify() {
    this.listeners.forEach((cb) => cb())
  }
}

export const racingAudio = new RacingAudioManager()
