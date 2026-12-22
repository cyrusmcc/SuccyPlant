// The importer's only door to the network, so tests can hand it recorded answers instead.
export type FetchJson = (url: string) => Promise<unknown>;

// Wikimedia asks automated clients to name themselves; this names the site, not a person.
const USER_AGENT = "succy-opendata-import/1.0 (https://succy.icdtea.com)";

const ATTEMPTS = 6;
const MAX_WAIT_MS = 120_000;

/**
 * How long to wait before asking again, or undefined when asking again won't help. A source that is
 * busy (429) or briefly down (502 to 504) is waited on, as long as it says when to come back or for
 * a doubling pause; anything else is a real failure.
 */
export function retryDelay(status: number, retryAfter: string | null, attempt: number): number | undefined {
  if (attempt >= ATTEMPTS || ![429, 502, 503, 504].includes(status)) return undefined;
  const seconds = retryAfter === null ? Number.NaN : Number(retryAfter);
  const wait = Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : 5000 * 2 ** (attempt - 1);
  return Math.min(wait, MAX_WAIT_MS);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fetches one URL at a time with a pause between, to stay well inside every source's limits. */
export function politeFetch(pauseMs = 250): FetchJson {
  let last = 0;
  return async (url) => {
    for (let attempt = 1; ; attempt++) {
      const wait = last + pauseMs - Date.now();
      if (wait > 0) await sleep(wait);
      last = Date.now();
      const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" } });
      if (response.status === 404) return undefined;
      if (response.ok) return (await response.json()) as unknown;
      const delay = retryDelay(response.status, response.headers.get("retry-after"), attempt);
      if (delay === undefined) throw new Error(`${url} answered ${response.status}`);
      console.log(`${new URL(url).host} answered ${response.status}, asking again in ${Math.round(delay / 1000)}s`);
      await sleep(delay);
    }
  };
}
