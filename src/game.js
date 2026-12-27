(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("overlay");
  const overlayEyebrow = overlay.querySelector(".eyebrow");
  const overlayTitle = overlay.querySelector("h1");
  const overlayText = document.getElementById("overlay-text");
  const startButton = document.getElementById("start-button");
  const dialogue = document.getElementById("dialogue");
  const dialogueSpeaker = document.getElementById("dialogue-speaker");
  const dialogueText = document.getElementById("dialogue-text");
  const dialogueButton = document.getElementById("dialogue-button");
  const roomName = document.getElementById("room-name");
  const hearts = document.getElementById("hearts");
  const lanternCount = document.getElementById("lantern-count");
  const difficultyDescription = document.getElementById("difficulty-description");
  const difficultyButtons = document.querySelectorAll("[data-difficulty]");

  const textureSources = {
    ground: "assets/textures/ground037_color.jpg",
    rock: "assets/textures/rock030_color.jpg",
    paving: "assets/textures/pavingstones070_color.jpg",
    hero: "assets/sprites/hero.png",
    npc: "assets/sprites/npc.png",
    shade: "assets/sprites/shade.png",
    wraith: "assets/sprites/wraith.png",
    boss: "assets/sprites/boss.png"
  };

  const DIFFICULTIES = {
    easy: {
      label: "Facile",
      maxHealth: 8,
      enemyHealthBonus: -1,
      damageBonus: -1,
      enemySpeed: 0.85,
      description: "Plus de vie et ennemis affaiblis pour découvrir l’histoire."
    },
    normal: {
      label: "Normal",
      maxHealth: 6,
      enemyHealthBonus: 0,
      damageBonus: 0,
      enemySpeed: 1,
      description: "L’équilibre prévu pour une aventure complète."
    },
    hard: {
      label: "Difficile",
      maxHealth: 4,
      enemyHealthBonus: 1,
      damageBonus: 1,
      enemySpeed: 1.15,
      description: "Peu de vie et ennemis renforcés pour les joueurs expérimentés."
    }
  };

  const textures = {};
  const keys = new Set();
  const touch = { north: false, south: false, east: false, west: false };
  const lanternsLit = new Set();
  const defeatedEnemies = new Set();
  const visitedRooms = new Set();

  let state = "title";
  let overlayAction = "start";
  let currentRoomIndex = 0;
  let roomGrid = [];
  let player = null;
  let enemies = [];
  let dialogueLines = [];
  let dialogueCallback = null;
  let lastFrame = 0;
  let cameraShake = 0;
  let victoryTimer = 0;
  let selectedDifficulty = "normal";
  let difficulty = DIFFICULTIES.normal;

  const directions = {
    north: { x: 0, y: -1, angle: -Math.PI / 2 },
    south: { x: 0, y: 1, angle: Math.PI / 2 },
    east: { x: 1, y: 0, angle: 0 },
    west: { x: -1, y: 0, angle: Math.PI }
  };

  function tileCenter(x, y) {
    return {
      x: (x + 0.5) * TILE_SIZE,
      y: MAP_OFFSET_Y + (y + 0.5) * TILE_SIZE
    };
  }

  function currentRoom() {
    return ROOMS[currentRoomIndex];
  }

  function createPlayer(room) {
    const position = tileCenter(room.spawn.x, room.spawn.y);
    return {
      x: position.x,
      y: position.y,
      radius: 18,
      speed: 220,
      health: difficulty.maxHealth,
      maxHealth: difficulty.maxHealth,
      facing: "east",
      moving: false,
      walkTime: 0,
      attackTimer: 0,
      attackCooldown: 0,
      attackId: 0,
      invulnerable: 0
    };
  }

  function buildRoomGrid(room) {
    const grid = Array.from({ length: ROOM_HEIGHT }, () => Array(ROOM_WIDTH).fill(0));
    for (let x = 0; x < ROOM_WIDTH; x += 1) {
      grid[0][x] = 1;
      grid[ROOM_HEIGHT - 1][x] = 1;
    }
    for (let y = 0; y < ROOM_HEIGHT; y += 1) {
      grid[y][0] = 1;
      grid[y][ROOM_WIDTH - 1] = 1;
    }
    if (room.exits.west) {
      grid[5][0] = 0;
      grid[6][0] = 0;
    }
    if (room.exits.east) {
      grid[5][ROOM_WIDTH - 1] = 0;
      grid[6][ROOM_WIDTH - 1] = 0;
    }
    if (room.exits.north) {
      grid[0][9] = 0;
      grid[0][10] = 0;
    }
    if (room.exits.south) {
      grid[ROOM_HEIGHT - 1][9] = 0;
      grid[ROOM_HEIGHT - 1][10] = 0;
    }
    for (const obstacle of room.obstacles) {
      for (let y = obstacle.y; y < obstacle.y + obstacle.h; y += 1) {
        for (let x = obstacle.x; x < obstacle.x + obstacle.w; x += 1) {
          if (y >= 0 && y < ROOM_HEIGHT && x >= 0 && x < ROOM_WIDTH) {
            grid[y][x] = 1;
          }
        }
      }
    }
    return grid;
  }

  function loadRoom(index, entryDirection = null) {
    currentRoomIndex = index;
    const room = currentRoom();
    roomGrid = buildRoomGrid(room);
    if (!player) {
      player = createPlayer(room);
    } else if (entryDirection) {
      if (entryDirection === "east") {
        player.x = TILE_SIZE * 1.5;
      } else if (entryDirection === "west") {
        player.x = CANVAS_WIDTH - TILE_SIZE * 1.5;
      } else if (entryDirection === "south") {
        player.y = MAP_OFFSET_Y + TILE_SIZE * 1.5;
      } else if (entryDirection === "north") {
        player.y = MAP_OFFSET_Y + (ROOM_HEIGHT - 1.5) * TILE_SIZE;
      }
    } else {
      const position = tileCenter(room.spawn.x, room.spawn.y);
      player.x = position.x;
      player.y = position.y;
    }
    enemies = room.enemies
      .map((enemy, index) => {
        const position = tileCenter(enemy.x, enemy.y);
        const kind = enemy.type;
        const base = kind === "boss"
          ? { radius: 34, speed: 55, health: 12, damage: 2, name: "Le Cœur de Nuit" }
          : kind === "wraith"
            ? { radius: 22, speed: 62, health: 3, damage: 1, name: "Brume" }
            : { radius: 20, speed: 78, health: 2, damage: 1, name: "Ombre" };
        const health = Math.max(1, base.health + difficulty.enemyHealthBonus);
        return {
          ...position,
          ...base,
          kind,
          health,
          maxHealth: health,
          damage: Math.max(1, base.damage + difficulty.damageBonus),
          speed: base.speed * difficulty.enemySpeed,
          key: `${room.id}:${index}`,
          dead: defeatedEnemies.has(`${room.id}:${index}`),
          lastHitAttack: -1
        };
      })
      .filter((enemy) => !enemy.dead);
    roomName.textContent = `${room.id} / 15 — ${room.name}`;
    updateHUD();
    if (state === "playing" && !visitedRooms.has(room.id)) {
      visitedRooms.add(room.id);
      showDialogue("Récit", [room.intro]);
    }
  }

  function updateHUD() {
    if (!player) {
      return;
    }
    hearts.textContent = "♥".repeat(Math.max(0, player.health)) + "♡".repeat(Math.max(0, player.maxHealth - player.health));
    lanternCount.textContent = `${lanternsLit.size} / 3`;
  }

  function entityCollides(x, y, radius, allowExit) {
    const points = [
      [x - radius, y - radius],
      [x + radius, y - radius],
      [x - radius, y + radius],
      [x + radius, y + radius]
    ];
    for (const [px, py] of points) {
      const tileX = Math.floor(px / TILE_SIZE);
      const tileY = Math.floor((py - MAP_OFFSET_Y) / TILE_SIZE);
      if (tileX < 0 || tileX >= ROOM_WIDTH || tileY < 0 || tileY >= ROOM_HEIGHT) {
        if (!allowExit) {
          return true;
        }
        continue;
      }
      if (roomGrid[tileY][tileX] === 1) {
        return true;
      }
    }
    return false;
  }

  function moveEntity(entity, dx, dy, radius, allowExit = false) {
    const nextX = entity.x + dx;
    if (!entityCollides(nextX, entity.y, radius, allowExit)) {
      entity.x = nextX;
    }
    const nextY = entity.y + dy;
    if (!entityCollides(entity.x, nextY, radius, allowExit)) {
      entity.y = nextY;
    }
  }

  function showDialogue(speaker, lines, callback = null) {
    dialogueLines = [...lines];
    dialogueCallback = callback;
    dialogueSpeaker.textContent = speaker;
    state = "dialogue";
    dialogue.classList.remove("hidden");
    advanceDialogue();
  }

  function advanceDialogue() {
    if (dialogueLines.length > 0) {
      dialogueText.textContent = dialogueLines.shift();
      return;
    }
    dialogue.classList.add("hidden");
    state = "playing";
    const callback = dialogueCallback;
    dialogueCallback = null;
    if (callback) {
      callback();
    }
  }

  function selectDifficulty(name) {
    if (!DIFFICULTIES[name]) {
      return;
    }
    selectedDifficulty = name;
    difficulty = DIFFICULTIES[name];
    difficultyButtons.forEach((button) => {
      const selected = button.dataset.difficulty === name;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    difficultyDescription.textContent = difficulty.description;
  }

  function showOverlay(eyebrow, title, text, buttonLabel, action) {
    overlayEyebrow.textContent = eyebrow;
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    startButton.textContent = buttonLabel;
    overlayAction = action;
    overlay.classList.remove("hidden");
  }

  function startGame() {
    lanternsLit.clear();
    defeatedEnemies.clear();
    visitedRooms.clear();
    difficulty = DIFFICULTIES[selectedDifficulty];
    player = createPlayer(ROOMS[0]);
    currentRoomIndex = 0;
    victoryTimer = 0;
    cameraShake = 0;
    overlay.classList.add("hidden");
    dialogue.classList.add("hidden");
    state = "playing";
    loadRoom(0);
    updateHUD();
  }

  function gameOver() {
    state = "gameover";
    showOverlay("La nuit a gagné", "Auralis s’éteint", "Les ombres ont emporté ta lumière. Recommence l’aventure pour rallumer les lanternes.", "Réessayer", "restart");
  }

  function victory() {
    state = "victory";
    showOverlay("Aube retrouvée", "La Faille est scellée", "Les trois lanternes brillent ensemble. Au-dessus d’Auralis, le ciel se remplit à nouveau d’étoiles.", "Rejouer", "restart");
  }

  function damagePlayer(amount) {
    if (player.invulnerable > 0 || state !== "playing") {
      return;
    }
    player.health -= amount;
    player.invulnerable = 1;
    cameraShake = 10;
    updateHUD();
    if (player.health <= 0) {
      gameOver();
    }
  }

  function performAttack() {
    if (state !== "playing" || player.attackCooldown > 0) {
      return;
    }
    player.attackCooldown = 0.36;
    player.attackTimer = 0.18;
    player.attackId += 1;
    const facing = directions[player.facing];
    for (const enemy of enemies) {
      if (enemy.dead || enemy.lastHitAttack === player.attackId) {
        continue;
      }
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 92 + enemy.radius) {
        continue;
      }
      const dot = (dx / (distance || 1)) * facing.x + (dy / (distance || 1)) * facing.y;
      if (dot < 0.05) {
        continue;
      }
      enemy.lastHitAttack = player.attackId;
      enemy.health -= 1;
      enemy.x += facing.x * 18;
      enemy.y += facing.y * 18;
      cameraShake = 4;
      if (enemy.health <= 0) {
        enemy.dead = true;
        defeatedEnemies.add(enemy.key);
        if (enemy.kind === "boss") {
          victoryTimer = 1;
        }
      }
    }
  }

  function interact() {
    if (state !== "playing") {
      return;
    }
    const room = currentRoom();
    if (room.lantern) {
      const position = tileCenter(room.lantern.x, room.lantern.y);
      const distance = Math.hypot(player.x - position.x, player.y - position.y);
      if (distance < 86) {
        if (lanternsLit.has(room.id)) {
          showDialogue("Lanterne", ["Sa flamme veille encore sur le chemin."]);
        } else {
          lanternsLit.add(room.id);
          updateHUD();
          const remaining = 3 - lanternsLit.size;
          showDialogue("Lanterne rallumée", [
            remaining > 0
              ? `La lumière revient. Il reste ${remaining} lanterne${remaining > 1 ? "s" : ""} à rallumer.`
              : "Les trois lanternes brûlent. La Faille ne pourra plus rester ouverte."
          ]);
        }
        return;
      }
    }
    for (const npc of room.npcs) {
      const position = tileCenter(npc.x, npc.y);
      if (Math.hypot(player.x - position.x, player.y - position.y) < 86) {
        showDialogue(npc.name, npc.dialogue);
        return;
      }
    }
  }

  function canExit(room, direction) {
    if (room.id === 9 && direction === "east" && lanternsLit.size < 3) {
      showDialogue("La Faille", [`La porte est close. Rallume encore ${3 - lanternsLit.size} lanterne${3 - lanternsLit.size > 1 ? "s" : ""} avant d’avancer.`]);
      return false;
    }
    return true;
  }

  function checkRoomTransition() {
    const room = currentRoom();
    const bottom = MAP_OFFSET_Y + ROOM_HEIGHT * TILE_SIZE;
    const margin = TILE_SIZE * 0.5;
    if (player.x < margin && room.exits.west) {
      if (!canExit(room, "west")) {
        player.x = margin + 1;
        return;
      }
      loadRoom(room.exits.west - 1, "west");
      return;
    }
    if (player.x > CANVAS_WIDTH - margin && room.exits.east) {
      if (!canExit(room, "east")) {
        player.x = CANVAS_WIDTH - margin - 1;
        return;
      }
      loadRoom(room.exits.east - 1, "east");
      return;
    }
    if (player.y < MAP_OFFSET_Y + margin && room.exits.north) {
      if (!canExit(room, "north")) {
        player.y = MAP_OFFSET_Y + margin + 1;
        return;
      }
      loadRoom(room.exits.north - 1, "north");
      return;
    }
    if (player.y > bottom - margin && room.exits.south) {
      if (!canExit(room, "south")) {
        player.y = bottom - margin - 1;
        return;
      }
      loadRoom(room.exits.south - 1, "south");
    }
  }

  function updatePlayer(dt) {
    let dx = 0;
    let dy = 0;
    if (keys.has("arrowleft") || keys.has("a") || touch.west) dx -= 1;
    if (keys.has("arrowright") || keys.has("d") || touch.east) dx += 1;
    if (keys.has("arrowup") || keys.has("w") || touch.north) dy -= 1;
    if (keys.has("arrowdown") || keys.has("s") || touch.south) dy += 1;
    player.moving = dx !== 0 || dy !== 0;
    if (player.moving) {
      player.walkTime += dt * 10;
    }
    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);
      dx /= length;
      dy /= length;
      if (Math.abs(dx) > Math.abs(dy)) {
        player.facing = dx > 0 ? "east" : "west";
      } else {
        player.facing = dy > 0 ? "south" : "north";
      }
      moveEntity(player, dx * player.speed * dt, dy * player.speed * dt, player.radius, true);
    }
    player.attackTimer = Math.max(0, player.attackTimer - dt);
    player.attackCooldown = Math.max(0, player.attackCooldown - dt);
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    checkRoomTransition();
  }

  function updateEnemies(dt) {
    for (const enemy of enemies) {
      if (enemy.dead) {
        continue;
      }
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const distance = Math.hypot(dx, dy);
      const chaseRange = enemy.kind === "boss" ? 1000 : 430;
      if (distance < chaseRange && distance > 1) {
        const speed = enemy.speed * dt;
        moveEntity(enemy, (dx / distance) * speed, (dy / distance) * speed, enemy.radius, false);
      }
      if (distance < player.radius + enemy.radius + 4) {
        damagePlayer(enemy.damage);
      }
    }
  }

  function update(dt) {
    if (victoryTimer > 0) {
      victoryTimer -= dt;
      if (victoryTimer <= 0) {
        victory();
        return;
      }
    }
    updatePlayer(dt);
    if (state !== "playing") {
      return;
    }
    updateEnemies(dt);
    cameraShake = Math.max(0, cameraShake - dt * 30);
  }

  function drawTile(image, fallback, tileX, tileY, wall = false) {
    const x = tileX * TILE_SIZE;
    const y = MAP_OFFSET_Y + tileY * TILE_SIZE;
    if (!image) {
      ctx.fillStyle = fallback;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      return;
    }
    const sourceWidth = image.width / 4;
    const sourceHeight = image.height / 4;
    const sourceX = ((tileX * 73 + tileY * 151) % 4) * sourceWidth;
    const sourceY = ((tileX * 29 + tileY * 97) % 4) * sourceHeight;
    ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, TILE_SIZE, TILE_SIZE);
    if (wall) {
      ctx.fillStyle = "rgba(5, 10, 18, 0.30)";
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
      ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
    }
  }

  function drawRoom(timestamp) {
    const room = currentRoom();
    for (let y = 0; y < ROOM_HEIGHT; y += 1) {
      for (let x = 0; x < ROOM_WIDTH; x += 1) {
        const wall = roomGrid[y][x] === 1;
        drawTile(textures[room.floor], wall ? "#3b4250" : "#667063", x, y, false);
        if (wall) {
          drawTile(textures.rock, "#454b58", x, y, true);
        }
      }
    }
    ctx.fillStyle = room.tint;
    ctx.fillRect(0, MAP_OFFSET_Y, CANVAS_WIDTH, ROOM_HEIGHT * TILE_SIZE);
    drawExitIndicators(room);
    if (room.lantern) {
      drawLantern(room.lantern, timestamp);
    }
    for (const npc of room.npcs) {
      drawNpc(npc, timestamp);
    }
    for (const enemy of enemies) {
      if (!enemy.dead) {
        drawEnemy(enemy, timestamp);
      }
    }
    if (player) {
      drawPlayer(timestamp);
    }
    const vignette = ctx.createRadialGradient(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 180, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 760);
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.42)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  function drawExitIndicators(room) {
    ctx.save();
    ctx.fillStyle = "rgba(246, 200, 107, 0.32)";
    if (room.exits.west) {
      ctx.beginPath();
      ctx.moveTo(8, MAP_OFFSET_Y + 5.5 * TILE_SIZE);
      ctx.lineTo(34, MAP_OFFSET_Y + 6 * TILE_SIZE);
      ctx.lineTo(8, MAP_OFFSET_Y + 6.5 * TILE_SIZE);
      ctx.closePath();
      ctx.fill();
    }
    if (room.exits.east) {
      ctx.beginPath();
      ctx.moveTo(CANVAS_WIDTH - 8, MAP_OFFSET_Y + 5.5 * TILE_SIZE);
      ctx.lineTo(CANVAS_WIDTH - 34, MAP_OFFSET_Y + 6 * TILE_SIZE);
      ctx.lineTo(CANVAS_WIDTH - 8, MAP_OFFSET_Y + 6.5 * TILE_SIZE);
      ctx.closePath();
      ctx.fill();
    }
    if (room.exits.north) {
      ctx.beginPath();
      ctx.moveTo(9.5 * TILE_SIZE, MAP_OFFSET_Y + 8);
      ctx.lineTo(10 * TILE_SIZE, MAP_OFFSET_Y + 34);
      ctx.lineTo(10.5 * TILE_SIZE, MAP_OFFSET_Y + 8);
      ctx.closePath();
      ctx.fill();
    }
    if (room.exits.south) {
      const bottom = MAP_OFFSET_Y + ROOM_HEIGHT * TILE_SIZE;
      ctx.beginPath();
      ctx.moveTo(9.5 * TILE_SIZE, bottom - 8);
      ctx.lineTo(10 * TILE_SIZE, bottom - 34);
      ctx.lineTo(10.5 * TILE_SIZE, bottom - 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLantern(lantern, timestamp) {
    const position = tileCenter(lantern.x, lantern.y);
    const lit = lanternsLit.has(currentRoom().id);
    const pulse = 1 + Math.sin(timestamp / 260) * 0.08;
    const gradient = ctx.createRadialGradient(position.x, position.y, 2, position.x, position.y, 54 * pulse);
    gradient.addColorStop(0, lit ? "rgba(255, 230, 150, 0.95)" : "rgba(130, 190, 255, 0.75)");
    gradient.addColorStop(1, "rgba(246, 200, 107, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(position.x, position.y, 54 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b3345";
    ctx.fillRect(position.x - 18, position.y + 14, 36, 12);
    ctx.fillStyle = lit ? "#ffe6a0" : "#82beff";
    ctx.beginPath();
    ctx.arc(position.x, position.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f6c86b";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawNpcFallback(npc) {
    const position = tileCenter(npc.x, npc.y);
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 23, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    const robe = ctx.createLinearGradient(0, -12, 0, 26);
    robe.addColorStop(0, "#9a78c2");
    robe.addColorStop(1, "#3d2b5c");
    ctx.fillStyle = robe;
    ctx.strokeStyle = "#241a38";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, -8);
    ctx.quadraticCurveTo(-24, 10, -20, 24);
    ctx.lineTo(20, 24);
    ctx.quadraticCurveTo(24, 10, 13, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d8b46a";
    ctx.fillRect(-15, 5, 30, 4);
    ctx.fillStyle = "#6b4f8a";
    ctx.beginPath();
    ctx.arc(-17, 1, 6, 0, Math.PI * 2);
    ctx.arc(17, 1, 6, 0, Math.PI * 2);
    ctx.fill();
    const skin = ctx.createRadialGradient(-4, -24, 2, 0, -18, 14);
    skin.addColorStop(0, "#ffe0bd");
    skin.addColorStop(1, "#d9a77c");
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -18, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4b356d";
    ctx.beginPath();
    ctx.arc(0, -22, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#2b2135";
    ctx.beginPath();
    ctx.arc(-4, -17, 1.5, 0, Math.PI * 2);
    ctx.arc(4, -17, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a5a33";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(23, -26);
    ctx.lineTo(23, 26);
    ctx.stroke();
    ctx.fillStyle = "#f6c86b";
    ctx.beginPath();
    ctx.arc(23, -28, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (player && Math.hypot(player.x - position.x, player.y - position.y) < 110) {
      ctx.font = "600 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      const width = ctx.measureText(npc.name).width;
      ctx.fillStyle = "rgba(5, 10, 18, 0.78)";
      ctx.fillRect(position.x - width / 2 - 8, position.y - 64, width + 16, 26);
      ctx.fillStyle = "#fff";
      ctx.fillText(npc.name, position.x, position.y - 46);
    }
  }

  function drawEnemyFallback(enemy, timestamp) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    if (enemy.kind === "boss") {
      const gradient = ctx.createRadialGradient(0, 0, 4, 0, 0, 48);
      gradient.addColorStop(0, "#ff6b9a");
      gradient.addColorStop(0.45, "#5b1746");
      gradient.addColorStop(1, "#160b20");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, 36 + Math.sin(timestamp / 180) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd1df";
      ctx.beginPath();
      ctx.arc(-10, -6, 4, 0, Math.PI * 2);
      ctx.arc(10, -6, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (enemy.kind === "wraith") {
      ctx.fillStyle = "#7652a8";
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(20, 0);
      ctx.lineTo(0, 24);
      ctx.lineTo(-20, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#e6d7ff";
      ctx.fillRect(-9, -4, 5, 5);
      ctx.fillRect(4, -4, 5, 5);
    } else {
      ctx.fillStyle = "#252b3d";
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8a9a";
      ctx.fillRect(-8, -4, 4, 4);
      ctx.fillRect(4, -4, 4, 4);
    }
    ctx.restore();
    drawEnemyHealth(enemy);
  }

  function drawPlayerFallback(timestamp) {
    const bob = player.moving ? Math.sin(player.walkTime) * 2 : Math.sin(timestamp / 500) * 0.6;
    const step = player.moving ? Math.sin(player.walkTime) * 4 : 0;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.fillStyle = "rgba(0, 0, 0, 0.30)";
    ctx.beginPath();
    ctx.ellipse(0, 23, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(0, bob);
    if (player.invulnerable > 0 && Math.floor(timestamp / 90) % 2 === 0) {
      ctx.globalAlpha = 0.35;
    }
    ctx.fillStyle = "#17233c";
    ctx.fillRect(-12, 12 + step, 8, 16);
    ctx.fillRect(4, 12 - step, 8, 16);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-14, 26 + step, 12, 6);
    ctx.fillRect(2, 26 - step, 12, 6);
    ctx.fillStyle = "#1e4fa3";
    ctx.beginPath();
    ctx.moveTo(-17, -8);
    ctx.lineTo(-24, 20);
    ctx.lineTo(0, 14);
    ctx.lineTo(24, 20);
    ctx.lineTo(17, -8);
    ctx.closePath();
    ctx.fill();
    const tunic = ctx.createLinearGradient(-18, -12, 18, 18);
    tunic.addColorStop(0, "#5b9bff");
    tunic.addColorStop(1, "#2456b8");
    ctx.fillStyle = tunic;
    ctx.strokeStyle = "#17365f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-15, -10);
    ctx.quadraticCurveTo(0, -18, 15, -10);
    ctx.lineTo(18, 14);
    ctx.quadraticCurveTo(0, 22, -18, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f6c86b";
    ctx.fillRect(-16, 6, 32, 5);
    ctx.fillStyle = "#7a4b21";
    ctx.fillRect(-3, 5, 6, 7);
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath();
    ctx.arc(-18, 0, 5, 0, Math.PI * 2);
    ctx.arc(18, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    const skin = ctx.createRadialGradient(-4, -28, 2, 0, -22, 15);
    skin.addColorStop(0, "#ffe0bd");
    skin.addColorStop(1, "#d9a77c");
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3b2a22";
    ctx.beginPath();
    ctx.arc(0, -24, 12, Math.PI, 0);
    ctx.fill();
    if (player.facing !== "north") {
      const offset = player.facing === "west" ? -3 : player.facing === "east" ? 3 : 0;
      ctx.fillStyle = "#17233c";
      ctx.beginPath();
      ctx.arc(-4 + offset, -20, 1.5, 0, Math.PI * 2);
      ctx.arc(4 + offset, -20, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const angle = directions[player.facing].angle;
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = "#6b4a2a";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();
    ctx.strokeStyle = "#f6c86b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, -6);
    ctx.lineTo(20, 6);
    ctx.stroke();
    const blade = ctx.createLinearGradient(22, 0, 46, 0);
    blade.addColorStop(0, "#fff4c2");
    blade.addColorStop(1, "#b9c7d9");
    ctx.strokeStyle = blade;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(46, 0);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    if (player.attackTimer > 0) {
      const angle = directions[player.facing].angle;
      ctx.strokeStyle = "rgba(255, 227, 161, 0.9)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(player.x, player.y, 62, angle - 0.65, angle + 0.65);
      ctx.stroke();
    }
  }

  function drawSprite(image, x, y, size, top, bob = 0) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, x - size / 2, y + top + bob, size, size);
    ctx.restore();
  }

  function drawEnemyHealth(enemy) {
    if (enemy.health >= enemy.maxHealth) {
      return;
    }
    const width = enemy.kind === "boss" ? 72 : 44;
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(enemy.x - width / 2, enemy.y - enemy.radius - 16, width, 6);
    ctx.fillStyle = "#ff7b8a";
    ctx.fillRect(enemy.x - width / 2, enemy.y - enemy.radius - 16, width * (enemy.health / enemy.maxHealth), 6);
  }

  function drawNpc(npc, timestamp) {
    if (!textures.npc) {
      drawNpcFallback(npc);
      return;
    }
    const position = tileCenter(npc.x, npc.y);
    const bob = Math.sin(timestamp / 600 + npc.x) * 1.5;
    drawSprite(textures.npc, position.x, position.y, 84, -42, bob);
    if (player && Math.hypot(player.x - position.x, player.y - position.y) < 110) {
      ctx.font = "600 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      const width = ctx.measureText(npc.name).width;
      ctx.fillStyle = "rgba(5, 10, 18, 0.78)";
      ctx.fillRect(position.x - width / 2 - 8, position.y - 64, width + 16, 26);
      ctx.fillStyle = "#fff";
      ctx.fillText(npc.name, position.x, position.y - 46);
    }
  }

  function drawEnemy(enemy, timestamp) {
    const image = textures[enemy.kind];
    if (!image) {
      drawEnemyFallback(enemy, timestamp);
      return;
    }
    const sizes = { boss: 140, wraith: 96, shade: 84 };
    const tops = { boss: -92, wraith: -58, shade: -50 };
    const size = sizes[enemy.kind] || 84;
    const top = tops[enemy.kind] || -50;
    const bob = Math.sin(timestamp / 240 + enemy.x) * 2;
    drawSprite(image, enemy.x, enemy.y, size, top, bob);
    drawEnemyHealth(enemy);
  }

  function drawPlayer(timestamp) {
    if (!textures.hero) {
      drawPlayerFallback(timestamp);
      return;
    }
    const bob = player.moving ? Math.sin(player.walkTime) * 2 : Math.sin(timestamp / 500) * 0.6;
    ctx.save();
    if (player.invulnerable > 0 && Math.floor(timestamp / 90) % 2 === 0) {
      ctx.globalAlpha = 0.35;
    }
    drawSprite(textures.hero, player.x, player.y, 76, -44, bob);
    ctx.restore();
    if (player.attackTimer > 0) {
      const angle = directions[player.facing].angle;
      ctx.strokeStyle = "rgba(255, 227, 161, 0.9)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(player.x, player.y, 62, angle - 0.65, angle + 0.65);
      ctx.stroke();
    }
  }

  function draw(timestamp) {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.save();
    if (cameraShake > 0) {
      ctx.translate((Math.random() - 0.5) * cameraShake, (Math.random() - 0.5) * cameraShake);
    }
    drawRoom(timestamp);
    ctx.restore();
  }

  function frame(timestamp) {
    const dt = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.033) : 0;
    lastFrame = timestamp;
    if (state === "playing") {
      update(dt);
    }
    draw(timestamp);
    requestAnimationFrame(frame);
  }

  function loadTextures() {
    return Promise.all(Object.entries(textureSources).map(([name, source]) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        textures[name] = image;
        resolve();
      };
      image.onerror = () => reject(new Error(`Impossible de charger ${source}`));
      image.src = source;
    })));
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
    }
    if (state === "dialogue" && (key === " " || key === "enter")) {
      advanceDialogue();
      return;
    }
    if (state === "title" && key === "enter" && event.target.tagName !== "BUTTON") {
      startGame();
      return;
    }
    keys.add(key);
    if (event.repeat) {
      return;
    }
    if (key === " " || key === "j") {
      performAttack();
    } else if (key === "e") {
      interact();
    }
  });

  window.addEventListener("keyup", (event) => {
    keys.delete(event.key.toLowerCase());
  });

  document.addEventListener("visibilitychange", () => {
    keys.clear();
    for (const direction of Object.keys(touch)) {
      touch[direction] = false;
    }
  });

  document.querySelectorAll("[data-move]").forEach((button) => {
    const direction = button.dataset.move;
    const release = () => {
      touch[direction] = false;
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      touch[direction] = true;
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("pointerleave", release);
  });

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (button.dataset.action === "attack") {
        performAttack();
      } else {
        interact();
      }
    });
  });

  difficultyButtons.forEach((button) => {
    button.addEventListener("click", () => selectDifficulty(button.dataset.difficulty));
  });

  startButton.addEventListener("click", () => {
    if (overlayAction === "start" || overlayAction === "restart") {
      startGame();
    }
  });

  dialogueButton.addEventListener("click", advanceDialogue);

  selectDifficulty("normal");
  loadRoom(0);
  loadTextures().catch(() => {
    overlayText.textContent = "Les textures HD sont indisponibles ; le rendu de secours est utilisé.";
  });
  requestAnimationFrame(frame);
})();
