import { realmPageSlugs } from "~/catalogue/paths";
import { validateCareValues, type CareSources, type CareValues } from "~/care/resolve";
import { getRealm, realms } from "~/realms/realms";
import type { SeedCatalogue } from "./types";

function careIssues(where: string, realmSlugs: readonly string[], care: CareValues, sources: CareSources): string[] {
  const issues: string[] = [];
  for (const key of Object.keys(care)) {
    const owners = realms.filter((r) => realmSlugs.includes(r.slug) && r.careFields.some((f) => f.key === key));
    if (owners.length === 0) issues.push(`${where}: ${key} is not a care field in ${realmSlugs.join(", ")}`);
    for (const realm of owners) {
      const value = care[key];
      if (value === undefined) continue;
      issues.push(...validateCareValues(realm.careFields, { [key]: value }).map((i) => `${where}: ${i}`));
    }
  }
  for (const key of Object.keys(sources)) {
    if (!(key in care)) issues.push(`${where}: a source for ${key}, which it does not set`);
  }
  return issues;
}

function duplicates(values: readonly string[]): string[] {
  return values.filter((v, i) => values.indexOf(v) !== i);
}

/** Everything that would make the catalogue wrong or unloadable, as readable lines. */
export function checkCatalogue(catalogue: SeedCatalogue): string[] {
  const issues: string[] = [];
  const groups = new Map(catalogue.careGroups.map((g) => [g.slug, g]));
  const taxa = new Map(catalogue.taxa.map((t) => [`${t.realm}/${t.slug}`, t]));

  for (const d of duplicates(catalogue.careGroups.map((g) => g.slug))) issues.push(`care group ${d} is listed twice`);
  for (const d of duplicates(catalogue.taxa.map((t) => `${t.realm}/${t.slug}`))) issues.push(`taxon ${d} is listed twice`);

  for (const group of catalogue.careGroups) {
    issues.push(...careIssues(`care group ${group.slug}`, group.realms, group.care, group.careSources ?? {}));
  }

  for (const taxon of catalogue.taxa) {
    const where = `${taxon.realm}/${taxon.slug}`;
    if ((realmPageSlugs as readonly string[]).includes(taxon.slug)) issues.push(`${where}: that address is already a page of the realm`);
    const realm = getRealm(taxon.realm);
    if (!realm) continue;
    if (taxon.parent !== undefined) {
      const parent = taxa.get(`${taxon.realm}/${taxon.parent}`);
      if (!parent) issues.push(`${where}: parent ${taxon.parent} does not exist`);
      else if (parent.rank !== "genus") issues.push(`${where}: parent ${taxon.parent} is not a genus`);
    }
    if (taxon.careGroup !== undefined) {
      const group = groups.get(taxon.careGroup);
      if (!group) issues.push(`${where}: care group ${taxon.careGroup} does not exist`);
      else if (!group.realms.includes(taxon.realm)) issues.push(`${where}: care group ${taxon.careGroup} is not in ${taxon.realm}`);
    }
    issues.push(...careIssues(where, [taxon.realm], taxon.care ?? {}, taxon.careSources ?? {}));

    const genes = taxon.genes ?? [];
    if (genes.length > 0 && taxon.rank !== "species") issues.push(`${where}: only a species has genes`);
    for (const d of duplicates(genes.map((g) => g.slug))) issues.push(`${where}: gene ${d} is listed twice`);
    for (const gene of genes) {
      const at = `${where} gene ${gene.slug}`;
      if (gene.health !== undefined && gene.healthSource === undefined) issues.push(`${at}: a health problem needs a source`);
      if (gene.superForm !== undefined && gene.inheritance !== "co-dominant") issues.push(`${at}: only a co-dominant gene has a super form`);
    }

    const variants = taxon.variants ?? [];
    if (variants.length > 0 && taxon.rank !== "species") issues.push(`${where}: only a species has variants`);
    const variantSlugs = variants.map((v) => v.slug);
    for (const d of duplicates(variantSlugs)) issues.push(`${where}: variant ${d} is listed twice`);
    for (const variant of variants) {
      const at = `${where}/${variant.slug}`;
      if (!realm.variantKinds.some((k) => k === variant.kind)) issues.push(`${at}: ${variant.kind} is not a variant kind in ${realm.slug}`);
      for (const parent of variant.parents ?? []) {
        if (parent === variant.slug) issues.push(`${at}: listed as its own parent`);
        else if (!variantSlugs.includes(parent)) issues.push(`${at}: parent ${parent} is not a variant of ${taxon.slug}`);
      }
      for (const { gene: slug, copies } of variant.genes ?? []) {
        const gene = genes.find((g) => g.slug === slug);
        if (!gene) issues.push(`${at}: gene ${slug} is not a gene of ${taxon.slug}`);
        else if (gene.inheritance === "polygenic" && copies !== 1) issues.push(`${at}: ${slug} is polygenic, so it has no copies to count`);
      }
      issues.push(...careIssues(at, [taxon.realm], variant.care ?? {}, {}));
    }
  }

  for (const mate of catalogue.tankmates) {
    for (const ref of [mate.subject, mate.companion]) {
      if (!taxa.has(ref)) issues.push(`tankmate ${mate.subject} with ${mate.companion}: ${ref} does not exist`);
    }
    if (mate.subject === mate.companion) issues.push(`tankmate ${mate.subject} is paired with itself`);
  }
  return issues;
}
