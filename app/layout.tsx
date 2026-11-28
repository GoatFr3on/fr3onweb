import type { Metadata, Viewport } from "next"
import { Cinzel, Inter, JetBrains_Mono } from "next/font/google"
import { FR3ON_IDENTITY, VERIFIED_PROJECTS } from "@/lib/portfolio-data"
import "./globals.css"
import "./citadel.css"

const siteTitle = "Fr3on | Software Developer & Project Builder"
const siteDescription =
  "The official portfolio of Fr3on, an Egypt-based software developer building web experiences and Discord applications, including Zavero Studio, Alza Bot, and Kriol Bot."
const siteUrl = "https://fr3on.dev"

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
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Fr3on Portfolio",
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/images/empire/citadel-social.webp",
        width: 1200,
        height: 630,
        alt: "Fr3on portfolio in a dark, snowbound citadel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/images/empire/citadel-social.webp"],
  },
  icons: {
    icon: [
      { url: "/icon-32.png?v=fr3on-profile", type: "image/png", sizes: "32x32" },
      { url: "/icon-192.png?v=fr3on-profile", type: "image/png", sizes: "192x192" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon-32.png?v=fr3on-profile",
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#080a10",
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
      <body className="copy-protected bg-[#080a10] text-[#e7eaf1] antialiased selection:bg-[#C6A46A]/30 selection:text-[#F4ECD9]">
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
                  FR3ON_IDENTITY.socials.discordUser,
                ],
                knowsAbout: [
                  "Web development",
                  "Discord applications",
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
