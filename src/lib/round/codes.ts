/** What keys and codes look like. Shared by the browser and the server. */

/** 256 random bits, written with 43 characters that are safe in a link. */
export const KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/** Letters and digits that are hard to mix up when someone writes them down. */
export const CODE_LETTERS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** "7K2MXQ94D0TR5HBV" becomes "7K2M-XQ94-D0TR-5HBV". */
export const groupCode = (letters: string): string => letters.replace(/(.{4})(?=.)/g, "$1-");

/** Forgives small letters, spaces and look-alikes. Null when it can't be a code. */
export function readCode(input: string): string | null {
  const letters = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  if (letters.length !== 16 || [...letters].some((letter) => !CODE_LETTERS.includes(letter))) {
    return null;
  }
  return groupCode(letters);
}
