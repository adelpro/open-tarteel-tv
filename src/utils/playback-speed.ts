export const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;

export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

/** Advance playback speed through the fixed TV preset loop. */
export function getNextPlaybackSpeed(current: PlaybackSpeed): PlaybackSpeed {
  const index = PLAYBACK_SPEEDS.indexOf(current);
  if (index === -1) return 1;
  return PLAYBACK_SPEEDS[(index + 1) % PLAYBACK_SPEEDS.length];
}

/** Display string for the cycling speed button. */
export function formatPlaybackSpeed(rate: PlaybackSpeed): string {
  return `${rate}×`;
}
