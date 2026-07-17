# Jing RFQ Desk - Landing Page

A standalone, self-contained copy of the [jingswap.com](https://jingswap.com) desk
landing page, extracted so it can be remastered in [Lovable](https://lovable.dev)
(or anywhere) without dragging in the app.

**This repo is landing page only.** No wallet code, no contract calls, no backend,
no business logic, no user data. Every number on the page is a hard-coded
placeholder. Break it, restyle it, rewrite it - nothing here touches production.

## Stack

Vite + React 18 + TypeScript + Tailwind CSS - the same stack Lovable uses, so it
imports cleanly.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build to /dist
```

## What's in here

```
src/
  App.tsx                    animated background + the landing
  pages/LandingPage.tsx      the whole page - edit this
  components/GradientWaves.tsx   ornamental animated background
  components/AmbientDrops.tsx    ornamental animated background
  hooks/useReveal.ts         scroll-into-view reveal animation
  hooks/useCountUp.ts         animated counter for the headline number
  index.css                  global styles + keyframes (reveal, marquee, accents)
tailwind.config.ts           brand colors (jing = amber) + animations
public/partners/             backer / market-maker logos
```

## Placeholders you'll want to touch

- **Headline number** - `TOTAL_CLEARED_USD` in `LandingPage.tsx` (live site pulls
  this from settled swaps).
- **Ticker** - `SAMPLE_FILLS` in `LandingPage.tsx` (live site shows real cleared
  amounts linking to the explorer).
- **Demo video** - streamed from `https://jingswap.com/RfqDeskDemo.mp4` so this
  repo stays small. Swap the URL or drop a file in `public/`.
- **CTA links** - "Open the desk" / "Start KYB form" point to `#` here; on the
  live site they route into the app.

## Copy note

The current sub-headline is:

> The KYB'd OTC desk on Stacks, Bitcoin's execution layer

The original was *"The KYB'd OTC desk on BTC L2 Stacks"* - flagged as maybe
clunky. This is one alternative; the sub-headline is a good place to experiment.

## Brand

- Accent color `jing-*` is amber (`#F59E0B` / `#FBBF24`). Defined in `tailwind.config.ts`.
- Fonts: Inter (sans) + Space Mono (mono), loaded in `index.html`.
- Green (`#33ff77` / `text-green-400`) is used for "cleared / settled" numbers.

## License

Internal - Jing / Rapha-btc.
