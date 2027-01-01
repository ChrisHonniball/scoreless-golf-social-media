# ScorelessGolf Social Media Conventions

- Work on `main` for now (commit and push directly to `main`).
- Standard video duration is `20.0s` (`600` frames at `30fps`) across both `9x16` and `4x5` promo exports so a single 20s music track fits every clip.
- Default theme is `"dark"` (on-brand).
- Default preset is `"phone-9x16"` (1080x1920 vertical, zero stretching). Available presets: `"phone-9x16"`, `"phone-4x5"`, `"phone-iphone"`, `"desktop"`.
- Always capture lossless PNG frames via CDP `Page.startScreencast` (`src/record.mjs`), never Playwright's lossy VP8 `recordVideo`.
- When Chris asks to record specific UI sections, write or update a storyboard in `storyboards/<topic>.json`, run it against a local `scoreless-golf-webapp` dev server, stop the dev server afterward, and verify extracted frames before handing over the `.mp4`.
- Iterating drafts and clean UI plates stay in gitignored `out/`. Only finalized, approved `.mp4` videos are promoted into `exports/<campaign>/9x16/` and `exports/<campaign>/4x5/` (tracked in Git) and mirrored to Google Drive under `ScorelessGolf/social/<campaign>/`.
- Campaign manifests live in `campaigns/<campaign>.md` (tracked on `main`). Keep them strictly as the clean asset manifest (export paths, Drive links, final captions, and scheduled dates), never as a hidden to-do list.

## Content principles (owner decided, 2027-01-01)

- Lead with the relatable golfer moment ("that's literally me") in the first line or first 2 seconds, not app features. Never use shock, anger, or FOMO hooks.
- Make clips and captions worth sending to a golf buddy or Saturday foursome. Don't ask for likes or comments.
- Repeat what works: when a clip or angle outperforms in Buffer insights, build variations of that winning angle instead of starting from scratch each week.

## Mission Control & GitHub Queue SOP

This repo is tracked on Mission Control's **Flight Deck** (`http://mission-control.localhost:3999/#deck`) via the shared `gh-issue-queue` workflow (`~/dotfiles/agents/skills/gh-issue-queue/queue.mjs`).

- **One GitHub Milestone per campaign** (for example `Beta Launch`) so Flight Deck tracks campaign progress on its milestone gauge.
- **Move all concrete work, reviews, and open questions into GitHub Issues** using the standard lowercase labels:
  - Re-renders, new recordings, or Drive uploads: `agent: go` + `assign: gemini`.
  - Buffer wave scheduling and 2-week metrics reviews: `agent: go` + `assign: claude`.
  - Weekly waves, clips, or captions ready for Chris's approval: `chris: review` (include direct Google Drive and `campaigns/<campaign>.md` links in the issue body so it lands under **Needs You** on Flight Deck).
  - Open campaign calls (start date, hook direction, channel swaps): `agent: discuss` (lands under **Discuss** with the quick-prompt button).
- When Chris approves or closes a `chris: review` item in chat, remove `chris: review` (and close the issue if done) so Flight Deck clears automatically.
- Once Chris approves a weekly wave (assets existing on 2026-12-30 are pre-approved, see the dotfiles `buffer` skill), Claude schedules that wave in Buffer (at most 9 scheduled per channel; the 10th slot stays open as the fast lane) and updates `campaigns/<campaign>.md` with `status: scheduled` and the scheduled dates.
