# ScorelessGolf Social Media

Records grain-free UI walkthroughs of `scoreless-golf-webapp` with the Home-screen circle tap and finger-scroll animation, outputting `.mp4` clips into `out/`.

## Setup

Requires `ffmpeg` (`brew install ffmpeg`) and Playwright's Chromium.

```bash
npm install
npx playwright install chromium
```

## Recording a clip

1. Start `scoreless-golf-webapp` locally with E2E auth enabled:

```bash
cd ../scoreless-golf-webapp
STRIPE_LISTEN=0 E2E_AUTH_SECRET=local-e2e-only-secret npx next dev -p 3017
```

2. Run a storyboard:

```bash
npm run record -- storyboards/start-round-play.json --base-url http://localhost:3017
```

Outputs land in `out/<storyboard-name>.mp4` (gitignored).
