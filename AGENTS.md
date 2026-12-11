# ScorelessGolf Social Media Conventions

- Work on `main` for now (commit and push directly to `main`).
- Default theme is `"dark"` (on-brand).
- Default preset is `"phone-9x16"` (1080x1920 vertical, zero stretching). Available presets: `"phone-9x16"`, `"phone-4x5"`, `"phone-iphone"`, `"desktop"`.
- Always capture lossless PNG frames via CDP `Page.startScreencast` (`src/record.mjs`), never Playwright's lossy VP8 `recordVideo`.
- When Chris asks to record specific UI sections, write or update a storyboard in `storyboards/<topic>.json`, run it against a local `scoreless-golf-webapp` dev server, stop the dev server afterward, and verify extracted frames before handing over the `.mp4`.
- Iterating drafts and clean UI plates stay in gitignored `out/`. Only finalized, approved `.mp4` videos are promoted into `exports/<campaign>/9x16/` and `exports/<campaign>/4x5/` (tracked in Git) and mirrored to Google Drive under `ScorelessGolf/social/<campaign>/`.
