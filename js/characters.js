const Characters = (() => {
  function drawMarshal(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Coat
    ctx.fillStyle = '#8b6914';
    ctx.fillRect(-14, -6, 28, 22);
    // Head
    ctx.fillStyle = '#d4956a';
    ctx.beginPath(); ctx.arc(0, -14, 10, 0, Math.PI * 2); ctx.fill();
    // Hat brim
    ctx.fillStyle = '#3b2a0a';
    ctx.fillRect(-16, -18, 32, 4);
    // Hat top
    ctx.fillRect(-10, -30, 20, 14);
    // Badge
    ctx.fillStyle = '#ffd700';
    ctx.beginPath(); ctx.arc(-5, 2, 4, 0, Math.PI * 2); ctx.fill();
    // Star detail
    ctx.fillStyle = '#8b6914';
    ctx.beginPath(); ctx.arc(-5, 2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawDustRunner(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Dark vest
    ctx.fillStyle = '#2a1a0a';
    ctx.fillRect(-13, -6, 26, 22);
    // Head
    ctx.fillStyle = '#c87844';
    ctx.beginPath(); ctx.arc(0, -14, 10, 0, Math.PI * 2); ctx.fill();
    // Bandana
    ctx.fillStyle = '#cc2222';
    ctx.fillRect(-10, -10, 20, 8);
    // Eyes above bandana
    ctx.fillStyle = '#111';
    ctx.fillRect(-5, -18, 4, 3);
    ctx.fillRect(2, -18, 4, 3);
    ctx.restore();
  }

  function drawStreetRunner(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Hoodie
    ctx.fillStyle = '#334466';
    ctx.fillRect(-13, -6, 26, 22);
    // Head
    ctx.fillStyle = '#c09070';
    ctx.beginPath(); ctx.arc(0, -14, 10, 0, Math.PI * 2); ctx.fill();
    // Hood
    ctx.fillStyle = '#2a3a55';
    ctx.beginPath();
    ctx.arc(0, -16, 12, Math.PI, 0);
    ctx.fill();
    // Shoes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-13, 14, 12, 6);
    ctx.fillRect(2, 14, 12, 6);
    ctx.restore();
  }

  function drawIronCop(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Armor
    ctx.fillStyle = '#2244aa';
    ctx.fillRect(-15, -6, 30, 24);
    // Vest plate
    ctx.fillStyle = '#334477';
    ctx.fillRect(-10, -4, 20, 16);
    // Head
    ctx.fillStyle = '#c09070';
    ctx.beginPath(); ctx.arc(0, -14, 10, 0, Math.PI * 2); ctx.fill();
    // Helmet
    ctx.fillStyle = '#1a2266';
    ctx.beginPath();
    ctx.arc(0, -16, 12, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-12, -16, 24, 8);
    // Visor line
    ctx.fillStyle = '#00aaff';
    ctx.fillRect(-9, -12, 18, 3);
    ctx.restore();
  }

  function drawVoidWalker(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Spacesuit body
    ctx.fillStyle = '#dddddd';
    ctx.fillRect(-15, -6, 30, 24);
    // Suit detail
    ctx.fillStyle = '#aaaaaa';
    ctx.fillRect(-9, 0, 18, 12);
    // Helmet
    ctx.fillStyle = '#cccccc';
    ctx.beginPath(); ctx.arc(0, -14, 13, 0, Math.PI * 2); ctx.fill();
    // Visor
    ctx.fillStyle = '#113344';
    ctx.beginPath(); ctx.arc(0, -14, 9, 0.2, Math.PI - 0.2); ctx.fill();
    // Visor reflection
    ctx.fillStyle = 'rgba(100,200,255,0.5)';
    ctx.beginPath(); ctx.arc(-3, -17, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawNeonNova(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Dark suit
    ctx.fillStyle = '#110022';
    ctx.fillRect(-13, -6, 26, 22);
    // Glowing chest
    ctx.fillStyle = '#cc00ff';
    ctx.fillRect(-7, -2, 14, 8);
    ctx.fillStyle = 'rgba(200,0,255,0.3)';
    ctx.fillRect(-9, -4, 18, 12);
    // Head (alien shape)
    ctx.fillStyle = '#330055';
    ctx.beginPath(); ctx.ellipse(0, -16, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
    // Eyes (large alien)
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath(); ctx.ellipse(-5, -17, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, -17, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffaaff';
    ctx.beginPath(); ctx.arc(-5, -17, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -17, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  const list = [
    {
      id: 'marshal', name: 'The Marshal', theme: 'western',
      speed: 170, fireRateBonus: 0, armorBonus: 10,
      desc: 'Tough lawman with grit to spare',
      draw: drawMarshal
    },
    {
      id: 'dustrunner', name: 'Dust Runner', theme: 'western',
      speed: 200, fireRateBonus: -0.05, armorBonus: 0,
      desc: 'Fast bandit, hard to hit',
      draw: drawDustRunner
    },
    {
      id: 'streetrunner', name: 'Street Runner', theme: 'city',
      speed: 195, fireRateBonus: -0.05, armorBonus: 0,
      desc: 'Urban fighter with quick hands',
      draw: drawStreetRunner
    },
    {
      id: 'ironcop', name: 'Iron Cop', theme: 'city',
      speed: 155, fireRateBonus: 0, armorBonus: 20,
      desc: 'Heavy armor, takes a beating',
      draw: drawIronCop
    },
    {
      id: 'voidwalker', name: 'Void Walker', theme: 'space',
      speed: 165, fireRateBonus: 0.05, armorBonus: 5,
      desc: 'Trained space soldier',
      draw: drawVoidWalker
    },
    {
      id: 'neonnova', name: 'Neon Nova', theme: 'space',
      speed: 185, fireRateBonus: 0.08, armorBonus: 0,
      desc: 'Alien hybrid with extra senses',
      draw: drawNeonNova
    },
  ];

  return { list };
})();
