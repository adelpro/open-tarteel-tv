export type TvTypeScale = {
  display: number;
  title: number;
  body: number;
  caption: number;
  chip: number;
  minTarget: number;
};

/**
 * Fixed type and hit-target scales for TV widths. Values are chosen once per
 * breakpoint so every component reads the same numbers instead of repeating
 * its own `isWide` / `isVeryWide` ladder.
 */
export function getTvTypeScale(width: number): TvTypeScale {
  if (width >= 2800) {
    return {
      display: 38,
      title: 34,
      body: 24,
      caption: 21,
      chip: 24,
      minTarget: 64,
    };
  }
  if (width >= 2200) {
    return {
      display: 34,
      title: 30,
      body: 22,
      caption: 19,
      chip: 22,
      minTarget: 56,
    };
  }
  if (width >= 1600) {
    return {
      display: 30,
      title: 26,
      body: 20,
      caption: 17,
      chip: 20,
      minTarget: 48,
    };
  }
  return {
    display: 26,
    title: 22,
    body: 18,
    caption: 15,
    chip: 18,
    minTarget: 48,
  };
}
