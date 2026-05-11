const Player = (() => {
  const RADIUS = 20;
  const MAX_HP = 100;
  const RESPAWN_TIME = 2.5;
  const INVINCIBLE_TIME = 2.5;

  function create(charDef, primDef, sideDef, name, startX, startY) {
    return {
      x: startX, y: startY,
      angle: 0,
      speed: charDef.speed,
      maxHp: MAX_HP + charDef.armorBonus,
      hp: MAX_HP + charDef.armorBonus,
      radius: RADIUS,
      charDef, primDef, sideDef,
      name,
      // Primary weapon state
      ammo: primDef.ammoMax,
      shootCooldown: 0,
      reloadTimer: 0,
      reloading: false,
      muzzleFlash: 0,
      // Side weapon state
      sideCooldown: 0,
      // Status
      dead: false,
      respawnTimer: 0,
      invincible: false,
      invincibleTimer: 0,
      invincibleFlash: 0,
      // Vehicle
      inVehicle: false,
      vehicle: null,
      // Room
      inRoom: false,
      doorCooldown: 0,
      // Score
      kills: 0,
    };
  }

  function update(player, dt, map, G) {
    if (player.dead) {
      player.respawnTimer -= dt;
      if (player.respawnTimer <= 0) respawn(player, map, G);
      return;
    }

    if (player.invincible) {
      player.invincibleTimer -= dt;
      player.invincibleFlash = (player.invincibleFlash + dt * 10) % 1;
      if (player.invincibleTimer <= 0) { player.invincible = false; player.invincibleFlash = 0; }
    }

    if (player.doorCooldown > 0) player.doorCooldown -= dt;
    if (player.muzzleFlash > 0) player.muzzleFlash -= dt;

    if (player.inVehicle) return; // vehicle module handles movement

    // Movement
    let vx = 0, vy = 0;
    if (Engine.isDown('ArrowLeft',  'KeyA', 'a')) vx -= 1;
    if (Engine.isDown('ArrowRight', 'KeyD', 'd')) vx += 1;
    if (Engine.isDown('ArrowUp',    'KeyW', 'w')) vy -= 1;
    if (Engine.isDown('ArrowDown',  'KeyS', 's')) vy += 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      vx /= len; vy /= len;
      const nx = player.x + vx * player.speed * dt;
      const ny = player.y + vy * player.speed * dt;
      const resolved = Engine.resolveWalls(nx, ny, player.radius, (tx, ty) => Maps.isWalkable(map, tx, ty));
      player.x = resolved.x;
      player.y = resolved.y;
    }

    // Aim
    const cam = G.camera;
    const wx = G.mouseWorld.x;
    const wy = G.mouseWorld.y;
    player.angle = Math.atan2(wy - player.y, wx - player.x);

    // Primary weapon
    if (player.reloading) {
      player.reloadTimer -= dt;
      if (player.reloadTimer <= 0) {
        player.reloading = false;
        player.ammo = player.primDef.ammoMax;
      }
    } else {
      if (player.shootCooldown > 0) player.shootCooldown -= dt;
      const def = player.primDef;
      if (Engine.mouse.down && player.shootCooldown <= 0 && player.ammo > 0) {
        shootPrimary(player, G);
        player.shootCooldown = def.fireRateBonus !== undefined
          ? def.fireRate + player.charDef.fireRateBonus
          : def.fireRate;
        player.ammo--;
        if (player.ammo <= 0) startReload(player);
      }
      // Manual reload
      if (Engine.isDown('KeyR', 'r') && !player.reloading && player.ammo < player.primDef.ammoMax) {
        startReload(player);
      }
    }

    // Side weapon
    if (player.sideCooldown > 0) player.sideCooldown -= dt;
    if (Engine.isDown('KeyF', 'f', 'ShiftLeft', 'ShiftRight') && player.sideCooldown <= 0) {
      activateSide(player, G);
      player.sideCooldown = player.sideDef.cooldown;
    }

    // Room door interaction
    checkDoor(player, map, G);
  }

  function startReload(player) {
    player.reloading = true;
    player.reloadTimer = player.primDef.reloadTime;
  }

  function shootPrimary(player, G) {
    const def = player.primDef;
    const pellets = def.pellets || 1;
    for (let i = 0; i < pellets; i++) {
      const spread = (Math.random() - 0.5) * def.spread * 2;
      const angle = player.angle + spread;
      G.projectiles.push({
        x: player.x + Math.cos(player.angle) * 25,
        y: player.y + Math.sin(player.angle) * 25,
        vx: Math.cos(angle) * def.bulletSpeed,
        vy: Math.sin(angle) * def.bulletSpeed,
        damage: def.damage,
        color: def.bulletColor,
        size: def.bulletSize,
        pierce: def.pierce || false,
        owner: 'player',
        ttl: 2.0,
        hit: false,
      });
    }
    player.muzzleFlash = 0.07;
  }

  function activateSide(player, G) {
    const def = player.sideDef;
    if (def.melee) {
      // Laser blade arc — check enemies in a cone
      G.enemies.forEach(e => {
        if (e.dead) return;
        const d = Engine.dist(player.x, player.y, e.x, e.y);
        if (d < def.radius) {
          const a = Math.atan2(e.y - player.y, e.x - player.x);
          const diff = ((a - player.angle) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
          if (Math.abs(diff) < Math.PI / 2.5) {
            e.hp -= def.damage;
            spawnHitParticles(G, e.x, e.y, '#ff2266', 6);
            if (e.hp <= 0) killEnemy(e, G, player);
          }
        }
      });
      spawnHitParticles(G, player.x + Math.cos(player.angle) * 40, player.y + Math.sin(player.angle) * 40, '#ff2266', 10);
    } else {
      // Thrown explosive
      const vel = 280;
      G.projectiles.push({
        x: player.x, y: player.y,
        vx: Math.cos(player.angle) * vel,
        vy: Math.sin(player.angle) * vel,
        damage: def.damage,
        color: def.color,
        size: 8,
        owner: 'player',
        ttl: 1.5,
        explosive: true,
        explodeRadius: def.radius,
        hit: false,
        bounce: def.id === 'grenade' ? 1 : 0,
      });
    }
  }

  function checkDoor(player, map, G) {
    if (player.doorCooldown > 0) return;
    if (!Engine.isDown('KeyE', 'e')) return;
    const tx = Math.floor(player.x / Maps.T);
    const ty = Math.floor(player.y / Maps.T);
    // Check surrounding tiles for door
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Maps.getTile(map, tx + dx, ty + dy) === Maps.TID.DOOR) {
          player.doorCooldown = 1.0;
          G.doorTriggered = true;
          return;
        }
      }
    }
  }

  function takeDamage(player, dmg) {
    if (player.invincible || player.dead) return;
    player.hp = Math.max(0, player.hp - dmg);
    if (player.hp <= 0) die(player);
  }

  function die(player) {
    player.dead = true;
    player.respawnTimer = RESPAWN_TIME;
    if (player.inVehicle) {
      player.inVehicle = false;
      if (player.vehicle) { player.vehicle.occupied = false; player.vehicle = null; }
    }
  }

  function respawn(player, map, G) {
    player.dead = false;
    player.hp = player.maxHp;
    player.invincible = true;
    player.invincibleTimer = INVINCIBLE_TIME;
    // Return to player start
    const starts = Maps.findSpecial(map, Maps.TID.PSTART);
    if (starts.length) { player.x = starts[0].wx; player.y = starts[0].wy; }
    player.ammo = player.primDef.ammoMax;
    player.reloading = false;
    player.shootCooldown = 0;
    player.inRoom = false;
    spawnHitParticles(G, player.x, player.y, '#fff', 16);
  }

  function spawnHitParticles(G, x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 80 + Math.random() * 120;
      G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, size: 3 + Math.random() * 3, ttl: 0.4 + Math.random() * 0.3, maxTtl: 0.7 });
    }
  }

  function killEnemy(e, G, player) {
    e.dead = true;
    e.deathTimer = 0.6;
    player.kills++;
    G.score += e.isBoss ? 500 : 100;
    spawnHitParticles(G, e.x, e.y, '#ff4400', 14);
  }

  return { create, update, takeDamage, die, respawn, spawnHitParticles, killEnemy, RADIUS };
})();
