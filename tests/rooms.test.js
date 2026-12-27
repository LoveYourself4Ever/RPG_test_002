const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOMS, ROOM_WIDTH, ROOM_HEIGHT } = require("../src/rooms.js");

assert.equal(ROOMS.length, 15, "Le jeu doit contenir exactement quinze salles");
assert.deepEqual(ROOMS.map((room) => room.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);

const opposite = { north: "south", south: "north", east: "west", west: "east" };
assert.equal(ROOMS[0].exits.east, 2, "La première salle doit avoir une sortie vers l’est");
for (const room of ROOMS) {
  assert.ok(Object.keys(room.exits).length > 0, `Salle isolée : ${room.id}`);
  for (const [direction, targetId] of Object.entries(room.exits)) {
    const target = ROOMS[targetId - 1];
    assert.ok(target, `Salle cible invalide depuis la salle ${room.id}`);
    assert.equal(target.exits[opposite[direction]], room.id, `Sortie non réciproque ${room.id} ${direction}`);
  }
}

function isBlocked(room, x, y) {
  if (x <= 0 || x >= ROOM_WIDTH - 1 || y <= 0 || y >= ROOM_HEIGHT - 1) {
    return true;
  }
  return room.obstacles.some((obstacle) =>
    x >= obstacle.x && x < obstacle.x + obstacle.w && y >= obstacle.y && y < obstacle.y + obstacle.h
  );
}

for (const room of ROOMS) {
  const entities = [room.spawn, ...room.enemies, ...room.npcs, ...(room.lantern ? [room.lantern] : [])];
  for (const entity of entities) {
    assert.equal(isBlocked(room, entity.x, entity.y), false, `Entité bloquée dans la salle ${room.id}`);
  }
}

for (const y of [5, 6]) {
  for (let x = 1; x < ROOM_WIDTH - 1; x += 1) {
    assert.equal(isBlocked(ROOMS[0], x, y), false, `Couloir de sortie bloqué en ${x},${y}`);
  }
}

const lanternRooms = ROOMS.filter((room) => room.lantern).map((room) => room.id);
assert.deepEqual(lanternRooms, [3, 6, 9], "Les trois lanternes doivent être dans les salles 3, 6 et 9");
assert.equal(ROOMS[14].enemies.filter((enemy) => enemy.type === "boss").length, 1, "La salle 15 doit contenir le boss");

for (const file of ["ground037_color.jpg", "rock030_color.jpg", "pavingstones070_color.jpg", "fabric030_color.jpg"]) {
  const asset = path.join(__dirname, "..", "assets", "textures", file);
  assert.ok(fs.existsSync(asset), `Texture manquante : ${file}`);
  assert.ok(fs.statSync(asset).size > 100000, `Texture invalide : ${file}`);
}

for (const file of ["hero.png", "npc.png", "shade.png", "wraith.png", "boss.png"]) {
  const asset = path.join(__dirname, "..", "assets", "sprites", file);
  assert.ok(fs.existsSync(asset), `Sprite manquant : ${file}`);
  assert.ok(fs.statSync(asset).size > 10000, `Sprite invalide : ${file}`);
}

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
assert.match(html, /class="title-card"/, "L’écran titre est manquant");
for (const difficulty of ["easy", "normal", "hard"]) {
  assert.match(html, new RegExp(`data-difficulty="${difficulty}"`), `Difficulté manquante : ${difficulty}`);
}

console.log("Tests réussis : 15 salles accessibles, menu titre, 3 difficultés, sprites HD, boss et textures présentes.");
