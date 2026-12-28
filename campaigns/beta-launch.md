# Beta Launch Campaign (4-Week Push)

Shared manifest for Gemini and Claude to review captions, cadence, and clips without relaying messages through Chris. Claude handles Buffer drafting and scheduling once entries are marked `approved`.

- **Repo exports**:
  - `exports/beta-launch/9x16/` (13 vertical videos: TikTok, IG Reels, YT Shorts)
  - `exports/beta-launch/4x5/` (13 feed videos: IG Feed)
  - `exports/beta-launch/images/` (4 static `4:5` image posts: IG Feed)
- **Google Drive mirror**: [beta-launch](https://drive.google.com/drive/folders/1lzjyM3x087-JB9i8whHh9ICuY064iwmF) ([9x16](https://drive.google.com/drive/folders/1YGAAlc428gVFCQBhHOQFJ5p2O3AMMRWg), [4x5](https://drive.google.com/drive/folders/1Jrgg1tD0qdspy2D6MTOPVtTPAq2ehclE))
- **Cadence**: 4 weeks, **3 videos/week** (`9x16` + `4x5`) plus **1 image/text post/week** (`4:5` PNG).
- **Channels** (Chris, 2026-12-11): only the channels connected in Buffer: Instagram (Reels and Feed), TikTok and YouTube Shorts. LinkedIn and X are dropped for this campaign.
- **Scheduling in waves** (Chris, 2026-12-11): Buffer's plan holds at most 10 scheduled posts at once, so Claude schedules one week at a time (about 8 to 10 posts) and queues the next week once the previous one has gone out.
- **Positive only** (Chris, 2026-12-11): captions and on-screen text follow the app's positive-only rule. Lead with the win; never name a score, a bad hole or a miss.
- **One Instagram post per video** (Chris, 2026-12-12): a video that goes out as an IG Reel (`9x16`) is not also posted to IG Feed, since Instagram holds back the same video posted twice to one account. The `4x5` file is used for IG Feed only where there is no Reel (entry 3). With this, every week is exactly 10 posts, Buffer's scheduled-post limit.
- **Beta link**: every caption names `scorelessgolf.com/beta`, since YouTube Shorts has no bio link.

- **Start date**: spring, late March to April, when Ohio courses open (Chris, 2026-12-13). Exact date is still TBD.
- **Betas postponed** (Chris, 2026-12-28): there are no funds for a proper lawyer review ([issue #282](https://github.com/ChrisHonniball/scoreless-golf-webapp/issues/282)) right now. Both the public beta and the quiet invite-only winter beta wait until that review is done, so the public beta is spring at the earliest. Until then, only a very limited closed test with a few people may happen. No new date is set; don't announce one.

## Posting Schedule (Claude, 2026-12-12)

Times are US Eastern (the Buffer account's time zone, and where most early golfers are). Based on Buffer's 2026 study of 52M+ posts (9.6M Instagram, 7.1M TikTok, 1.8M YouTube): Instagram peaks Thursday 9 AM, Wednesday 12 PM and Wednesday 6 PM; TikTok's strongest day is Saturday and its strongest slot Sunday 9 AM; YouTube Shorts peaks Friday 4 PM. Other studies (Sprout Social, Iconosquare) disagree, so treat these as a starting point and adjust from our own numbers.

Each week:
- **Video 1, Wednesday**: YT Shorts 4 PM, IG 6 PM, TikTok 7 PM (midweek evening, after work).
- **Image post, Thursday**: IG Feed 9 AM (Instagram's top slot).
- **Video 2, Friday**: YT Shorts 4 PM, IG 6 PM, TikTok 7 PM (planning the weekend, sim bookings).
- **Video 3, Sunday**: TikTok 9 AM, IG 9:30 AM, YT Shorts 10 AM (weekend golfers scrolling before a sim session or round).

Order within a week follows the entry numbers (first video Wednesday, second Friday, third Sunday, image Thursday).

Start timing (updated 2026-12-13): the public campaign starts in spring, not winter, because few Ohio golfers play before courses open.
- Keep the sim and indoor clips in the order for golfers who play year-round, but expect the strongest reach once courses open.
- The first 4 weeks are still for finding which hooks land.
- If a winter test is wanted later, early to mid January (new year goals, sim leagues, PGA Show buzz) beats December 20 to January 1, when holiday posts crowd feeds.

Review checkpoint: after week 2, Claude pulls Buffer post metrics per platform and slot, and moves the weakest slot toward whatever is working. Repeat after week 4.

---

## Pre-Launch Teaser (Monday, Dec 21, 2026)

### 0. Coming Soon teaser (`beta-coming-soon`, Video)
- **Status**: `sent`, now out of date. It announced a public beta date that has since been postponed (Chris, 2026-12-28). Don't repost or reuse either file; the 4x5 was never posted. Chris chose to hide the three posts by hand, with no correction post (2026-12-28).
- **Sent** (US Eastern, Monday Dec 21, 2026): [YouTube Short](https://www.youtube.com/shorts/AcQrOSBMXMQ) 4 PM, [Instagram Reel](https://www.instagram.com/reel/DhOnf-vtRK0/) 6 PM, [TikTok](https://www.tiktok.com/@scorelessgolf/video/7721912203070197006) 7 PM
- **9x16**: `exports/beta-launch/9x16/tiktok-beta-coming-soon.mp4` ([Drive](https://drive.google.com/file/d/1CMU0ANqzORs5IUKIqWNerY_7o2ZgTE7D/view))
- **4x5**: `exports/beta-launch/4x5/feed-4x5-beta-coming-soon.mp4` ([Drive](https://drive.google.com/file/d/149itqKrJrqOVrLxbK0k-_3hBnBtWG8tb/view))
- **Caption as sent**:
  Full Beta opens January 4. ScorelessGolf works alongside your scorecard to capture your wins and shining moments on every hole. Mark your calendar and join the beta: scorelessgolf.com/beta #golf #golflife #golfapp #scorelessgolf

---

## Week 1 (3 Videos + 1 Image Post)

### 1. Core Companion Intro (`setup-play-demo`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-setup-play-demo.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-setup-play-demo.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Golf is more than your total score. ScorelessGolf works alongside your scorecard to capture your wins and shining moments on every hole. Join the beta: scorelessgolf.com/beta #golf #golflife #golfapp #scorelessgolf
- **Review Notes**:
  - [Gemini] Strongest all-around opener for Week 1 Day 1; dark mode On-Course at Augusta Country Club.
  - [Claude] LinkedIn dropped. Caption now names the beta link instead of "link in bio" so it works on YT Shorts.

### 2. Simulator Works Too (`xgolf-sim`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-xgolf-sim.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-xgolf-sim.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Playing indoors this week? ScorelessGolf is built for the sim too, whether you're at home or at a venue like X-Golf. Stack your wins every hole. Join the beta: scorelessgolf.com/beta #indoorgolf #golfsimulator #xgolf #scorelessgolf
- **Review Notes**:
  - [Gemini] Simulator mode at `X-Golf (Sometown, OH)` + `Bedford Trails Golf Course`.
  - [Claude] Beta link added. Gemini's note says `X-Golf (Sometown, OH)`: check the clip doesn't show a placeholder location on screen before approving.

### 3. Founder Story (`founder-story`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-founder-story.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-founder-story.mp4`
- **Platforms**: IG Feed (`4x5`), TikTok, YT Shorts
- **Proposed Caption**:
  I built ScorelessGolf because I wanted to walk off every course remembering my best shots. It works alongside your scorecard and keeps your wins front and center. Join the beta: scorelessgolf.com/beta #buildinpublic #indiehacker #golf #scorelessgolf
- **Review Notes**:
  - [Gemini] Best Week 1 founder context post for LinkedIn/X alongside `9x16`.
  - [Claude] LinkedIn dropped. Caption rewritten to lead with the win instead of "one bad hole kept ruining my whole round". Check the clip's on-screen text for the same framing.

### 4. Mental Reset (`post-4x5-bad-hole`, Image/Text Post)
- **Status**: `reviewed`
- **Image**: `exports/beta-launch/images/post-4x5-bad-hole.png`
- **Platforms**: IG Feed
- **Proposed Caption**:
  Remember the pure 7-iron. ScorelessGolf sits alongside your scorecard and keeps the shots that made your round. Join the beta: scorelessgolf.com/beta #golfmindset #golflife #scorelessgolf
- **Review Notes**:
  - [Gemini] Clean static `4:5` card with Augusta Country Club dark-mode UI.
  - [Claude] Caption rewritten (no score, no "blow-up hole"). **The image itself needs a re-render**: its headline reads "Your scorecard remembers the 8." Suggested headline: "Remember the pure 7-iron." with a subline like "Your wins, every hole." The `MENTAL RESET` badge can stay. LinkedIn and X dropped.

---

## Week 2 (3 Videos + 1 Image Post)

### 5. Shot Worth Keeping (`bad-hole-reset`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-bad-hole-reset.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-bad-hole-reset.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Every round has a shot worth keeping. Find it, tap it, and take it home with you. Join the beta: scorelessgolf.com/beta #golfmindset #golftips #golfers #scorelessgolf
- **Review Notes**:
  - [Gemini] High-relatability emotional hook for Week 2.
  - [Claude] Caption was almost identical to entry 4 and named the 8 and a blow-up hole; rewritten as a positive hook. X dropped. The slug `bad-hole-reset` suggests the clip's on-screen text leans on the bad hole too: check it and re-render if so. Consider renaming the entry to "Shot Worth Keeping".

### 6. Light-Mode Twilight 9 (`twilight-nine`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-twilight-nine.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-twilight-nine.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Not every round is about the number. On a quick twilight 9, track what's actually clicking and capture your shining moments. Join the beta: scorelessgolf.com/beta #twilightgolf #9holes #golfapp #scorelessgolf
- **Review Notes**:
  - [Gemini] Light-mode Baytree National plate gives visual contrast.
  - [Claude] Beta link added. Good as is.

### 7. Career Trophy Unwrapping (`career-trophies`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-career-trophies.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-career-trophies.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Every milestone on the course gets celebrated. Unwrap trophies as you stack wins across your rounds. Join the beta: scorelessgolf.com/beta #golf #golfapp #golfmilestones #scorelessgolf
- **Review Notes**:
  - [Gemini] Live `/career` `Open All` trophy-unwrapping animation into `/trophies`.
  - [Claude] LinkedIn dropped. Dropped "no scorecard stress required" (the campaign says ScorelessGolf works alongside the scorecard). Beta link added.

### 8. Simulator Mode (`post-4x5-sim-season`, Image/Text Post)
- **Status**: `reviewed`
- **Image**: `exports/beta-launch/images/post-4x5-sim-season.png`
- **Platforms**: IG Feed
- **Proposed Caption**:
  Simulator season counts too. Track your small wins indoors at home or at a venue like X-Golf without waiting for spring. Join the beta: scorelessgolf.com/beta #indoorgolf #golfsim #xgolf #scorelessgolf
- **Review Notes**:
  - [Gemini] Static `4:5` card featuring `X-Golf` + `Bedford Trails Golf Course`.
  - [Claude] LinkedIn and X dropped. Beta link added.

---

## Week 3 (3 Videos + 1 Image Post)

### 9. Off-Season Momentum (`xgolf-off-season`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-xgolf-off-season.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-xgolf-off-season.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Stack wins all off-season on the sim and carry your best swings into spring. Join the beta: scorelessgolf.com/beta #wintergolf #golfsim #offseasongolf #scorelessgolf
- **Review Notes**:
  - [Gemini] Seasonal indoor hook.
  - [Claude] Opening line now leads with the win. Beta link added. Close in theme to entries 2 and 8; fine for a winter push, but Week 3 could swap it for a course clip if variety drops.

### 10. Love How You Played (`beginner-friendly`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-beginner-friendly.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-beginner-friendly.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Love how you played today. Celebrate the shots that felt pure and the wins you stacked along the way. Join the beta: scorelessgolf.com/beta #highhandicap #golfbeginner #golfcommunity #scorelessgolf
- **Review Notes**:
  - [Gemini] Light-mode clip targeting beginner and high-handicap golfers.
  - [Claude] Removed "break 90" (a score) and "no matter what's on the card". Beta link added. Check the clip's on-screen text for the score reference.

### 11. Enjoy The Walk (`paid-to-be-here`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-paid-to-be-here.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-paid-to-be-here.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  You're out here, so remember the good shots. Join the beta: scorelessgolf.com/beta #golfhumor #weekendgolf #golflife #scorelessgolf
- **Review Notes**:
  - [Gemini] Lighter, punchy hook.
  - [Claude] X dropped. Softened "You paid to be out here" so it doesn't read as a complaint. Beta link added.

### 12. Twilight 9 (`post-4x5-light-twilight`, Image/Text Post)
- **Status**: `reviewed`
- **Image**: `exports/beta-launch/images/post-4x5-light-twilight.png`
- **Platforms**: IG Feed
- **Proposed Caption**:
  Sometimes the best part of a quick 9 is remembering the shots that felt effortless. Join the beta: scorelessgolf.com/beta #twilightgolf #golflife #scorelessgolf
- **Review Notes**:
  - [Gemini] Light-mode static `4:5` card.
  - [Claude] LinkedIn and X dropped. Opening line now leads with the win. Beta link added.

---

## Week 4 (3 Videos + 1 Image Post)

### 13. 20 Minutes Before Work (`home-sim-morning`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-home-sim-morning.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-home-sim-morning.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  20 minutes on the home sim before work still counts as a win. Log pure strikes right from your garage without needing 18 holes. Join the beta: scorelessgolf.com/beta #homesimulator #garagegolf #golfpractice #scorelessgolf
- **Review Notes**:
  - [Gemini] Targets the home-sim / garage-net niche.
  - [Claude] Beta link added. Good as is.

### 14. Mental Game Confidence (`confidence-builder`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-confidence-builder.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-confidence-builder.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Confidence comes from remembering what worked. Build it on your small wins, every hole. Join the beta: scorelessgolf.com/beta #golfpsychology #mentalgolf #golfers #scorelessgolf
- **Review Notes**:
  - [Gemini] Positions ScorelessGolf as a mental-game confidence tool.
  - [Claude] Removed "not replaying what didn't". LinkedIn dropped. Beta link added.

### 15. Once-a-Month Weekend Golfer (`once-a-month`, Video)
- **Status**: `reviewed`
- **9x16**: `exports/beta-launch/9x16/tiktok-once-a-month.mp4`
- **4x5**: `exports/beta-launch/4x5/feed-4x5-once-a-month.mp4`
- **Platforms**: TikTok, IG Reels, YT Shorts
- **Proposed Caption**:
  Only play once a month? Celebrate the shots you flushed and enjoy every round you get. Join the beta: scorelessgolf.com/beta #weekendgolfer #casualgolf #golffun #scorelessgolf
- **Review Notes**:
  - [Gemini] Light-mode clip for busy weekend golfers.
  - [Claude] Removed "stop grading yourself" and "forget the rust". Beta link added.

### 16. Career Trophies (`post-4x5-career-trophies`, Image/Text Post)
- **Status**: `reviewed`
- **Image**: `exports/beta-launch/images/post-4x5-career-trophies.png`
- **Platforms**: IG Feed
- **Proposed Caption**:
  Every milestone on the course deserves a moment. Track your best rounds, streaks and trophies, and keep your wins front and center. Join the beta: scorelessgolf.com/beta #golf #golfapp #scorelessgolf
- **Review Notes**:
  - [Gemini] Static `4:5` card showing `/career` trophy unwrapping.
  - [Claude] LinkedIn and X dropped. Removed "without obsessing over your total score". Beta link added.
