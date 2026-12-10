export default function Loading() {
  return (
    <main
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#050505] text-[#f4f4f2]"
      aria-label="Loading Fr3on portfolio"
      aria-live="polite"
    >
      <div className="h-14 w-14 overflow-hidden border border-white/40 bg-[#0d0d0d]">
        <img
          src="/images/empire/fr3on-avatar.webp?v=3"
          alt="Fr3on"
          className="h-full w-full object-cover grayscale"
        />
      </div>
      <strong className="font-display text-2xl font-extrabold tracking-[0.24em]">FR3ON</strong>
      <span className="font-mono text-[10px] tracking-[0.28em] text-neutral-400">
        INITIALIZING PORTFOLIO
      </span>
      <div className="monolith-loading-bar h-px w-32 bg-white/15" />
    </main>
  )
}
