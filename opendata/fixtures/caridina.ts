// Recorded-shape answers for one genus, trimmed to the fields the importer reads. Keys and texts are
// illustrative, not GBIF's or Wikipedia's real ones.
import type { FetchJson } from "../fetch";

const answers: [string, unknown][] = [
  [
    "rank=GENUS&status=ACCEPTED&limit=20&q=caridina",
    {
      results: [
        { key: 90, canonicalName: "Caridina", rank: "GENUS", taxonomicStatus: "ACCEPTED", kingdom: "Plantae" },
        { key: 91, canonicalName: "Caridinae", rank: "GENUS", taxonomicStatus: "ACCEPTED", kingdom: "Animalia", class: "Malacostraca" },
        { key: 100, canonicalName: "Caridina", rank: "GENUS", taxonomicStatus: "ACCEPTED", kingdom: "Animalia", class: "Malacostraca" },
      ],
    },
  ],
  ["rank=GENUS&status=ACCEPTED&limit=20&q=nowhere", { results: [] }],
  [
    "higherTaxonKey=100&rank=SPECIES&status=ACCEPTED&limit=100&offset=0",
    {
      endOfRecords: true,
      results: [
        { key: 101, canonicalName: "Caridina cantonensis", rank: "SPECIES", taxonomicStatus: "ACCEPTED" },
        { key: 102, canonicalName: "Caridina multidentata", rank: "SPECIES", taxonomicStatus: "ACCEPTED" },
        { key: 103, canonicalName: "Caridina obscura", rank: "SPECIES", taxonomicStatus: "ACCEPTED" },
      ],
    },
  ],
  ["/species/101/synonyms", { results: [{ canonicalName: "Neocaridina cantonensis" }] }],
  ["/species/102/synonyms", { results: [{ canonicalName: "Caridina japonica" }, { canonicalName: "Caridina japonica" }] }],
  [
    "query.wikidata.org",
    {
      results: {
        bindings: [
          { item: { value: "http://www.wikidata.org/entity/Q1" }, gbif: { value: "101" }, article: { value: "https://en.wikipedia.org/wiki/Caridina_cantonensis" } },
          {
            item: { value: "http://www.wikidata.org/entity/Q2" },
            gbif: { value: "102" },
            name: { value: "Amano shrimp" },
            article: { value: "https://en.wikipedia.org/wiki/Caridina_multidentata" },
            image: { value: "http://commons.wikimedia.org/wiki/Special:FilePath/Amano%20shrimp.jpg" },
          },
          { item: { value: "http://www.wikidata.org/entity/Q2" }, gbif: { value: "102" }, name: { value: "Japanese swamp shrimp" } },
          { item: { value: "http://www.wikidata.org/entity/Q3" }, gbif: { value: "103" } },
          { item: { value: "http://www.wikidata.org/entity/Q4" }, gbif: { value: "104" }, article: { value: "https://en.wikipedia.org/wiki/Not_asked_for" } },
        ],
      },
    },
  ],
  ["/page/summary/Caridina_cantonensis", { type: "standard", extract: "Caridina cantonensis is a freshwater shrimp." }],
  ["/page/summary/Caridina_multidentata", { type: "standard", extract: "Caridina multidentata, the Amano shrimp, eats algae." }],
  [
    "commons.wikimedia.org/w/api.php",
    {
      query: {
        pages: {
          "1": {
            imageinfo: [
              {
                thumburl: "https://upload.wikimedia.org/amano-800px.jpg",
                descriptionurl: "https://commons.wikimedia.org/wiki/File:Amano_shrimp.jpg",
                extmetadata: { Artist: { value: '<a href="//x">A. Keeper</a> &amp; friend' }, LicenseShortName: { value: "CC BY-SA 3.0" } },
              },
            ],
          },
        },
      },
    },
  ],
];

/** Answers each URL from the recorded set, and fails loudly on one the importer wasn't expected to ask. */
export const sampleFetch: FetchJson = (url) => {
  const hit = answers.find(([part]) => url.includes(part));
  if (!hit) return Promise.reject(new Error(`no sample answer for ${url}`));
  return Promise.resolve(hit[1]);
};
