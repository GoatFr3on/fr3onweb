export type Locale = "en" | "ar"

export interface Project {
  id: string
  title: string
  subtitle: string
  category: string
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
  age: 17,
  title: "Software Developer & Project Builder",
  empireTitle: "MONOLITH STUDIO",
  location: "Egypt",
  status: "Open to Work",
  focus: "Web · Discord · Roblox QA",
  avatar: "/images/empire/fr3on-avatar.webp?v=3",

  typingLines: [
    "TURNING IDEAS INTO REAL PROJECTS",
    "BUILDING WEB & DISCORD APPLICATIONS",
    "ROBLOX GAME TESTING & QA FEEDBACK",
    "OWNER OF ZAVERO STUDIO",
  ],

  bioParagraphs: [
    "I enjoy building software, developing practical solutions, and turning ideas into working products.",
    "My work focuses on web applications, Discord bots, and creating experiences that are useful, reliable, and easy to use.",
  ],

  robloxQa: {
    badge: "GAME QA & TESTING",
    title: "Roblox Game Tester & QA",
    paragraphs: [
      "Helping developers improve their games through detailed testing, bug reports, gameplay feedback, and improvement suggestions.",
      "I focus on finding issues and making games better for players.",
    ],
    tags: ["DETAILED TESTING", "BUG REPORTS", "GAMEPLAY FEEDBACK", "IMPROVEMENTS"],
  },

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
    { label: "AGE", value: "17 Years Old" },
    { label: "OWNER OF", value: "Zavero Studio" },
    { label: "OWNER OF", value: "Alza Bot & Kriol Bot" },
    { label: "SPECIALTY", value: "Web, Bots & Roblox QA" },
    { label: "CURRENTLY WORKING ON", value: "Improving Alza & Kriol" },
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

export interface LocalizedPortfolioContent {
  nav: { id: string; index: string; label: string }[]
  header: {
    brandName: string
    brandSub: string
    soundPlay: string
    soundPlaying: string
    topLabel: string
  }
  intro: {
    sysBadge: string
    sysBoot: string
    loadingTelemetry: string
    calibratingMatrix: string
    syncingArchives: string
    accessGranted: string
    progress: string
    ageBadge: string
    transferring: string
  }
  socials: {
    github: string
    tiktok: string
    discord: string
  }
  hero: {
    status: string
    location: string
    ageLabel: string
    focus: string
    est: string
    kicker: string
    description: string
    exploreBtn: string
    profileBtn: string
    ownerLabel: string
    soundtrack: string
    active: string
    ready: string
    pause: string
    playTrack: string
    motto: string
    scroll: string
    loadPrefix: string
  }
  identity: {
    eyebrow: string
    heading: string
    subMeta: string
    recordEyebrow: string
    recordTitle: string
    recordSummary: string
    ageBadge: string
    status: string
    location: string
    specs: { label: string; value: string }[]
    motto: string
    bioParagraphs: string[]
    principlesTitle: string
    typingLines: string[]
    robloxQa: {
      badge: string
      title: string
      paragraphs: string[]
      tags: string[]
    }
  }
  builds: {
    eyebrow: string
    heading: string
    subMeta: string
    capabilities: string
    technologies: string
    visitProject: string
    supportServer: string
    projects: Project[]
  }
  stack: {
    eyebrow: string
    heading: string
    subMeta: string
    categories: TechCategory[]
  }
  zavero: {
    eyebrow: string
    title: string
    summary: string
    extraInfo: { label: string; value: string }[]
  }
  console: {
    eyebrow: string
    heading: string
    statusRight: string
    whoamiLine: string
    typingLines: string[]
    commands: { id: "all" | "whoami" | "builds" | "stack" | "links"; label: string }[]
  }
  footer: {
    motto: string
    copyright: string
  }
  guardian: {
    name: string
    statusWatching: string
    statusAiming: string
    statusPrank: string
    voiceOn: string
    voiceOff: string
    tapHint: string
    greetings: string[]
    scrollNotes: string[]
    pokeLines: string[]
    idleJokes: string[]
    prankWarn: string
    prankShot: string
    prankDeathTitle: string
    prankDeathSub: string
    prankJk: string
  }
  localeSwitchNotice: string
}

export const PORTFOLIO_COPY: Record<Locale, LocalizedPortfolioContent> = {
  en: {
    nav: [
      { id: "identity", index: "01", label: "IDENTITY" },
      { id: "builds", index: "02", label: "BUILDS" },
      { id: "stack", index: "03", label: "STACK" },
      { id: "zavero", index: "04", label: "ZAVERO" },
      { id: "console", index: "05", label: "CONSOLE" },
    ],
    header: {
      brandName: "FR3ON",
      brandSub: "EG // AGE 17",
      soundPlay: "SOUND",
      soundPlaying: "PLAYING",
      topLabel: "00 // TOP STAGE",
    },
    intro: {
      sysBadge: "SYS // INITIALIZING",
      sysBoot: "SYS.BOOT // FR3ON.OS",
      loadingTelemetry: "MOUNTING RACING TELEMETRY",
      calibratingMatrix: "CALIBRATING GLITCH MATRIX",
      syncingArchives: "SYNCING PROJECTS & ARCHIVES",
      accessGranted: "ACCESS GRANTED // ENTERING",
      progress: "PROGRESS",
      ageBadge: "AGE 17 · EG",
      transferring: "TRANSFERRING SECTOR",
    },
    socials: {
      github: "GITHUB",
      tiktok: "TIKTOK",
      discord: "DISCORD",
    },
    hero: {
      status: "OPEN TO WORK",
      location: "EGYPT",
      ageLabel: "AGE 17",
      focus: "WEB · DISCORD · ROBLOX QA",
      est: "EST. 2024—2026",
      kicker: "SOFTWARE DEVELOPER · PROJECT BUILDER · ROBLOX QA",
      description:
        "I build software, digital tools, and ideas made to stand apart — focused on fast web experiences, Discord applications, and detailed Roblox game testing.",
      exploreBtn: "EXPLORE BUILDS",
      profileBtn: "PROFILE DOSSIER",
      ownerLabel: "OWNER // ZAVERO STUDIO",
      soundtrack: "SOUNDTRACK",
      active: "ACTIVE",
      ready: "READY",
      pause: "PAUSE",
      playTrack: "PLAY TRACK",
      motto: FR3ON_IDENTITY.motto,
      scroll: "SCROLL",
      loadPrefix: "LOAD",
    },
    identity: {
      eyebrow: "01 // IDENTITY",
      heading: "WHO IS FR3ON",
      subMeta: "INDEPENDENT DEVELOPER · AGE 17 · EGYPT",
      recordEyebrow: "IDENTITY RECORD",
      recordTitle: "FR3ON // 17",
      recordSummary:
        "Building software, web platforms, and Discord systems from Egypt, alongside helping Roblox creators refine gameplay quality.",
      ageBadge: "AGE 17",
      status: "Open to Work",
      location: "Egypt",
      specs: [
        { label: "AGE", value: "17 Years Old" },
        { label: "TITLE", value: "Software Developer & QA" },
        { label: "LOCATION", value: "Egypt" },
        { label: "FOCUS", value: "Web · Discord · Roblox QA" },
        { label: "STUDIO", value: "Zavero Studio" },
      ],
      motto: FR3ON_IDENTITY.motto,
      bioParagraphs: FR3ON_IDENTITY.bioParagraphs,
      principlesTitle: "CORE PRINCIPLES",
      typingLines: FR3ON_IDENTITY.typingLines,
      robloxQa: FR3ON_IDENTITY.robloxQa,
    },
    builds: {
      eyebrow: "02 // SELECTED BUILDS",
      heading: "MADE TO STAND APART",
      subMeta: "CHOOSE A PROJECT TO INSPECT",
      capabilities: "CAPABILITIES",
      technologies: "TECHNOLOGIES",
      visitProject: "VISIT PROJECT",
      supportServer: "SUPPORT SERVER",
      projects: VERIFIED_PROJECTS,
    },
    stack: {
      eyebrow: "03 // ARCHIVES & STACK",
      heading: "TECHNICAL ARSENAL",
      subMeta: "WEB SYSTEMS & DISCORD ENGINEERING",
      categories: TECH_CATEGORIES,
    },
    zavero: {
      eyebrow: "04 // STUDIO HOME",
      title: FR3ON_IDENTITY.studio.name,
      summary: FR3ON_IDENTITY.studio.summary,
      extraInfo: FR3ON_IDENTITY.extraInfo,
    },
    console: {
      eyebrow: "05 // THE ORACLE",
      heading: "PROFILE CONSOLE",
      statusRight: "AGE 17 // OPEN TO WORK",
      whoamiLine: "FR3ON (Age 17) — Software Developer, Project Builder & Roblox Game Tester & QA · Egypt",
      typingLines: FR3ON_IDENTITY.typingLines,
      commands: [
        { id: "all", label: "all" },
        { id: "whoami", label: "whoami" },
        { id: "builds", label: "builds" },
        { id: "stack", label: "stack" },
        { id: "links", label: "links" },
      ],
    },
    footer: {
      motto: FR3ON_IDENTITY.footerMotto,
      copyright: FR3ON_IDENTITY.copyright,
    },
    guardian: {
      name: "SENTINEL-01",
      statusWatching: "TRACKING YOU",
      statusAiming: "TARGET LOCKED",
      statusPrank: "JUST KIDDING",
      voiceOn: "VOICE ON",
      voiceOff: "MUTED",
      tapHint: "POKE ME",
      greetings: [
        "Yo! Welcome to Fr3on's world. I'm watching every move!",
        "Eyes on you! Feel free to scroll around.",
      ],
      scrollNotes: [
        "Ooh, fast scrolling! Looking for something?",
        "Check out those full-color builds below!",
        "Fr3on is 17 and builds wild stuff.",
        "Don't miss the Roblox Game Tester & QA section!",
        "Nice mouse moves... I'm tracking every pixel.",
      ],
      pokeLines: [
        "Hey! Why are you poking me?",
        "Easy there! Don't click too fast...",
        "Seriously, keep clicking and see what happens!",
      ],
      idleJokes: [
        "Still staring at the screen? Move your mouse!",
        "I never blink. Just watching you...",
      ],
      prankWarn: "Hey! Stop spamming clicks right now!!",
      prankShot: "I killed you!",
      prankDeathTitle: "I KILLED YOU",
      prankDeathSub: "SYSTEM TERMINATED // YOU ARE DEAD",
      prankJk: "Did you actually believe that?! I'm just kidding with you!",
    },
    localeSwitchNotice: "LOCALE // ENGLISH",
  },

  ar: {
    nav: [
      { id: "identity", index: "01", label: "الهوية" },
      { id: "builds", index: "02", label: "المشاريع" },
      { id: "stack", index: "03", label: "المهارات" },
      { id: "zavero", index: "04", label: "زافيرو" },
      { id: "console", index: "05", label: "الكونسول" },
    ],
    header: {
      brandName: "فرعون",
      brandSub: "مصر // 17 سنة",
      soundPlay: "الصوت",
      soundPlaying: "شغال",
      topLabel: "00 // البداية",
    },
    intro: {
      sysBadge: "النظام // قيد التشغيل",
      sysBoot: "تشغيل النظام // FR3ON.OS",
      loadingTelemetry: "تجهيز واجهة السباق والحركة",
      calibratingMatrix: "معايرة تأثيرات الجليتش والأنيمشن",
      syncingArchives: "تحميل المشاريع والملف التعريفي",
      accessGranted: "تم التحميل // مرحباً بك",
      progress: "التحميل",
      ageBadge: "17 سنة · مصر",
      transferring: "جاري الانتقال إلى",
    },
    socials: {
      github: "جيت هاب",
      tiktok: "تيك توك",
      discord: "ديسكورد",
    },
    hero: {
      status: "متاح للعمل",
      location: "مصر",
      ageLabel: "17 سنة",
      focus: "ويب · ديسكورد · اختبار ألعاب روبلوكس",
      est: "تأسس 2024—2026",
      kicker: "مطور برمجيات · باني مشاريع · مختبر ألعاب روبلوكس وضمان الجودة",
      description:
        "أبني برمجيات وأدوات رقمية وأفكاراً مصممة للتميز — مع تركيز على مواقع الويب السريعة، تطبيقات ديسكورد، واختبار ألعاب روبلوكس بدقة.",
      exploreBtn: "استكشف المشاريع",
      profileBtn: "الملف الشخصي",
      ownerLabel: "المؤسس // استوديو زافيرو",
      soundtrack: "الموسيقى",
      active: "نشط",
      ready: "جاهز",
      pause: "إيقاف",
      playTrack: "تشغيل",
      motto: "أبني الأشياء التي أريد أن أراها موجودة على أرض الواقع.",
      scroll: "تصفح",
      loadPrefix: "تحميل",
    },
    identity: {
      eyebrow: "01 // الهوية",
      heading: "من هو فرعون",
      subMeta: "مطور مستقل · العمر 17 سنة · مصر",
      recordEyebrow: "بطاقة الهوية",
      recordTitle: "فرعون // 17",
      recordSummary:
        "أطوّر البرمجيات ومنصات الويب وأنظمة ديسكورد من مصر، كما أساعد مطوري روبلوكس على رفع جودة ألعابهم.",
      ageBadge: "17 سنة",
      status: "متاح للعمل",
      location: "مصر",
      specs: [
        { label: "العمر", value: "17 سنة" },
        { label: "المسمى", value: "مطور برمجيات ومختبر جودة QA" },
        { label: "الموقع", value: "مصر" },
        { label: "التخصص", value: "ويب · ديسكورد · اختبار روبلوكس" },
        { label: "الاستوديو", value: "زافيرو ستوديو" },
      ],
      motto: "أبني الأشياء التي أريد أن أراها موجودة على أرض الواقع.",
      bioParagraphs: [
        "أستمتع ببناء البرمجيات، وتطوير حلول عملية، وتحويل الأفكار إلى منتجات حقيقية تعمل بكفاءة.",
        "يركز عملي على تطبيقات الويب، وبوتات ديسكورد، وصناعة تجارب مفيدة وموثوقة وسهلة الاستخدام.",
      ],
      principlesTitle: "المبادئ الأساسية",
      typingLines: [
        "تحويل الأفكار إلى مشاريع حقيقية",
        "تطوير تطبيقات الويب وبوتات ديسكورد",
        "اختبار ألعاب روبلوكس وتقارير الأخطاء",
        "مؤسس استوديو زافيرو",
      ],
      robloxQa: {
        badge: "اختبار وجودة الألعاب",
        title: "مختبر ألعاب روبلوكس وضمان الجودة (QA)",
        paragraphs: [
          "مساعدة المطورين على تحسين ألعابهم من خلال الاختبار الدقيق، وتقارير الأخطاء، وتقييم تجربة اللعب، واقتراحات التحسين.",
          "أركز على اكتشاف المشكلات وجعل الألعاب أفضل للاعبين.",
        ],
        tags: ["اختبار دقيق", "تقارير الأخطاء", "مراجعة أسلوب اللعب", "اقتراحات التطوير"],
      },
    },
    builds: {
      eyebrow: "02 // المشاريع المختارة",
      heading: "صُنع ليكون مختلفاً",
      subMeta: "اختر مشروعاً لعرض تفاصيله",
      capabilities: "المميزات",
      technologies: "التقنيات المستخدمة",
      visitProject: "زيارة المشروع",
      supportServer: "سيرفر الدعم",
      projects: [
        {
          id: "zavero-studio-hub",
          title: "استوديو زافيرو",
          subtitle: "استوديو البرمجيات والمنتجات الرقمية",
          category: "استوديو إبداعي",
          description:
            "الاستوديو الرئيسي بقيادة فرعون، والمبني حول الهندسة البرمجية العملية، وتطبيقات الويب، والأنظمة المجتمعية الموثوقة.",
          tags: ["تطبيقات الويب", "أنظمة ديسكورد", "بناء المنتجات"],
          technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js"],
          previewImage: "/images/empire/zavero-studio-banner.webp",
          supportServerUrl: "https://discord.gg/tUhrNaGPCK",
        },
        {
          id: "alza-bot",
          title: "بوت ألزا (Alza)",
          subtitle: "مدير دوريات وبطولات كرة القدم على ديسكورد",
          category: "تطبيق ديسكورد",
          description:
            "تطبيق ديسكورد مصمم لمساعدة مجتمعات كرة القدم على إدارة الدوريات والبطولات وكافة أنشطتهم في مكان واحد.",
          tags: ["الدوريات", "البطولات", "بطاقات اللاعبين", "أتمتة ديسكورد"],
          technologies: ["Node.js", "TypeScript", "Discord.js", "MongoDB"],
          previewImage: "/images/empire/alza-bot-banner.webp",
          websiteUrl: "https://alzabot.is-a.dev/",
          supportServerUrl: "https://discord.gg/tUhrNaGPCK",
        },
        {
          id: "kriol-bot",
          title: "بوت كريول (Kriol)",
          subtitle: "نظام متقدم لإدارة التذاكر والدعم على ديسكورد",
          category: "تطبيق ديسكورد",
          description:
            "نظام متكامل لإدارة تذاكر الدعم في ديسكورد يمنح المجتمعات كل ما تحتاجه لتنظيم الطلبات وتقديم تجربة دعم سلسة في مكان واحد.",
          tags: ["نظام التذاكر", "نماذج مخصصة", "سجلات المحادثات", "أتمتة ذكية"],
          technologies: ["Node.js", "TypeScript", "Discord.js"],
          previewImage: "/images/empire/kriol-nebula.webp",
          websiteUrl: "https://kriolbot.pntr.dev/",
          supportServerUrl: "https://discord.gg/tUhrNaGPCK",
        },
      ],
    },
    stack: {
      eyebrow: "03 // الأرشيف والتقنيات",
      heading: "الترسانة التقنية",
      subMeta: "أنظمة الويب وهندسة تطبيقات ديسكورد",
      categories: [
        {
          id: "languages",
          title: "لغات البرمجة",
          items: [
            { name: "JavaScript", role: "اللغة الأساسية" },
            { name: "TypeScript", role: "أنظمة بأنواع دقيقة" },
          ],
        },
        {
          id: "frontend",
          title: "الواجهة الأمامية",
          items: [
            { name: "React", role: "هندسة المكونات" },
            { name: "Next.js", role: "تطبيقات ويب متكاملة" },
            { name: "Tailwind CSS", role: "تنسيق مرن وسريع" },
          ],
        },
        {
          id: "backend",
          title: "الخلفية والأنظمة",
          items: [
            { name: "Node.js", role: "بيئة تشغيل الخادم" },
            { name: "Discord.js", role: "تطوير بوتات ديسكورد" },
          ],
        },
        {
          id: "database-tools",
          title: "قواعد البيانات والأدوات",
          items: [
            { name: "MongoDB", role: "حفظ البيانات" },
            { name: "Git", role: "إدارة الإصدارات" },
            { name: "GitHub", role: "العمل والتعاون" },
          ],
        },
      ],
    },
    zavero: {
      eyebrow: "04 // الاستوديو",
      title: "زافيرو ستوديو",
      summary:
        "بيت إبداعي وبرمجي مستقل أسسه فرعون — مكرّس لتحويل الأفكار البرمجية العملية إلى منتجات فعالة في بيئات الويب وديسكورد.",
      extraInfo: [
        { label: "العمر", value: "17 سنة" },
        { label: "مؤسس", value: "استوديو زافيرو" },
        { label: "مطور", value: "بوت ألزا وكريول" },
        { label: "التخصص", value: "الويب، البوتات وQA" },
        { label: "أعمل حالياً على", value: "تطوير ألزا وكريول" },
        { label: "حقيقة عني", value: "أبني ما أريد أن أراه" },
      ],
    },
    console: {
      eyebrow: "05 // الأوراكل",
      heading: "وحدة عرض الملف",
      statusRight: "17 سنة // متاح للعمل",
      whoamiLine: "فرعون (17 سنة) — مطور برمجيات، باني مشاريع، ومختبر ألعاب روبلوكس وضمان الجودة · مصر",
      typingLines: [
        "تحويل الأفكار إلى مشاريع حقيقية",
        "تطوير تطبيقات الويب وبوتات ديسكورد",
        "اختبار ألعاب روبلوكس وتقارير الأخطاء",
        "مؤسس استوديو زافيرو",
      ],
      commands: [
        { id: "all", label: "الكل" },
        { id: "whoami", label: "من أنا" },
        { id: "builds", label: "المشاريع" },
        { id: "stack", label: "التقنيات" },
        { id: "links", label: "الروابط" },
      ],
    },
    footer: {
      motto: "كلام أقل. بناء أكثر.",
      copyright: "فرعون © 2026",
    },
    guardian: {
      name: "الحارس 3D",
      statusWatching: "أراقبك الآن",
      statusAiming: "تم تحديد الهدف",
      statusPrank: "بهزر معاك",
      voiceOn: "الصوت شغال",
      voiceOff: "صامت",
      tapHint: "اضغط عليّ",
      greetings: [
        "أهلاً بك في موقع فرعون! أنا هنا أراقب كل حركة لك.",
        "منوّر الموقع! تحرك كما تشاء وأنا أتابعك.",
      ],
      scrollNotes: [
        "سكرول سريع! بتدور على حاجة معينة؟",
        "شوف المشاريع بالألوان الحقيقية تحت!",
        "فرعون عنده 17 سنة وبيعمل حاجات جامدة.",
        "متنساش تشوف قسم اختبار ألعاب روبلوكس QA!",
        "حركة حلوة بالماوس... عينيا عليك!",
      ],
      pokeLines: [
        "أي! بتضغط عليا ليه؟",
        "بلاش ضغط كتير ورا بعض أحسنلك...",
        "لو كملت ضغط بسرعة هتشوف هيحصل إيه!",
      ],
      idleJokes: [
        "إيه روحت فين؟ حرك الشاشة شوية!",
        "أنا مش برمش... لسه مراقبك!",
      ],
      prankWarn: "يا عم بطل ضغط كتير ورا بعض!!",
      prankShot: "لقد قتلتك!",
      prankDeathTitle: "لقد قتلتك!",
      prankDeathSub: "تم القضاء عليك // انتهت اللعبة",
      prankJk: "أنت صدقت؟ أنا بهزر معاك!",
    },
    localeSwitchNotice: "اللغة // العربية",
  },
}
