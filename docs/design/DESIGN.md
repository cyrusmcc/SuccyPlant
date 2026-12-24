# nichepedia: design

## 1. The idea

### 1.1 One line
The wiki for whatever you got way too into: every species, line, morph and gene that people keep,
care that keepers agree on, and a place for your own collection.

### 1.2 Pillars
- **Care is written once.** Most species and nearly every line share care with their relatives.
  Care lives where it is true and is inherited, so a page shows the differences, not a copy (§4).
- **One realm at a time.** Most keepers care about one hobby. Each realm is its own front door;
  the others stay one click away but never crowd it (§2).
- **Your collection is the reason to come back.** Guides bring people in; logging tanks, water and
  breeding keeps them (§3).
- **Keepers write it, carefully.** Edits are reviewed and every value has a source or says it needs
  one (§7).
- **Every page leads somewhere.** nichepedia is an encyclopedia you fall into: each page hands you the
  next one, through its relatives, look-alikes, tankmates and shared genes, and nothing is a dead
  end (§11). The dive is what brings keepers in; their collection is what keeps them.
- **Room for photos.** Keepers' photos are the most alive thing on the site and get space on every
  page that can use them.

### 1.3 Who it is for first
A shrimp keeper with three to fifteen tanks who tracks water, breeds colour lines and keeps their
records in a spreadsheet today. Every realm launches, but this keeper decides what "good" means for
the first version.

## 2. Realms

### 2.1 The four realms
Shrimp, fish, plants and reptiles, all at launch. Inverts come later. Each realm goes by its
plain name, with its own accent colour and its own set of care fields and variant kinds, defined as
data (`app/realms/realms.ts`).

### 2.2 Addresses
One site, at `succy.icdtea.com` until nichepedia has an address of its own, each realm at a path: `/shrimp`, `/fish`, `/plants`, `/reptiles`.
One account works everywhere.

### 2.3 A realm's front door
A realm's home shows only that realm: the keeper's own tanks or enclosures first when signed in,
then care guides, then shelves of genera a hobbyist would recognise (cacti, succulents, geckos), each
genus with a picture and the names people know it by, then recent changes and questions waiting for
help. Other realms are in the header, nowhere else on the page.

### 2.4 Shrimp and fish share one water world
Shrimp and fish are separate realms on one shared model of a tank. A tank can hold both. A tankmate
guide says which fish are safe with which shrimp (§6), and a care group may cover species from both
realms when their water is the same.

### 2.5 The home page
The one page where every realm shows up together. It opens with what the site is and how many pages
it has, then drawn tiles that go straight to a realm or one of its shelves, today's rabbit hole,
the biggest genera, and the reader's trail this visit. A rabbit hole is a short, hand-picked story
that starts on one page and names where to go next; everybody gets the same one all day.

### 2.6 Search
A box in the header on every page. It finds a page by any name it goes by, hobby, scientific or
outdated, and finds shelves too. Results are kept in a box per realm.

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

### 5.4 Genus and family pages ⚑ WIP
Every level of the tree above species has a page: what is in it, with photos, a short summary, and
the way up and down the tree.

### 5.5 Genes and traits ⚑ WIP
A gene (piebald, mack snow) or a selected trait bred up over generations (tangerine) has a page of
its own: how it is inherited (recessive, co-dominant, dominant, or polygenic), what it looks like
alone, its super form where there is one, known health problems stated plainly with a source, and
every variant that carries it.

### 5.6 Morph combinations ⚑ WIP
A combination is a variant made of named genes. Its page lists those genes and links to each, so a
reader can climb from any combination to its parts and down to everything else built from them. A
morph calculator stays later (§8.2); this is the data it would run on.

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
All four realms; care guides with inheritance; species and variant pages; genus, gene and
combination pages; hobby names and search; the tankmate guide; exploring (§11); favourites and
lists (§12); the open-data catalogue for all four realms (§13); collections with journals, photos, QR labels, offline quick log, reminders and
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
| 2026-12-22 | succy is an encyclopedia you fall into, built before collections: §11 to §13 and §5.4 to §5.6 | owner's direction: the dive brings keepers in and collections keep them; 102 pages give nothing to fall into |
| 2026-12-23 | Photos come from iNaturalist as well as Commons, several to a page and on cards, open licences only | owner's direction to pull as many as we can; one picture per page left half the species and every card bare |
| 2026-12-24 | Photos from more sources, and non-commercial ones on pages that would otherwise have fewer than three | owner's direction to pull from anywhere possible; the licence is kept with each photo, so they can be taken out if succy ever charges or carries ads |
| 2026-12-24 | Cacti, succulents and the other missing hobby groups are imported, and a realm is browsed by shelves of genera | owner found no succulents or cacti; a list of every species stopped being readable past a thousand pages, and a to z still has it |
| 2026-12-24 | The site is called nichepedia, and realms go by their plain names | owner chose it from three directions; succy only ever fitted succulents, and the site is a wiki first |
| 2026-12-24 | The nichepedia look replaces the field guide: lime header, white boxes with dark title bars, blue links | owner's choice; it should read as a wiki for nerds, not a notebook |
| 2026-12-24 | Accounts can be downloaded and deleted, every page foots with about and privacy, and mistakes are reported as GitHub issues (§14) | owner asked for everything release needs; people should know what is kept about them and be able to leave with it |

## 10. Open questions
- Collection fields per realm, reminder kinds and the CSV import format (§3).
- Who reviews edits and how trust is earned (§7).
- Photo storage, sizes and moderation.
- Which sources count for a care value.

## 11. Exploring ⚑ WIP
The pull of an encyclopedia, built from the data so it grows with the catalogue.

- **See also.** Every page ends in a shelf of short rows, one per kind of relation (family tree,
  look-alikes, genus siblings, shared genes, tankmates, same care), photos first.
- **Links in the text.** Names in summaries link to their pages from the hobby-name table, without
  writers having to link them.
- **What links here.** Every page lists the pages that point at it.
- **Indexes.** A to Z per realm, every gene, every line, newest pages.
- **The trail.** A strip under the header shows the last pages the reader came through. It lives
  in the browser for the visit only; nothing is stored or sent.
- **Random page,** a button in the header, scoped to the realm the reader is in, or to the whole
  site outside one.
- **Keep going.** The foot of every page offers one unseen page a hop or two away.
- **Realm ring.** A webring row at the foot of each realm, the one way realms point at each other
  besides links between things that share a tank.

Realms still never mix on one page (§2.3); crossing between them is always a link out.

## 12. Favourites and lists ⚑ WIP
A signed-in keeper can heart any page and sort favourites into named lists, which may mix realms. A
favourite can carry a private one-line note. Lists are private by default; a shared list gets its
own page and is shown on the pages of what it holds. Each page shows how many keepers have it in a
list. There are no likes on lists and no follower counts. Favourites are separate from "i keep
these", which belongs to the collection (§3).

## 13. Where pages come from ⚑ WIP
Pages are filled in layers, each credited where it shows:

| layer | source | licence |
|---|---|---|
| taxonomy and synonyms | GBIF Backbone Taxonomy | CC BY 4.0 |
| common names, links to articles and photos | Wikidata | CC0 |
| a short intro | Wikipedia | CC BY-SA |
| photos | Wikimedia Commons, iNaturalist, GBIF's other publishers (Pl@ntNet and more), Openverse (Flickr and more) | per photo, with its credit line: public domain, CC0, CC BY or CC BY-SA; CC BY-NC where a page would otherwise look bare |
| care, variants, grades, genes, tankmates | keepers and nichepedia | nichepedia's own |

Only groups the hobby keeps are imported, listed per realm, by a script run on the server, never a
call per page view. A page with no care written yet says so and invites a keeper to start it. Gene
and morph content is written, never copied from other morph sites.

## 14. Accounts and the small print
Every page foots with an about page, a privacy page and a way to say something is wrong. The about
page credits where names, words and photos come from and how a photographer gets a photo taken down.
The privacy page says in plain words what is kept, and is only ever as true as the code: it changes
with it. A signed-in keeper can download their name, email, favourites, notes and lists, change their password, and delete
their account and everything in it at once. The only email nichepedia sends is a link to choose a
new password, for keepers who ask. Search engines get a sitemap, and each page describes itself to
them and to a link pasted in a chat.
