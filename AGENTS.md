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

## Mission Control & GitHub Queue SOP

This repo is tracked on Mission Control's **Flight Deck** (`http://mission-control.localhost:3999/#deck`) via the shared `gh-issue-queue` workflow (`~/dotfiles/agents/skills/gh-issue-queue/queue.mjs`).

- Track any campaign task, clip request, or decision that needs Chris's input or sign-off as a GitHub issue in `ChrisHonniball/scoreless-golf-social-media` using the standard lowercase labels (`agent: go`, `agent: discuss`, `chris: question`, `chris: review`, `status: approved`, `claude`, `gemini`).
- When an agent needs Chris to review exported clips, captions, or a campaign plan, label the issue `chris: review` (with direct links to the Drive folder, `exports/` path, or `campaigns/<campaign>.md`) so it appears automatically under **Needs You** on Flight Deck.
- When Chris approves or closes a `chris: review` item in chat, remove `chris: review` (and close the issue if done) so Flight Deck clears automatically.
- Group upcoming launches or campaigns into GitHub Milestones so Flight Deck tracks campaign progress on its milestone gauge.
