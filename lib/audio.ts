"use client"

// Soundtrack Playback Manager for FR3ON
// Uses the energetic racing soundtrack at /media/racing-track.mp3

class RacingAudioManager {
  private audio: HTMLAudioElement | null = null
  private isInitialized = false
  private userPaused = false

  public isPlaying = false
  public autoplayBlocked = false
  public volume = 0.14
  private ducked = false
  private duckFactor = 0.3

  private listeners: Set<() => void> = new Set()

  public init() {
    if (typeof window === "undefined" || this.isInitialized) return
    try {
      this.audio = new Audio("/media/racing-track.mp3")
      this.audio.loop = true
      this.audio.autoplay = true
      this.audio.volume = this.volume
      this.audio.preload = "auto"

      this.audio.addEventListener("play", () => {
        this.isPlaying = true
        this.autoplayBlocked = false
        this.notify()
      })

      this.audio.addEventListener("pause", () => {
        this.isPlaying = false
        this.notify()
      })

      this.audio.addEventListener("ended", () => {
        this.isPlaying = false
        this.notify()
      })

      this.isInitialized = true

      const attemptAutoplay = () => {
        if (!this.audio || this.userPaused || this.isPlaying) return
        const p = this.audio.play()
        if (!p) return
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

      attemptAutoplay()
      this.audio.addEventListener("canplaythrough", attemptAutoplay, { once: true })
      if (document.readyState !== "complete") {
        window.addEventListener("load", attemptAutoplay, { once: true })
      }

      const gestureEvents: Array<keyof WindowEventMap> = ["pointerdown", "touchstart", "keydown", "click"]
      const unlockAudio = () => {
        if (this.userPaused) {
          gestureEvents.forEach((evt) => window.removeEventListener(evt, unlockAudio, true))
          return
        }
        void this.play().then(() => {
          if (this.isPlaying) {
            gestureEvents.forEach((evt) => window.removeEventListener(evt, unlockAudio, true))
          }
        })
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

  /** Temporarily dip music volume while the 3D character speaks or fires */
  public setDucked(ducked: boolean) {
    this.ducked = ducked
    if (this.audio) {
      this.audio.volume = this.ducked ? this.volume * this.duckFactor : this.volume
    }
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
