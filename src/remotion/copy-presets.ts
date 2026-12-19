export type PromoCopyPreset = {
  hookEyebrow?: string;
  hookWords?: [string, string, string];
  setupKicker?: string;
  setupTitle?: string;
  winsKicker?: string;
  winsTitle?: string;
  feelKicker?: string;
  feelTitle?: string;
  outroBadge?: string;
  outroCta?: string;
};

export type SimCopyPreset = {
  b1Eyebrow?: string;
  b1Line1: string;
  b1Line2?: string;
  b2Eyebrow?: string;
  b2Line1: string;
  b2Line2?: string;
  b3Eyebrow?: string;
  b3Line1: string;
  b3Line2?: string;
};

export const PROMO_COPY_PRESETS: Record<string, PromoCopyPreset> = {
  "beta-coming-soon": {
    hookEyebrow: "COMING SOON · JAN 4",
    hookWords: ["FULL BETA", "OPENS", "JAN 4."],
    setupKicker: "Coming Soon",
    setupTitle: "Only the good shots.",
    winsKicker: "Small Wins",
    winsTitle: "Stack your wins, every hole.",
    feelKicker: "Full Beta · Jan 4",
    feelTitle: "Capture your shining moments",
    outroBadge: "FULL BETA · JANUARY 4",
    outroCta: "scorelessgolf.com/beta",
  },
  "bad-hole-reset": {
    hookWords: ["ONE", "GREAT", "SHOT."],
    setupKicker: "Mental Reset",
    setupTitle: "Remember the pure 7-iron.",
    winsKicker: "Small Wins",
    winsTitle: "Your wins, every hole.",
    feelTitle: "Capture your shining moments",
  },
  "beginner-friendly": {
    hookWords: ["LOVE", "HOW YOU", "PLAYED."],
    setupKicker: "Every Golfer",
    setupTitle: "Every good shot still counts",
    winsKicker: "Small Wins",
    winsTitle: "Stack wins with one tap",
    feelTitle: "Capture your shining moments",
  },
  "paid-to-be-here": {
    hookWords: ["ENJOY", "THE", "WALK."],
    setupKicker: "Enjoy The Walk",
    setupTitle: "Remember the shots that felt pure",
    winsKicker: "Small Wins",
    winsTitle: "Stack wins with one tap",
    feelTitle: "Capture your shining moments",
  },
};

export const SIM_COPY_PRESETS: Record<string, SimCopyPreset> = {
  "twilight-nine": {
    b1Eyebrow: "Twilight 9",
    b1Line1: "Not every round is about the number.",
    b1Line2: "Track what's actually clicking",
    b2Eyebrow: "Small Wins",
    b2Line1: "Log every good shot.",
    b2Line2: "Leave the rest on the course",
    b3Line1: "Capture your shining moments",
    b3Line2: "even on a quick 9.",
  },
  "home-sim-morning": {
    b1Eyebrow: "Home Sim",
    b1Line1: "20 minutes before work.",
    b1Line2: "Still counts as a win",
    b2Eyebrow: "At Home",
    b2Line1: "Stack wins without playing 18.",
    b2Line2: "Every pure strike counts",
    b3Line1: "Capture your shining moments",
    b3Line2: "right from your garage.",
  },
  "confidence-builder": {
    b1Eyebrow: "Mental Game",
    b1Line1: "Confidence comes from what worked.",
    b1Line2: "Keep the shots you loved",
    b2Eyebrow: "Small Wins",
    b2Line1: "Train your brain on the wins.",
    b2Line2: "One tap per good shot",
    b3Line1: "Capture your shining moments",
    b3Line2: "and carry them to Hole 1.",
  },
  "once-a-month": {
    b1Eyebrow: "Weekend Golfer",
    b1Line1: "Only play once a month?",
    b1Line2: "No pressure. Just good golf.",
    b2Eyebrow: "Zero Pressure",
    b2Line1: "Celebrate the shots you flushed.",
    b2Line2: "Every pure strike counts",
    b3Line1: "Capture your shining moments",
    b3Line2: "every time you get out.",
  },
  "founder-story": {
    b1Eyebrow: "Why I Built This",
    b1Line1: "I built a golf app for the good shots.",
    b1Line2: "Every round has shots worth keeping",
    b2Eyebrow: "Companion App",
    b2Line1: "Keep the wins. Leave the rest.",
    b2Line2: "Works alongside your scorecard",
    b3Line1: "Capture your shining moments",
    b3Line2: "no matter where you play.",
  },
  "career-trophies": {
    b1Eyebrow: "New Trophies",
    b1Line1: "Every milestone gets celebrated.",
    b1Line2: "Works alongside your scorecard",
    b2Eyebrow: "Unlocked",
    b2Line1: "Unwrap your wins as you play.",
    b2Line2: "From first birdie to pure streaks",
    b3Line1: "Build a trophy case you're proud of",
    b3Line2: "one round at a time.",
  },
};
