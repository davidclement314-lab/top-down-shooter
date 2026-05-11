const Vehicle = (() => {
  const DEFS = {
    // Western
    horse: {
      name: 'Horse', setting: 'western',
      speed: 280, turnSpeed: 3.0, hp: 80,
      width: 40, height: 24, color: '#8b4513', hasWeapon: false,
      weaponColor: null, weaponDamage: 0, weaponRate: 0, weaponRange: 0,
    },
    stagecoach: {
      name: 'Stagecoach', setting: 'western',
      speed: 160, turnSpeed: 1.8, hp: 180,
      width: 56, height: 32, color: '#5a3010', hasWeapon: true,
      weaponColor: '#ffd700', weaponDamage: 30, weaponRate: 1.2, weaponRange: 380,
    },
    // City
    policecar: {
      name: 'Police Car', setting: 'city',
      speed: 260, turnSpeed: 2.5, hp: 120,
      width: 52, height: 30, color: '#2244aa', hasWeapon: true,
      weaponColor: '#00cfff', weaponDamage: 20, weaponRate: 0.5, weaponRange: 320,
    },
    armoredvan: {
      name: 'Armored Van', setting: 'city',
      speed: 150, turnSpeed: 1.6, hp: 280,
      width: 60, height: 36, color: '#334455', hasWeapon: true,
      weaponColor: '#ff4400', weaponDamage: 40, weaponRate: 1.5, weaponRange: 350,
    },
    // Space
    hoverbike: {
      name: 'Hover Bike', setting: 'space',
      speed: 340, turnSpeed: 3.5, hp: 70,
      width: 42, height: 20, color: '#336688', hasWeapon: true,
      weaponColor: '#00ffcc', weaponDamage: 22, weaponRate: 0.25, weaponRange: 400,
    },
    scoutmech: {
      name: 'Scout Mech', setting: 'space',
      speed: 140, turnSpeed: 1.5, hp: 320,
      width: 58, height: 44, color: '#1a2a3a', hasWeapon: true,
      weaponColor: '#ff22ff', weaponDamage: 50, weaponRate: 1.8, weaponRange: 360,
    },
  };

  const SETTING_VEHICLES = {
    western: ['horse', 'stagecoach'],
    city:    ['policecar', 'armoredvan'],
    space:   ['hoverbike', 'scoutmech'],
  };

  function create(defId, wx, wy) {
    const def = DEFS[defId];
    return {
      ...def, defId,
      x: wx, y: wy,
      angle: 0,
      vel: 0,
      hp: def.hp,
      maxHp: def.hp,
      occupied: false,
      shootCooldown: 0,
      dead: false,
      radius: Math.max(def.width, def.height) / 2,
    };
  }

  function update(vehicle, dt, player, map, G) {
    if (vehicle.dead) return;
    if (!vehicle.occupied) return;

    // Steering
    const left  = Engine.isDown('ArrowLeft',  'KeyA', 'a');
    const right = Engine.isDown('ArrowRight', 'KeyD', 'd');
    const fwd   = Engine.isDown('ArrowUp',    'KeyW', 'w');
    const back  = Engine.isDown('ArrowDown',  'KeyS', 's');

    if (left)  vehicle.angle -= vehicle.turnSpeed * dt;
    if (right) vehicle.angle += vehicle.turnSpeed * dt;

    const accel = 400, friction = 3;
    if (fwd)  vehicle.vel = Math.min(vehicle.vel + accel * dt, vehicle.speed);
    else if (back) vehicle.vel = Math.max(vehicle.vel - accel * dt, -vehicle.speed * 0.5);
    else vehicle.vel *= Math.max(0, 1 - friction * dt);

    const nx = vehicle.x + Math.cos(vehicle.angle) * vehicle.vel * dt;
    const ny = vehicle.y + Math.sin(vehicle.angle) * vehicle.vel * dt;
    const r = Engine.resolveWalls(nx, ny, vehicle.radius, (tx, ty) => Maps.isWalkable(map, tx, ty));
    vehicle.x = r.x;
    vehicle.y = r.y;

    // Sync player to vehicle
    player.x = vehicle.x;
    player.y = vehicle.y;
    player.angle = Math.atan2(G.mouseWorld.y - vehicle.y, G.mouseWorld.x - vehicle.x);

    // Weapon
    if (vehicle.hasWeapon) {
      if (vehicle.shootCooldown > 0) vehicle.shootCooldown -= dt;
      if (Engine.mouse.down && vehicle.shootCooldown <= 0) {
        shootVehicle(vehicle, player.angle, G);
        vehicle.shootCooldown = vehicle.weaponRate;
      }
    }

    // Ram damage to enemies
    G.enemies.forEach(e => {
      if (e.dead) return;
      const d = Engine.dist(vehicle.x, vehicle.y, e.x, e.y);
      if (d < vehicle.radius + e.radius && Math.abs(vehicle.vel) > 80) {
        Enemy.hitEnemy(e, Math.abs(vehicle.vel) * 0.08, G, player);
        G.screenShake = 0.15;
      }
    });
  }

  function shootVehicle(vehicle, angle, G) {
    const spread = 0.04;
    const a = angle + (Math.random() - 0.5) * spread;
    G.projectiles.push({
      x: vehicle.x + Math.cos(angle) * 40,
      y: vehicle.y + Math.sin(angle) * 40,
      vx: Math.cos(a) * 700,
      vy: Math.sin(a) * 700,
      damage: vehicle.weaponDamage,
      color: vehicle.weaponColor,
      size: 5,
      owner: 'player',
      ttl: vehicle.weaponRange / 700,
      hit: false,
      pierce: false,
    });
  }

  function tryEnter(player, vehicles, G) {
    for (const v of vehicles) {
      if (v.dead || v.occupied) continue;
      const d = Engine.dist(player.x, player.y, v.x, v.y);
      if (d < v.radius + player.radius + 20) {
        v.occupied = true;
        player.inVehicle = true;
        player.vehicle = v;
        G.hintTimer = 0;
        return true;
      }
    }
    return false;
  }

  function tryExit(player) {
    if (!player.inVehicle || !player.vehicle) return;
    const v = player.vehicle;
    v.occupied = false;
    player.inVehicle = false;
    // Eject player to the side
    player.x = v.x + Math.cos(v.angle + Math.PI / 2) * (v.radius + player.radius + 10);
    player.y = v.y + Math.sin(v.angle + Math.PI / 2) * (v.radius + player.radius + 10);
    player.vehicle = null;
  }

  function spawnForSetting(setting, map) {
    const defIds = SETTING_VEHICLES[setting];
    const spawns = Maps.findSpecial(map, Maps.TID.SPAWN);
    const vehicles = [];
    defIds.forEach((id, i) => {
      if (spawns[i]) vehicles.push(create(id, spawns[i].wx, spawns[i].wy));
    });
    return vehicles;
  }

  return { DEFS, SETTING_VEHICLES, create, update, tryEnter, tryExit, spawnForSetting };
})();
