import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#10100E] text-[#D2C2A0] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(185,155,112,0.08)_0%,rgba(16,16,14,1)_70%)] pointer-events-none" />

      <div className="relative z-10 max-w-md text-center flex flex-col items-center border border-[#C6A46A]/30 bg-[#24221E]/35 p-10 backdrop-blur-md">
        <div className="absolute -top-[1px] -left-[1px] w-3 h-3 border-t border-l border-[#C6A46A]" />
        <div className="absolute -top-[1px] -right-[1px] w-3 h-3 border-t border-r border-[#C6A46A]" />
        <div className="absolute -bottom-[1px] -left-[1px] w-3 h-3 border-b border-l border-[#C6A46A]" />
        <div className="absolute -bottom-[1px] -right-[1px] w-3 h-3 border-b border-r border-[#C6A46A]" />

        <div className="h-14 w-14 border border-[#C6A46A]/45 bg-[#10100E] flex items-center justify-center mb-6">
          <span className="text-2xl text-[#C6A46A]">☥</span>
        </div>

        <span className="font-serif text-xs tracking-[0.4em] text-[#B99B70] uppercase">
          404 — Chamber Unfound
        </span>

        <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold tracking-[0.2em] text-[#D2C2A0]">
          LOST IN THE SANDS
        </h1>

        <p className="mt-4 text-sm text-[#B99B70]/80 leading-relaxed font-light">
          The passage you sought does not exist within the empire. Return to the main sanctuary.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2.5 px-6 py-3 border border-[#C6A46A]/60 bg-[#10100E] hover:border-[#C6A46A] hover:bg-[#24221E] text-[#D2C2A0] text-xs font-serif tracking-[0.25em] uppercase transition-all duration-300"
        >
          <ArrowLeft className="h-4 w-4 text-[#C6A46A]" />
          RETURN TO THE EMPIRE
        </Link>
      </div>
    </div>
  )
}
