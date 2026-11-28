import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#09060f] p-5 text-[#f3e4c9]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(130,62,190,0.2),transparent_55%)]"
        aria-hidden="true"
      />
      <section className="relative w-full max-w-lg border border-[#d9a04f]/35 bg-[#0c0813]/85 p-7 text-center shadow-[0_20px_70px_rgba(0,0,0,0.55)] backdrop-blur-sm sm:p-10">
        <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full border border-[#bd75e8]/55 bg-[#421b5d]/30 text-[#f3bd6f] shadow-[0_0_26px_rgba(189,117,232,0.22)]">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="font-mono text-[10px] tracking-[0.28em] text-[#d9b987]">404 · DESTINATION UNAVAILABLE</p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-[0.12em] text-[#f3e4c9] sm:text-4xl">
          PAGE NOT FOUND
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-[#d4c5dc]/75">
          This address is not part of Fr3on&apos;s portfolio. Return to the homepage to explore projects and skills.
        </p>
        <Link
          href="/"
          className="mx-auto mt-7 inline-flex min-h-11 items-center justify-center gap-2 border border-[#d9a04f]/55 bg-[#26132f] px-5 font-serif text-[10px] font-semibold tracking-[0.16em] text-[#f3d59c] transition-colors hover:border-[#f3bd6f] hover:bg-[#421b5d]/70"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          RETURN TO FR3ON
        </Link>
      </section>
    </main>
  )
}
