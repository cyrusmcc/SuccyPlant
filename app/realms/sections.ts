// DESIGN.md §2.3 and §13: the shelves a realm is browsed by, each a list of genera the hobby keeps.
// The importer reads the same lists, so a genus added here is both imported and shown.
import type { RealmSlug } from "./schema";

export type Section = { name: string; genera: readonly string[] };

export const sections: Record<RealmSlug, readonly Section[]> = {
  shrimp: [
    { name: "dwarf shrimp", genera: ["caridina", "neocaridina"] },
    { name: "filter feeders", genera: ["atya", "atyopsis"] },
    { name: "long-armed shrimp", genera: ["macrobrachium", "palaemonetes"] },
  ],
  fish: [
    { name: "bettas and gouramis", genera: ["betta", "trichogaster", "trichopodus", "sphaerichthys", "parosphromenus"] },
    { name: "tetras", genera: ["paracheirodon", "hyphessobrycon", "hemigrammus", "nannostomus", "carnegiella"] },
    {
      name: "rasboras, danios and barbs",
      genera: ["boraras", "danio", "trigonostigma", "rasbora", "microdevario", "sundadanio", "puntius", "pethia"],
    },
    { name: "livebearers", genera: ["poecilia", "xiphophorus", "limia"] },
    { name: "killifish and rainbowfish", genera: ["aphyosemion", "fundulopanchax", "nothobranchius", "epiplatys", "melanotaenia", "pseudomugil"] },
    { name: "cichlids", genera: ["pterophyllum", "apistogramma", "mikrogeophagus", "symphysodon", "pelvicachromis", "neolamprologus"] },
    { name: "catfish and loaches", genera: ["corydoras", "otocinclus", "ancistrus", "hypancistrus", "pangio", "botia"] },
    { name: "oddballs", genera: ["carinotetraodon", "dario", "channa", "badis"] },
  ],
  plants: [
    {
      name: "cacti",
      genera: [
        "ariocarpus", "astrophytum", "carnegiea", "cephalocereus", "cereus", "cleistocactus", "copiapoa", "coryphantha",
        "disocactus", "echinocactus", "echinocereus", "echinopsis", "epiphyllum", "espostoa", "ferocactus", "gymnocalycium",
        "hatiora", "lophophora", "mammillaria", "matucana", "melocactus", "opuntia", "oreocereus", "parodia", "pilosocereus",
        "rebutia", "rhipsalis", "schlumbergera", "selenicereus", "stenocactus", "thelocactus", "turbinicarpus",
      ],
    },
    {
      name: "succulents",
      genera: [
        "adenium", "adromischus", "aeonium", "agave", "aloe", "beaucarnea", "ceropegia", "conophytum", "cotyledon", "crassula",
        "curio", "delosperma", "echeveria", "euphorbia", "faucaria", "fenestraria", "gasteria", "graptopetalum", "haworthia",
        "haworthiopsis", "huernia", "kalanchoe", "lithops", "orbea", "pachyphytum", "pachypodium", "pleiospilos",
        "portulacaria", "sedum", "sempervivum", "stapelia", "titanopsis", "xerosicyos",
      ],
    },
    {
      name: "aroids",
      genera: [
        "aglaonema", "alocasia", "anthurium", "caladium", "dieffenbachia", "epipremnum", "monstera", "philodendron",
        "rhaphidophora", "scindapsus", "spathiphyllum", "syngonium", "zamioculcas",
      ],
    },
    {
      name: "leafy houseplants",
      genera: [
        "aspidistra", "begonia", "calathea", "chamaedorea", "chlorophytum", "clivia", "codiaeum", "dracaena", "ficus", "goeppertia",
        "hedera", "hoya", "maranta", "pachira", "peperomia", "pilea", "polyscias", "schefflera", "tradescantia",
      ],
    },
    { name: "ferns and air plants", genera: ["adiantum", "asplenium", "nephrolepis", "platycerium", "tillandsia"] },
    { name: "orchids", genera: ["paphiopedilum", "phalaenopsis"] },
    { name: "carnivorous plants", genera: ["cephalotus", "dionaea", "drosera", "nepenthes", "pinguicula", "sarracenia"] },
    { name: "aquarium plants", genera: ["anubias", "bucephalandra", "cryptocoryne", "echinodorus", "rotala", "vallisneria"] },
  ],
  reptiles: [
    { name: "geckos", genera: ["eublepharis", "correlophus", "rhacodactylus", "hemitheconyx", "gekko", "phelsuma", "lygodactylus"] },
    { name: "snakes", genera: ["python", "pantherophis", "boa", "morelia", "corallus", "epicrates", "heterodon", "lampropeltis"] },
    { name: "lizards", genera: ["pogona", "tiliqua", "uromastyx", "varanus"] },
    { name: "chameleons", genera: ["chamaeleo", "furcifer", "trioceros", "rhampholeon"] },
    { name: "tortoises", genera: ["testudo", "chelonoidis"] },
  ],
};

export const generaOf = (realm: RealmSlug): string[] => sections[realm].flatMap((s) => s.genera);

/** A shelf's place on its realm's page. */
export const anchorOf = (name: string) => name.replace(/[^a-z]+/g, "-");
export const sectionPath = (realm: RealmSlug, name: string) => `/${realm}#${anchorOf(name)}`;
