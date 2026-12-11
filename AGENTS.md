# ScorelessGolf Social Media Conventions

- Work on `main` for now (commit and push directly to `main`).
- Standard video duration is `20.0s` (`600` frames at `30fps`) across both `9x16` and `4x5` promo exports so a single 20s music track fits every clip.
- Default theme is `"dark"` (on-brand).
- Default preset is `"phone-9x16"` (1080x1920 vertical, zero stretching). Available presets: `"phone-9x16"`, `"phone-4x5"`, `"phone-iphone"`, `"desktop"`.
- Always capture lossless PNG frames via CDP `Page.startScreencast` (`src/record.mjs`), never Playwright's lossy VP8 `recordVideo`.
- When Chris asks to record specific UI sections, write or update a storyboard in `storyboards/<topic>.json`, run it against a local `scoreless-golf-webapp` dev server, stop the dev server afterward, and verify extracted frames before handing over the `.mp4`.
- Iterating drafts and clean UI plates stay in gitignored `out/`. Only finalized, approved `.mp4` videos are promoted into `exports/<campaign>/9x16/` and `exports/<campaign>/4x5/` (tracked in Git) and mirrored to Google Drive under `ScorelessGolf/social/<campaign>/`.
- Campaign planning and cross-agent review live in `campaigns/<campaign>.md` (tracked on `main`). Workflow:
  1. New clips are added with `9x16` + `4x5` paths, Drive folder link, draft caption/hashtags, and `status: draft`.
  2. Both Gemini and Claude can review `campaigns/<campaign>.md` directly in Git and add tagged notes (`[Gemini]` / `[Claude]`), updating `status` to `reviewed` without Chris relaying messages between chats.
  3. Once Chris approves entries (`status: approved`), Claude uses its Buffer integration to create drafts/scheduled posts from `exports/` or Google Drive and updates `status: scheduled` with the scheduled date and channels.
