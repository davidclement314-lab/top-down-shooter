const Level = (() => {
  const WAVES_PER_LEVEL = 3;
  const MAX_LEVELS = 5;

  function startLevel(G) {
    G.wave = 1;
    G.waveEnemiesLeft = 0;
    G.waveActive = false;
    G.waveDelay = 2.0; // seconds before first wave
    G.levelBannerTimer = 2.5;
    G.enemies = [];
    G.projectiles = [];
    G.particles = [];
    G.doorTriggered = false;

    // Rebuild map for level (same layout but could vary)
    G.worldMap = Maps.getWorld(G.setting, G.level - 1);
    G.currentMap = G.worldMap;
    G.inRoom = false;

    // Respawn vehicles
    G.vehicles = Vehicle.spawnForSetting(G.setting, G.worldMap);

    // Reset player position
    const starts = Maps.findSpecial(G.worldMap, Maps.TID.PSTART);
    if (starts.length) {
      G.player.x = starts[0].wx;
      G.player.y = starts[0].wy;
    }
    G.player.dead = false;
    G.player.hp = G.player.maxHp;
    G.player.invincible = true;
    G.player.invincibleTimer = 2.0;
    G.player.inVehicle = false;
    G.player.vehicle = null;
    G.player.inRoom = false;
  }

  function update(G, dt) {
    if (G.levelBannerTimer > 0) {
      G.levelBannerTimer -= dt;
      return;
    }

    if (G.waveDelay > 0) {
      G.waveDelay -= dt;
      if (G.waveDelay <= 0) spawnWave(G);
      return;
    }

    // Check wave completion
    if (G.waveActive) {
      const alive = G.enemies.filter(e => !e.dead || e.deathTimer > 0);
      const reallyAlive = G.enemies.filter(e => !e.dead);
      if (reallyAlive.length === 0) {
        G.waveActive = false;
        if (G.wave >= WAVES_PER_LEVEL) {
          // Level complete
          G.phase = 'LEVEL_COMPLETE';
          G.levelCompleteTimer = 4.0;
        } else {
          G.wave++;
          G.waveDelay = 3.0;
        }
      }
    }

    // Clean up dead enemies after death anim
    G.enemies = G.enemies.filter(e => !e.dead || e.deathTimer > 0);
  }

  function spawnWave(G) {
    G.waveActive = true;
    const diffScale = 1 + (G.level - 1) * 0.15 + (G.wave - 1) * 0.05;
    const map = G.inRoom ? G.currentMap : G.worldMap;
    const newEnemies = Enemy.spawnForWave(G.setting, G.wave - 1, G.level - 1, map, diffScale);
    G.enemies.push(...newEnemies);
  }

  function nextLevel(G) {
    if (G.level >= MAX_LEVELS) {
      G.phase = 'GAME_OVER';
      G.victory = true;
      return;
    }
    G.level++;
    startLevel(G);
    G.phase = 'PLAYING';
  }

  return { WAVES_PER_LEVEL, MAX_LEVELS, startLevel, update, spawnWave, nextLevel };
})();
