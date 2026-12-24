// DESIGN.md §2.5: today's rabbit hole, a hand-picked way into the site. Each starts on one page and names where to go next.
import type { RealmSlug } from "~/realms/schema";

type Step = { name: string; to: string };
export type RabbitHole = { realm: RealmSlug; title: string; text: string; doodle: string; start: Step; next: readonly Step[] };

export const rabbitHoles: readonly [RabbitHole, ...RabbitHole[]] = [
  {
    realm: "reptiles",
    title: "One gecko, three genes, and a name for every mix",
    text: "Leopard gecko morphs are recipes. Two copies of mack snow make a super snow, and it only gets nerdier from there.",
    doodle: "gecko",
    start: { name: "leopard gecko", to: "/reptiles/eublepharis-macularius" },
    next: [
      { name: "mack snow", to: "/reptiles/eublepharis-macularius/genes/mack-snow" },
      { name: "super snow", to: "/reptiles/eublepharis-macularius/super-snow" },
      { name: "tremper albino", to: "/reptiles/eublepharis-macularius/genes/tremper-albino" },
    ],
  },
  {
    realm: "shrimp",
    title: "Seven grades of red and white",
    text: "Crystal reds are graded from C up to SSS, mostly by how much white they carry. The top grade is nearly all white, with one small mark on the head.",
    doodle: "shrimp",
    start: { name: "crystal red", to: "/shrimp/caridina-cantonensis/crystal-red" },
    next: [
      { name: "crystal black", to: "/shrimp/caridina-cantonensis/crystal-black" },
      { name: "bee shrimp", to: "/shrimp/caridina-cantonensis" },
      { name: "soft water caridina", to: "/shrimp/care/soft-water-caridina" },
    ],
  },
  {
    realm: "plants",
    title: "The cactus that looks soft",
    text: "Bunny ears cactus has no long spines. Those fuzzy dots are tufts of tiny barbed hairs, and they come off in your fingers.",
    doodle: "cactus",
    start: { name: "bunny ears cactus", to: "/plants/opuntia-microdasys" },
    next: [{ name: "opuntia", to: "/plants/opuntia" }],
  },
  {
    realm: "reptiles",
    title: "A snake with patches missing",
    text: "Piebald ball pythons have stretches of plain white, but only when both parents pass the gene on. Then somebody crossed one with a banana.",
    doodle: "snake",
    start: { name: "piebald", to: "/reptiles/python-regius/genes/piebald" },
    next: [
      { name: "banana", to: "/reptiles/python-regius/genes/banana" },
      { name: "banana pied", to: "/reptiles/python-regius/banana-pied" },
      { name: "clown", to: "/reptiles/python-regius/genes/clown" },
    ],
  },
  {
    realm: "shrimp",
    title: "Red, blue, yellow and green, all one shrimp",
    text: "Red cherry, blue dream and green jade are the same species. Put them in one tank and they will interbreed.",
    doodle: "shrimp",
    start: { name: "cherry shrimp", to: "/shrimp/neocaridina-davidi" },
    next: [
      { name: "red cherry", to: "/shrimp/neocaridina-davidi/red-cherry" },
      { name: "blue dream", to: "/shrimp/neocaridina-davidi/blue-dream" },
      { name: "green jade", to: "/shrimp/neocaridina-davidi/green-jade" },
    ],
  },
  {
    realm: "plants",
    title: "Two plants, one name",
    text: "Two different monsteras get sold as swiss cheese plant. One grows huge split leaves. The other stays smaller and is full of holes.",
    doodle: "monstera",
    start: { name: "monstera deliciosa", to: "/plants/monstera-deliciosa" },
    next: [
      { name: "monstera adansonii", to: "/plants/monstera-adansonii" },
      { name: "the whole genus", to: "/plants/monstera" },
    ],
  },
];

const DAY = 24 * 60 * 60 * 1000;

/** The same one for everybody all day, and a new one at midnight UTC. */
export function rabbitHoleFor(date: Date): RabbitHole {
  return rabbitHoles[Math.floor(date.getTime() / DAY) % rabbitHoles.length] ?? rabbitHoles[0];
}
