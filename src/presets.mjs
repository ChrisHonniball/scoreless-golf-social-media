/**
 * Viewport and output presets for ScorelessGolf social media recordings.
 */

export const DEFAULT_PRESET = "phone-9x16";

export const PRESETS = {
  "phone-9x16": {
    viewport: { width: 390, height: 694 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    srcSize: { width: 1170, height: 2082 },
    outputSize: { width: 1080, height: 1920 },
  },
  "phone-4x5": {
    viewport: { width: 390, height: 488 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    srcSize: { width: 1170, height: 1464 },
    outputSize: { width: 1080, height: 1350 },
  },
  "phone-iphone": {
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    srcSize: { width: 1179, height: 2556 },
    outputSize: null,
  },
  desktop: {
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
    isMobile: false,
    hasTouch: false,
    srcSize: { width: 2560, height: 1440 },
    outputSize: null,
  },
};

export function getPreset(name = DEFAULT_PRESET) {
  const preset = PRESETS[name];
  if (!preset) {
    throw new Error(
      `Unknown preset "${name}". Valid presets: ${Object.keys(PRESETS).join(", ")}`,
    );
  }
  return preset;
}
