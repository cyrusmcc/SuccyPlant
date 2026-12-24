// DESIGN.md §13: which licences a photo may carry, written the way nichepedia prints them.

/** Free for anyone to show with credit. */
const OPEN = /^(public domain|cc0|cc by(-sa)?( \d|$))/;
/** Free to show with credit as long as the site isn't commercial; only used where nothing open exists. */
const NON_COMMERCIAL = /^cc by-nc(-sa)?( \d|$)/;

export const isOpen = (licence: string) => OPEN.test(licence);
export const isUsable = (licence: string) => isOpen(licence) || NON_COMMERCIAL.test(licence);

/** Reads a Creative Commons address, which is how GBIF's publishers write most licences. */
export function fromUrl(url: string): string | undefined {
  if (/creativecommons\.org\/publicdomain\/zero/.test(url)) return "cc0";
  if (/creativecommons\.org\/publicdomain\/mark/.test(url)) return "public domain";
  const cc = /creativecommons\.org\/licenses\/([a-z-]+)(?:\/(\d\.\d))?/.exec(url);
  return cc ? `cc ${cc[1]}${cc[2] ? ` ${cc[2]}` : ""}` : undefined;
}
