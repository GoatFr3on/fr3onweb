"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { ChevronDown, ChevronUp, Crosshair, Skull, Volume2, VolumeX } from "lucide-react"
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
  const rapidClicksRef = useRef<number[]>([])
  const bubbleTimerRef = useRef<number | null>(null)
  const prankTimersRef = useRef<number[]>([])
  const animResetTimerRef = useRef<number | null>(null)

  const [webglFailed, setWebglFailed] = useState(false)
  const [voiceMuted, setVoiceMuted] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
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

  const showBubble = useCallback((text: string, duration = 4200, speakOut = true) => {
    setSpeechText(text)
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current)
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setSpeechText(null)
    }, duration)
    if (speakOut && hasInteractedRef.current && !voiceMuted) {
      characterSfx.speak(text, localeRef.current)
    }
  }, [voiceMuted])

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

    // Phase 1: Warn + draw pistol
    setIsMinimized(false)
    setPrankPhase("warn")
    prankPhaseRef.current = "warn"
    animRef.current = "aiming"
    setAnimState("aiming")
    characterSfx.playCockGun()
    showBubble(tRef.current.prankWarn, 2400, true)

    // Phase 2: Fire weapon + muzzle flash + screen shake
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
      }, 360)
      prankTimersRef.current.push(shakeOffId)
    }, 1350)

    // Phase 3: Fake death screen ("لقد قتلتك!" / "I killed you!")
    const deathId = window.setTimeout(() => {
      setPrankPhase("death")
      prankPhaseRef.current = "death"
      characterSfx.playFlatline()
      showBubble(tRef.current.prankShot, 2800, true)
    }, 1820)

    // Phase 4: "Just kidding!" reveal + laughing sentinel
    const jkId = window.setTimeout(() => {
      setPrankPhase("jk")
      prankPhaseRef.current = "jk"
      animRef.current = "laughing"
      setAnimState("laughing")
      characterSfx.playPrankRewind()
      showBubble(tRef.current.prankJk, 3400, true)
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
    }, 7400)

    prankTimersRef.current.push(shotId, deathId, jkId, restoreId)
  }, [clearPrankTimers, onPrankShake, showBubble])

  // Global pointer / touch / scroll / rapid-click watcher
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
      if (prankPhaseRef.current === "idle" && Math.abs(dy) > 26 && animRef.current === "idle") {
        animRef.current = "scan"
        setAnimState("scan")
        if (animResetTimerRef.current !== null) window.clearTimeout(animResetTimerRef.current)
        animResetTimerRef.current = window.setTimeout(() => {
          if (prankPhaseRef.current === "idle") {
            animRef.current = "idle"
            setAnimState("idle")
          }
        }, 900)
      }
    }

    const onGlobalPointerDown = (e: PointerEvent) => {
      hasInteractedRef.current = true
      characterSfx.unlock()
      updateLookFromClient(e.clientX, e.clientY)

      if (!introDone || prankPhaseRef.current !== "idle") return
      const target = e.target as HTMLElement | null
      if (target?.closest("[data-guardian-control]")) return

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
    window.addEventListener("pointerdown", onGlobalPointerDown, { passive: true })

    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointerdown", onGlobalPointerDown)
    }
  }, [introDone, triggerGunshotPrank])

  // Initial welcome greeting when intro finishes
  useEffect(() => {
    if (!introDone) return
    const timer = window.setTimeout(() => {
      const list = tRef.current.greetings
      const line = list[Math.floor(Math.random() * list.length)] ?? list[0]
      triggerAnim("wave", 1900)
      showBubble(line, 4400, false)
    }, 650)
    return () => window.clearTimeout(timer)
  }, [introDone, showBubble, triggerAnim])

  // React to locale switch immediately with fresh localized line
  useEffect(() => {
    if (!introDone) return
    if (prankPhaseRef.current !== "idle") return
    const list = t.greetings
    const line = list[0]
    triggerAnim("nod", 1300)
    showBubble(line, 3600, hasInteractedRef.current && !voiceMuted)
  }, [locale]) // eslint-disable-line react-hooks/exhaustive-deps

  // React to active scroll chapter changes
  useEffect(() => {
    if (!introDone) return
    if (activeChapter === lastChapterRef.current) return
    lastChapterRef.current = activeChapter
    if (prankPhaseRef.current !== "idle") return

    const notes = tRef.current.scrollNotes
    const line = notes[Math.floor(Math.random() * notes.length)]
    triggerAnim("excited", 1300)
    if (Math.random() > 0.35) {
      characterSfx.playServoChirp(Math.random() > 0.5 ? 1.1 : 0.9)
      showBubble(line, 3600, false)
    }
  }, [activeChapter, introDone, showBubble, triggerAnim])

  // Periodic playful idle banter
  useEffect(() => {
    if (!introDone) return
    const interval = window.setInterval(() => {
      if (prankPhaseRef.current !== "idle") return
      if (document.hidden) return
      const jokes = tRef.current.idleJokes
      const line = jokes[Math.floor(Math.random() * jokes.length)]
      const modes: SentinelAnim[] = ["wave", "scan", "nod", "excited"]
      const mode = modes[Math.floor(Math.random() * modes.length)]
      triggerAnim(mode, 1800)
      characterSfx.playServoChirp(1)
      showBubble(line, 4600, hasInteractedRef.current && !voiceMuted)
    }, 26000)
    return () => window.clearInterval(interval)
  }, [introDone, showBubble, triggerAnim, voiceMuted])

  // Three.js WebGL 3D Cyber-Sentinel Scene
  useEffect(() => {
    const container = mountRef.current
    if (!container || isMinimized) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" })
    } catch {
      setWebglFailed(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    const initW = Math.max(container.clientWidth, 160)
    const initH = Math.max(container.clientHeight, 180)
    renderer.setSize(initW, initH)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.innerHTML = ""
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 30)
    camera.position.set(0, 0.45, 3.6)

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.85)
    scene.add(ambient)
    const keyLight = new THREE.DirectionalLight(0xf4f4f2, 2.2)
    keyLight.position.set(2.5, 4, 3.5)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0xff2a3c, 1.5)
    rimLight.position.set(-3, 1.5, -2.5)
    scene.add(rimLight)
    const muzzlePointLight = new THREE.PointLight(0xff3844, 0, 7)
    scene.add(muzzlePointLight)

    // Materials
    const armorDark = new THREE.MeshStandardMaterial({
      color: 0x121318,
      metalness: 0.72,
      roughness: 0.28,
    })
    const armorPlate = new THREE.MeshStandardMaterial({
      color: 0x262934,
      metalness: 0.8,
      roughness: 0.22,
    })
    const trimWhite = new THREE.MeshStandardMaterial({
      color: 0xeaeae6,
      metalness: 0.55,
      roughness: 0.25,
    })
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xf4f4f2,
      emissive: 0xffffff,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      metalness: 0.9,
      roughness: 0.1,
    })
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf4f4f2,
      emissiveIntensity: 2.2,
    })
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    })
    const crimsonGunMat = new THREE.MeshStandardMaterial({
      color: 0xff2b3a,
      emissive: 0xff1f2d,
      emissiveIntensity: 1.8,
    })
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xffc864,
      transparent: true,
      opacity: 0.95,
    })

    // Sentinel Hierarchy
    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // Angular floating holographic diamond frame (no circles)
    const outerDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(1.22, 0), wireMat)
    outerDiamond.position.set(0, 0.35, -0.5)
    rootGroup.add(outerDiamond)

    const torsoGroup = new THREE.Group()
    torsoGroup.position.set(0, 0.1, 0)
    rootGroup.add(torsoGroup)

    // Chest armor + shoulders
    const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.44), armorDark)
    torsoGroup.add(torsoMesh)

    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.48, 0.48), armorPlate)
    chestPlate.position.set(0, 0.1, 0.02)
    torsoGroup.add(chestPlate)

    const corePrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), coreMat)
    corePrism.position.set(0, 0.12, 0.27)
    torsoGroup.add(corePrism)

    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.38), trimWhite)
    collar.position.set(0, 0.46, 0)
    torsoGroup.add(collar)

    const leftPauldron = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.42), trimWhite)
    leftPauldron.position.set(-0.5, 0.34, 0)
    leftPauldron.rotation.z = 0.24
    torsoGroup.add(leftPauldron)

    const rightPauldron = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.42), trimWhite)
    rightPauldron.position.set(0.5, 0.34, 0)
    rightPauldron.rotation.z = -0.24
    torsoGroup.add(rightPauldron)

    // Articulated Head + Tracking Visor
    const headGroup = new THREE.Group()
    headGroup.position.set(0, 0.82, 0.03)
    torsoGroup.add(headGroup)

    const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.52, 0.56), armorPlate)
    headGroup.add(helmet)

    const helmetCrest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.6), trimWhite)
    helmetCrest.position.set(0, 0.28, -0.02)
    headGroup.add(helmetCrest)

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.08), visorMat)
    visor.position.set(0, 0.02, 0.27)
    headGroup.add(visor)

    const eyeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.04), eyeMat)
    eyeLeft.position.set(-0.12, 0.03, 0.31)
    headGroup.add(eyeLeft)

    const eyeRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.04), eyeMat)
    eyeRight.position.set(0.12, 0.03, 0.31)
    headGroup.add(eyeRight)

    const antennaL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.05), trimWhite)
    antennaL.position.set(-0.32, 0.18, -0.05)
    antennaL.rotation.z = 0.12
    headGroup.add(antennaL)

    const antennaR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.05), trimWhite)
    antennaR.position.set(0.32, 0.18, -0.05)
    antennaR.rotation.z = -0.12
    headGroup.add(antennaR)

    // Left Arm (for waves & gestures)
    const leftArmGroup = new THREE.Group()
    leftArmGroup.position.set(-0.52, 0.26, 0)
    torsoGroup.add(leftArmGroup)

    const leftUpperArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.2), armorDark)
    leftUpperArm.position.set(0, -0.22, 0)
    leftArmGroup.add(leftUpperArm)

    const leftGauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.24), armorPlate)
    leftGauntlet.position.set(0, -0.56, 0.04)
    leftArmGroup.add(leftGauntlet)

    // Right Arm + Drawable 3D Tactical Pistol
    const rightArmGroup = new THREE.Group()
    rightArmGroup.position.set(0.52, 0.26, 0)
    torsoGroup.add(rightArmGroup)

    const rightUpperArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.2), armorDark)
    rightUpperArm.position.set(0, -0.22, 0)
    rightArmGroup.add(rightUpperArm)

    const rightGauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.24), armorPlate)
    rightGauntlet.position.set(0, -0.56, 0.04)
    rightArmGroup.add(rightGauntlet)

    // 3D Tactical Pistol attached to right gauntlet
    const pistolGroup = new THREE.Group()
    pistolGroup.position.set(0, -0.74, 0.28)
    pistolGroup.rotation.x = Math.PI / 2
    pistolGroup.visible = false
    rightArmGroup.add(pistolGroup)

    const gunSlide = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.56), armorPlate)
    gunSlide.position.set(0, 0.1, 0.15)
    pistolGroup.add(gunSlide)

    const gunRail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.035, 0.46), crimsonGunMat)
    gunRail.position.set(0, 0.04, 0.14)
    pistolGroup.add(gunRail)

    const gunGrip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.12), armorDark)
    gunGrip.position.set(0, -0.05, -0.02)
    gunGrip.rotation.x = 0.24
    pistolGroup.add(gunGrip)

    const muzzleFlashMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), flashMat)
    muzzleFlashMesh.position.set(0, 0.1, 0.52)
    muzzleFlashMesh.visible = false
    pistolGroup.add(muzzleFlashMesh)

    // Crimson laser sight beam forward from gun barrel
    const laserGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.1, 0.44),
      new THREE.Vector3(0, 0.1, 5.2),
    ])
    const laserMat = new THREE.LineBasicMaterial({
      color: 0xff2938,
      transparent: true,
      opacity: 0.78,
    })
    const laserLine = new THREE.Line(laserGeo, laserMat)
    pistolGroup.add(laserLine)

    // Muzzle burst sparks
    const sparks: BulletSpark[] = []
    const sparkGeo = new THREE.OctahedronGeometry(0.05, 0)
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(sparkGeo, flashMat)
      m.visible = false
      scene.add(m)
      sparks.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0 })
    }

    const handleResize = () => {
      if (!container) return
      const w = Math.max(container.clientWidth, 140)
      const h = Math.max(container.clientHeight, 160)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    const observer = new ResizeObserver(handleResize)
    observer.observe(container)

    let rafId = 0
    let lastBurstHandled = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      const mode = animRef.current
      const prank = prankPhaseRef.current
      const lookX = lookTargetRef.current.x
      const lookY = lookTargetRef.current.y
      const scrollImpulse = scrollPulseRef.current
      scrollPulseRef.current *= 0.88

      // Subtle floating hover + scroll tilt
      rootGroup.position.y = Math.sin(elapsed * 2.1) * 0.065 + (mode === "excited" ? Math.abs(Math.sin(elapsed * 10)) * 0.11 : 0)
      outerDiamond.rotation.y = elapsed * (prank === "warn" || prank === "shot" ? 2.4 : 0.65)
      outerDiamond.rotation.x = Math.sin(elapsed * 0.9) * 0.4

      // Head + Torso continuous mouse/touch/scroll tracking
      let targetHeadYaw = lookX * 0.56
      let targetHeadPitch = -lookY * 0.34 + scrollImpulse * 0.3
      const targetTorsoYaw = lookX * 0.24

      if (mode === "scan") {
        targetHeadYaw = Math.sin(elapsed * 5.2) * 0.6
      } else if (mode === "nod") {
        targetHeadPitch += Math.sin(elapsed * 8.5) * 0.24
      } else if (mode === "laughing") {
        targetHeadPitch = -0.32 + Math.sin(elapsed * 16) * 0.14
        targetHeadYaw = Math.sin(elapsed * 6) * 0.22
        rootGroup.position.y += Math.abs(Math.sin(elapsed * 14)) * 0.08
      } else if (mode === "aiming" || mode === "shooting") {
        targetHeadYaw = lookX * 0.28
        targetHeadPitch = -lookY * 0.2
      }

      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetHeadYaw, 0.14)
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetHeadPitch, 0.14)
      torsoGroup.rotation.y = THREE.MathUtils.lerp(torsoGroup.rotation.y, targetTorsoYaw, 0.08)

      // Expressive digital eyes & core glow colors
      if (prank === "warn" || prank === "shot" || prank === "death") {
        eyeMat.color.setHex(0xff2938)
        eyeMat.emissive.setHex(0xff1e2d)
        coreMat.color.setHex(0xff2938)
        coreMat.emissive.setHex(0xff1e2d)
        eyeLeft.scale.y = 0.62
        eyeRight.scale.y = 0.62
        eyeLeft.rotation.z = -0.22
        eyeRight.rotation.z = 0.22
        wireMat.color.setHex(0xff2938)
        wireMat.opacity = 0.42
      } else if (prank === "jk" || mode === "laughing") {
        eyeMat.color.setHex(0x67e8f9)
        eyeMat.emissive.setHex(0x22d3ee)
        coreMat.color.setHex(0x67e8f9)
        coreMat.emissive.setHex(0x22d3ee)
        eyeLeft.scale.y = 0.55
        eyeRight.scale.y = 0.55
        eyeLeft.rotation.z = 0.35
        eyeRight.rotation.z = -0.35
        wireMat.color.setHex(0xf4f4f2)
        wireMat.opacity = 0.26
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
        wireMat.color.setHex(0xffffff)
        wireMat.opacity = 0.16
      }

      corePrism.rotation.y = elapsed * 1.9
      corePrism.rotation.x = elapsed * 1.2

      // Left arm choreography
      let targetLeftZ = -0.14 + Math.sin(elapsed * 2) * 0.05
      let targetLeftX = 0
      if (mode === "wave") {
        targetLeftZ = -2.35 + Math.sin(elapsed * 9) * 0.42
        targetLeftX = 0.25
      } else if (mode === "excited" || mode === "laughing") {
        targetLeftZ = -0.95 + Math.sin(elapsed * 12) * 0.25
      } else if (mode === "aiming" || mode === "shooting") {
        targetLeftZ = -0.42
        targetLeftX = 0.3
      }
      leftArmGroup.rotation.z = THREE.MathUtils.lerp(leftArmGroup.rotation.z, targetLeftZ, 0.15)
      leftArmGroup.rotation.x = THREE.MathUtils.lerp(leftArmGroup.rotation.x, targetLeftX, 0.15)

      // Right arm & 3D Pistol aiming / firing
      const showPistol = mode === "aiming" || mode === "shooting" || prank === "warn" || prank === "shot"
      pistolGroup.visible = showPistol

      let targetRightX = Math.sin(elapsed * 1.8) * 0.06
      let targetRightZ = 0.14 + Math.sin(elapsed * 2) * 0.05
      let targetRightY = 0

      if (showPistol) {
        // Point directly toward camera / visitor cursor
        targetRightX = -Math.PI / 2 - lookY * 0.25
        targetRightY = lookX * 0.35
        targetRightZ = 0.08
      } else if (mode === "excited") {
        targetRightZ = 0.9 + Math.sin(elapsed * 12) * 0.25
      } else if (mode === "laughing") {
        targetRightZ = 0.65 + Math.cos(elapsed * 12) * 0.3
        targetRightX = -0.4
      }

      rightArmGroup.rotation.x = THREE.MathUtils.lerp(rightArmGroup.rotation.x, targetRightX, 0.2)
      rightArmGroup.rotation.y = THREE.MathUtils.lerp(rightArmGroup.rotation.y, targetRightY, 0.2)
      rightArmGroup.rotation.z = THREE.MathUtils.lerp(rightArmGroup.rotation.z, targetRightZ, 0.2)

      // Spawn spark burst on newly triggered shot
      const burstAt = shotBurstAtRef.current
      if (burstAt > 0 && burstAt !== lastBurstHandled) {
        lastBurstHandled = burstAt
        rightArmGroup.rotation.x -= 0.55 // recoil kick
        const worldMuzzle = new THREE.Vector3()
        muzzleFlashMesh.getWorldPosition(worldMuzzle)
        muzzlePointLight.position.copy(worldMuzzle)
        muzzlePointLight.intensity = 9
        muzzleFlashMesh.visible = true
        muzzleFlashMesh.scale.set(1.6, 1.6, 1.6)
        for (const s of sparks) {
          s.mesh.position.copy(worldMuzzle)
          s.mesh.visible = true
          s.vx = (Math.random() - 0.5) * 0.16
          s.vy = (Math.random() - 0.3) * 0.16
          s.vz = 0.08 + Math.random() * 0.16
          s.life = 1
        }
      }

      // Fade muzzle flash and update sparks
      if (muzzlePointLight.intensity > 0.05) {
        muzzlePointLight.intensity *= 0.8
        muzzleFlashMesh.scale.multiplyScalar(0.84)
        if (muzzlePointLight.intensity < 0.2) {
          muzzleFlashMesh.visible = false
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
      renderer.dispose()
    }
  }, [isMinimized])

  useEffect(() => {
    return () => {
      clearPrankTimers()
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current)
      if (animResetTimerRef.current !== null) window.clearTimeout(animResetTimerRef.current)
      onPrankShake(false)
    }
  }, [clearPrankTimers, onPrankShake])

  const handleCharacterPoke = () => {
    hasInteractedRef.current = true
    characterSfx.unlock()

    if (prankPhase !== "idle") return

    const lines = t.pokeLines
    const line = lines[Math.floor(Math.random() * lines.length)]
    const modes: SentinelAnim[] = ["wave", "nod", "scan", "excited"]
    const mode = modes[Math.floor(Math.random() * modes.length)]

    characterSfx.playServoChirp(mode === "excited" ? 1.25 : 0.95)
    triggerAnim(mode, 1600)
    showBubble(line, 3800, !voiceMuted)

    const now = Date.now()
    const recent = rapidClicksRef.current.filter((ts) => now - ts < 2200)
    if (recent.length >= 4) {
      triggerGunshotPrank()
    }
  }

  const toggleVoice = () => {
    hasInteractedRef.current = true
    characterSfx.unlock()
    const nextMuted = !voiceMuted
    setVoiceMuted(nextMuted)
    characterSfx.voiceEnabled = !nextMuted
    if (!nextMuted) {
      characterSfx.playServoChirp(1.15)
    }
  }

  const dockSideClass = isRtl ? "left-3 sm:left-5" : "right-3 sm:right-5"
  const statusLabel =
    prankPhase === "warn" || prankPhase === "shot"
      ? t.statusAiming
      : prankPhase === "death" || prankPhase === "jk"
        ? t.statusPrank
        : t.statusWatching

  return (
    <>
      {/* ══════════════════════ FULL-SCREEN MUZZLE FLASH & DEATH PRANK OVERLAYS ══════════════════════ */}
      {prankPhase === "shot" && (
        <div
          className="pointer-events-none fixed inset-0 z-[10002] flex items-center justify-center bg-red-600/35 backdrop-brightness-150"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 800 600"
            className="h-full w-full opacity-90"
            preserveAspectRatio="none"
          >
            <g stroke="#ffffff" strokeWidth="2.5" fill="none">
              <path d="M400 300 L140 80 M400 300 L70 320 M400 300 L180 540 M400 300 L660 90 M400 300 L730 340 M400 300 L600 540 M250 185 L290 120 M540 210 L615 240" />
            </g>
            <polygon points="400,260 416,292 448,300 416,308 400,340 384,308 352,300 384,292" fill="#fff59d" />
          </svg>
        </div>
      )}

      {prankPhase === "death" && (
        <div
          className="prank-death-overlay"
          dir={isRtl ? "rtl" : "ltr"}
          role="alert"
        >
          <div className="mx-4 max-w-xl border border-red-500/70 bg-black/95 p-6 text-center shadow-[0_0_90px_rgba(255,30,45,0.45)] sm:p-10">
            <div className="mb-4 flex items-center justify-center gap-3 text-red-500">
              <Skull className="h-9 w-9 animate-pulse" />
              <Crosshair className="h-7 w-7 animate-spin" />
            </div>
            <p className="font-mono text-[11px] tracking-[0.28em] text-red-400 uppercase">
              {t.prankDeathTitle}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {t.prankShot}
            </h2>
            <p className="mt-3 text-sm text-neutral-300 sm:text-base">
              {t.prankDeathSub}
            </p>
            {/* ECG flatline */}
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

      {prankPhase === "jk" && (
        <div
          className="prank-jk-overlay"
          dir={isRtl ? "rtl" : "ltr"}
          role="status"
        >
          <div className="mx-4 max-w-xl border border-cyan-400/70 bg-[#05080d]/95 p-6 text-center shadow-[0_0_90px_rgba(34,211,238,0.35)] sm:p-10">
            <p className="font-mono text-[11px] tracking-[0.26em] text-cyan-300 uppercase">
              {t.name} {"// JK.EXE"}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {t.prankJk}
            </h2>
            <div className="mx-auto mt-5 h-[2px] w-40 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
          </div>
        </div>
      )}

      {/* ══════════════════════ INTERACTIVE 3D SENTINEL WIDGET DOCK ══════════════════════ */}
      {introDone && (
        <div
          dir={isRtl ? "rtl" : "ltr"}
          className={`fixed bottom-3 ${dockSideClass} z-[9960] flex flex-col items-end gap-2 sm:bottom-5`}
        >
          {/* Speech Bubble */}
          {speechText && !isMinimized && (
            <div
              className={`max-w-[235px] border bg-[#07080c]/92 px-3.5 py-2.5 text-xs leading-relaxed backdrop-blur-md transition-all sm:max-w-[270px] sm:text-[13px] ${
                prankPhase === "warn" || prankPhase === "shot"
                  ? "border-red-500/80 text-red-200 shadow-[0_0_24px_rgba(255,30,45,0.35)]"
                  : prankPhase === "jk"
                    ? "border-cyan-400/80 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.28)]"
                    : "border-white/25 text-neutral-100 shadow-[0_12px_32px_rgba(0,0,0,0.75)]"
              }`}
            >
              <p className="mb-1 font-mono text-[9px] tracking-[0.2em] text-neutral-400 uppercase">
                {t.name} {"// "}
                {ANIM_LABELS[locale][animState]}
              </p>
              <p>{speechText}</p>
            </div>
          )}

          {/* 3D Sentinel Frame (angular, non-circular) */}
          <div
            className={`border bg-[#06070a]/85 backdrop-blur-md transition-all duration-300 ${
              prankPhase === "warn" || prankPhase === "shot"
                ? "border-red-500/80 shadow-[0_0_30px_rgba(255,30,45,0.32)]"
                : "border-white/20 shadow-[0_14px_40px_rgba(0,0,0,0.8)]"
            } ${isMinimized ? "w-auto" : "w-[164px] sm:w-[208px]"}`}
          >
            {/* Header Controls */}
            <div className="flex items-center justify-between gap-2 border-b border-white/15 px-2.5 py-1.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className={`inline-block h-2 w-2 shrink-0 ${
                    prankPhase === "warn" || prankPhase === "shot"
                      ? "animate-ping bg-red-500"
                      : prankPhase === "jk"
                        ? "bg-cyan-400"
                        : "bg-emerald-400"
                  }`}
                />
                <span className="truncate font-mono text-[9px] tracking-[0.14em] text-neutral-300 uppercase">
                  {statusLabel}
                </span>
              </div>

              <div className="flex items-center gap-1" data-guardian-control="true">
                <button
                  type="button"
                  onClick={toggleVoice}
                  title={voiceMuted ? t.voiceOff : t.voiceOn}
                  aria-label={voiceMuted ? t.voiceOff : t.voiceOn}
                  className="border border-white/15 p-1 text-neutral-300 transition hover:border-white/50 hover:text-white"
                >
                  {voiceMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsMinimized((prev) => !prev)}
                  aria-label={isMinimized ? "Expand 3D guardian" : "Minimize 3D guardian"}
                  className="border border-white/15 p-1 text-neutral-300 transition hover:border-white/50 hover:text-white"
                >
                  {isMinimized ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </button>
              </div>
            </div>

            {/* 3D Canvas Viewport */}
            {!isMinimized && (
              <div className="relative">
                {/* Corner HUD brackets (sharp geometry, zero circles) */}
                <span className="pointer-events-none absolute top-1.5 left-1.5 z-10 h-2.5 w-2.5 border-t border-l border-white/40" />
                <span className="pointer-events-none absolute top-1.5 right-1.5 z-10 h-2.5 w-2.5 border-t border-r border-white/40" />
                <span className="pointer-events-none absolute bottom-6 left-1.5 z-10 h-2.5 w-2.5 border-b border-l border-white/40" />
                <span className="pointer-events-none absolute right-1.5 bottom-6 z-10 h-2.5 w-2.5 border-r border-b border-white/40" />

                <button
                  type="button"
                  onClick={handleCharacterPoke}
                  aria-label={t.tapHint}
                  className="block w-full cursor-pointer focus:outline-none"
                >
                  {webglFailed ? (
                    <div className="flex h-[170px] w-full flex-col items-center justify-center gap-2 bg-[#0a0b10] sm:h-[210px]">
                      <Crosshair className="h-8 w-8 text-white/80" />
                      <span className="font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                        {t.name}
                      </span>
                    </div>
                  ) : (
                    <div
                      ref={mountRef}
                      className="h-[170px] w-full sm:h-[210px]"
                    />
                  )}
                </button>

                <div className="border-t border-white/10 px-2 py-1 text-center font-mono text-[8.5px] tracking-[0.12em] text-neutral-400 uppercase sm:text-[9px]">
                  {t.tapHint}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
