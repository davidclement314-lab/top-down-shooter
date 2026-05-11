const Enemy = (() => {
  const TYPES = {
    // Western
    outlaw:     { name:'Outlaw',      hp:60,  speed:85,  damage:12, fireRate:1.2, range:280, color:'#aa6622', radius:18, isBoss:false, size:1.0 },
    raider:     { name:'Raider',      hp:90,  speed:70,  damage:20, fireRate:1.8, range:220, color:'#663311', radius:20, isBoss:false, size:1.0 },
    gunslinger: { name:'Gunslinger',  hp:280, speed:100, damage:25, fireRate:0.8, range:350, color:'#8b1a1a', radius:24, isBoss:true,  size:1.4 },
    // City
    gang:       { name:'Gang Member', hp:55,  speed:95,  damage:10, fireRate:0.9, range:260, color:'#334466', radius:18, isBoss:false, size:1.0 },
    acop:       { name:'Armored Cop', hp:130, speed:65,  damage:18, fireRate:1.5, range:240, color:'#1a2266', radius:22, isBoss:false, size:1.1 },
    tank:       { name:'Tank Boss',   hp:350, speed:60,  damage:30, fireRate:1.2, range:320, color:'#112244', radius:28, isBoss:true,  size:1.5 },
    // Space
    drone:      { name:'Drone',       hp:40,  speed:120, damage:8,  fireRate:0.7, range:300, color:'#336688', radius:16, isBoss:false, size:0.9 },
    alien:      { name:'Alien Solder',hp:80,  speed:90,  damage:15, fireRate:1.0, range:270, color:'#223344', radius:20, isBoss:false, size:1.0 },
    mech:       { name:'Mech Boss',   hp:400, speed:55,  damage:35, fireRate:0.9, range:380, color:'#0a1a2a', radius:30, isBoss:true,  size:1.6 },
  };

  const SETTING_TYPES = {
    western: ['outlaw', 'raider', 'gunslinger'],
    city:    ['gang',   'acop',   'tank'],
    space:   ['drone',  'alien',  'mech'],
  };

  function create(typeId, x, y, diffScale = 1) {
    const def = TYPES[typeId];
    return {
      x, y,
      angle: 0,
      typeId, ...def,
      hp: Math.round(def.hp * diffScale),
      maxHp: Math.round(def.hp * diffScale),
      state: 'WANDER',
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 0.5 + Math.random() * 1.5,
      shootCooldown: Math.random() * def.fireRate,
      dead: false,
      deathTimer: 0,
      hitFlash: 0,
      dodgeTimer: 0,
      dodgeAngle: 0,
    };
  }

  function update(enemy, dt, player, map, G) {
    if (enemy.dead) {
      enemy.deathTimer -= dt;
      return;
    }
    if (enemy.hitFlash > 0) enemy.hitFlash -= dt;
    if (enemy.dodgeTimer > 0) enemy.dodgeTimer -= dt;

    const d = Engine.dist(enemy.x, enemy.y, player.x, player.y);

    // State transitions
    if (enemy.state === 'WANDER' && d < enemy.range * 1.5) enemy.state = 'CHASE';
    if (enemy.state === 'CHASE'  && d < enemy.range)        enemy.state = 'ATTACK';
    if (enemy.state === 'ATTACK' && d > enemy.range * 1.2)  enemy.state = 'CHASE';

    // Actions
    if (enemy.state === 'WANDER') {
      enemy.wanderTimer -= dt;
      if (enemy.wanderTimer <= 0) {
        enemy.wanderAngle += (Math.random() - 0.5) * Math.PI;
        enemy.wanderTimer = 0.8 + Math.random() * 1.5;
      }
      moveEnemy(enemy, dt, enemy.wanderAngle * 0.5, map);
    }

    if (enemy.state === 'CHASE' || enemy.state === 'ATTACK') {
      const toPlayer = Math.atan2(player.y - enemy.y, player.x - enemy.x);
      enemy.angle = toPlayer;

      if (enemy.state === 'CHASE') {
        // Occasional dodge
        if (enemy.dodgeTimer <= 0 && Math.random() < 0.005) {
          enemy.dodgeTimer = 0.6;
          enemy.dodgeAngle = toPlayer + (Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
        }
        const moveAngle = enemy.dodgeTimer > 0 ? enemy.dodgeAngle : toPlayer;
        moveEnemy(enemy, dt, moveAngle, map);
      }

      if (enemy.state === 'ATTACK') {
        // Circle-strafe
        const strafe = Math.sin(Date.now() / 800) * Math.PI / 2;
        moveEnemy(enemy, dt * 0.4, toPlayer + strafe, map);

        // Shoot
        if (enemy.shootCooldown <= 0 && !player.dead) {
          shootAt(enemy, player, G);
          enemy.shootCooldown = enemy.fireRate + Math.random() * 0.5;
        }
      }
    }
    if (enemy.shootCooldown > 0) enemy.shootCooldown -= dt;
  }

  function moveEnemy(enemy, dt, angle, map) {
    const nx = enemy.x + Math.cos(angle) * enemy.speed * dt;
    const ny = enemy.y + Math.sin(angle) * enemy.speed * dt;
    const r = Engine.resolveWalls(nx, ny, enemy.radius, (tx, ty) => Maps.isWalkable(map, tx, ty));
    enemy.x = r.x;
    enemy.y = r.y;
  }

  function shootAt(enemy, player, G) {
    const dx = player.x - enemy.x, dy = player.y - enemy.y;
    const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.25;
    G.projectiles.push({
      x: enemy.x + Math.cos(a) * 28,
      y: enemy.y + Math.sin(a) * 28,
      vx: Math.cos(a) * 420,
      vy: Math.sin(a) * 420,
      damage: enemy.damage,
      color: '#ff6622',
      size: 4,
      owner: 'enemy',
      ttl: 1.8,
      hit: false,
      pierce: false,
    });
  }

  function hitEnemy(enemy, damage, G, player) {
    if (enemy.dead) return;
    enemy.hp -= damage;
    enemy.hitFlash = 0.1;
    Player.spawnHitParticles(G, enemy.x, enemy.y, '#fff', 5);
    if (enemy.hp <= 0) Player.killEnemy(enemy, G, player);
  }

  function spawnForWave(setting, waveIdx, levelIdx, map, diffScale) {
    const types = SETTING_TYPES[setting];
    const [basic, mid, boss] = types;
    const enemies = [];
    const count = 4 + waveIdx * 2 + levelIdx;
    const isBossWave = waveIdx >= 2;

    const { w, h } = Maps.worldSize(map);

    for (let i = 0; i < count; i++) {
      const typeId = isBossWave && i === 0 ? boss : (Math.random() < 0.6 ? basic : mid);
      const { x, y } = edgeSpawn(w, h);
      enemies.push(create(typeId, x, y, diffScale));
    }
    return enemies;
  }

  function edgeSpawn(worldW, worldH) {
    const side = Math.floor(Math.random() * 4);
    const T = Maps.T;
    if (side === 0) return { x: T * 1.5 + Math.random() * (worldW - T * 3), y: T * 1.5 };
    if (side === 1) return { x: worldW - T * 1.5, y: T * 1.5 + Math.random() * (worldH - T * 3) };
    if (side === 2) return { x: T * 1.5 + Math.random() * (worldW - T * 3), y: worldH - T * 1.5 };
    return { x: T * 1.5, y: T * 1.5 + Math.random() * (worldH - T * 3) };
  }

  return { TYPES, SETTING_TYPES, create, update, hitEnemy, spawnForWave };
})();
