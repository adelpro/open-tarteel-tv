/** Keep only letters from the active UI script. Never mutate the input. */
export function filterLettersByScript(
  letters: string[],
  script: 'ar' | 'en',
): string[] {
  const pattern = script === 'ar' ? /[\u0600-\u06FF]/ : /[A-Z]/;
  return letters.filter((letter) => pattern.test(letter));
}
