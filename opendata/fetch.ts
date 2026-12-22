// The importer's only door to the network, so tests can hand it recorded answers instead.
export type FetchJson = (url: string) => Promise<unknown>;

// Wikimedia asks automated clients to name themselves; this names the site, not a person.
const USER_AGENT = "succy-opendata-import/1.0 (https://succy.icdtea.com)";

/** Fetches one URL at a time with a pause between, to stay well inside every source's limits. */
export function politeFetch(pauseMs = 250): FetchJson {
  let last = 0;
  return async (url) => {
    const wait = last + pauseMs - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    last = Date.now();
    const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" } });
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`${url} answered ${response.status}`);
    return (await response.json()) as unknown;
  };
}
