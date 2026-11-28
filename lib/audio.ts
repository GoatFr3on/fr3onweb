"use client"

// Centralized Audio Reactivity & Playback Manager for FR3ON — THE ETERNAL EMPIRE
// Uses the preserved public/phonkegypt.mp3

export interface AudioBands {
  bass: number // 0.0 - 1.0 (sub-bass and kick)
  lowMid: number // 0.0 - 1.0 (snare / rhythm body)
  mid: number // 0.0 - 1.0 (synths / leads)
  high: number // 0.0 - 1.0 (hats, shakers, air)
  overall: number // 0.0 - 1.0 (average overall energy)
}

class ImperialAudioManager {
  private audio: HTMLAudioElement | null = null
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private source: MediaElementAudioSourceNode | null = null
  private dataArray: Uint8Array | null = null
  private isInitialized = false

  public isPlaying = false
  public isMuted = false
  public autoplayBlocked = false
  public volume = 0.3
  public currentTime = 0
  public duration = 0
  public currentBands: AudioBands = { bass: 0, lowMid: 0, mid: 0, high: 0, overall: 0 }

  private listeners: Set<() => void> = new Set()

  public init() {
    if (typeof window === "undefined" || this.isInitialized) return
    try {
      this.audio = new Audio("/phonkegypt.mp3")
      this.audio.loop = true
      this.audio.autoplay = true
      this.audio.volume = this.volume
      this.audio.preload = "metadata"
      this.audio.crossOrigin = "anonymous"

      this.audio.addEventListener("timeupdate", () => {
        if (!this.audio) return
        this.currentTime = this.audio.currentTime
        this.duration = this.audio.duration || 0
        this.notify()
      })

      this.audio.addEventListener("loadedmetadata", () => {
        if (!this.audio) return
        this.duration = this.audio.duration || 0
        this.notify()
      })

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

      // Try audible autoplay as soon as the page mounts. Browsers may reject
      // this until a visitor interacts with the page.
      const attemptAutoplay = () => {
        if (!this.audio) return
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

      // Keep trying on real user gestures; this also works around browser
      // autoplay policies on mobile without showing a fake silent playback.
      const gestureEvents: Array<keyof WindowEventMap> = ["pointerdown", "touchstart", "keydown"]
      const unlockAudio = () => {
        void this.play().then(() => {
          if (this.isPlaying) {
            gestureEvents.forEach((evt) => window.removeEventListener(evt, unlockAudio))
          }
        })
      }
      gestureEvents.forEach((evt) => {
        window.addEventListener(evt, unlockAudio, { passive: true })
      })
    } catch (e) {
      console.warn("[ImperialAudio] Audio init error:", e)
    }
  }

  // Setup Web Audio API node graph (must be called upon or after first user gesture)
  private setupWebAudio() {
    if (this.audioContext || !this.audio || typeof window === "undefined") return

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return

      this.audioContext = new AudioCtx()
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.fftSize = 512
      this.analyser.smoothingTimeConstant = 0.8

      const bufferLength = this.analyser.frequencyBinCount
      this.dataArray = new Uint8Array(bufferLength)

      this.source = this.audioContext.createMediaElementSource(this.audio)
      this.source.connect(this.analyser)
      this.analyser.connect(this.audioContext.destination)
    } catch (e) {
      console.warn("[ImperialAudio] Web Audio context setup notice:", e)
    }
  }

  public async play() {
    this.init()
    if (!this.audio) return

    try {
      this.setupWebAudio()
      // Call both APIs inside the same gesture before awaiting so mobile
      // browsers retain the gesture permission for audio playback.
      const resume = this.audioContext?.state === "suspended"
        ? this.audioContext.resume()
        : Promise.resolve()
      const playback = this.audio.play()
      await Promise.all([resume, playback])
      this.isPlaying = true
      this.autoplayBlocked = false
      this.notify()
    } catch (e) {
      this.autoplayBlocked = true
      console.warn("[ImperialAudio] Autoplay restricted. User gesture required.", e)
      this.notify()
    }
  }

  public pause() {
    if (!this.audio) return
    this.audio.pause()
    this.isPlaying = false
    this.notify()
  }

  public togglePlay() {
    if (this.isPlaying) {
      this.pause()
    } else {
      this.play()
    }
  }

  public setVolume(val: number) {
    const clamped = Math.max(0, Math.min(1, val))
    this.volume = clamped
    if (this.audio) {
      this.audio.volume = this.isMuted ? 0 : clamped
    }
    this.notify()
  }

  public toggleMute() {
    this.isMuted = !this.isMuted
    if (this.audio) {
      this.audio.volume = this.isMuted ? 0 : this.volume
    }
    this.notify()
  }

  public seek(seconds: number) {
    if (!this.audio || isNaN(seconds)) return
    this.audio.currentTime = Math.max(0, Math.min(this.duration, seconds))
    this.currentTime = this.audio.currentTime
    this.notify()
  }

  // Real-time frequency analysis loop called by render frames
  public updateAnalysis(): AudioBands {
    if (!this.analyser || !this.dataArray || !this.isPlaying) {
      // Natural decay when paused or inactive
      this.currentBands.bass *= 0.92
      this.currentBands.lowMid *= 0.92
      this.currentBands.mid *= 0.92
      this.currentBands.high *= 0.92
      this.currentBands.overall *= 0.92
      return this.currentBands
    }

    this.analyser.getByteFrequencyData(this.dataArray)
    const len = this.dataArray.length // 256 bins for fftSize 512

    // Bin distributions (~44100Hz sample rate => ~86Hz per bin):
    // Bass: bins 0 - 6 (approx 0 - 500Hz)
    // Low-Mid: bins 7 - 18 (approx 500 - 1500Hz)
    // Mid: bins 19 - 50 (approx 1500 - 4300Hz)
    // High: bins 51 - 120 (approx 4300 - 10000Hz)

    let sumBass = 0
    let countBass = 0
    for (let i = 0; i <= 6 && i < len; i++) {
      sumBass += this.dataArray[i]
      countBass++
    }

    let sumLowMid = 0
    let countLowMid = 0
    for (let i = 7; i <= 18 && i < len; i++) {
      sumLowMid += this.dataArray[i]
      countLowMid++
    }

    let sumMid = 0
    let countMid = 0
    for (let i = 19; i <= 50 && i < len; i++) {
      sumMid += this.dataArray[i]
      countMid++
    }

    let sumHigh = 0
    let countHigh = 0
    for (let i = 51; i <= 120 && i < len; i++) {
      sumHigh += this.dataArray[i]
      countHigh++
    }

    const amplify = (value: number) => Math.min(1, Math.pow(value, 0.72) * 1.48)
    const rawBass = amplify(countBass ? sumBass / countBass / 255 : 0)
    const rawLowMid = amplify(countLowMid ? sumLowMid / countLowMid / 255 : 0)
    const rawMid = amplify(countMid ? sumMid / countMid / 255 : 0)
    const rawHigh = amplify(countHigh ? sumHigh / countHigh / 255 : 0)
    const rawOverall = (rawBass + rawLowMid + rawMid + rawHigh) / 4

    // Smooth with exponential moving average to prevent harsh jitter
    const smoothFactor = 0.42
    this.currentBands.bass += (rawBass - this.currentBands.bass) * smoothFactor
    this.currentBands.lowMid += (rawLowMid - this.currentBands.lowMid) * smoothFactor
    this.currentBands.mid += (rawMid - this.currentBands.mid) * smoothFactor
    this.currentBands.high += (rawHigh - this.currentBands.high) * smoothFactor
    this.currentBands.overall += (rawOverall - this.currentBands.overall) * smoothFactor

    return this.currentBands
  }

  public subscribe(callback: () => void) {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  private notify() {
    this.listeners.forEach((cb) => cb())
  }
}

export const imperialAudio = new ImperialAudioManager()
