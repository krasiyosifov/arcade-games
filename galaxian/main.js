// main.js
import kaplay from "https://unpkg.com/kaplay@3001.0.19/dist/kaplay.mjs";
kaplay({
  width: 480,
  height: 480,
  canvas: document.querySelector("#gameCanvas"),
  background: [0, 0, 0],
  maxFPS: 60
});

const MAX_BULLETS_COUNT = 5;

loadSprite("ship_1", "sprites/ship_1.png")
loadSprite("ship_3", "sprites/ship_3.png")
loadSprite("missle", "sprites/missile00.png")

loadSound("enemy_explode", "sounds/sfx_exp_shortest_hard5.wav");
loadSound("enemy_shoots", "sounds/sfx_weapon_singleshot7.wav");
loadSound("player_shoots", "sounds/sfx_weapon_singleshot8.wav");
loadSound("player_hit", "sounds/sfx_weapon_singleshot19.wav");


function addEnimies(count) {
  var enemyX = 20;
  for (var i = 0; i < count; i++) {
    add([
      sprite("ship_3", { flipY: true }),
      pos(enemyX, 20),
      area(),
      "enemy"
    ]);
    enemyX += 40;
  }
}

scene("game", () => {
  const ship = add([
    sprite("ship_1"),
    // rect(32, 32), // Draw this object as a rectangle
    pos(width() / 2 - 16, height() - 50), // Position this object in X: 10 and Y: 20
    area(),
    health(3),
    "ship", // Classify this object as "shape"
  ]);
  addEnimies(7);

  let enemyMoveDirection = 1; // 1 -> right, -1 -> left
  onUpdate("enemy", (enemy) => {
    if (enemy.pos.x > width() - 50) {
      // change direction to left
      enemyMoveDirection = -1;
    }
    if (enemy.pos.x < 50) {
      // change direction to right
      enemyMoveDirection = 1;
    }

    if (enemyMoveDirection == -1) {
      enemy.moveBy(-2, 0);
    }

    if (enemyMoveDirection == 1) {
      enemy.moveBy(2, 0);
    }
  });

  // enemy shoots bullets every second
  loop(0.2, () => {
    // chance for enemy to fire
    if (rand(100) > 20) return;

    let enemies = get("enemy");

    if (enemies.length == 0) return;  // no enemies
    let enemy = enemies[randi(enemies.length)]

    if (rand(100) > 20) {
      // fire bullet from enemy
      add([
        rect(2, 8),
        pos(enemy.pos.x + (enemy.width / 2), enemy.pos.y + enemy.height),
        color(255, 100, 0), // Red fireballs
        area(),
        move(DOWN, 300),
        offscreen({ destroy: true }), // Clean up memory automatically
        "enemy_bullet"
      ]);
    } else {
      // fire bullet from enemy
      add([
        sprite("missle", { flipY: true }),
        pos(enemy.pos),
        area(),
        move(ship.pos.angle(enemy.pos), 200),
        offscreen({ destroy: true }), // Clean up memory automatically
        "enemy_bullet"
      ]);
    }

    play("enemy_shoots");

  })

  onCollide("bullet", "enemy", (bullet, enemy) => {
    destroy(bullet);
    destroy(enemy);
    play("enemy_explode");
  });

  onCollide("enemy_bullet", "ship", (bullet, ship) => {
    destroy(bullet);
    ship.hurt(1);
    play("player_hit");
  });

  ship.on("death", () => {
    destroy(ship);
    go("lose")
  })

  onKeyDown("right", () => {
    if (ship.pos.x + ship.width < width()) {
      ship.move(200, 0);
    }
    if (ship.pos.x + ship.width > width()) {
      ship.moveTo(width() - ship.width, ship.pos.y);
    }
  });

  onKeyDown("left", () => {
    if (ship.pos.x > 0) {
      ship.move(-200, 0);
    }
    if (ship.pos.x < 0) {
      ship.moveTo(0, ship.pos.y);
    }
  });

  // Player Shooting (Press Space)
  onKeyPress("space", () => {
    if (!ship.exists()) return;

    // limit bullets count
    if (get("bullet").length >= MAX_BULLETS_COUNT) return;

    add([
      rect(2, 8),
      pos(ship.pos.x + (ship.width / 2), ship.pos.y),
      color(255, 230, 0), // Yellow fireballs
      area(),
      move(UP, 300),
      offscreen({ destroy: true }), // Clean up memory automatically
      "bullet"
    ]);
    play("player_shoots");
  });
});

scene("home", () => {
  add([
    text("PLAY", 200, 200),
    pos(200, 200),
    area(),
    color(BLUE),
    "play_btn"
  ]);
  onClick("play_btn", () => go("game"));
});

scene("lose", () => {
  add([
    text("GAME OVER!"),
    pos(150, 100)
  ]);
  add([
    text("PLAY AGAIN", 200, 200),
    pos(150, 200),
    area(),
    color(BLUE),
    "play_btn"
  ]);
  onClick("play_btn", () => go("game"));
});

// Initial scene
go("home");
//go("lose");
