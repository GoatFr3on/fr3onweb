"use client"

import type { Locale } from "@/lib/portfolio-data"

/**
 * Procedural Web Audio SFX + SpeechSynthesis Voice Engine for the 3D Guardian character.
 * Requires zero external audio assets and respects browser gesture/audio unlock state.
 */
class CharacterAudioEngine {
  private ctx: AudioContext | null = null
  public voiceEnabled = true

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      try {
        this.ctx = new Ctx()
      } catch {
        return null
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  public unlock() {
    this.getContext()
  }

  /** Subtle mechanical cyber chirp when waving, greeting, or reacting to scroll */
  public playServoChirp(pitch = 540) {
    if (!this.voiceEnabled) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "triangle"
    osc.frequency.setValueAtTime(pitch, now)
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + 0.08)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.15)
  }

  /** Metallic slide rack sound when the 3D character draws & cocks the pistol */
  public playCockGun() {
    if (!this.voiceEnabled) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime
    ;[0, 0.11].forEach((offset, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "square"
      osc.frequency.setValueAtTime(idx === 0 ? 920 : 1280, now + offset)
      osc.frequency.exponentialRampToValueAtTime(280, now + offset + 0.06)

      gain.gain.setValueAtTime(0.001, now + offset)
      gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.07)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + offset)
      osc.stop(now + offset + 0.08)
    })
  }

  /** Loud synthesized gunshot impact + shell crack */
  public playGunshot() {
    if (!this.voiceEnabled) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime

    // White noise burst for gunshot crack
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
    filter.frequency.setValueAtTime(3400, now)
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.38)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.45, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(ctx.destination)
    noise.start(now)

    // Sub-bass punch
    const sub = ctx.createOscillator()
    const subGain = ctx.createGain()
    sub.type = "sine"
    sub.frequency.setValueAtTime(160, now)
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.25)

    subGain.gain.setValueAtTime(0.42, now)
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)

    sub.connect(subGain)
    subGain.connect(ctx.destination)
    sub.start(now)
    sub.stop(now + 0.3)
  }

  /** Dramatic flatline monitor tone during the fake death overlay */
  public playFlatline() {
    if (!this.voiceEnabled) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(980, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.09, now + 0.08)
    gain.gain.setValueAtTime(0.09, now + 1.2)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.75)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 1.8)
  }

  /** Playful glitch rewind chime when revealing the prank */
  public playPrankRewind() {
    if (!this.voiceEnabled) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime
    ;[440, 587, 740, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(freq, now + i * 0.06)

      gain.gain.setValueAtTime(0.001, now + i * 0.06)
      gain.gain.linearRampToValueAtTime(0.11, now + i * 0.06 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.16)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.06)
      osc.stop(now + i * 0.06 + 0.18)
    })
  }

  /** Speaks dialogue aloud in Arabic or English using Web Speech API */
  public speak(text: string, locale: Locale) {
    if (!this.voiceEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return
    }
    try {
      const synth = window.speechSynthesis
      synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = locale === "ar" ? "ar-EG" : "en-US"
      utterance.rate = locale === "ar" ? 1.02 : 1.05
      utterance.pitch = 0.92
      utterance.volume = 0.85

      const voices = synth.getVoices()
      if (voices.length) {
        const prefix = locale === "ar" ? "ar" : "en"
        const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
        if (match) utterance.voice = match
      }
      synth.speak(utterance)
    } catch {
      // Ignore speech synthesis failures on restricted browsers
    }
  }
}

export const characterSfx = new CharacterAudioEngine()
