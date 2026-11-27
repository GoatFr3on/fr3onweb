import type { Metadata, Viewport } from "next"
import { Cinzel, Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-cinzel",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://fr3on.dev"),
  title: "FR3ON — THE ETERNAL EMPIRE",
  description:
    "FR3ON — Software Developer & Project Builder. Building web & Discord applications with practical solutions that turn ideas into working products.",
  verification: {
    google: "DMCHiQLLMw5B6GDE_bY8nWXA0E0o8fhaymkhDSv6IqA",
  },
  applicationName: "FR3ON",
  keywords: [
    "FR3ON",
    "Fr3on",
    "The Eternal Empire",
    "Zavero Studio",
    "Alza Bot",
    "Software Developer",
    "Project Builder",
    "Web & Discord Applications",
  ],
  authors: [{ name: "Fr3on" }, { name: "Zavero Studio" }],
  creator: "Fr3on",
  openGraph: {
    type: "website",
    siteName: "FR3ON — THE ETERNAL EMPIRE",
    title: "FR3ON — THE ETERNAL EMPIRE",
    description:
      "FR3ON — Software Developer & Project Builder. Turning ideas into real projects.",
    images: [
      {
        url: "/images/empire/kriol-nebula.webp",
        width: 1672,
        height: 941,
        alt: "FR3ON — The Eternal Empire beneath the crowned K nebula",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FR3ON — THE ETERNAL EMPIRE",
    description:
      "FR3ON — Software Developer & Project Builder. Turning ideas into real projects.",
    images: ["/images/empire/kriol-nebula.webp"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#09060f",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${cinzel.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="copy-protected bg-[#09060f] text-[#f3e4c9] antialiased selection:bg-[#C6A46A]/30 selection:text-[#F4ECD9]">
        {children}
      </body>
    </html>
  )
}
