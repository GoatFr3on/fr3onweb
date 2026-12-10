"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { Crosshair, Skull } from "lucide-react"
import { characterSfx } from "@/lib/character-sfx"
import { PORTFOLIO_COPY, type Locale } from "@/lib/portfolio-data"

type SentinelAnim = "idle" | "wave" | "nod" | "scan" | "excited" | "aiming" | "shooting" | "laughing"
type PrankPhase = "idle" | "warn" | "shot" | "death" | "jk"

const ANIM_LABELS: Record<Locale, Record<SentinelAnim, string>> = {
  en: {
    idle: "ONLINE",
    wave: "WAVING",
    nod: "TRACKING",
    scan: "SCANNING",
    excited: "ALERT",
    aiming: "ARMED",
    shooting: "FIRING",
    laughing: "LAUGHING",
  },
  ar: {
    idle: "متصل",
    wave: "تحية",
    nod: "متابعة",
    scan: "فحص",
    excited: "تفاعل",
    aiming: "تصويب",
    shooting: "إطلاق نار",
    laughing: "يضحك",
  },
}

interface Guardian3DProps {
  locale: Locale
  activeChapter: string
  introDone: boolean
  onPrankShake: (shaking: boolean) => void
}

interface BulletSpark {
  mesh: THREE.Mesh
  vx: number
  vy: number
  vz: number
  life: number
}

export function Guardian3D({ locale, activeChapter, introDone, onPrankShake }: Guardian3DProps) {
  const t = PORTFOLIO_COPY[locale].guardian
  const isRtl = locale === "ar"

  const mountRef = useRef<HTMLDivElement | null>(null)
  const animRef = useRef<SentinelAnim>("idle")
  const lookTargetRef = useRef({ x: 0, y: 0 })
  const scrollPulseRef = useRef(0)
  const prankPhaseRef = useRef<PrankPhase>("idle")
  const shotBurstAtRef = useRef(0)
  const localeRef = useRef<Locale>(locale)
  const tRef = useRef(t)
  const hasInteractedRef = useRef(false)
  const lastChapterRef = useRef(activeChapter)
  const lastPrankEndedRef = useRef(0)
  const lastAutoSpeakAtRef = useRef(0)
  const lastScanAtRef = useRef(0)
  const rapidClicksRef = useRef<number[]>([])
  const bubbleTimerRef = useRef<number | null>(null)
  const prankTimersRef = useRef<number[]>([])
  const animResetTimerRef = useRef<number | null>(null)
  const chapterSpeakDebounceRef = useRef<number | null>(null)

  const [webglFailed, setWebglFailed] = useState(false)
  const [speechText, setSpeechText] = useState<string | null>(null)
  const [prankPhase, setPrankPhase] = useState<PrankPhase>("idle")
  const [animState, setAnimState] = useState<SentinelAnim>("idle")

  localeRef.current = locale
  tRef.current = t
  prankPhaseRef.current = prankPhase

  const clearPrankTimers = useCallback(() => {
    for (const id of prankTimersRef.current) {
      window.clearTimeout(id)
    }
    prankTimersRef.current = []
  }, [])

  const showBubble = useCallback((text: string, duration = 4200, clipKey?: string, forceSpeak = false) => {
    setSpeechText(text)
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current)
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setSpeechText(null)
    }, duration)

    if (forceSpeak || hasInteractedRef.current) {
      characterSfx.speak(text, localeRef.current, clipKey)
    }
  }, [])

  const triggerAnim = useCallback((next: SentinelAnim, durationMs = 1700) => {
    animRef.current = next
    setAnimState(next)
    if (animResetTimerRef.current !== null) {
      window.clearTimeout(animResetTimerRef.current)
      animResetTimerRef.current = null
    }
    if (durationMs > 0 && next !== "aiming" && next !== "shooting" && next !== "laughing") {
      animResetTimerRef.current = window.setTimeout(() => {
        if (prankPhaseRef.current === "idle") {
          animRef.current = "idle"
          setAnimState("idle")
        }
      }, durationMs)
    }
  }, [])

  const triggerGunshotPrank = useCallback(() => {
    if (prankPhaseRef.current !== "idle") return
    const now = Date.now()
    if (now - lastPrankEndedRef.current < 13000) return

    clearPrankTimers()
    rapidClicksRef.current = []
    hasInteractedRef.current = true
    characterSfx.unlock()

    // Phase 1: Tactical pistol draw + warning voice
    setPrankPhase("warn")
    prankPhaseRef.current = "warn"
    animRef.current = "aiming"
    setAnimState("aiming")
    characterSfx.playCockGun()
    showBubble(tRef.current.prankWarn, 2400, "prank-warn", true)

    // Phase 2: Fire weapon + blowback + muzzle flash + screen shake
    const shotId = window.setTimeout(() => {
      setPrankPhase("shot")
      prankPhaseRef.current = "shot"
      animRef.current = "shooting"
      setAnimState("shooting")
      shotBurstAtRef.current = performance.now()
      characterSfx.playGunshot()
      onPrankShake(true)
      const shakeOffId = window.setTimeout(() => {
        onPrankShake(false)
      }, 380)
      prankTimersRef.current.push(shakeOffId)
    }, 1350)

    // Phase 3: Monochrome + crimson death screen ("لقد قتلتك!" / "I killed you!")
    const deathId = window.setTimeout(() => {
      setPrankPhase("death")
      prankPhaseRef.current = "death"
      characterSfx.playFlatline()
      showBubble(tRef.current.prankShot, 2800, "prank-shot", true)
    }, 1820)

    // Phase 4: "Just kidding!" reveal + laughing wave
    const jkId = window.setTimeout(() => {
      setPrankPhase("jk")
      prankPhaseRef.current = "jk"
      animRef.current = "laughing"
      setAnimState("laughing")
      characterSfx.playPrankRewind()
      showBubble(tRef.current.prankJk, 3400, "prank-jk", true)
    }, 4550)

    // Phase 5: Restore site cleanly back to normal
    const restoreId = window.setTimeout(() => {
      setPrankPhase("idle")
      prankPhaseRef.current = "idle"
      animRef.current = "wave"
      setAnimState("wave")
      onPrankShake(false)
      lastPrankEndedRef.current = Date.now()
      const calmId = window.setTimeout(() => {
        animRef.current = "idle"
        setAnimState("idle")
      }, 1500)
      prankTimersRef.current.push(calmId)
    }, 7500)

    prankTimersRef.current.push(shotId, deathId, jkId, restoreId)
  }, [clearPrankTimers, onPrankShake, showBubble])

  // Global audio unlock + pointer / touch / scroll / rapid-click tracking
  useEffect(() => {
    const updateLookFromClient = (clientX: number, clientY: number) => {
      const w = Math.max(window.innerWidth, 1)
      const h = Math.max(window.innerHeight, 1)
      const nx = (clientX / w) * 2 - 1
      const ny = -((clientY / h) * 2 - 1)
      lookTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1)
      lookTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1)
    }

    const onPointerMove = (e: PointerEvent) => {
      updateLookFromClient(e.clientX, e.clientY)
    }

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0]
      if (touch) {
        updateLookFromClient(touch.clientX, touch.clientY)
      }
    }

    let lastScrollY = window.scrollY
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY
      lastScrollY = window.scrollY
      scrollPulseRef.current = THREE.MathUtils.clamp(dy * 0.04, -0.75, 0.75)

      // Throttle visual scan animation so continuous rapid scrolling never spams timers
      const now = Date.now()
      if (
        prankPhaseRef.current === "idle" &&
        Math.abs(dy) > 35 &&
        animRef.current === "idle" &&
        now - lastScanAtRef.current > 2400
      ) {
        lastScanAtRef.current = now
        animRef.current = "scan"
        setAnimState("scan")
        if (animResetTimerRef.current !== null) window.clearTimeout(animResetTimerRef.current)
        animResetTimerRef.current = window.setTimeout(() => {
          if (prankPhaseRef.current === "idle") {
            animRef.current = "idle"
            setAnimState("idle")
          }
        }, 850)
      }
    }

    const unlockFromGesture = () => {
      hasInteractedRef.current = true
      characterSfx.unlock()
    }

    const onGlobalPointerDown = (e: PointerEvent) => {
      unlockFromGesture()
      updateLookFromClient(e.clientX, e.clientY)

      if (!introDone || prankPhaseRef.current !== "idle") return

      const now = Date.now()
      const recent = rapidClicksRef.current.filter((ts) => now - ts < 2200)
      recent.push(now)
      rapidClicksRef.current = recent

      if (recent.length >= 5) {
        triggerGunshotPrank()
      }
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointerdown", onGlobalPointerDown, { capture: true, passive: true })
    window.addEventListener("keydown", unlockFromGesture, { capture: true, passive: true })

    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointerdown", onGlobalPointerDown, { capture: true })
      window.removeEventListener("keydown", unlockFromGesture, { capture: true })
    }
  }, [introDone, triggerGunshotPrank])

  // Preload key voice clips for active locale
  useEffect(() => {
    characterSfx.preloadClips(locale, [
      "greet-0",
      "greet-1",
      "scroll-0",
      "scroll-1",
      "scroll-2",
      "scroll-3",
      "poke-0",
      "poke-1",
      "poke-2",
      "prank-warn",
      "prank-shot",
      "prank-jk",
    ])
  }, [locale])

  useEffect(() => {
    if (!introDone) return
    const timer = window.setTimeout(() => {
      const list = tRef.current.greetings
      const idx = Math.floor(Math.random() * list.length)
      const line = list[idx] ?? list[0]
      lastAutoSpeakAtRef.current = Date.now()
      triggerAnim("wave", 2000)
      characterSfx.playServoChirp(580)
      showBubble(line, 4400, `greet-${idx}`, false)
    }, 550)
    return () => window.clearTimeout(timer)
  }, [introDone, showBubble, triggerAnim])

  // Speak fresh localized greeting on language switch
  useEffect(() => {
    if (!introDone) return
    if (prankPhaseRef.current !== "idle") return
    const line = t.greetings[0]
    lastAutoSpeakAtRef.current = Date.now()
    triggerAnim("nod", 1300)
    showBubble(line, 3800, "greet-0", false)
  }, [locale]) // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced scroll commentary: waits until scrolling settles + enforces 24s quiet cooldown
  // so rapid scrolling never freezes/queues speech or overwhelms the visitor.
  useEffect(() => {
    if (!introDone) return
    if (activeChapter === lastChapterRef.current) return
    lastChapterRef.current = activeChapter
    if (prankPhaseRef.current !== "idle") return

    if (chapterSpeakDebounceRef.current !== null) {
      window.clearTimeout(chapterSpeakDebounceRef.current)
    }

    chapterSpeakDebounceRef.current = window.setTimeout(() => {
      chapterSpeakDebounceRef.current = null
      if (prankPhaseRef.current !== "idle") return
      if (characterSfx.isSpeaking()) return

      const now = Date.now()
      if (now - lastAutoSpeakAtRef.current < 24000) {
        return
      }

      const notes = tRef.current.scrollNotes
      const idx = Math.floor(Math.random() * notes.length)
      const line = notes[idx] ?? notes[0]
      lastAutoSpeakAtRef.current = now
      triggerAnim("excited", 1350)
      characterSfx.playServoChirp(Math.random() > 0.5 ? 640 : 500)
      showBubble(line, 3600, `scroll-${idx}`, false)
    }, 480)

    return () => {
      if (chapterSpeakDebounceRef.current !== null) {
        window.clearTimeout(chapterSpeakDebounceRef.current)
        chapterSpeakDebounceRef.current = null
      }
    }
  }, [activeChapter, introDone, showBubble, triggerAnim])

  // Subtle rare idle check-in (60s interval, only if quiet for >= 45s) so visitors aren't annoyed
  useEffect(() => {
    if (!introDone) return
    const interval = window.setInterval(() => {
      if (prankPhaseRef.current !== "idle" || document.hidden) return
      if (characterSfx.isSpeaking()) return
      const now = Date.now()
      if (now - lastAutoSpeakAtRef.current < 45000) return

      const jokes = tRef.current.idleJokes
      const idx = Math.floor(Math.random() * jokes.length)
      const line = jokes[idx] ?? jokes[0]
      const modes: SentinelAnim[] = ["wave", "scan", "nod", "excited"]
      const mode = modes[Math.floor(Math.random() * modes.length)]
      lastAutoSpeakAtRef.current = now
      triggerAnim(mode, 1800)
      characterSfx.playServoChirp(540)
      showBubble(line, 4400, `idle-${idx}`, false)
    }, 60000)
    return () => window.clearInterval(interval)
  }, [introDone, showBubble, triggerAnim])

  // Borderless Lightweight Three.js 3D Cyber-Sentinel + Detailed Heavy Pistol
  useEffect(() => {
    if (!introDone) return
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      })
    } catch {
      setWebglFailed(true)
      return
    }

    const isMobile = window.innerWidth < 768
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2

    const initW = Math.max(container.clientWidth, 145)
    const initH = Math.max(container.clientHeight, 190)
    renderer.setSize(initW, initH)
    container.innerHTML = ""
    container.appendChild(renderer.domElement)

    const onContextLost = (ev: Event) => {
      ev.preventDefault()
      setWebglFailed(true)
    }
    renderer.domElement.addEventListener("webglcontextlost", onContextLost)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(37, initW / initH, 0.1, 30)
    camera.position.set(0, 0.08, 4.75)

    // 3-Point High-Contrast Monochrome Rim Lighting (pops cleanly with zero background card)
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 1.35)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35)
    keyLight.position.set(2.6, 4.2, 4.0)
    scene.add(keyLight)

    const rimLightLeft = new THREE.DirectionalLight(0xe2e8f0, 2.5)
    rimLightLeft.position.set(-3.8, 1.8, -3.2)
    scene.add(rimLightLeft)

    const rimLightRight = new THREE.DirectionalLight(0x94a3b8, 1.8)
    rimLightRight.position.set(3.8, -0.5, -3.2)
    scene.add(rimLightRight)

    const muzzlePointLight = new THREE.PointLight(0xff4d36, 0, 8)
    scene.add(muzzlePointLight)

    // Sculpted Monolith Armor Materials
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x9aa4b4,
      metalness: 0.85,
      roughness: 0.22,
    })
    const slateArmorMat = new THREE.MeshStandardMaterial({
      color: 0x313744,
      metalness: 0.72,
      roughness: 0.3,
    })
    const undersuitMat = new THREE.MeshStandardMaterial({
      color: 0x191d24,
      metalness: 0.45,
      roughness: 0.52,
    })
    const chalkTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf4f4f2,
      metalness: 0.35,
      roughness: 0.24,
    })
    const visorGlassMat = new THREE.MeshStandardMaterial({
      color: 0x07090d,
      metalness: 0.96,
      roughness: 0.06,
    })
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xf4f4f2,
      emissive: 0xffffff,
      emissiveIntensity: 2.3,
      roughness: 0.15,
    })
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xf4f4f2,
      emissive: 0xffffff,
      emissiveIntensity: 1.8,
      roughness: 0.15,
    })

    // High-detail Pistol Materials
    const gunSlideChromeMat = new THREE.MeshStandardMaterial({
      color: 0xd3dae4,
      metalness: 0.92,
      roughness: 0.15,
    })
    const gunFrameMat = new THREE.MeshStandardMaterial({
      color: 0x20252f,
      metalness: 0.8,
      roughness: 0.28,
    })
    const gunGripMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      metalness: 0.2,
      roughness: 0.85,
    })
    const gunAccentCrimsonMat = new THREE.MeshStandardMaterial({
      color: 0xff2938,
      emissive: 0xff1e2d,
      emissiveIntensity: 1.7,
      roughness: 0.2,
    })
    const tritiumSightMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 2.2,
    })
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xffd084,
      transparent: true,
      opacity: 0.95,
    })
    const shellBrassMat = new THREE.MeshStandardMaterial({
      color: 0xe6b84c,
      metalness: 0.9,
      roughness: 0.2,
    })

    // ════════════ SCULPTED SENTINEL RIG ════════════
    const rootGroup = new THREE.Group()
    rootGroup.position.set(0, -0.05, 0)
    scene.add(rootGroup)

    const torsoGroup = new THREE.Group()
    torsoGroup.position.set(0, 0.12, 0)
    rootGroup.add(torsoGroup)

    // Sculpted V-taper Chest Armor
    const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.25, 0.54, 8), slateArmorMat)
    chestCore.scale.set(1, 1, 0.62)
    torsoGroup.add(chestCore)

    // Left / Right angled titanium chest plates
    const pecL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.12), titaniumMat)
    pecL.position.set(-0.15, 0.08, 0.2)
    pecL.rotation.set(-0.14, 0.18, 0.08)
    torsoGroup.add(pecL)

    const pecR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.12), titaniumMat)
    pecR.position.set(0.15, 0.08, 0.2)
    pecR.rotation.set(-0.14, -0.18, -0.08)
    torsoGroup.add(pecR)

    // Faceted Reactor Core
    const reactorBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 6), undersuitMat)
    reactorBezel.rotation.x = Math.PI / 2
    reactorBezel.position.set(0, 0.11, 0.23)
    torsoGroup.add(reactorBezel)

    const corePrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), coreMat)
    corePrism.position.set(0, 0.11, 0.265)
    torsoGroup.add(corePrism)

    // Tactile Collar + Abdomen + Utility Belt
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.11, 8), chalkTrimMat)
    collar.scale.set(1, 1, 0.78)
    collar.position.set(0, 0.3, -0.01)
    torsoGroup.add(collar)

    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.26, 8), undersuitMat)
    abdomen.scale.set(1, 1, 0.64)
    abdomen.position.set(0, -0.34, 0)
    torsoGroup.add(abdomen)

    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 0.32), slateArmorMat)
    belt.position.set(0, -0.46, 0.01)
    torsoGroup.add(belt)

    const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.05), chalkTrimMat)
    beltBuckle.position.set(0, -0.46, 0.17)
    torsoGroup.add(beltBuckle)

    // Dual Layered Shoulder Pauldrons
    const pauldronL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.22, 6), titaniumMat)
    pauldronL.position.set(-0.46, 0.21, 0)
    pauldronL.rotation.z = 0.55
    torsoGroup.add(pauldronL)

    const pauldronR = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.22, 6), titaniumMat)
    pauldronR.position.set(0.46, 0.21, 0)
    pauldronR.rotation.z = -0.55
    torsoGroup.add(pauldronR)

    // Sleek Hovering Legs (Complete Humanoid Silhouette)
    const hipsGroup = new THREE.Group()
    hipsGroup.position.set(0, -0.54, 0)
    torsoGroup.add(hipsGroup)

    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.18, 6), slateArmorMat)
    pelvis.scale.set(1, 1, 0.68)
    hipsGroup.add(pelvis)

    const buildLeg = (side: -1 | 1) => {
      const leg = new THREE.Group()
      leg.position.set(side * 0.16, -0.1, 0)

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.38, 8), slateArmorMat)
      thigh.position.set(0, -0.2, 0)
      leg.add(thigh)

      const knee = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.14), chalkTrimMat)
      knee.position.set(0, -0.39, 0.04)
      leg.add(knee)

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.38, 8), titaniumMat)
      shin.position.set(0, -0.58, -0.01)
      shin.rotation.x = 0.08
      leg.add(shin)

      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.24), slateArmorMat)
      boot.position.set(0, -0.78, 0.04)
      leg.add(boot)

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.25), chalkTrimMat)
      bootSole.position.set(0, -0.84, 0.04)
      leg.add(bootSole)

      return leg
    }
    const leftLegGroup = buildLeg(-1)
    const rightLegGroup = buildLeg(1)
    hipsGroup.add(leftLegGroup)
    hipsGroup.add(rightLegGroup)

    // ════════════ SCULPTED ARMORED HELMET & VISOR ════════════
    const headGroup = new THREE.Group()
    headGroup.position.set(0, 0.58, 0.02)
    torsoGroup.add(headGroup)

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.16, 8), undersuitMat)
    neck.position.set(0, -0.2, -0.01)
    headGroup.add(neck)

    const helmetShell = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.4, 8), slateArmorMat)
    helmetShell.position.set(0, 0.02, 0)
    helmetShell.rotation.y = Math.PI / 8
    headGroup.add(helmetShell)

    const browArmor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.34), titaniumMat)
    browArmor.position.set(0, 0.14, 0.09)
    browArmor.rotation.x = 0.12
    headGroup.add(browArmor)

    const helmetCrest = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.44), chalkTrimMat)
    helmetCrest.position.set(0, 0.24, -0.02)
    helmetCrest.rotation.x = -0.08
    headGroup.add(helmetCrest)

    const jawGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.14, 8), titaniumMat)
    jawGuard.position.set(0, -0.14, 0.06)
    jawGuard.rotation.y = Math.PI / 8
    headGroup.add(jawGuard)

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.14), visorGlassMat)
    visor.position.set(0, 0.01, 0.2)
    headGroup.add(visor)

    const eyeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.042, 0.04), eyeMat)
    eyeLeft.position.set(-0.095, 0.015, 0.265)
    headGroup.add(eyeLeft)

    const eyeRight = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.042, 0.04), eyeMat)
    eyeRight.position.set(0.095, 0.015, 0.265)
    headGroup.add(eyeRight)

    // Swept-back Tactical Comms Fins
    const finL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.11), chalkTrimMat)
    finL.position.set(-0.27, 0.09, -0.05)
    finL.rotation.set(-0.45, 0, 0.18)
    headGroup.add(finL)

    const finR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.11), chalkTrimMat)
    finR.position.set(0.27, 0.09, -0.05)
    finR.rotation.set(-0.45, 0, -0.18)
    headGroup.add(finR)

    // ════════════ 2-JOINT ARTICULATED ARMS ════════════
    const leftArmGroup = new THREE.Group()
    leftArmGroup.position.set(-0.44, 0.18, 0)
    torsoGroup.add(leftArmGroup)

    const leftUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.34, 8), slateArmorMat)
    leftUpperArm.position.set(0, -0.17, 0)
    leftArmGroup.add(leftUpperArm)

    const leftElbow = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), titaniumMat)
    leftElbow.position.set(0, -0.35, 0)
    leftArmGroup.add(leftElbow)

    const leftForearmGroup = new THREE.Group()
    leftForearmGroup.position.set(0, -0.36, 0)
    leftArmGroup.add(leftForearmGroup)

    const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.34, 8), titaniumMat)
    leftForearm.position.set(0, -0.17, 0)
    leftForearmGroup.add(leftForearm)

    const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.13), slateArmorMat)
    leftHand.position.set(0, -0.38, 0.02)
    leftForearmGroup.add(leftHand)

    const rightArmGroup = new THREE.Group()
    rightArmGroup.position.set(0.44, 0.18, 0)
    torsoGroup.add(rightArmGroup)

    const rightUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.34, 8), slateArmorMat)
    rightUpperArm.position.set(0, -0.17, 0)
    rightArmGroup.add(rightUpperArm)

    const rightElbow = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), titaniumMat)
    rightElbow.position.set(0, -0.35, 0)
    rightArmGroup.add(rightElbow)

    const rightForearmGroup = new THREE.Group()
    rightForearmGroup.position.set(0, -0.36, 0)
    rightArmGroup.add(rightForearmGroup)

    const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.34, 8), titaniumMat)
    rightForearm.position.set(0, -0.17, 0)
    rightForearmGroup.add(rightForearm)

    const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.13), slateArmorMat)
    rightHand.position.set(0, -0.38, 0.02)
    rightForearmGroup.add(rightHand)

    // ════════════ UPGRADED HIGH-DETAIL 3D TACTICAL HEAVY PISTOL (NO LASER LINES!) ════════════
    const pistolGroup = new THREE.Group()
    pistolGroup.position.set(0, -0.43, 0.1)
    pistolGroup.rotation.x = Math.PI / 2
    pistolGroup.scale.setScalar(1.22)
    pistolGroup.visible = false
    rightForearmGroup.add(pistolGroup)

    // Lower receiver / dust cover frame + under-barrel Picatinny rail teeth
    const dustCover = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.44), gunFrameMat)
    dustCover.position.set(0, 0.06, 0.14)
    pistolGroup.add(dustCover)

    for (let r = 0; r < 3; r++) {
      const railLug = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.04), gunFrameMat)
      railLug.position.set(0, 0.015, 0.24 + r * 0.055)
      pistolGroup.add(railLug)
    }

    // Crimson rail inlay strip
    const frameAccent = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.016, 0.36), gunAccentCrimsonMat)
    frameAccent.position.set(0, 0.078, 0.14)
    pistolGroup.add(frameAccent)

    // Angled textured pistol grip + extended tactical magazine basepad
    const pistolGrip = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.22, 0.11), gunGripMat)
    pistolGrip.position.set(0, -0.055, -0.04)
    pistolGrip.rotation.x = 0.28
    pistolGroup.add(pistolGrip)

    const magBasepad = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.125), gunSlideChromeMat)
    magBasepad.position.set(0, -0.165, -0.072)
    magBasepad.rotation.x = 0.28
    pistolGroup.add(magBasepad)

    // Open trigger guard + curved trigger + cocked hammer spur
    const guardBottom = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.02, 0.12), gunFrameMat)
    guardBottom.position.set(0, -0.025, 0.065)
    pistolGroup.add(guardBottom)

    const guardFront = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.07, 0.022), gunFrameMat)
    guardFront.position.set(0, 0.005, 0.122)
    guardFront.rotation.x = -0.2
    pistolGroup.add(guardFront)

    const triggerMesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.052, 0.022), gunSlideChromeMat)
    triggerMesh.position.set(0, 0.01, 0.065)
    triggerMesh.rotation.x = 0.35
    pistolGroup.add(triggerMesh)

    const hammerSpur = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.045, 0.042), gunFrameMat)
    hammerSpur.position.set(0, 0.12, -0.095)
    hammerSpur.rotation.x = -0.55
    pistolGroup.add(hammerSpur)

    // Reciprocating Brushed Titanium Top Slide (with blowback recoil!)
    const gunSlideGroup = new THREE.Group()
    gunSlideGroup.position.set(0, 0.125, 0.15)
    pistolGroup.add(gunSlideGroup)

    const slideBody = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.088, 0.49), gunSlideChromeMat)
    gunSlideGroup.add(slideBody)

    const slideCrown = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.022, 0.47), gunSlideChromeMat)
    slideCrown.position.set(0, 0.052, 0)
    gunSlideGroup.add(slideCrown)

    // Ejection port cutout block + barrel hood
    const ejectionPort = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.034, 0.11), gunFrameMat)
    ejectionPort.position.set(0.014, 0.04, 0.02)
    gunSlideGroup.add(ejectionPort)

    // Machined rear slide serrations
    for (let s = 0; s < 5; s++) {
      const serration = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.065, 0.012), slateArmorMat)
      serration.position.set(0, 0, -0.21 + s * 0.024)
      gunSlideGroup.add(serration)
    }

    // Tactical Compensator + Hollow Barrel Bore (No protruding lines!)
    const compBlock = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.105, 0.085), slateArmorMat)
    compBlock.position.set(0, -0.012, 0.28)
    gunSlideGroup.add(compBlock)

    const muzzleBore = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.09, 10), gunGripMat)
    muzzleBore.rotation.x = Math.PI / 2
    muzzleBore.position.set(0, 0, 0.285)
    gunSlideGroup.add(muzzleBore)

    // Glowing Tritium Iron Sights (Front & Rear)
    const rearSightBase = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.028, 0.026), gunFrameMat)
    rearSightBase.position.set(0, 0.072, -0.215)
    gunSlideGroup.add(rearSightBase)

    const rearPipL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.012), tritiumSightMat)
    rearPipL.position.set(-0.02, 0.076, -0.228)
    gunSlideGroup.add(rearPipL)

    const rearPipR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.012), tritiumSightMat)
    rearPipR.position.set(0.02, 0.076, -0.228)
    gunSlideGroup.add(rearPipR)

    const frontSightBlade = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.032, 0.03), gunFrameMat)
    frontSightBlade.position.set(0, 0.072, 0.22)
    gunSlideGroup.add(frontSightBlade)

    const frontPip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.014), tritiumSightMat)
    frontPip.position.set(0, 0.078, 0.204)
    gunSlideGroup.add(frontPip)

    // Volumetric Multi-Lobe Muzzle Flash (appears ONLY during firing frame)
    const muzzleFlashGroup = new THREE.Group()
    muzzleFlashGroup.position.set(0, 0.125, 0.52)
    muzzleFlashGroup.visible = false
    pistolGroup.add(muzzleFlashGroup)

    const flashCore = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), flashMat)
    flashCore.rotation.x = Math.PI / 2
    flashCore.position.set(0, 0, 0.14)
    muzzleFlashGroup.add(flashCore)

    const flashCrossA = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.08), flashMat)
    muzzleFlashGroup.add(flashCrossA)

    const flashCrossB = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.08), flashMat)
    muzzleFlashGroup.add(flashCrossB)

    // Ejected golden brass shell casing
    const shellMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.068, 8), shellBrassMat)
    shellMesh.visible = false
    scene.add(shellMesh)
    const shellVel = { x: 0, y: 0, z: 0, life: 0 }

    // Embers / sparks
    const sparks: BulletSpark[] = []
    const sparkGeo = new THREE.OctahedronGeometry(0.038, 0)
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(sparkGeo, flashMat)
      m.visible = false
      scene.add(m)
      sparks.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0 })
    }

    const handleResize = () => {
      if (!container) return
      const w = Math.max(container.clientWidth, 140)
      const h = Math.max(container.clientHeight, 180)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    const observer = new ResizeObserver(handleResize)
    observer.observe(container)

    let rafId = 0
    let lastBurstHandled = 0
    let slideBlowback = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (document.hidden || prankPhaseRef.current === "death") return

      const elapsed = clock.getElapsedTime()
      const mode = animRef.current
      const prank = prankPhaseRef.current
      const lookX = lookTargetRef.current.x
      const lookY = lookTargetRef.current.y
      const scrollImpulse = scrollPulseRef.current
      scrollPulseRef.current *= 0.88

      // Smooth zero-gravity tactical hover
      rootGroup.position.y =
        -0.04 +
        Math.sin(elapsed * 2.15) * 0.06 +
        (mode === "excited" ? Math.abs(Math.sin(elapsed * 10)) * 0.1 : 0) +
        (mode === "laughing" ? Math.abs(Math.sin(elapsed * 14)) * 0.09 : 0)

      // Subtle leg hover sway
      leftLegGroup.rotation.x = Math.sin(elapsed * 2.15 + 0.5) * 0.07
      rightLegGroup.rotation.x = Math.sin(elapsed * 2.15 + 1.2) * 0.07

      // Head + Torso cursor/touch/scroll tracking
      let targetHeadYaw = lookX * 0.54
      let targetHeadPitch = -lookY * 0.3 + scrollImpulse * 0.28
      let targetTorsoYaw = lookX * 0.24

      if (mode === "scan") {
        targetHeadYaw = Math.sin(elapsed * 5.2) * 0.58
      } else if (mode === "nod") {
        targetHeadPitch += Math.sin(elapsed * 8.5) * 0.22
      } else if (mode === "laughing") {
        targetHeadPitch = -0.3 + Math.sin(elapsed * 16) * 0.14
        targetHeadYaw = Math.sin(elapsed * 6) * 0.24
      } else if (mode === "aiming" || mode === "shooting" || prank === "warn" || prank === "shot") {
        // Athletic 3/4 combat stance so the pistol profile is clearly readable in 3D
        targetTorsoYaw = -0.26 + lookX * 0.16
        targetHeadYaw = 0.26 + lookX * 0.28
        targetHeadPitch = -lookY * 0.18
      }

      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetHeadYaw, 0.15)
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetHeadPitch, 0.15)
      torsoGroup.rotation.y = THREE.MathUtils.lerp(torsoGroup.rotation.y, targetTorsoYaw, 0.1)

      // Optic Eyes & Core Glow matching FR3ON Monochrome/Crimson palette
      if (prank === "warn" || prank === "shot" || prank === "death") {
        eyeMat.color.setHex(0xff2938)
        eyeMat.emissive.setHex(0xff1e2d)
        coreMat.color.setHex(0xff2938)
        coreMat.emissive.setHex(0xff1e2d)
        eyeLeft.scale.y = 0.65
        eyeRight.scale.y = 0.65
        eyeLeft.rotation.z = -0.24
        eyeRight.rotation.z = 0.24
      } else if (prank === "jk" || mode === "laughing") {
        eyeMat.color.setHex(0xffffff)
        eyeMat.emissive.setHex(0xffffff)
        coreMat.color.setHex(0xf4f4f2)
        coreMat.emissive.setHex(0xffffff)
        eyeLeft.scale.y = 0.58
        eyeRight.scale.y = 0.58
        eyeLeft.rotation.z = 0.34
        eyeRight.rotation.z = -0.34
      } else {
        eyeMat.color.setHex(0xf4f4f2)
        eyeMat.emissive.setHex(0xffffff)
        coreMat.color.setHex(0xf4f4f2)
        coreMat.emissive.setHex(0xffffff)
        const blink = Math.sin(elapsed * 0.85) > 0.985 ? 0.15 : mode === "excited" ? 1.45 : 1
        eyeLeft.scale.y = THREE.MathUtils.lerp(eyeLeft.scale.y, blink, 0.35)
        eyeRight.scale.y = THREE.MathUtils.lerp(eyeRight.scale.y, blink, 0.35)
        eyeLeft.rotation.z = THREE.MathUtils.lerp(eyeLeft.rotation.z, 0, 0.2)
        eyeRight.rotation.z = THREE.MathUtils.lerp(eyeRight.rotation.z, 0, 0.2)
      }

      corePrism.rotation.y = elapsed * 1.9
      corePrism.rotation.x = elapsed * 1.15

      // 2-Joint Left Arm Pose
      let targetLeftZ = -0.14 + Math.sin(elapsed * 2) * 0.04
      let targetLeftX = 0.05
      let targetLeftForeX = -0.25

      if (mode === "wave") {
        targetLeftZ = -2.25 + Math.sin(elapsed * 9) * 0.36
        targetLeftX = 0.2
        targetLeftForeX = -0.35
      } else if (mode === "excited" || mode === "laughing") {
        targetLeftZ = -0.88 + Math.sin(elapsed * 12) * 0.24
        targetLeftForeX = -0.55
      } else if (mode === "aiming" || mode === "shooting" || prank === "warn" || prank === "shot") {
        targetLeftZ = -0.42
        targetLeftX = -0.45
        targetLeftForeX = -0.75
      }
      leftArmGroup.rotation.z = THREE.MathUtils.lerp(leftArmGroup.rotation.z, targetLeftZ, 0.16)
      leftArmGroup.rotation.x = THREE.MathUtils.lerp(leftArmGroup.rotation.x, targetLeftX, 0.16)
      leftForearmGroup.rotation.x = THREE.MathUtils.lerp(leftForearmGroup.rotation.x, targetLeftForeX, 0.16)

      // 2-Joint Right Arm & Detailed Pistol Pose
      const showPistol = mode === "aiming" || mode === "shooting" || prank === "warn" || prank === "shot"
      pistolGroup.visible = showPistol

      let targetRightX = 0.05 + Math.sin(elapsed * 1.8) * 0.05
      let targetRightY = 0
      let targetRightZ = 0.14 + Math.sin(elapsed * 2) * 0.04
      let targetRightForeX = -0.28

      if (showPistol) {
        // Point forward in crisp 3/4 tactical silhouette toward cursor/viewer
        targetRightX = -1.18 - lookY * 0.24
        targetRightY = -0.2 + lookX * 0.26
        targetRightZ = 0.12
        targetRightForeX = -0.35
      } else if (mode === "excited") {
        targetRightZ = 0.85 + Math.sin(elapsed * 12) * 0.24
        targetRightForeX = -0.45
      } else if (mode === "laughing") {
        targetRightZ = 0.62 + Math.cos(elapsed * 12) * 0.28
        targetRightX = -0.35
        targetRightForeX = -0.55
      }

      rightArmGroup.rotation.x = THREE.MathUtils.lerp(rightArmGroup.rotation.x, targetRightX, 0.22)
      rightArmGroup.rotation.y = THREE.MathUtils.lerp(rightArmGroup.rotation.y, targetRightY, 0.22)
      rightArmGroup.rotation.z = THREE.MathUtils.lerp(rightArmGroup.rotation.z, targetRightZ, 0.22)
      rightForearmGroup.rotation.x = THREE.MathUtils.lerp(rightForearmGroup.rotation.x, targetRightForeX, 0.22)

      // Firing Burst: Recoil + Slide Blowback + Brass Ejection + Sparks
      const burstAt = shotBurstAtRef.current
      if (burstAt > 0 && burstAt !== lastBurstHandled) {
        lastBurstHandled = burstAt
        rightArmGroup.rotation.x -= 0.42
        slideBlowback = -0.15

        const worldMuzzle = new THREE.Vector3()
        muzzleFlashGroup.getWorldPosition(worldMuzzle)
        muzzlePointLight.position.copy(worldMuzzle)
        muzzlePointLight.intensity = 10
        muzzleFlashGroup.visible = true
        muzzleFlashGroup.scale.setScalar(1.35)
        muzzleFlashGroup.rotation.z = Math.random() * Math.PI

        // Eject brass shell from ejection port
        const portWorld = new THREE.Vector3()
        ejectionPort.getWorldPosition(portWorld)
        shellMesh.position.copy(portWorld)
        shellMesh.visible = true
        shellVel.x = 0.055 + Math.random() * 0.03
        shellVel.y = 0.095
        shellVel.z = -0.02
        shellVel.life = 1

        for (const s of sparks) {
          s.mesh.position.copy(worldMuzzle)
          s.mesh.visible = true
          s.vx = (Math.random() - 0.5) * 0.16
          s.vy = (Math.random() - 0.3) * 0.16
          s.vz = 0.08 + Math.random() * 0.16
          s.life = 1
        }
      }

      // Recover pistol slide blowback
      slideBlowback = THREE.MathUtils.lerp(slideBlowback, 0, 0.25)
      gunSlideGroup.position.z = 0.15 + slideBlowback

      if (muzzlePointLight.intensity > 0.05) {
        muzzlePointLight.intensity *= 0.78
        muzzleFlashGroup.scale.multiplyScalar(0.84)
        if (muzzlePointLight.intensity < 0.25) {
          muzzleFlashGroup.visible = false
        }
      }

      if (shellVel.life > 0) {
        shellMesh.position.x += shellVel.x
        shellMesh.position.y += shellVel.y
        shellMesh.position.z += shellVel.z
        shellMesh.rotation.x += 0.35
        shellMesh.rotation.z += 0.28
        shellVel.y -= 0.007
        shellVel.life -= 0.035
        if (shellVel.life <= 0) {
          shellMesh.visible = false
        }
      }

      for (const s of sparks) {
        if (s.life > 0) {
          s.mesh.position.x += s.vx
          s.mesh.position.y += s.vy
          s.mesh.position.z += s.vz
          s.vy -= 0.005
          s.life -= 0.045
          s.mesh.scale.setScalar(Math.max(s.life, 0.01))
          if (s.life <= 0) {
            s.mesh.visible = false
          }
        }
      }

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost)
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose())
          } else {
            obj.material.dispose()
          }
        }
      })
      renderer.dispose()
    }
  }, [introDone])

  useEffect(() => {
    return () => {
      clearPrankTimers()
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current)
      if (animResetTimerRef.current !== null) window.clearTimeout(animResetTimerRef.current)
      if (chapterSpeakDebounceRef.current !== null) window.clearTimeout(chapterSpeakDebounceRef.current)
      onPrankShake(false)
    }
  }, [clearPrankTimers, onPrankShake])

  const handleCharacterPoke = () => {
    hasInteractedRef.current = true
    characterSfx.unlock()

    if (prankPhase !== "idle") return

    const lines = t.pokeLines
    const idx = Math.floor(Math.random() * lines.length)
    const line = lines[idx] ?? lines[0]
    const modes: SentinelAnim[] = ["wave", "nod", "scan", "excited"]
    const mode = modes[Math.floor(Math.random() * modes.length)]

    characterSfx.playServoChirp(mode === "excited" ? 680 : 540)
    triggerAnim(mode, 1600)
    showBubble(line, 3800, `poke-${idx}`, true)

    const now = Date.now()
    const recent = rapidClicksRef.current.filter((ts) => now - ts < 2200)
    if (recent.length >= 4) {
      triggerGunshotPrank()
    }
  }

  const dockSideClass = isRtl ? "left-2 sm:left-5" : "right-2 sm:right-5"
  const accentEdgeClass = isRtl ? "border-r-2 border-r-[#f4f4f2]" : "border-l-2 border-l-[#f4f4f2]"

  return (
    <>
      {/* ══════════════════════ IMPACT FRACTURE FLASH (GUNSHOT FRAME) ══════════════════════ */}
      {prankPhase === "shot" && (
        <div
          className="pointer-events-none fixed inset-0 z-[10002] flex items-center justify-center bg-red-700/30 backdrop-contrast-150"
          aria-hidden="true"
        >
          <svg viewBox="0 0 800 600" className="h-full w-full opacity-95" preserveAspectRatio="none">
            <g stroke="#f4f4f2" strokeWidth="2.2" fill="none">
              <path d="M400 300 L120 60 M400 300 L40 310 M400 300 L165 555 M400 300 L680 75 M400 300 L760 330 M400 300 L620 560 M240 175 L285 110 M545 205 L625 235" />
            </g>
            <polygon points="400,278 408,295 426,300 408,305 400,322 392,305 374,300 392,295" fill="#ff2938" />
          </svg>
        </div>
      )}

      {/* ══════════════════════ DEATH PRANK OVERLAY (FR3ON MONOLITH THEME) ══════════════════════ */}
      {prankPhase === "death" && (
        <div className="prank-death-overlay glitch-crt" dir={isRtl ? "rtl" : "ltr"} role="alert">
          <div className="mx-4 w-full max-w-xl border border-red-500/80 bg-[#050505]/96 p-7 text-center shadow-[0_0_90px_rgba(255,30,45,0.42)] sm:p-10">
            <div className="mb-4 flex items-center justify-center gap-3 text-red-500">
              <Skull className="h-8 w-8 animate-pulse" />
              <span className="h-px w-8 bg-red-500/50" />
              <Crosshair className="h-6 w-6 animate-spin" />
            </div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-red-400 uppercase">
              {t.prankDeathSub}
            </p>
            <h2
              className="font-display glitch-title mt-3 text-3xl font-extrabold tracking-tight text-[#f4f4f2] uppercase sm:text-5xl"
              data-text={t.prankDeathTitle}
            >
              {t.prankDeathTitle}
            </h2>
            <svg viewBox="0 0 320 44" className="mx-auto mt-6 h-10 w-64 text-red-500">
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                points="0,22 70,22 85,6 98,40 112,22 320,22"
              />
            </svg>
          </div>
        </div>
      )}

      {/* ══════════════════════ JK RESTORE OVERLAY (FR3ON MONOCHROME EDITORIAL) ══════════════════════ */}
      {prankPhase === "jk" && (
        <div className="prank-jk-overlay glitch-crt" dir={isRtl ? "rtl" : "ltr"} role="status">
          <div className="mx-4 w-full max-w-xl border border-white/60 bg-[#050505]/96 p-7 text-center shadow-[0_0_80px_rgba(244,244,242,0.22)] sm:p-10">
            <span className="inline-block bg-[#f4f4f2] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.24em] text-[#050505] uppercase">
              {t.name} {"// "} {t.statusPrank}
            </span>
            <h2
              className="font-display glitch-title mt-4 text-2xl font-extrabold tracking-tight text-[#f4f4f2] uppercase sm:text-4xl"
              data-text={t.prankJk}
            >
              {t.prankJk}
            </h2>
            <div className="mx-auto mt-6 h-[1px] w-44 bg-gradient-to-r from-transparent via-[#f4f4f2] to-transparent" />
          </div>
        </div>
      )}

      {/* ══════════════════════ BORDERLESS FLOATING 3D SENTINEL (NO BOX / NO BG) ══════════════════════ */}
      {introDone && (
        <div
          dir={isRtl ? "rtl" : "ltr"}
          className={`pointer-events-none fixed bottom-1 ${dockSideClass} z-[9960] flex flex-col items-end gap-1 select-none sm:bottom-3`}
        >
          {/* Sleek Monochrome Editorial Speech Bubble */}
          {speechText && (
            <div
              className={`glitch-swap-in max-w-[230px] border bg-[#050505]/92 px-3.5 py-2.5 text-xs leading-relaxed backdrop-blur-md sm:max-w-[275px] sm:text-[13px] ${
                prankPhase === "warn" || prankPhase === "shot"
                  ? "border-red-500/80 text-red-100 shadow-[0_12px_36px_rgba(255,30,45,0.28)]"
                  : `border-white/25 ${accentEdgeClass} text-[#f4f4f2] shadow-[0_14px_38px_rgba(0,0,0,0.85)]`
              }`}
            >
              <div className="mb-1 flex items-center gap-2 font-mono text-[9px] tracking-[0.18em] text-neutral-400 uppercase">
                <span
                  className={`inline-block h-1.5 w-1.5 shrink-0 ${
                    prankPhase === "warn" || prankPhase === "shot"
                      ? "animate-ping bg-red-500"
                      : "bg-[#f4f4f2]"
                  }`}
                />
                <span>
                  {t.name} {"// "}
                  {ANIM_LABELS[locale][animState]}
                </span>
              </div>
              <p className="font-medium tracking-tight">{speechText}</p>
            </div>
          )}

          {/* Direct Borderless Clickable 3D Figure (Zero card background, zero wires) */}
          <button
            type="button"
            onClick={handleCharacterPoke}
            aria-label={t.tapHint}
            className="pointer-events-auto block cursor-pointer border-0 bg-transparent p-0 focus:outline-none"
          >
            {webglFailed ? (
              <div className="flex h-[175px] w-[140px] items-center justify-center sm:h-[220px] sm:w-[175px]">
                <Crosshair className="h-9 w-9 text-[#f4f4f2]/85" />
              </div>
            ) : (
              <div
                ref={mountRef}
                className="h-[195px] w-[150px] bg-transparent sm:h-[260px] sm:w-[195px]"
              />
            )}
          </button>
        </div>
      )}
    </>
  )
}
