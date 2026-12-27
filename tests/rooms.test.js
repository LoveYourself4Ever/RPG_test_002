const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOMS, ROOM_WIDTH, ROOM_HEIGHT } = require("../src/rooms.js");

assert.equal(ROOMS.length, 10, "Le jeu doit contenir exactement dix salles");
assert.deepEqual(ROOMS.map((room) => room.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

const opposite = { north: "south", south: "north", east: "west", west: "east" };
for (const room of ROOMS) {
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

const lanternRooms = ROOMS.filter((room) => room.lantern).map((room) => room.id);
assert.deepEqual(lanternRooms, [3, 6, 9], "Les trois lanternes doivent être dans les salles 3, 6 et 9");
assert.equal(ROOMS[9].enemies.filter((enemy) => enemy.type === "boss").length, 1, "La salle 10 doit contenir le boss");

for (const file of ["ground037_color.jpg", "rock030_color.jpg", "pavingstones070_color.jpg"]) {
  const asset = path.join(__dirname, "..", "assets", "textures", file);
  assert.ok(fs.existsSync(asset), `Texture manquante : ${file}`);
  assert.ok(fs.statSync(asset).size > 100000, `Texture invalide : ${file}`);
}

console.log("Tests réussis : 10 salles, sorties réciproques, entités libres, 3 lanternes, boss et textures présentes.");
