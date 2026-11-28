# Fr3on Portfolio

The official portfolio of Fr3on, an Egypt-based software developer and project builder. The site presents selected work in a cinematic, Egyptian-inspired visual style.

## Featured work

- **Zavero Studio** — an independent software and digital building studio.
- **Alza Bot** — a Discord football league and tournament manager.
- **Kriol Bot** — Discord ticket management for community support teams.

## Site sections

- **The Palace** — Fr3on's profile, focus, and identity.
- **The Kingdoms** — selected projects.
- **The Archives** — languages, frameworks, backend tools, and databases.
- **The Oracle** — a terminal-style profile summary; it is a visual interface, not a connected AI service.
- **Zavero Studio** — studio overview and related links.

## Technology

Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Lucide icons, and the Web Audio API for soundtrack analysis and visual effects.

The home page uses responsive, optimized WebP artwork for its cinematic background, a soundtrack at `public/phonkegypt.mp3`, and local project artwork in `public/images/empire/`. The background is a single still image selected for desktop, tablet, or phone screens to keep playback smooth on mobile devices. Browsers can block audible autoplay; the site attempts playback on entry and starts it on the visitor's first interaction if required.

## Local development

```bash
npm install
npm run dev -- --port 3003 --hostname 0.0.0.0
```

Open `http://localhost:3003` on the computer. A phone on the same local network can use the computer's LAN address with port `3003`.

## Links

- Website: <https://fr3on.dev/>
- GitHub: <https://github.com/goatfr3on>
- Discord community: <https://discord.gg/tUhrNaGPCK>
- Alza Bot: <https://alzabot.is-a.dev/>
- Kriol Bot: <https://kriolbot.pntr.dev/>
