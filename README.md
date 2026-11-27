# FR3ON — The Eternal Empire

A cinematic personal portfolio for Fr3on, built around a cosmic Egyptian visual world, animated destination panels, and the user's own project artwork.

## Highlights

- Full-screen background video from `public/fr3on.mp4` with a static poster fallback.
- Local soundtrack from `public/phonkegypt.mp3`, with visual intensity driven by live audio analysis.
- Animated portal navigation, project panels, star field, audio-reactive glow, custom desktop cursor, and touch-following dust.
- Project cards for Zavero Studio, Alza Bot, and Kriol Bot using their supplied artwork.
- Responsive layout and reduced-motion support.

## Run locally

```bash
npm ci
npm run dev -- --port 3002
```

Open [http://localhost:3002](http://localhost:3002). To build and run the production version:

```bash
npm run build
npm run start
```

Browsers may block audible autoplay until the first interaction. The soundtrack control starts playback when that happens.
