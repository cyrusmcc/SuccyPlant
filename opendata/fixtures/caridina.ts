// Recorded-shape answers for one genus, trimmed to the fields the importer reads. Keys and texts are
// illustrative, not GBIF's or Wikipedia's real ones.
import type { FetchJson } from "../fetch";

export const commonsFile = (name: string, artist: string, licence: string, mime = "image/jpeg") => ({
  title: `File:${name}`,
  imageinfo: [
    {
      mime,
      thumburl: `https://upload.wikimedia.org/${name.replace(/ /g, "_")}`,
      descriptionurl: `https://commons.wikimedia.org/wiki/File:${name.replace(/ /g, "_")}`,
      extmetadata: { Artist: { value: artist }, LicenseShortName: { value: licence } },
    },
  ],
});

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
  ["rank=GENUS&status=ACCEPTED&limit=20&q=euphorbia", { results: [{ key: 95, canonicalName: "Denisophytum", rank: "GENUS", taxonomicStatus: "ACCEPTED", kingdom: "Plantae" }] }],
  ["rank=GENUS&kingdom=Plantae&name=euphorbia", { usageKey: 96, canonicalName: "Euphorbia", rank: "GENUS", status: "DOUBTFUL", matchType: "EXACT", kingdom: "Plantae", class: "Magnoliopsida" }],
  ["/species/match?strict=true&rank=GENUS", { matchType: "NONE", synonym: false }],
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
            category: { value: "Caridina multidentata" },
            inat: { value: "555" },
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
    "generator=categorymembers",
    {
      query: {
        pages: {
          "1": commonsFile("Amano shrimp.jpg", "A. Keeper", "CC BY-SA 3.0"),
          "2": commonsFile("Amano on moss.jpg", "B. Keeper", "CC0"),
          "3": commonsFile("Amano range map.jpg", "C. Mapper", "CC0"),
          "4": commonsFile("Amano anonymous.jpg", "", "Public domain"),
          "5": commonsFile("Amano old licence.jpg", "D. Keeper", "GFDL"),
          "6": commonsFile("Amano outline.svg", "E. Drawer", "CC0", "image/svg+xml"),
        },
      },
    },
  ],
  // Caridina cantonensis has nothing on Commons or iNaturalist here, so the wider sources are asked.
  ["generator=search", {}],
  ["api.inaturalist.org/v1/taxa?rank=species", { results: [{ id: 9, name: "Caridina serrata", matched_term: "Caridina serrata" }] }],
  [
    "occurrence/search?taxonKey=101",
    {
      results: [
        {
          key: 71,
          media: [{ type: "StillImage", identifier: "https://photos.example/71.jpg", license: "http://creativecommons.org/licenses/by-nc/4.0/", rightsHolder: "F. Hobbyist" }],
        },
        {
          key: 72,
          media: [
            { type: "StillImage", identifier: "https://photos.example/72.jpg", license: "All rights reserved", rightsHolder: "G. Closed" },
            { type: "StillImage", identifier: "https://photos.example/72b.jpg", license: "http://creativecommons.org/licenses/by/4.0/legalcode", creator: "H. Open" },
          ],
        },
        {
          key: 73,
          media: [{ type: "StillImage", identifier: "https://inaturalist-open-data.s3.amazonaws.com/photos/9/original.jpg", license: "http://creativecommons.org/licenses/by/4.0/", creator: "I. Twice" }],
        },
      ],
    },
  ],
  [
    "api.openverse.org",
    {
      results: [
        { title: "Caridina cantonensis", url: "https://live.staticflickr.com/1.jpg", foreign_landing_url: "https://www.flickr.com/photos/j/1", creator: "J. Flickr", license: "by-sa", license_version: "2.0", source: "flickr", tags: [] },
        { title: "Canton tower", url: "https://live.staticflickr.com/2.jpg", foreign_landing_url: "https://www.flickr.com/photos/k/2", creator: "K. Tower", license: "by", license_version: "2.0", source: "flickr", tags: [{ name: "canton" }] },
      ],
    },
  ],
  [
    "api.inaturalist.org/v1/taxa/555",
    {
      results: [
        {
          id: 555,
          taxon_photos: [
            { photo: { id: 1, url: "https://inaturalist-open-data.s3.amazonaws.com/photos/1/square.jpg", license_code: "cc-by", attribution: "(c) river walker, some rights reserved (CC BY)" } },
            { photo: { id: 2, url: "https://static.inaturalist.org/photos/2/square.jpg", license_code: "cc-by-nc", attribution: "(c) no selling, some rights reserved (CC BY-NC)" } },
            { photo: { id: 3, url: "https://static.inaturalist.org/photos/3/square.jpg", license_code: null, attribution: "(c) all mine, all rights reserved" } },
          ],
        },
      ],
    },
  ],
  [
    "api.inaturalist.org/v1/observations?taxon_id=555",
    {
      results: [
        {
          photos: [
            { id: 4, url: "https://inaturalist-open-data.s3.amazonaws.com/photos/4/square.jpeg", license_code: "cc0", attribution: "no rights reserved, uploaded by stream finder" },
            { id: 5, url: "https://inaturalist-open-data.s3.amazonaws.com/photos/5/square.jpeg", license_code: "cc0", attribution: "no rights reserved, uploaded by stream finder" },
          ],
        },
        { photos: [{ id: 1, url: "https://inaturalist-open-data.s3.amazonaws.com/photos/1/square.jpg", license_code: "cc-by", attribution: "(c) river walker, some rights reserved (CC BY)" }] },
      ],
    },
  ],
  [
    "commons.wikimedia.org/w/api.php",
    {
      query: {
        pages: {
          "1": {
            title: "File:Amano shrimp.jpg",
            imageinfo: [
              {
                mime: "image/jpeg",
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
