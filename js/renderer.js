const Renderer = (() => {
  const T = Maps.T;

  function render(ctx, G, canvas) {
    const cam = G.camera;
    const sx = G.screenShake > 0 ? (Math.random() - 0.5) * 8 : 0;
    const sy = G.screenShake > 0 ? (Math.random() - 0.5) * 8 : 0;

    ctx.save();
    ctx.translate(sx, sy);

    drawWorld(ctx, G, cam, canvas);
    drawVehicles(ctx, G, cam);
    drawProjectiles(ctx, G, cam);
    drawEnemies(ctx, G, cam);
    drawPlayer(ctx, G, cam);
    drawParticles(ctx, G, cam);

    ctx.restore();

    drawHUD(ctx, G, canvas);
  }

  function drawWorld(ctx, G, cam, canvas) {
    const map = G.currentMap;
    const setting = map.setting;
    const colors = Maps.COLORS[setting];

    const startTX = Math.floor(cam.x / T);
    const startTY = Math.floor(cam.y / T);
    const endTX = Math.ceil((cam.x + canvas.width) / T);
    const endTY = Math.ceil((cam.y + canvas.height) / T);

    for (let ty = startTY; ty <= endTY; ty++) {
      for (let tx = startTX; tx <= endTX; tx++) {
        const tid = Maps.getTile(map, tx, ty);
        const sx = tx * T - cam.x;
        const sy = ty * T - cam.y;
        const col = colors[tid] || '#111';
        ctx.fillStyle = col;
        ctx.fillRect(sx, sy, T, T);

        // Tile accents
        drawTileDetail(ctx, setting, tid, sx, sy);
      }
    }
  }

  function drawTileDetail(ctx, setting, tid, sx, sy) {
    const TID = Maps.TID;
    if (tid === TID.DOOR) {
      // Door frame
      ctx.strokeStyle = setting === 'western' ? '#8b5e3c' : setting === 'city' ? '#4488cc' : '#00aaff';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx + 4, sy + 4, T - 8, T - 8);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(sx + 26, sy + 4, 12, T - 8);
      ctx.lineWidth = 1;
    }
    if (tid === TID.OBSTACLE) {
      if (setting === 'western') {
        // Cactus
        ctx.fillStyle = '#3d7a2a';
        ctx.fillRect(sx + 26, sy + 10, 12, 44);
        ctx.fillRect(sx + 12, sy + 22, 16, 10);
        ctx.fillRect(sx + 36, sy + 26, 16, 10);
      } else if (setting === 'city') {
        // Barrel
        ctx.fillStyle = '#554422';
        ctx.beginPath(); ctx.arc(sx + 32, sy + 32, 18, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx + 32, sy + 32, 18, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1;
      } else {
        // Space rock / debris
        ctx.fillStyle = '#1a2a3a';
        ctx.beginPath();
        ctx.moveTo(sx + 16, sy + 48);
        ctx.lineTo(sx + 8,  sy + 28);
        ctx.lineTo(sx + 22, sy + 12);
        ctx.lineTo(sx + 42, sy + 10);
        ctx.lineTo(sx + 56, sy + 26);
        ctx.lineTo(sx + 52, sy + 50);
        ctx.closePath(); ctx.fill();
      }
    }
    if (tid === TID.BWALL) {
      // Mortar lines on building walls
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      for (let i = 8; i < T; i += 16) {
        ctx.beginPath(); ctx.moveTo(sx, sy + i); ctx.lineTo(sx + T, sy + i); ctx.stroke();
      }
      ctx.lineWidth = 1;
    }
  }

  function drawVehicles(ctx, G, cam) {
    G.vehicles.forEach(v => {
      if (v.dead) return;
      const sx = v.x - cam.x;
      const sy = v.y - cam.y;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(v.angle);

      // Body
      ctx.fillStyle = v.color;
      ctx.fillRect(-v.width / 2, -v.height / 2, v.width, v.height);

      // Highlight
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(-v.width / 2 + 4, -v.height / 2 + 4, v.width - 8, v.height / 2 - 6);

      // Weapon turret if equipped
      if (v.hasWeapon) {
        ctx.fillStyle = '#888';
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#aaa';
        ctx.fillRect(0, -3, 22, 6);
      }

      // Health bar
      if (v.hp < v.maxHp) {
        const bw = v.width;
        ctx.fillStyle = '#333';
        ctx.fillRect(-bw / 2, -v.height / 2 - 10, bw, 5);
        ctx.fillStyle = '#44cc44';
        ctx.fillRect(-bw / 2, -v.height / 2 - 10, bw * (v.hp / v.maxHp), 5);
      }

      ctx.restore();

      // Entry hint
      if (!v.occupied && !v.dead) {
        const d = Engine.dist(G.player.x, G.player.y, v.x, v.y);
        if (d < v.radius + 60) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.font = '13px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('[E] Enter ' + v.name, sx, sy - v.height / 2 - 14);
        }
      }
    });
  }

  function drawEnemies(ctx, G, cam) {
    G.enemies.forEach(e => {
      if (!e.dead || e.deathTimer > 0) {
        const sx = e.x - cam.x;
        const sy = e.y - cam.y;
        const alpha = e.dead ? e.deathTimer / 0.6 : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(sx, sy);
        ctx.rotate(e.angle);

        // Body
        ctx.fillStyle = e.hitFlash > 0 ? '#fff' : e.color;
        if (e.isBoss) {
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          // Boss crown
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(-e.radius, -e.radius - 8, e.radius * 2, 8);
          ctx.fillRect(-e.radius, -e.radius - 16, 8, 8);
          ctx.fillRect(0 - 4, -e.radius - 16, 8, 8);
          ctx.fillRect(e.radius - 8, -e.radius - 16, 8, 8);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Eyes/indicator
        ctx.fillStyle = '#ff3300';
        ctx.beginPath();
        ctx.arc(e.radius * 0.4, -e.radius * 0.2, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
        ctx.globalAlpha = 1;

        // Health bar (only when damaged)
        if (!e.dead && e.hp < e.maxHp) {
          const bw = e.radius * 2.5;
          ctx.fillStyle = '#333';
          ctx.fillRect(sx - bw / 2, sy - e.radius - 12, bw, 5);
          const frac = Math.max(0, e.hp / e.maxHp);
          ctx.fillStyle = frac > 0.5 ? '#44cc44' : frac > 0.25 ? '#ccaa00' : '#cc2200';
          ctx.fillRect(sx - bw / 2, sy - e.radius - 12, bw * frac, 5);
        }
      }
    });
  }

  function drawPlayer(ctx, G, cam) {
    const p = G.player;
    if (p.dead) return;
    if (p.invincible && Math.floor(p.invincibleFlash * 6) % 2 === 0) return;

    const sx = p.x - cam.x;
    const sy = p.y - cam.y;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(p.angle);

    // Draw character sprite
    p.charDef.draw(ctx, 0, 0, 1);

    // Aim line (dashed)
    if (!p.inVehicle) {
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(80, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Muzzle flash
    if (p.muzzleFlash > 0) {
      ctx.fillStyle = 'rgba(255,220,80,0.9)';
      ctx.beginPath();
      ctx.arc(32, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawProjectiles(ctx, G, cam) {
    G.projectiles.forEach(proj => {
      if (proj.hit) return;
      const sx = proj.x - cam.x;
      const sy = proj.y - cam.y;
      ctx.fillStyle = proj.color;
      ctx.shadowColor = proj.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(sx, sy, proj.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }

  function drawParticles(ctx, G, cam) {
    G.particles.forEach(p => {
      const alpha = p.ttl / p.maxTtl;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - cam.x - p.size / 2, p.y - cam.y - p.size / 2, p.size, p.size);
    });
    ctx.globalAlpha = 1;
  }

  function drawHUD(ctx, G, canvas) {
    const p = G.player;
    const W = canvas.width, H = canvas.height;
    const accentColor = G.setting === 'western' ? '#d4a044' : G.setting === 'city' ? '#4488cc' : '#00ccff';

    // Top bar bg
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, 62);

    // Player name + portrait
    ctx.save();
    ctx.translate(20, 31);
    p.charDef.draw(ctx, 0, 0, 0.55);
    ctx.restore();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(p.name, 64, 18);

    // Health bar
    const hbW = 160, hbH = 14;
    const hbX = 64, hbY = 26;
    ctx.fillStyle = '#222';
    ctx.fillRect(hbX, hbY, hbW, hbH);
    const hpFrac = Math.max(0, p.hp / p.maxHp);
    ctx.fillStyle = hpFrac > 0.5 ? '#33cc55' : hpFrac > 0.25 ? '#ccaa00' : '#cc2222';
    ctx.fillRect(hbX, hbY, hbW * hpFrac, hbH);
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.strokeRect(hbX, hbY, hbW, hbH);
    ctx.fillStyle = '#fff';
    ctx.font = '11px monospace';
    ctx.fillText(Math.ceil(p.hp) + ' / ' + p.maxHp, hbX + 4, hbY + 11);

    // Weapon info
    const wX = 250;
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 13px monospace';
    ctx.fillText(p.primDef.name, wX, 18);
    if (p.reloading) {
      ctx.fillStyle = '#ffaa00';
      ctx.fillText('RELOADING...', wX, 36);
    } else {
      ctx.fillStyle = '#fff';
      ctx.fillText('Ammo: ' + p.ammo + ' / ' + p.primDef.ammoMax, wX, 36);
    }
    ctx.fillStyle = '#aaa';
    ctx.font = '11px monospace';
    ctx.fillText('[F] ' + p.sideDef.name, wX, 52);

    // Right: level + wave info
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('LEVEL ' + G.level + ' / ' + Level.MAX_LEVELS, W - 20, 22);
    ctx.fillStyle = accentColor;
    ctx.font = '13px monospace';
    ctx.fillText('Wave ' + G.wave + ' / ' + Level.WAVES_PER_LEVEL, W - 20, 42);
    ctx.fillStyle = '#aaa';
    ctx.fillText('Score: ' + G.score, W - 20, 58);

    // Minimap
    drawMinimap(ctx, G, W - 160, H - 130, 150, 120);

    // Respawn overlay
    if (p.dead) {
      ctx.fillStyle = 'rgba(180,0,0,0.3)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RESPAWNING...', W / 2, H / 2 - 20);
      ctx.font = '22px monospace';
      ctx.fillStyle = '#ffaaaa';
      ctx.fillText(Math.ceil(p.respawnTimer) + 's', W / 2, H / 2 + 20);
    }

    // Level banner
    if (G.levelBannerTimer > 0) {
      const alpha = Math.min(1, G.levelBannerTimer * 2);
      ctx.fillStyle = 'rgba(0,0,0,' + alpha * 0.7 + ')';
      ctx.fillRect(0, H / 2 - 60, W, 120);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 48px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LEVEL ' + G.level, W / 2, H / 2 - 4);
      ctx.fillStyle = '#fff';
      ctx.font = '22px monospace';
      const labels = { western: 'THE WEST', city: 'THE CITY', space: 'SPACE STATION' };
      ctx.fillText(labels[G.setting], W / 2, H / 2 + 36);
      ctx.globalAlpha = 1;
    }

    // Wave incoming
    if (G.waveDelay > 0 && G.levelBannerTimer <= 0) {
      ctx.fillStyle = 'rgba(255,180,0,0.85)';
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WAVE ' + G.wave + ' INCOMING...', W / 2, H - 50);
    }

    // Vehicle hint
    if (!p.inVehicle && G.hintTimer > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[E] to enter vehicle   [E again] to exit', W / 2, H - 30);
    }

    // In-vehicle HUD
    if (p.inVehicle && p.vehicle) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(W / 2 - 120, H - 50, 240, 36);
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('IN ' + p.vehicle.name.toUpperCase() + '  [E] Exit', W / 2, H - 26);
    }

    // Door hint
    const map = G.currentMap;
    const tx = Math.floor(p.x / Maps.T);
    const ty = Math.floor(p.y / Maps.T);
    let nearDoor = false;
    for (let dy = -1; dy <= 1 && !nearDoor; dy++)
      for (let dx = -1; dx <= 1 && !nearDoor; dx++)
        if (Maps.getTile(map, tx + dx, ty + dy) === Maps.TID.DOOR) nearDoor = true;
    if (nearDoor && !p.inVehicle) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(G.inRoom ? '[E] Exit Room' : '[E] Enter Building', W / 2, H - 52);
    }

    ctx.textAlign = 'left';
  }

  function drawMinimap(ctx, G, mx, my, mw, mh) {
    const map = G.currentMap;
    const scaleX = mw / (map.W * Maps.T);
    const scaleY = mh / (map.H * Maps.T);

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(mx - 2, my - 2, mw + 4, mh + 4);

    const colors = Maps.COLORS[map.setting];

    // Draw tiles (sampled)
    for (let ty = 0; ty < map.H; ty++) {
      for (let tx = 0; tx < map.W; tx++) {
        const tid = Maps.getTile(map, tx, ty);
        ctx.fillStyle = colors[tid] || '#111';
        ctx.fillRect(mx + tx * (mw / map.W), my + ty * (mh / map.H), mw / map.W, mh / map.H);
      }
    }

    // Enemies
    ctx.fillStyle = '#ff3300';
    G.enemies.forEach(e => {
      if (e.dead) return;
      ctx.fillRect(mx + e.x * scaleX - 2, my + e.y * scaleY - 2, 4, 4);
    });

    // Player
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(mx + G.player.x * scaleX, my + G.player.y * scaleY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Border
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx, my, mw, mh);
  }

  return { render };
})();
