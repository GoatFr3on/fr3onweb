export default function Loading() {
  return (
    <main
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09060f] text-[#f3e4c9]"
      aria-label="Loading Fr3on portfolio"
      aria-live="polite"
    >
      <span className="fr3on-loader-mark" aria-hidden="true">
        <img src="/images/empire/fr3on-avatar.webp" alt="" />
      </span>
      <p className="font-serif text-sm tracking-[0.32em]">FR3ON</p>
      <p className="mt-2 text-[9px] tracking-[0.22em] text-[#d9b987]/70">THE GATES ARE OPENING</p>
      <span className="fr3on-loader-progress" aria-hidden="true"><i /></span>
    </main>
  )
}
