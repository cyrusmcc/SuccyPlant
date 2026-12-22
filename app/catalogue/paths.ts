// Every catalogue page's address, in one place, so links and "what links here" agree.
export const groupPath = (realm: string, slug: string) => `/${realm}/care/${slug}`;
export const taxonPath = (realm: string, slug: string) => `/${realm}/${slug}`;
export const variantPath = (realm: string, taxonSlug: string, slug: string) => `/${realm}/${taxonSlug}/${slug}`;
