import type { Metadata } from "next"

/**
 * The home page lives alone in this route group so it can declare a
 * self-referential canonical. Adding `alternates.canonical` to the root layout
 * would be inherited by every page and point them all at "/".
 */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
}

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return children
}
