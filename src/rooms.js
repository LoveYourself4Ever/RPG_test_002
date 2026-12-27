const ROOM_WIDTH = 20;
const ROOM_HEIGHT = 11;
const TILE_SIZE = 64;
const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;
const MAP_OFFSET_Y = 8;

const ROOMS = [
  {
    id: 1,
    name: "Village d'Auralis",
    floor: "paving",
    wall: "rock",
    tint: "rgba(246, 200, 107, 0.08)",
    exits: { east: 2 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 6, y: 2, w: 3, h: 2 },
      { x: 12, y: 7, w: 3, h: 2 },
      { x: 9, y: 2, w: 2, h: 2 }
    ],
    enemies: [],
    npcs: [
      {
        x: 5,
        y: 5,
        name: "Archiviste Maël",
        dialogue: [
          "L’aube ne se lève plus sur Auralis. La Faille avale la lumière des lanternes.",
          "Trois lanternes anciennes peuvent encore la retenir : dans les ruines, le sanctuaire et le seuil astral.",
          "Avance vers l’est. Et souviens-toi : ta lame peut briser les ombres, mais ta patience ouvre les chemins."
        ]
      }
    ],
    intro: "Auralis, dernier village sous un ciel sans étoiles. L’Archiviste Maël t’attend près de la place."
  },
  {
    id: 2,
    name: "Sentier des Sources",
    floor: "ground",
    wall: "rock",
    tint: "rgba(80, 160, 140, 0.10)",
    exits: { west: 1, east: 3 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 5, y: 2, w: 2, h: 1 },
      { x: 11, y: 7, w: 3, h: 1 },
      { x: 14, y: 2, w: 2, h: 2 }
    ],
    enemies: [
      { x: 10, y: 3, type: "shade" },
      { x: 15, y: 5, type: "shade" }
    ],
    npcs: [],
    intro: "Les sources chantent encore, mais leurs eaux portent des reflets noirâtres."
  },
  {
    id: 3,
    name: "Ruines de Vael",
    floor: "paving",
    wall: "rock",
    tint: "rgba(140, 120, 190, 0.12)",
    exits: { west: 2, north: 4 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 4, y: 2, w: 1, h: 4 },
      { x: 8, y: 5, w: 4, h: 1 },
      { x: 14, y: 2, w: 1, h: 4 }
    ],
    enemies: [
      { x: 10, y: 3, type: "shade" },
      { x: 16, y: 7, type: "wraith" }
    ],
    npcs: [],
    lantern: { x: 17, y: 5 },
    intro: "Une lanterne sommeille dans les ruines de Vael. Les ombres ont fait de ces pierres leur nid."
  },
  {
    id: 4,
    name: "Forêt de Brume",
    floor: "ground",
    wall: "rock",
    tint: "rgba(90, 130, 110, 0.14)",
    exits: { south: 3, east: 5 },
    spawn: { x: 9, y: 8 },
    obstacles: [
      { x: 4, y: 2, w: 1, h: 1 },
      { x: 7, y: 6, w: 1, h: 1 },
      { x: 12, y: 2, w: 1, h: 1 },
      { x: 15, y: 7, w: 1, h: 1 },
      { x: 10, y: 4, w: 2, h: 1 }
    ],
    enemies: [
      { x: 6, y: 3, type: "shade" },
      { x: 13, y: 5, type: "wraith" },
      { x: 16, y: 3, type: "shade" }
    ],
    npcs: [],
    intro: "La brume répète chaque pas. quelque part entre les arbres, une lumière ancienne pulse."
  },
  {
    id: 5,
    name: "Pont brisé",
    floor: "paving",
    wall: "rock",
    tint: "rgba(100, 140, 180, 0.12)",
    exits: { west: 4, east: 6 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 6, y: 2, w: 2, h: 2 },
      { x: 6, y: 7, w: 2, h: 2 },
      { x: 12, y: 2, w: 2, h: 2 },
      { x: 12, y: 7, w: 2, h: 2 }
    ],
    enemies: [
      { x: 9, y: 3, type: "wraith" },
      { x: 15, y: 5, type: "shade" }
    ],
    npcs: [],
    intro: "Le pont ne relie plus que des souvenirs. Traverse sans laisser les ombres t’isoler."
  },
  {
    id: 6,
    name: "Sanctuaire d’Elowen",
    floor: "paving",
    wall: "rock",
    tint: "rgba(246, 200, 107, 0.10)",
    exits: { west: 5, north: 7 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 4, y: 4, w: 2, h: 2 },
      { x: 14, y: 4, w: 2, h: 2 },
      { x: 9, y: 7, w: 2, h: 1 }
    ],
    enemies: [
      { x: 8, y: 3, type: "shade" },
      { x: 13, y: 6, type: "wraith" }
    ],
    npcs: [
      {
        x: 10,
        y: 5,
        name: "Sœur Elowen",
        dialogue: [
          "Je garde ce sanctuaire depuis que la Faille a choisi mon nom.",
          "La deuxième lanterne est derrière moi. Prends-la, mais ne crois pas que la lumière effacera tout.",
          "Dans la tour, cherche la vérité : la Faille ne veut pas seulement détruire Auralis."
        ]
      }
    ],
    lantern: { x: 17, y: 2 },
    intro: "Le sanctuaire d’Elowen est le dernier endroit où la prière résonne sans trembler."
  },
  {
    id: 7,
    name: "Grotte des Échos",
    floor: "ground",
    wall: "rock",
    tint: "rgba(120, 100, 170, 0.16)",
    exits: { south: 6, east: 8 },
    spawn: { x: 9, y: 8 },
    obstacles: [
      { x: 4, y: 3, w: 2, h: 2 },
      { x: 8, y: 5, w: 2, h: 2 },
      { x: 13, y: 2, w: 2, h: 3 },
      { x: 15, y: 7, w: 2, h: 1 }
    ],
    enemies: [
      { x: 7, y: 2, type: "wraith" },
      { x: 12, y: 7, type: "shade" },
      { x: 17, y: 4, type: "wraith" }
    ],
    npcs: [],
    intro: "Chaque écho répond avec une voix que tu n’as pas encore entendue."
  },
  {
    id: 8,
    name: "Tour fissurée",
    floor: "paving",
    wall: "rock",
    tint: "rgba(180, 110, 100, 0.12)",
    exits: { west: 7, east: 9 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 5, y: 2, w: 1, h: 5 },
      { x: 9, y: 4, w: 4, h: 1 },
      { x: 14, y: 2, w: 1, h: 5 }
    ],
    enemies: [
      { x: 8, y: 2, type: "shade" },
      { x: 12, y: 6, type: "wraith" },
      { x: 16, y: 5, type: "wraith" }
    ],
    npcs: [
      {
        x: 7,
        y: 8,
        name: "Gardien Oren",
        dialogue: [
          "La Faille n’est pas une porte. C’est une blessure que le ciel a faite à lui-même.",
          "Si les trois lanternes brûlent ensemble, tu pourras la refermer. Sinon, Auralis deviendra une nuit sans fin."
        ]
      }
    ],
    intro: "La tour tremble. Derrière ses fissures, quelque chose respire."
  },
  {
    id: 9,
    name: "Seuil d’Astrale",
    floor: "ground",
    wall: "rock",
    tint: "rgba(90, 150, 200, 0.14)",
    exits: { west: 8, east: 10 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 5, y: 2, w: 2, h: 1 },
      { x: 5, y: 7, w: 2, h: 1 },
      { x: 12, y: 2, w: 2, h: 1 },
      { x: 12, y: 7, w: 2, h: 1 }
    ],
    enemies: [
      { x: 8, y: 4, type: "wraith" },
      { x: 14, y: 3, type: "wraith" },
      { x: 16, y: 7, type: "shade" }
    ],
    npcs: [],
    lantern: { x: 10, y: 5 },
    intro: "La troisième lanterne veille au seuil. Au-delà, la Faille attend."
  },
  {
    id: 10,
    name: "Village de Nacre",
    floor: "paving",
    wall: "rock",
    tint: "rgba(246, 200, 107, 0.10)",
    exits: { west: 9, east: 11 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 6, y: 2, w: 3, h: 2 },
      { x: 12, y: 7, w: 3, h: 2 },
      { x: 9, y: 2, w: 2, h: 2 }
    ],
    enemies: [],
    npcs: [
      {
        x: 5,
        y: 5,
        name: "Marchande Liora",
        dialogue: [
          "Bienvenue à Nacre, dernier village avant la Faille.",
          "Les lanternes d’Auralis ont ouvert le chemin, mais les ombres ont envahi nos rues."
        ]
      }
    ],
    intro: "Nacre, dernier village avant la Faille. Les habitants t’attendent près de la place."
  },
  {
    id: 11,
    name: "Marché des Lanternes",
    floor: "paving",
    wall: "rock",
    tint: "rgba(246, 200, 107, 0.08)",
    exits: { west: 10, east: 12 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 5, y: 2, w: 2, h: 1 },
      { x: 5, y: 7, w: 2, h: 1 },
      { x: 12, y: 2, w: 2, h: 1 },
      { x: 12, y: 7, w: 2, h: 1 }
    ],
    enemies: [
      { x: 9, y: 4, type: "shade" },
      { x: 15, y: 6, type: "shade" }
    ],
    npcs: [
      {
        x: 10,
        y: 5,
        name: "Forgeron Bastien",
        dialogue: [
          "Mon marteau est brisé, mais ma lame peut encore briser les ombres.",
          "Avance prudemment : la Faille sent ta lumière."
        ]
      }
    ],
    intro: "Le marché de Nacre est envahi par les ombres."
  },
  {
    id: 12,
    name: "Catacombes de Lumen",
    floor: "ground",
    wall: "rock",
    tint: "rgba(140, 120, 190, 0.14)",
    exits: { west: 11, east: 13 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 4, y: 2, w: 1, h: 4 },
      { x: 8, y: 5, w: 4, h: 1 },
      { x: 14, y: 2, w: 1, h: 4 }
    ],
    enemies: [
      { x: 10, y: 3, type: "wraith" },
      { x: 16, y: 7, type: "shade" }
    ],
    npcs: [],
    intro: "Les catacombes gardent les souvenirs de Lumen."
  },
  {
    id: 13,
    name: "Pont des Songes",
    floor: "paving",
    wall: "rock",
    tint: "rgba(100, 140, 180, 0.12)",
    exits: { west: 12, east: 14 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 6, y: 2, w: 2, h: 2 },
      { x: 6, y: 7, w: 2, h: 2 },
      { x: 12, y: 2, w: 2, h: 2 },
      { x: 12, y: 7, w: 2, h: 2 }
    ],
    enemies: [
      { x: 9, y: 3, type: "wraith" },
      { x: 15, y: 5, type: "wraith" }
    ],
    npcs: [],
    intro: "Le pont des songes relie les rêves aux souvenirs."
  },
  {
    id: 14,
    name: "Antichambre de la Faille",
    floor: "paving",
    wall: "rock",
    tint: "rgba(190, 70, 110, 0.16)",
    exits: { west: 13, east: 15 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 7, y: 2, w: 1, h: 2 },
      { x: 7, y: 7, w: 1, h: 2 },
      { x: 12, y: 2, w: 1, h: 2 },
      { x: 12, y: 7, w: 1, h: 2 }
    ],
    enemies: [
      { x: 9, y: 4, type: "wraith" },
      { x: 15, y: 5, type: "wraith" },
      { x: 16, y: 7, type: "shade" }
    ],
    npcs: [],
    intro: "La Faille est tout proche. Prépare ta lame."
  },
  {
    id: 15,
    name: "Cœur de la Faille",
    floor: "paving",
    wall: "rock",
    tint: "rgba(190, 70, 110, 0.18)",
    exits: { west: 14 },
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 7, y: 2, w: 1, h: 2 },
      { x: 7, y: 7, w: 1, h: 2 },
      { x: 12, y: 2, w: 1, h: 2 },
      { x: 12, y: 7, w: 1, h: 2 }
    ],
    enemies: [
      { x: 15, y: 5, type: "boss" }
    ],
    npcs: [],
    intro: "Au centre de la Faille, la nuit prend forme. Il ne reste qu’à choisir : fuir ou la refermer."
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ROOMS, ROOM_WIDTH, ROOM_HEIGHT, TILE_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, MAP_OFFSET_Y };
}
