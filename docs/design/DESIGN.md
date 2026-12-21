# succy: design

## 1. The idea

### 1.1 One line
A place to keep track of what you keep: care that keepers agree on, a log for every tank and
enclosure, and a family tree for every line you breed.

### 1.2 Pillars
- **Care is written once.** Most species and nearly every line share care with their relatives.
  Care lives where it is true and is inherited, so a page shows the differences, not a copy (§4).
- **One realm at a time.** Most keepers care about one hobby. Each realm is its own front door;
  the others stay one click away but never crowd it (§2).
- **Your collection is the reason to come back.** Guides bring people in; logging tanks, water and
  breeding keeps them (§3).
- **Keepers write it, carefully.** Edits are reviewed and every value has a source or says it needs
  one (§7).
- **Room for photos.** Keepers' photos are the most alive thing on the site and get space on every
  page that can use them.

### 1.3 Who it is for first
A shrimp keeper with three to fifteen tanks who tracks water, breeds colour lines and keeps their
records in a spreadsheet today. Every realm launches, but this keeper decides what "good" means for
the first version.

## 2. Realms

### 2.1 The four realms
Shrimp, fish, plants and reptiles, all at launch. Inverts come later. Each realm has its own name
in the succy family (succyshrimp, succyfish, succyplant, succyreptile), its own accent colour, and
its own set of care fields and variant kinds, defined as data (`app/realms/realms.ts`).

### 2.2 Addresses
One site at `succy.icdtea.com`, each realm at a path: `/shrimp`, `/fish`, `/plants`, `/reptiles`.
One account works everywhere.

### 2.3 A realm's front door
A realm's home shows only that realm: the keeper's own tanks or enclosures first when signed in,
then care guides, new photos, recent changes and questions waiting for help. Other realms are in the
header, nowhere else on the page.

### 2.4 Shrimp and fish share one water world
Shrimp and fish are separate realms on one shared model of a tank. A tank can hold both. A tankmate
guide says which fish are safe with which shrimp (§6), and a care group may cover species from both
realms when their water is the same.

## 3. Collections ⚑ WIP
A keeper's collection is their tanks, enclosures and plants, each with what lives in it, a journal
of water tests and events, and photos. Collections are private by default; a keeper chooses what to
show. At launch a tank or enclosure gets a printable label with a QR code that opens its quick log
on a phone, the quick log works offline and syncs later, reminders are per tank, and a keeper can
import an existing spreadsheet as CSV. Exact fields, reminder kinds and the import format are open.

## 4. Care

### 4.1 Care is inherited
Care values are written on the most general level they are true for and flow downward: a **care
group** (for example soft water caridina), then a **species**, then a **variant** (a line, strain,
cultivar, morph or locality). Each level stores only what differs from the level above. A page
shows the resolved care, says where each value comes from, and when nothing differs says so plainly
("same as soft water caridina, no differences"). A value at a lower level that matches the one above
is not a difference and is not shown as one.

### 4.2 Care fields
Each realm defines its fields. A field is either a **range** with a unit, a scale and ticks (ph,
gh, temperature, humidity) drawn as a bar on its scale, or a **choice** from a fixed list (light,
watering, pet safety). Values outside a field's scale or options are rejected.

### 4.3 Your tank against the guide
When a signed-in keeper looks at care, their own latest reading for a tank that holds the species
is marked on each range.

### 4.4 Ranges from keepers' tanks ⚑ WIP
Ranges may later be backed by what keepers' tanks actually run at. Only tanks whose owners opt in
count, and a figure is shown only once at least ten tanks back it.

## 5. Taxonomy and names

### 5.1 The tree
Species sit in a taxonomic tree and each points at the care group it belongs to. A care group can
span genera, and in aquatics, realms.

### 5.2 Variants
A variant belongs to a species and has a kind from its realm (line, strain, colour form, cultivar,
morph, locality). A variant page leads with how to identify it, its grades with photos, and its
lineage: which variants it came from. Its care is the inherited care plus any overrides.

### 5.3 Hobby names
Keepers' names (crystal red, "snake plant", trade names) are separate from scientific names. A
name can point at a species or a variant, several names can point at one thing, and search finds
either.

## 6. Tankmates
A tankmate entry pairs two species and says one of: **safe**, **safe with adults only**, or **eats
them**, with a source. The shrimp realm's "which fish are safe with shrimp?" guide is built from these
entries.

## 7. Keepers editing ⚑ WIP
Care, names and tankmate entries are edited by keepers. An edit is reviewed before it goes live and
shows exactly what it changes, and how many pages it reaches. Pages carry short keeper tips rather
than open comment threads. Every value has a source or is marked as needing one. Who can review,
and how trust is earned, is open.

## 8. Launch scope

### 8.1 At launch
All four realms; care guides with inheritance; species and variant pages; hobby names and search;
the tankmate guide; collections with journals, photos, QR labels, offline quick log, reminders and
CSV import; keeper tips; reviewed edits; a public read API and exports of your own data.

### 8.2 Not at launch
A blog, a breeder or seller flag, and open comment threads are cut. A morph and genetics calculator,
reading test strips from a photo, and an MCP server for assistants come later.

## 9. Decision log

| date | decision | reason |
|---|---|---|
| 2026-12 | One site with realms, not separate sites per hobby | one account, one codebase, shared aquatics model; keepers still get a front door per hobby |
| 2026-12 | All four realms at launch | owner's call; shrimp keepers still define the first version's bar |
| 2026-12 | `succy.icdtea.com`, realms at paths | owner's domain; one cookie, one deploy |
| 2026-12 | Field guide look | chosen from three directions; keeps the original pastel, hand-lettered charm |
| 2026-12 | Keeper tips instead of comment threads; no blog; no breeder flag at launch | moderation load for one maintainer, and none of them serve the core loop |

## 10. Open questions
- Collection fields per realm, reminder kinds and the CSV import format (§3).
- Who reviews edits and how trust is earned (§7).
- Photo storage, sizes and moderation.
- Which sources count for a care value.
