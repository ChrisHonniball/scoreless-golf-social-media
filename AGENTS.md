# ScorelessGolf Social Media Conventions

- Work on `main` for now (commit and push directly to `main`).
- Default theme is `"dark"` (on-brand).
- Default preset is `"phone-raw"` (raw unframed UI with zero stretching).
- Always capture lossless PNG frames via CDP `Page.startScreencast` (`src/record.mjs`), never Playwright's lossy VP8 `recordVideo`.
- When Chris asks to record specific UI sections, write or update a storyboard in `storyboards/<topic>.json`, run it against a local `scoreless-golf-webapp` dev server, stop the dev server afterward, and verify extracted frames before handing over the `.mp4`.
