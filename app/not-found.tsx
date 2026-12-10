import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#050505] p-6 text-[#f4f4f2]">
      <div className="bg-telemetry-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <section className="relative w-full max-w-lg border border-white/20 bg-[#0b0b0b]/95 p-8 sm:p-10">
        <div className="mb-6 flex items-center justify-between border-b border-white/15 pb-4 font-mono text-[10px] tracking-[0.24em] text-neutral-400">
          <span>ERROR // 404</span>
          <span>FR3ON.DEV</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#f4f4f2] sm:text-4xl">
          ROUTE NOT FOUND
        </h1>
        <p className="mt-4 text-sm leading-6 text-neutral-400">
          This address is not part of Fr3on&apos;s portfolio. Return to the main stage to explore projects and skills.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-11 items-center gap-2.5 bg-[#f4f4f2] px-5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#050505] uppercase transition-colors hover:bg-neutral-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          RETURN HOME
        </Link>
      </section>
    </main>
  )
}
