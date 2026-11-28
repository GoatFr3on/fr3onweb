"use client"

import { useEffect, useRef, useState } from "react"
import { X, ExternalLink, Github, MessageSquare, MapPin, Flame, Code2, Globe, Database, Terminal, Eye } from "lucide-react"
import { FR3ON_IDENTITY, VERIFIED_PROJECTS, TECH_CATEGORIES } from "@/lib/portfolio-data"

interface SectionModalProps {
  section: string | null
  onClose: () => void
}

const SECTION_TITLES: Record<string, { title: string; subtitle: string; banner: string; caption: string }> = {
  palace: { title: "THE PALACE", subtitle: "Who is Fr3on?", banner: "/images/empire/kriol-nebula.webp", caption: "The Palace of FR3ON" },
  kingdoms: { title: "THE KINGDOMS", subtitle: "My Projects", banner: "/images/empire/alza-bot-banner.webp", caption: "Realms of Creation" },
  archives: { title: "THE ARCHIVES", subtitle: "Skills & Experience", banner: "/images/empire/kriol-nebula.webp", caption: "The Archives of Knowledge" },
  oracle: { title: "THE ORACLE", subtitle: "Fr3on profile console", banner: "/images/empire/kriol-nebula.webp", caption: "Consult the Oracle" },
  zavero: { title: "ZAVERO STUDIO", subtitle: "Our Studio", banner: "/images/empire/zavero-studio-banner.webp", caption: "Zavero Studio" },
}

const CAT_ICON: Record<string, typeof Code2> = {
  languages: Code2,
  frontend: Globe,
  backend: Database,
  "database-tools": Terminal,
}

export function SectionModal({ section, onClose }: SectionModalProps) {
  // Keep the panel mounted long enough to play its exit choreography
  const [rendered, setRendered] = useState<string | null>(null)
  const [closing, setClosing] = useState(false)
  const renderedRef = useRef<string | null>(null)

  useEffect(() => {
    if (section) {
      renderedRef.current = section
      setRendered(section)
      setClosing(false)
      return
    }
    if (!renderedRef.current) return
    setClosing(true)
    const t = window.setTimeout(() => {
      renderedRef.current = null
      setRendered(null)
      setClosing(false)
    }, 400)
    return () => window.clearTimeout(t)
  }, [section])

  // Close on Escape + lock the page while the panel is present
  useEffect(() => {
    if (!rendered) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [rendered, onClose])

  if (!rendered) return null
  const meta = SECTION_TITLES[rendered] ?? {
    title: "THE EMPIRE",
    subtitle: "Welcome",
    banner: "/images/empire/kriol-nebula.webp",
    caption: "The Eternal Empire",
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8">
      {/* Backdrop — blooms open as a portal, fades out on exit */}
      <div
        className={`absolute inset-0 bg-[#070510]/88 backdrop-blur-md ${
          closing ? "anim-overlay-exit" : "anim-overlay-enter-lux"
        }`}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={`relative z-10 max-h-[88vh] w-full max-w-4xl overflow-y-auto border border-[#d9a04f]/40 bg-gradient-to-b from-[#0d0820]/95 to-[#070510]/95 shadow-[0_30px_80px_rgba(124,58,237,0.25)] ${
          closing ? "anim-modal-exit" : "anim-modal-enter-lux"
        }`}
      >
        {/* Glow frame */}
        <div className="pointer-events-none absolute inset-0 border border-[#d9a04f]/20" />
        <span className="anim-frame-draw absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-[#ffdfa1]" />
        <span className="anim-frame-draw absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-[#ffdfa1]" style={{ animationDelay: "0.08s" }} />
        <span className="anim-frame-draw absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#ffdfa1]" style={{ animationDelay: "0.16s" }} />
        <span className="anim-frame-draw absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#ffdfa1]" style={{ animationDelay: "0.24s" }} />

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#d9a04f]/25 bg-[#0d0820]/90 px-6 py-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <span className="section-modal-seal font-serif text-[10px] font-bold tracking-[0.4em] text-[#d9a04f] uppercase">
              ◆
            </span>
            <div>
              <h2 className="font-serif text-xl font-black tracking-[0.25em] text-[#F4ECD9] uppercase sm:text-2xl">
                {meta.title}
              </h2>
              <p className="font-mono text-[10px] tracking-[0.3em] text-[#d9a04f]/80 uppercase">
                {meta.subtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="section-modal-close flex h-9 w-9 items-center justify-center border border-[#d9a04f]/40 text-[#ffdfa1] transition-all hover:border-[#d9a04f] hover:bg-[#d9a04f]/15 hover:text-[#F4ECD9]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div key={rendered} className={`section-modal-body ${closing ? "is-closing" : ""}`}>
          {/* Cinematic chapter banner */}
          <figure className="realm-banner">
            <img src={meta.banner} alt="" aria-hidden="true" />
            <figcaption>{meta.caption}</figcaption>
          </figure>
          <div className="px-6 py-6 sm:px-8 sm:py-8">
          {rendered === "palace" && <PalaceContent />}
          {rendered === "kingdoms" && <KingdomsContent />}
          {rendered === "archives" && <ArchivesContent />}
          {rendered === "oracle" && <OracleContent />}
          {rendered === "zavero" && <ZaveroContent />}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ────────────────── Palace / About ────────────────── */
function PalaceContent() {
  return (
    <div className="grid gap-6 md:grid-cols-5 realm-stagger">
      <div className="realm-card md:col-span-3 space-y-4 text-sm font-light leading-relaxed text-[#D2C2A0]/90">
        {FR3ON_IDENTITY.bioParagraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <blockquote className="border-l-2 border-[#d9a04f]/60 pl-4">
          <p className="font-serif text-base font-semibold tracking-[0.1em] text-[#F4ECD9] uppercase">
            &ldquo;{FR3ON_IDENTITY.motto}&rdquo;
          </p>
        </blockquote>
        <div className="flex flex-wrap gap-2 pt-2">
          <span className="flex items-center gap-1.5 border border-[#d9a04f]/30 bg-[#70408e]/10 px-3 py-1.5 text-[11px] text-[#F4ECD9]">
            <MapPin className="h-3 w-3 text-[#d9a04f]" /> {FR3ON_IDENTITY.location}
          </span>
          <span className="flex items-center gap-1.5 border border-[#d9a04f]/30 bg-[#70408e]/10 px-3 py-1.5 text-[11px] text-[#F4ECD9]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {FR3ON_IDENTITY.status}
          </span>
          <span className="flex items-center gap-1.5 border border-[#d9a04f]/30 bg-[#70408e]/10 px-3 py-1.5 text-[11px] text-[#F4ECD9]">
            <Flame className="h-3 w-3 text-[#d9a04f]" /> Focus: {FR3ON_IDENTITY.focus}
          </span>
        </div>
      </div>
      <div className="realm-card md:col-span-2 flex flex-col items-center border border-[#d9a04f]/25 bg-[#0d0820]/60 p-5 text-center">
        <div className="relative mb-4">
          <div className="absolute -inset-2 border border-[#d9a04f]/25" />
          <div className="relative h-32 w-32 overflow-hidden border border-[#d9a04f]/40 bg-[#17150F]">
            <img
              src={FR3ON_IDENTITY.avatar}
              alt={FR3ON_IDENTITY.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                ;(e.target as HTMLImageElement).style.display = "none"
              }}
            />
          </div>
        </div>
        <h3 className="font-serif text-lg font-black tracking-[0.2em] text-[#F4ECD9] uppercase">
          Architect of Eternity
        </h3>
        <p className="mt-1 font-serif text-[9px] tracking-[0.3em] text-[#d9a04f] uppercase">
          Founder · Developer · Creator
        </p>
        <ul className="mt-4 w-full space-y-1.5 font-mono text-[10px] tracking-wider realm-stagger-list">
          {FR3ON_IDENTITY.typingLines.map((line, i) => (
            <li key={i} className="realm-list-item flex items-center justify-between gap-2 border-b border-[#d9a04f]/10 pb-1.5 text-[#D2C2A0]/80">
              <span className="text-[#d9a04f]">›</span>
              <span className="text-right">{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/* ────────────────── Kingdoms / Projects ────────────────── */
function KingdomsContent() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 realm-stagger">
      {VERIFIED_PROJECTS.map((proj) => (
        <article
          key={proj.id}
          className="realm-card group border border-[#d9a04f]/25 bg-[#0d0820]/60 transition-colors hover:border-[#d9a04f]/60"
        >
          <div className="relative aspect-[16/9] overflow-hidden border-b border-[#d9a04f]/20 bg-[#17150F]">
            {proj.previewImage ? (
              <img
                src={proj.previewImage}
                alt={proj.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Eye className="h-8 w-8 text-[#d9a04f]/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#070510] to-transparent" />
            <span className="absolute left-3 top-3 border border-[#d9a04f]/50 bg-[#070510]/80 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-[#ffe4e8] uppercase backdrop-blur-md">
              {proj.category}
            </span>
          </div>
          <div className="p-4">
            <h3 className="font-serif text-base font-black tracking-[0.15em] text-[#F4ECD9] uppercase">
              {proj.title}
            </h3>
            <p className="mt-0.5 font-serif text-[9px] font-bold tracking-[0.2em] text-[#d9a04f] uppercase">
              {proj.subtitle}
            </p>
            <p className="mt-2 text-[12px] font-light leading-relaxed text-[#D2C2A0]/80">
              {proj.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {proj.tags.map((tag) => (
                <span
                  key={tag}
                  className="realm-tag border border-[#d9a04f]/20 bg-[#70408e]/10 px-2 py-0.5 font-mono text-[8px] tracking-[0.1em] text-[#ffe4e8]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#d9a04f]/15 pt-4">
              {proj.websiteUrl && (
                <a
                  href={proj.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 border border-[#d9a04f] bg-[#d9a04f] px-3 py-1.5 font-serif text-[9px] font-bold tracking-[0.18em] text-[#0d0820] uppercase transition-all hover:bg-[#ffdfa1]"
                >
                  Visit <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {proj.supportServerUrl && (
                <a
                  href={proj.supportServerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 border border-[#d9a04f]/40 px-3 py-1.5 font-serif text-[9px] font-bold tracking-[0.18em] text-[#ffe4e8] uppercase transition-all hover:border-[#d9a04f] hover:bg-[#d9a04f]/15"
                >
                  <MessageSquare className="h-3 w-3" /> Support
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

/* ────────────────── Archives / Skills ────────────────── */
function ArchivesContent() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 realm-stagger">
      {TECH_CATEGORIES.map((cat) => {
        const Icon = CAT_ICON[cat.id] ?? Code2
        return (
          <div key={cat.id} className="realm-card border border-[#d9a04f]/25 bg-[#0d0820]/60 p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <Icon className="h-4 w-4 text-[#d9a04f]" />
              <h3 className="font-serif text-[11px] font-bold tracking-[0.25em] text-[#F4ECD9] uppercase">
                {cat.title}
              </h3>
            </div>
            <ul className="space-y-2 realm-stagger-list">
              {cat.items.map((item) => (
                <li
                  key={item.name}
                    className="realm-list-item flex items-center justify-between border border-[#d9a04f]/10 bg-[#70408e]/5 px-3 py-2"
                >
                  <span className="font-serif text-xs font-semibold tracking-[0.1em] text-[#F4ECD9]">
                    {item.name}
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.15em] text-[#d9a04f]/80 uppercase">
                    {item.role}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

/* ────────────────── Oracle ────────────────── */
function OracleContent() {
  return (
    <div className="space-y-3 font-mono text-xs text-[#D2C2A0]/85 realm-console">
      <div className="realm-console-line flex items-center justify-between border-b border-[#d9a04f]/20 pb-3 text-[10px] text-[#d9a04f]/70">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#70408e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#d9a04f]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffdfa1]" />
          <span className="ml-2 tracking-[0.2em]">fr3on@eternal-empire:~</span>
        </div>
        <span className="tracking-[0.2em] uppercase">{FR3ON_IDENTITY.status}</span>
      </div>
      <div className="realm-console-line"><span className="text-[#d9a04f]">$</span> whoami</div>
      <div className="realm-console-line pl-4 text-[#F4ECD9]">{FR3ON_IDENTITY.name} — {FR3ON_IDENTITY.title} · {FR3ON_IDENTITY.location}</div>
      <div className="realm-console-line pt-2"><span className="text-[#d9a04f]">$</span> cat focus.txt</div>
      <div className="realm-console-line space-y-1 pl-4">
        {FR3ON_IDENTITY.typingLines.map((line, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-[#d9a04f]">›</span>
            <span>{line}</span>
          </div>
        ))}
      </div>
      <div className="realm-console-line pt-2"><span className="text-[#d9a04f]">$</span> echo &quot;{FR3ON_IDENTITY.motto}&quot;</div>
      <div className="realm-console-line pl-4 text-[#ffe4e8]">{FR3ON_IDENTITY.motto}</div>
      <div className="realm-console-line pt-2"><span className="animate-pulse">_</span></div>
    </div>
  )
}

/* ────────────────── Zavero Studio ────────────────── */
function ZaveroContent() {
  return (
    <div className="space-y-6 realm-stagger">
      <div className="realm-card max-w-2xl">
        <p className="font-serif text-lg font-semibold tracking-wide text-[#F4ECD9]">
          {FR3ON_IDENTITY.studio.name}
        </p>
        <p className="mt-3 text-sm font-light leading-relaxed text-[#D2C2A0]/85">
          {FR3ON_IDENTITY.studio.summary}
        </p>
      </div>
      <div className="grid gap-px border border-[#d9a04f]/20 bg-[#d9a04f]/20 sm:grid-cols-2 lg:grid-cols-3 realm-stagger">
        {FR3ON_IDENTITY.extraInfo.map((info, idx) => (
          <div key={idx} className="realm-card bg-[#0d0820]/90 p-5">
            <div className="font-mono text-[9px] tracking-[0.3em] text-[#d9a04f] uppercase">
              {info.label}
            </div>
            <div className="mt-2 font-serif text-sm font-bold tracking-[0.1em] text-[#F4ECD9] uppercase">
              {info.value}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 pt-2 realm-card">
        <a
          href={FR3ON_IDENTITY.socials.github}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 border border-[#d9a04f]/40 bg-[#70408e]/10 px-5 py-2.5 font-serif text-[10px] font-bold tracking-[0.2em] text-[#ffe4e8] uppercase transition-all hover:border-[#d9a04f] hover:bg-[#d9a04f]/20"
        >
          <Github className="h-4 w-4 text-[#d9a04f]" /> GitHub
        </a>
        <a
          href={FR3ON_IDENTITY.socials.discordServer}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 border border-[#d9a04f]/40 bg-[#70408e]/10 px-5 py-2.5 font-serif text-[10px] font-bold tracking-[0.2em] text-[#ffe4e8] uppercase transition-all hover:border-[#d9a04f] hover:bg-[#d9a04f]/20"
        >
          <MessageSquare className="h-4 w-4 text-[#d9a04f]" /> Discord
        </a>
      </div>
    </div>
  )
}

