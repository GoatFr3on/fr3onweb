export default function Loading() {
  return (
    <main
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#10100E] text-[#D2C2A0]"
      aria-label="Awakening The Eternal Empire"
    >
      <div className="relative flex flex-col items-center">
        {/* Architectural Basalt & Antique Gold Crest */}
        <div className="relative h-24 w-24 border border-[#C6A46A]/35 bg-[#24221E]/40 flex items-center justify-center">
          <div className="absolute -top-[1px] -left-[1px] w-2.5 h-2.5 border-t border-l border-[#C6A46A]" />
          <div className="absolute -top-[1px] -right-[1px] w-2.5 h-2.5 border-t border-r border-[#C6A46A]" />
          <div className="absolute -bottom-[1px] -left-[1px] w-2.5 h-2.5 border-b border-l border-[#C6A46A]" />
          <div className="absolute -bottom-[1px] -right-[1px] w-2.5 h-2.5 border-b border-r border-[#C6A46A]" />
          <span className="font-serif text-3xl text-[#C6A46A] animate-pulse">☥</span>
        </div>

        <h1 className="mt-6 font-serif text-xl tracking-[0.35em] text-[#D2C2A0]">
          FR3ON
        </h1>
        <p className="mt-1 text-[10px] tracking-[0.5em] text-[#B99B70] uppercase">
          The Eternal Empire
        </p>

        {/* Subtle Stone & Gold Progress Bar */}
        <div className="mt-6 h-[2px] w-48 overflow-hidden bg-[#24221E] border border-[#C6A46A]/25">
          <div className="h-full w-full bg-gradient-to-r from-[#6D2922] via-[#C6A46A] to-[#B99B70] animate-[shimmer_2.2s_infinite]" />
        </div>
      </div>
    </main>
  )
}
