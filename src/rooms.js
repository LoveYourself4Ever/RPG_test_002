const ROOM_WIDTH = 20;
const ROOM_HEIGHT = 11;
const TILE_SIZE = 64;
const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;
const MAP_OFFSET_Y = 8;

const ROOMS = [
  {
    id: 1,
    name: "Village d'Auralis — prototype",
    floor: "paving",
    wall: "rock",
    tint: "rgba(246, 200, 107, 0.08)",
    exits: {},
    spawn: { x: 3, y: 5 },
    obstacles: [
      { x: 6, y: 2, w: 3, h: 2 },
      { x: 12, y: 6, w: 3, h: 2 },
      { x: 9, y: 4, w: 2, h: 2 }
    ],
    enemies: [
      { x: 15, y: 3, type: "shade" }
    ],
    npcs: [
      {
        x: 5,
        y: 5,
        name: "Archiviste Maël",
        dialogue: [
          "Ce prototype te permet de tester les déplacements, les dialogues et les combats.",
          "La version complète prolongera l’aventure à travers dix salles."
        ]
      }
    ],
    intro: "Prototype jouable du village d’Auralis. Déplace-toi, parle à Maël et affronte l’ombre."
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ROOMS, ROOM_WIDTH, ROOM_HEIGHT, TILE_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, MAP_OFFSET_Y };
}
