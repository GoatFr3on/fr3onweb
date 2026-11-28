export default function Loading() {
  return (
    <main
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09060f] text-[#f3e4c9]"
      aria-label="Loading Fr3on portfolio"
      aria-live="polite"
    >
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-full border border-[#bc75e8]/60 text-lg text-[#f3bd6f] shadow-[0_0_24px_rgba(188,117,232,0.25)]">
        F
      </span>
      <p className="font-serif text-sm tracking-[0.32em]">FR3ON</p>
      <p className="mt-2 text-[9px] tracking-[0.22em] text-[#d9b987]/70">LOADING PORTFOLIO</p>
    </main>
  )
}
