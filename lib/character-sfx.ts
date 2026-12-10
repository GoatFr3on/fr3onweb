"use client"

import { racingAudio } from "@/lib/audio"
import type { Locale } from "@/lib/portfolio-data"

/**
 * High-priority Voice & Procedural SFX Engine for the 3D Sentinel character.
 * Boosts speech & gunshot audio cleanly above background racing music via smooth ducking,
 * prevents async overlap with sequence tokens, and guarantees zero stuttering on scroll.
 */
class CharacterAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private bufferCache = new Map<string, AudioBuffer>()
  private loadingBuffers = new Map<string, Promise<AudioBuffer | null>>()
  private activeVoiceSource: AudioBufferSourceNode | null = null
  private activeFallbackAudio: HTMLAudioElement | null = null
  private duckTimer: number | null = null
  private speechSeq = 0
  private speakingActive = false

  public readonly voiceEnabled = true

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      try {
        this.ctx = new Ctx()
        const compressor = this.ctx.createDynamicsCompressor()
        compressor.threshold.setValueAtTime(-10, this.ctx.currentTime)
        compressor.ratio.setValueAtTime(4, this.ctx.currentTime)

        const gain = this.ctx.createGain()
        gain.gain.setValueAtTime(1.25, this.ctx.currentTime)
        gain.connect(compressor)
        compressor.connect(this.ctx.destination)
        this.masterGain = gain
      } catch {
        return null
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  private getOutputNode(): AudioNode | null {
    const ctx = this.ensureContext()
    if (!ctx) return null
    return this.masterGain ?? ctx.destination
  }

  public unlock() {
    this.ensureContext()
  }

  public isSpeaking(): boolean {
    return this.speakingActive
  }

  private beginDuck(durationMs = 4200) {
    racingAudio.setDucked(true)
    if (this.duckTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(this.duckTimer)
    }
    if (typeof window !== "undefined") {
      this.duckTimer = window.setTimeout(() => {
        this.speakingActive = false
        racingAudio.setDucked(false)
        this.duckTimer = null
      }, durationMs)
    }
  }

  private endDuck() {
    this.speakingActive = false
    if (this.duckTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(this.duckTimer)
      this.duckTimer = null
    }
    racingAudio.setDucked(false)
  }

  private loadVoiceBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(url)
    if (cached) return Promise.resolve(cached)

    const existing = this.loadingBuffers.get(url)
    if (existing) return existing

    const ctx = this.ensureContext()
    const promise = (async () => {
      try {
        const res = await fetch(url, { cache: "force-cache" })
        if (!res.ok) return null
        const arr = await res.arrayBuffer()
        const targetCtx = ctx ?? this.ensureContext()
        if (!targetCtx) return null
        const decoded = await targetCtx.decodeAudioData(arr)
        this.bufferCache.set(url, decoded)
        return decoded
      } catch {
        return null
      } finally {
        this.loadingBuffers.delete(url)
      }
    })()

    this.loadingBuffers.set(url, promise)
    return promise
  }

  /** Preload essential voice clips cleanly in the background */
  public preloadClips(locale: Locale, clipKeys: string[]) {
    if (typeof window === "undefined") return
    for (const key of clipKeys) {
      void this.loadVoiceBuffer(`/media/voice/${locale}/${key}.mp3`)
    }
  }

  /** Crisp cyber telemetry chirp when waving, greeting, or reacting */
  public playServoChirp(pitch = 560) {
    const out = this.getOutputNode()
    const ctx = this.ctx
    if (!ctx || !out) return

    const safePitch = Math.max(180, Math.min(pitch, 2000))
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "triangle"
    osc.frequency.setValueAtTime(safePitch, now)
    osc.frequency.exponentialRampToValueAtTime(safePitch * 1.4, now + 0.08)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.18, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)

    osc.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.15)
  }

  /** Metallic slide rack sound when the 3D character draws & cocks the pistol */
  public playCockGun() {
    this.beginDuck(2600)
    const out = this.getOutputNode()
    const ctx = this.ctx
    if (!ctx || !out) return

    const now = ctx.currentTime
    ;[0, 0.11].forEach((offset, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "square"
      osc.frequency.setValueAtTime(idx === 0 ? 960 : 1340, now + offset)
      osc.frequency.exponentialRampToValueAtTime(300, now + offset + 0.065)

      gain.gain.setValueAtTime(0.001, now + offset)
      gain.gain.linearRampToValueAtTime(0.28, now + offset + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.075)

      osc.connect(gain)
      gain.connect(out)
      osc.start(now + offset)
      osc.stop(now + offset + 0.08)
    })
  }

  /** Punchy gunshot crack + low-end boom louder than music */
  public playGunshot() {
    this.beginDuck(3400)
    const out = this.getOutputNode()
    const ctx = this.ctx
    if (!ctx || !out) return

    const now = ctx.currentTime

    const bufferSize = Math.floor(ctx.sampleRate * 0.45)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08))
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(3800, now)
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.38)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.95, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(out)
    noise.start(now)

    const sub = ctx.createOscillator()
    const subGain = ctx.createGain()
    sub.type = "sine"
    sub.frequency.setValueAtTime(175, now)
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.28)

    subGain.gain.setValueAtTime(0.82, now)
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)

    sub.connect(subGain)
    subGain.connect(out)
    sub.start(now)
    sub.stop(now + 0.32)
  }

  /** Dramatic flatline monitor tone during the fake death overlay */
  public playFlatline() {
    this.beginDuck(3000)
    const out = this.getOutputNode()
    const ctx = this.ctx
    if (!ctx || !out) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(980, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.2, now + 0.08)
    gain.gain.setValueAtTime(0.2, now + 1.2)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.75)

    osc.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 1.8)
  }

  /** Playful glitch rewind chime when revealing the prank */
  public playPrankRewind() {
    this.beginDuck(3400)
    const out = this.getOutputNode()
    const ctx = this.ctx
    if (!ctx || !out) return

    const now = ctx.currentTime
    ;[440, 587, 740, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(freq, now + i * 0.06)

      gain.gain.setValueAtTime(0.001, now + i * 0.06)
      gain.gain.linearRampToValueAtTime(0.24, now + i * 0.06 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.16)

      osc.connect(gain)
      gain.connect(out)
      osc.start(now + i * 0.06)
      osc.stop(now + i * 0.06 + 0.18)
    })
  }

  private stopCurrentSpeech() {
    try {
      if (this.activeVoiceSource) {
        this.activeVoiceSource.onended = null
        this.activeVoiceSource.stop()
      }
    } catch {
      // already stopped
    }
    this.activeVoiceSource = null

    if (this.activeFallbackAudio) {
      this.activeFallbackAudio.pause()
      this.activeFallbackAudio.currentTime = 0
      this.activeFallbackAudio = null
    }
  }

  /**
   * Speaks dialogue aloud cleanly in clear Arabic or English above ducked background music.
   */
  public speak(text: string, locale: Locale, clipKey?: string) {
    if (typeof window === "undefined") return
    const seq = ++this.speechSeq
    this.stopCurrentSpeech()
    this.speakingActive = true
    this.beginDuck(4500)

    if (clipKey) {
      const url = `/media/voice/${locale}/${clipKey}.mp3`
      void this.playVoiceClipUrl(url, text, locale, seq)
      return
    }

    this.speakWithSpeechApi(text, locale, seq)
  }

  private async playVoiceClipUrl(url: string, fallbackText: string, locale: Locale, seq: number) {
    const out = this.getOutputNode()
    const ctx = this.ctx
    if (ctx && out) {
      const buffer = await this.loadVoiceBuffer(url)
      if (seq !== this.speechSeq) return
      if (buffer) {
        this.stopCurrentSpeech()
        const src = ctx.createBufferSource()
        src.buffer = buffer
        const speechBoost = ctx.createGain()
        speechBoost.gain.setValueAtTime(2.0, ctx.currentTime)
        src.connect(speechBoost)
        speechBoost.connect(out)
        src.onended = () => {
          if (this.activeVoiceSource === src) {
            this.activeVoiceSource = null
            this.endDuck()
          }
        }
        this.activeVoiceSource = src
        this.beginDuck(Math.max(1800, Math.ceil(buffer.duration * 1000) + 250))
        src.start(0)
        return
      }
    }

    if (seq !== this.speechSeq) return
    try {
      const audio = new Audio(url)
      audio.volume = 1
      this.activeFallbackAudio = audio
      audio.addEventListener(
        "ended",
        () => {
          if (this.activeFallbackAudio === audio) {
            this.activeFallbackAudio = null
            this.endDuck()
          }
        },
        { once: true }
      )
      await audio.play()
      return
    } catch {
      if (seq === this.speechSeq) {
        this.speakWithSpeechApi(fallbackText, locale, seq)
      }
    }
  }

  private speakWithSpeechApi(text: string, locale: Locale, seq: number) {
    if (seq !== this.speechSeq || typeof window === "undefined" || !("speechSynthesis" in window)) {
      this.endDuck()
      return
    }
    try {
      const synth = window.speechSynthesis
      synth.cancel()
      if (synth.paused) synth.resume()

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = locale === "ar" ? "ar-SA" : "en-US"
      utterance.rate = 1.0
      utterance.pitch = 0.94
      utterance.volume = 1

      const voices = synth.getVoices()
      if (voices.length) {
        const prefix = locale === "ar" ? "ar" : "en"
        const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
        if (match) utterance.voice = match
      }

      utterance.onend = () => this.endDuck()
      utterance.onerror = () => this.endDuck()

      window.setTimeout(() => {
        if (seq !== this.speechSeq) return
        try {
          synth.speak(utterance)
        } catch {
          this.endDuck()
        }
      }, 35)
    } catch {
      this.endDuck()
    }
  }
}

export const characterSfx = new CharacterAudioEngine()
