export interface Project {
  id: string
  title: string
  subtitle: string
  category: "Discord Application" | "Creative Studio" | "Web Experience"
  description: string
  tags: string[]
  technologies: string[]
  previewImage?: string
  websiteUrl?: string
  supportServerUrl?: string
}

export interface TechCategory {
  id: string
  title: string
  items: { name: string; role: string }[]
}

export const FR3ON_IDENTITY = {
  name: "FR3ON",
  fullName: "Fr3on",
  title: "Software Developer & Project Builder",
  empireTitle: "MONOLITH STUDIO",
  location: "Egypt",
  status: "Open to Work",
  focus: "Web & Discord",
  avatar: "/images/empire/fr3on-avatar.webp?v=3",

  typingLines: [
    "TURNING IDEAS INTO REAL PROJECTS",
    "BUILDING WEB & DISCORD APPLICATIONS",
    "LEARN. BUILD. IMPROVE. REPEAT.",
    "OWNER OF ZAVERO STUDIO",
  ],

  introSub:
    "I enjoy building software, developing practical solutions, and turning ideas into working products. My work focuses on web applications, Discord bots, and creating experiences that are useful, reliable, and easy to use.",

  bioParagraphs: [
    "I enjoy building software, developing practical solutions, and turning ideas into working products.",
    "My work focuses on web applications, Discord bots, and creating experiences that are useful, reliable, and easy to use.",
  ],

  motto: "I BUILD THINGS THAT I WANT TO SEE EXIST.",
  footerMotto: "LESS TALK. MORE BUILDING.",
  funFact: "I build what I want to see",

  socials: {
    github: "https://github.com/goatfr3on",
    tiktok: "https://www.tiktok.com/@goatfr3on",
    discordUser: "https://discord.com/users/899513733599096843",
    discordServer: "https://discord.gg/tUhrNaGPCK",
  },

  studio: {
    name: "Zavero Studio",
    role: "Owner",
    summary:
      "Independent creative and software home founded by Fr3on — dedicated to turning practical software concepts into functional products across web and Discord ecosystems.",
  },

  extraInfo: [
    { label: "OWNER OF", value: "Zavero Studio" },
    { label: "OWNER OF", value: "Alza Bot & Kriol Bot" },
    { label: "CURRENTLY WORKING ON", value: "Improving Alza & Kriol" },
    { label: "CURRENTLY LEARNING", value: "Advanced TS & Next.js" },
    { label: "ASK ME ABOUT", value: "Discord Bots & Web Dev" },
    { label: "FUN FACT", value: "I build what I want to see" },
  ],

  copyright: "FR3ON © 2026",
}

export const VERIFIED_PROJECTS: Project[] = [
  {
    id: "zavero-studio-hub",
    title: "ZAVERO STUDIO",
    subtitle: "SOFTWARE & DIGITAL BUILDING STUDIO",
    category: "Creative Studio",
    description:
      "The studio home led by Fr3on, built around practical software engineering, web applications, and reliable community systems.",
    tags: ["WEB APPLICATIONS", "DISCORD SYSTEMS", "PRODUCT BUILDING"],
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js"],
    previewImage: "/images/empire/zavero-studio-banner.webp",
    supportServerUrl: "https://discord.gg/tUhrNaGPCK",
  },
  {
    id: "alza-bot",
    title: "ALZA BOT",
    subtitle: "FOOTBALL LEAGUE MANAGER FOR DISCORD",
    category: "Discord Application",
    description:
      "A Discord application built to help football communities manage leagues, tournaments, and their activities in one place.",
    tags: ["LEAGUES", "TOURNAMENTS", "PLAYER CARDS", "DISCORD AUTOMATION"],
    technologies: ["Node.js", "TypeScript", "Discord.js", "MongoDB"],
    previewImage: "/images/empire/alza-bot-banner.webp",
    websiteUrl: "https://alzabot.is-a.dev/",
    supportServerUrl: "https://discord.gg/tUhrNaGPCK",
  },
  {
    id: "kriol-bot",
    title: "KRIOL BOT",
    subtitle: "ADVANCED TICKET MANAGEMENT FOR DISCORD",
    category: "Discord Application",
    description:
      "A Discord ticket management system built to give communities everything they need to manage customer support, organize requests, and deliver a seamless support experience in one place.",
    tags: ["TICKET SYSTEM", "CUSTOM FORMS", "TRANSCRIPTS", "AUTOMATION"],
    technologies: ["Node.js", "TypeScript", "Discord.js"],
    previewImage: "/images/empire/kriol-nebula.webp",
    websiteUrl: "https://kriolbot.pntr.dev/",
    supportServerUrl: "https://discord.gg/tUhrNaGPCK",
  },
]

export const TECH_CATEGORIES: TechCategory[] = [
  {
    id: "languages",
    title: "LANGUAGES",
    items: [
      { name: "JavaScript", role: "Core Language" },
      { name: "TypeScript", role: "Typed Systems" },
    ],
  },
  {
    id: "frontend",
    title: "FRONTEND",
    items: [
      { name: "React", role: "Component Architecture" },
      { name: "Next.js", role: "Full-Stack Web" },
      { name: "Tailwind CSS", role: "Utility Styling" },
    ],
  },
  {
    id: "backend",
    title: "BACKEND",
    items: [
      { name: "Node.js", role: "Server Runtime" },
      { name: "Discord.js", role: "Bot Applications" },
    ],
  },
  {
    id: "database-tools",
    title: "DATABASE & TOOLS",
    items: [
      { name: "MongoDB", role: "Data Persistence" },
      { name: "Git", role: "Version Control" },
      { name: "GitHub", role: "Collaboration" },
    ],
  },
]
