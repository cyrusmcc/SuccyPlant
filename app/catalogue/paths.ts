// Every catalogue page's address, in one place, so links and "what links here" agree.
export const groupPath = (realm: string, slug: string) => `/${realm}/care/${slug}`;
export const taxonPath = (realm: string, slug: string) => `/${realm}/${slug}`;
export const variantPath = (realm: string, taxonSlug: string, slug: string) => `/${realm}/${taxonSlug}/${slug}`;
export const genePath = (realm: string, taxonSlug: string, slug: string) => `/${realm}/${taxonSlug}/genes/${slug}`;

/** The fixed pages under a realm in app/routes.ts. A taxon with one of these slugs could never be reached. */
export const realmPageSlugs = ["care", "tankmates", "a-to-z", "newest", "random", "genes"] as const;
