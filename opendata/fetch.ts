// The importer's only door to the network, so tests can hand it recorded answers instead.
export type FetchJson = (url: string) => Promise<unknown>;

// Wikimedia asks automated clients to name themselves; this names the site, not a person.
const USER_AGENT = "succy-opendata-import/1.0 (https://succy.icdtea.com)";

const ATTEMPTS = 6;
const MAX_WAIT_MS = 120_000;
/** A source that asks for longer than this has used up a quota; asking again sooner only gets refused again. */
const TOO_LONG_MS = 10 * 60 * 1000;

/** A source that won't answer any more questions for now, which an optional one can be left out for. */
export class SourceSpent extends Error {}

/**
 * How long to wait before asking again, or undefined when asking again won't help. A source that is
 * busy (429) or briefly down (502 to 504) is waited on, as long as it says when to come back or for
 * a doubling pause; anything else is a real failure, and so is being told to wait for longer than an
 * import should.
 */
export function retryDelay(status: number, retryAfter: string | null, attempt: number): number | undefined {
  if (attempt >= ATTEMPTS || ![429, 502, 503, 504].includes(status)) return undefined;
  const seconds = retryAfter === null ? Number.NaN : Number(retryAfter);
  if (seconds * 1000 > TOO_LONG_MS) return undefined;
  const wait = Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : 5000 * 2 ** (attempt - 1);
  return Math.min(wait, MAX_WAIT_MS);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PAUSE_MS = 250;
// iNaturalist asks for no more than sixty requests a minute.
const SLOWER_HOSTS: Readonly<Record<string, number>> = { "api.inaturalist.org": 1100 };

/** Hands out start times that keep requests to one host a pause apart, however many ask at once. */
export function pacer(now: () => number = Date.now): (url: string) => number {
  const free = new Map<string, number>();
  return (url) => {
    const { host } = new URL(url);
    const asked = now();
    const start = Math.max(asked, free.get(host) ?? 0);
    free.set(host, start + (SLOWER_HOSTS[host] ?? PAUSE_MS));
    return start - asked;
  };
}

/** Fetches with a pause between requests to the same source, to stay well inside its limits. */
export function politeFetch(): FetchJson {
  const waitFor = pacer();
  return async (url) => {
    for (let attempt = 1; ; attempt++) {
      await sleep(waitFor(url));
      const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" } });
      if (response.status === 404) return undefined;
      if (response.ok) return (await response.json()) as unknown;
      const delay = retryDelay(response.status, response.headers.get("retry-after"), attempt);
      if (delay === undefined) {
        const message = `${url} answered ${response.status}`;
        throw response.status === 429 ? new SourceSpent(message) : new Error(message);
      }
      console.log(`${new URL(url).host} answered ${response.status}, asking again in ${Math.round(delay / 1000)}s`);
      await sleep(delay);
    }
  };
}
