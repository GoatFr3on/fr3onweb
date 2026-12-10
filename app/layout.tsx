import type { Metadata, Viewport } from "next"
import { Cairo, Inter, JetBrains_Mono, Syne } from "next/font/google"
import { FR3ON_IDENTITY, VERIFIED_PROJECTS } from "@/lib/portfolio-data"
import "./globals.css"

const siteTitle = "Fr3on | Software Developer & Project Builder"
const siteDescription =
  "The official portfolio of Fr3on, an Egypt-based software developer, project builder, and Roblox Game Tester & QA, including Zavero Studio, Alza Bot, and Kriol Bot."
const siteUrl = "https://fr3on.dev"

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
})

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-arabic",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  manifest: "/manifest.json",
  verification: {
    // Keep this tag in the document head for Google Search Console ownership.
    google: "DMCHiQLLMw5B6GDE_bY8nWXA0E0o8fhaymkhDSv6IqA",
  },
  applicationName: "Fr3on Portfolio",
  keywords: [
    "Fr3on",
    "software developer Egypt",
    "web developer portfolio",
    "Discord applications",
    "Discord bots",
    "Next.js",
    "React",
    "TypeScript",
    "Zavero Studio",
    "Alza Bot",
    "Kriol Bot",
  ],
  authors: [{ name: "Fr3on", url: "https://github.com/goatfr3on" }],
  creator: "Fr3on",
  publisher: "Zavero Studio",
  icons: {
    icon: [
      { url: "/icon-32.png?v=fr3on-avatar-3", type: "image/png", sizes: "32x32" },
      { url: "/icon-192.png?v=fr3on-avatar-3", type: "image/png", sizes: "192x192" },
      { url: "/favicon.ico?v=fr3on-avatar-3", sizes: "any" },
    ],
    shortcut: "/icon-32.png?v=fr3on-avatar-3",
    apple: "/apple-icon.png?v=fr3on-avatar-3",
  },
}

export const viewport: Viewport = {
  themeColor: "#050505",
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
      className={`dark scroll-smooth ${syne.variable} ${inter.variable} ${cairo.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="copy-protected bg-[#050505] font-sans text-[#f4f4f2] antialiased selection:bg-[#f4f4f2] selection:text-[#050505]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfilePage",
              name: siteTitle,
              url: siteUrl,
              description: siteDescription,
              mainEntity: {
                "@type": "Person",
                name: FR3ON_IDENTITY.name,
                jobTitle: FR3ON_IDENTITY.title,
                address: { "@type": "PostalAddress", addressCountry: "EG" },
                url: siteUrl,
                sameAs: [
                  FR3ON_IDENTITY.socials.github,
                  FR3ON_IDENTITY.socials.tiktok,
                  FR3ON_IDENTITY.socials.discordUser,
                ],
                knowsAbout: [
                  "Web development",
                  "Discord applications",
                  "Roblox Game Testing",
                  "Quality Assurance (QA)",
                  "JavaScript",
                  "TypeScript",
                  "React",
                  "Next.js",
                  "Node.js",
                ],
                worksFor: { "@type": "Organization", name: FR3ON_IDENTITY.studio.name },
                subjectOf: VERIFIED_PROJECTS.map((project) => ({
                  "@type": "CreativeWork",
                  name: project.title,
                  description: project.description,
                  ...(project.websiteUrl ? { url: project.websiteUrl } : {}),
                })),
              },
            }),
          }}
        />
        {children}
      </body>
    </html>
  )
}
