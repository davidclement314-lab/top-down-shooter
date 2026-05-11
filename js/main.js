// Global game state
const G = {
  phase: 'SETTING_SELECT',
  setting: null,
  charDef: null, primDef: null, sideDef: null,
  playerName: '',
  charSelectIdx: 0, primSelectIdx: 0, sideSelectIdx: 0,

  level: 1, wave: 1, score: 0,
  victory: false,

  worldMap: null, currentMap: null,
  inRoom: false, roomReturnX: 0, roomReturnY: 0,

  player: null,
  enemies: [], projectiles: [], vehicles: [], particles: [],

  camera: { x: 0, y: 0 },
  mouseWorld: { x: 0, y: 0 },
  screenShake: 0,

  waveActive: false, waveDelay: 0,
  levelBannerTimer: 0, levelCompleteTimer: 0,

  doorTriggered: false,
  hintTimer: 0,

  mouse: { x: 0, y: 0 },
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Hide the name input element — we handle name typing via keydown instead
const nameInputEl = document.getElementById('name-input');
if (nameInputEl) nameInputEl.style.display = 'none';

function resize() {
  canvas.width  = Math.min(1280, window.innerWidth);
  canvas.height = Math.min(720,  window.innerHeight);
}
resize();
window.addEventListener('resize', resize);

// Sync mouse position to G
canvas.addEventListener('mousemove', () => {
  G.mouse.x = Engine.mouse.x;
  G.mouse.y = Engine.mouse.y;
});

// Keyboard name typing during CHAR_SELECT
window.addEventListener('keydown', e => {
  if (G.phase !== 'CHAR_SELECT') return;
  if (e.key === 'Backspace') {
    G.playerName = G.playerName.slice(0, -1);
    e.preventDefault();
  } else if (e.key === 'Enter') {
    // same as clicking START GAME if all required fields are filled
  } else if (e.key.length === 1 && G.playerName.length < 18) {
    G.playerName += e.key;
  }
});

Engine.initInput(canvas);

// ── Game Start ──────────────────────────────────────────
function startGame() {
  G.player = Player.create(
    G.charDef, G.primDef, G.sideDef,
    G.playerName || 'Unknown',
    canvas.width / 2, canvas.height / 2
  );
  G.score = 0;
  G.level = 1;
  G.player.kills = 0;
  Level.startLevel(G);
  G.phase = 'PLAYING';
}

// ── Playing update ──────────────────────────────────────
function updatePlaying(dt) {
  if (G.screenShake > 0) G.screenShake -= dt;
  if (G.hintTimer   > 0) G.hintTimer   -= dt;

  const map = G.currentMap;
  const { w, h } = Maps.worldSize(map);
  Engine.updateCamera(G.camera, G.player.x, G.player.y, w, h, canvas.width, canvas.height);

  G.mouseWorld.x = Engine.mouse.x + G.camera.x;
  G.mouseWorld.y = Engine.mouse.y + G.camera.y;

  Player.update(G.player, dt, map, G);

  // Door transition
  if (G.doorTriggered) {
    G.doorTriggered = false;
    if (G.inRoom) exitRoom(); else enterRoom();
  }

  // Vehicle enter/exit
  if (Engine.isDown('KeyE','e') && !G.player.dead) {
    if (G.player.inVehicle) {
      Vehicle.tryExit(G.player);
    } else if (!G.inRoom) {
      if (Vehicle.tryEnter(G.player, G.vehicles, G)) G.hintTimer = 5;
    }
  }

  G.vehicles.forEach(v => Vehicle.update(v, dt, G.player, map, G));

  if (!G.player.dead)
    G.enemies.forEach(e => Enemy.update(e, dt, G.player, map, G));

  updateProjectiles(dt, map);

  G.particles.forEach(p => {
    p.x += p.vx*dt; p.y += p.vy*dt;
    p.vx *= 0.88;   p.vy *= 0.88;
    p.ttl -= dt;
  });
  G.particles = G.particles.filter(p => p.ttl > 0);

  Level.update(G, dt);
}

function updateProjectiles(dt, map) {
  G.projectiles.forEach(proj => {
    if (proj.hit) return;
    proj.x += proj.vx*dt;
    proj.y += proj.vy*dt;
    proj.ttl -= dt;
    if (proj.ttl <= 0) { proj.hit=true; return; }

    const tid = Maps.getTileAt(map, proj.x, proj.y);
    if (Maps.SOLID.has(tid)) {
      if (proj.explosive) explode(proj);
      proj.hit = true;
      spawnImpact(proj.x, proj.y, proj.color);
      return;
    }

    if (proj.owner === 'player') {
      G.enemies.forEach(e => {
        if (e.dead || proj.hit) return;
        if (Engine.dist(proj.x,proj.y,e.x,e.y) < e.radius+proj.size) {
          Enemy.hitEnemy(e, proj.damage, G, G.player);
          if (!proj.pierce) proj.hit = true;
          G.screenShake = 0.08;
        }
      });
    } else {
      const p = G.player;
      if (!p.dead && Engine.dist(proj.x,proj.y,p.x,p.y) < p.radius+proj.size) {
        Player.takeDamage(p, proj.damage);
        proj.hit = true;
        G.screenShake = 0.12;
      }
    }
  });
  G.projectiles = G.projectiles.filter(p => !p.hit);
}

function explode(proj) {
  const { x, y, explodeRadius, damage } = proj;
  G.screenShake = 0.3;
  G.enemies.forEach(e => {
    if (e.dead) return;
    const d = Engine.dist(x,y,e.x,e.y);
    if (d < explodeRadius) Enemy.hitEnemy(e, damage*(1-d/explodeRadius), G, G.player);
  });
  if (!G.player.dead) {
    const d = Engine.dist(x,y,G.player.x,G.player.y);
    if (d < explodeRadius*0.6) Player.takeDamage(G.player, damage*0.3);
  }
  for (let i=0;i<20;i++) {
    const a=Math.random()*Math.PI*2, s=100+Math.random()*200;
    G.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,
      color:i%2===0?'#ff4400':'#ffaa00',size:4+Math.random()*5,ttl:0.5+Math.random()*0.5,maxTtl:1});
  }
}

function spawnImpact(x, y, color) {
  for (let i=0;i<4;i++) {
    const a=Math.random()*Math.PI*2;
    G.particles.push({x,y,vx:Math.cos(a)*80,vy:Math.sin(a)*80,color,size:2+Math.random()*2,ttl:0.2,maxTtl:0.2});
  }
}

function enterRoom() {
  G.roomReturnX = G.player.x;
  G.roomReturnY = G.player.y;
  G.currentMap  = Maps.getRoom(G.setting, 0);
  G.inRoom      = true;
  G.player.inRoom = true;
  const { w, h } = Maps.worldSize(G.currentMap);
  G.player.x = w/2;
  G.player.y = h - Maps.T*2;
  if (G.player.inVehicle) {
    if (G.player.vehicle) { G.player.vehicle.occupied=false; G.player.vehicle=null; }
    G.player.inVehicle = false;
  }
}

function exitRoom() {
  G.currentMap    = G.worldMap;
  G.inRoom        = false;
  G.player.inRoom = false;
  G.player.x = G.roomReturnX;
  G.player.y = G.roomReturnY + Maps.T;
}

// ── Main loop ───────────────────────────────────────────
function update(dt) {
  const clicked = Engine.consumeClick();
  const mx = Engine.mouse.x, my = Engine.mouse.y;
  G.mouse.x = mx; G.mouse.y = my;

  switch (G.phase) {
    case 'SETTING_SELECT':
      if (clicked) UI.handleSettingClick(G, mx, my, canvas);
      break;

    case 'CHAR_SELECT':
      if (clicked) UI.handleCharClick(G, mx, my, canvas);
      break;

    case 'START_GAME':
      startGame();
      break;

    case 'PLAYING':
      updatePlaying(dt);
      break;

    case 'LEVEL_COMPLETE':
      updatePlaying(dt);
      if (G.levelCompleteTimer > 0) G.levelCompleteTimer -= dt;
      if (clicked) UI.handleLevelCompleteClick(G, mx, my, canvas);
      break;

    case 'GAME_OVER':
      if (clicked) UI.handleGameOverClick(G, mx, my, canvas);
      break;
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  switch (G.phase) {
    case 'SETTING_SELECT':
      UI.renderSettingSelect(ctx, G, canvas);
      break;
    case 'CHAR_SELECT':
      UI.renderCharSelect(ctx, G, canvas);
      break;
    case 'START_GAME':
      ctx.fillStyle='#000'; ctx.fillRect(0,0,canvas.width,canvas.height);
      break;
    case 'PLAYING':
      Renderer.render(ctx, G, canvas);
      break;
    case 'LEVEL_COMPLETE':
      Renderer.render(ctx, G, canvas);
      UI.renderLevelComplete(ctx, G, canvas);
      break;
    case 'GAME_OVER':
      if (G.player) Renderer.render(ctx, G, canvas);
      UI.renderGameOver(ctx, G, canvas);
      break;
  }
}

Engine.startLoop(dt => { update(dt); render(); });
