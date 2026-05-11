const UI = (() => {
  // ── Shared helpers ─────────────────────────────────────
  function btn(ctx, label, x, y, w, h, hovered, color = '#fff') {
    ctx.fillStyle = hovered ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath(); roundRect(ctx, x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = hovered ? color : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = hovered ? 2 : 1;
    ctx.beginPath(); roundRect(ctx, x, y, w, h, 8); ctx.stroke();
    ctx.fillStyle = hovered ? color : '#ccc';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 6);
    ctx.lineWidth = 1;
  }

  function bigBtn(ctx, label, x, y, w, h, hovered, color) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, hovered ? color : 'rgba(255,255,255,0.08)');
    g.addColorStop(1, hovered ? colorDarken(color) : 'rgba(0,0,0,0.3)');
    ctx.fillStyle = g;
    ctx.beginPath(); roundRect(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath(); roundRect(ctx, x, y, w, h, 10); ctx.stroke();
    ctx.fillStyle = hovered ? '#fff' : color;
    ctx.font = `bold ${hovered ? 20 : 18}px monospace`;
    ctx.textAlign = 'center';
    ctx.shadowColor = hovered ? color : 'transparent';
    ctx.shadowBlur = hovered ? 12 : 0;
    ctx.fillText(label, x + w / 2, y + h / 2 + 7);
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1;
  }

  function colorDarken(hex) {
    // Darken a hex color slightly
    return hex; // keep simple
  }

  function isHover(mx, my, x, y, w, h) {
    return mx >= x && mx <= x + w && my >= y && my <= y + h;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
  }

  function bgGradient(ctx, W, H, c1, c2) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function title(ctx, text, W, y, color = '#fff', size = 42) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(text, W / 2, y);
  }

  function accentFor(setting) {
    return setting === 'western' ? '#d4a044' : setting === 'city' ? '#4488cc' : '#00ccff';
  }

  // ── Setting Select ──────────────────────────────────────
  const SETTINGS = [
    {
      id: 'western', label: 'THE WEST',
      desc: 'Dusty frontier towns.\nOutlaws, horses, saloons.',
      bg1: '#3b2008', bg2: '#0a0502',
      accent: '#d4a044', preview: drawWesternPreview,
    },
    {
      id: 'city', label: 'THE CITY',
      desc: 'Urban chaos and neon streets.\nGangs, cops, armored vans.',
      bg1: '#0a1428', bg2: '#020408',
      accent: '#4488cc', preview: drawCityPreview,
    },
    {
      id: 'space', label: 'SPACE STATION',
      desc: 'Metallic corridors, zero-g.\nDrones, aliens, mech bosses.',
      bg1: '#0a0a20', bg2: '#000005',
      accent: '#00ccff', preview: drawSpacePreview,
    },
  ];

  function drawWesternPreview(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#d4936a'); g.addColorStop(1, '#c8a96e');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#a07840'; ctx.fillRect(x, y + h * 0.6, w, h * 0.4);
    ctx.fillStyle = '#6b3a14';
    ctx.fillRect(x + 20, y + h * 0.35, 55, h * 0.4);
    ctx.fillRect(x + w - 75, y + h * 0.35, 55, h * 0.4);
    ctx.fillStyle = '#ffd700';
    ctx.beginPath(); ctx.arc(x + w * 0.7, y + 30, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d7a2a';
    ctx.fillRect(x + 100, y + h * 0.45, 8, 35);
    ctx.fillRect(x + 95, y + h * 0.52, 18, 6);
  }

  function drawCityPreview(ctx, x, y, w, h) {
    ctx.fillStyle = '#111'; ctx.fillRect(x, y, w, h);
    [[x+10,0.1,50],[x+70,0.2,60],[x+140,0.05,45],[x+w-90,0.15,55],[x+w-140,0.25,65]].forEach(([bx,top,bw]) => {
      ctx.fillStyle = '#222'; ctx.fillRect(bx, y+h*top, bw, h*(1-top)-20);
      ctx.fillStyle = '#ffee88';
      for (let wy=0;wy<4;wy++) for (let wx=0;wx<2;wx++) ctx.fillRect(bx+8+wx*20, y+h*top+10+wy*20, 10, 10);
    });
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(x, y+h-30, w, 30);
    ctx.fillStyle = '#ffee00';
    for (let i=0;i<w;i+=30) ctx.fillRect(x+i, y+h-18, 18, 4);
    ctx.fillStyle = '#ff2266'; ctx.font='bold 12px monospace'; ctx.textAlign='left';
    ctx.fillText('NEON', x+14, y+h*0.15);
  }

  function drawSpacePreview(ctx, x, y, w, h) {
    ctx.fillStyle = '#000010'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff';
    for (let i=0;i<40;i++) {
      ctx.fillRect((x+Math.abs(Math.sin(i*137)*w))%(x+w), (y+Math.abs(Math.cos(i*97)*h))%(y+h), 1.5, 1.5);
    }
    ctx.fillStyle = '#1a2035';
    ctx.fillRect(x+30, y+h*0.3, w-60, h*0.4);
    ctx.fillRect(x+w/2-15, y+h*0.1, 30, h*0.8);
    ctx.fillStyle = '#00aaff';
    ctx.fillRect(x+40, y+h*0.38, 20, 12);
    ctx.fillRect(x+w-60, y+h*0.38, 20, 12);
    const pg = ctx.createRadialGradient(x+20,y+20,0,x+20,y+20,40);
    pg.addColorStop(0,'rgba(100,50,200,0.6)'); pg.addColorStop(1,'rgba(100,50,200,0)');
    ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(x+20,y+20,40,0,Math.PI*2); ctx.fill();
  }

  function renderSettingSelect(ctx, G, canvas) {
    const W = canvas.width, H = canvas.height;
    bgGradient(ctx, W, H, '#0d0d1a', '#000');
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let i=0;i<80;i++) {
      ctx.fillRect((Math.sin(i*73)*W/2+W/2+i*7)%W, (Math.cos(i*53)*H/2+H/2+i*11)%H, 1.5, 1.5);
    }
    title(ctx, 'TOP-DOWN SHOOTER', W, 52, '#fff', 34);
    title(ctx, 'CHOOSE YOUR SCENE', W, 85, '#aaa', 16);

    const cardW=250, cardH=340, gap=30;
    const totalW=3*cardW+2*gap;
    const startX=(W-totalW)/2, cardY=110;

    SETTINGS.forEach((s, i) => {
      const cx = startX + i*(cardW+gap);
      const hov = isHover(G.mouse.x, G.mouse.y, cx, cardY, cardW, cardH);
      ctx.fillStyle = hov ? s.bg1 : 'rgba(20,20,30,0.9)';
      ctx.beginPath(); roundRect(ctx, cx, cardY, cardW, cardH, 12); ctx.fill();
      ctx.strokeStyle = hov ? s.accent : 'rgba(255,255,255,0.15)';
      ctx.lineWidth = hov ? 3 : 1;
      ctx.beginPath(); roundRect(ctx, cx, cardY, cardW, cardH, 12); ctx.stroke();
      ctx.lineWidth = 1;

      ctx.save();
      ctx.beginPath(); roundRect(ctx, cx+8, cardY+8, cardW-16, 160, 8); ctx.clip();
      s.preview(ctx, cx+8, cardY+8, cardW-16, 160);
      ctx.restore();

      ctx.fillStyle = hov ? s.accent : '#fff';
      ctx.font = 'bold 19px monospace'; ctx.textAlign='center';
      ctx.fillText(s.label, cx+cardW/2, cardY+192);
      ctx.fillStyle = '#aaa'; ctx.font = '11px monospace';
      s.desc.split('\n').forEach((line,li) => ctx.fillText(line, cx+cardW/2, cardY+214+li*17));

      bigBtn(ctx, 'SELECT THIS SCENE', cx+16, cardY+cardH-56, cardW-32, 42, hov, s.accent);
    });
    ctx.textAlign='left';
  }

  function handleSettingClick(G, mx, my, canvas) {
    const W = canvas.width;
    const cardW=250, cardH=340, gap=30;
    const startX=(W-3*cardW-2*gap)/2, cardY=110;
    SETTINGS.forEach((s,i) => {
      const cx = startX+i*(cardW+gap);
      if (isHover(mx, my, cx, cardY, cardW, cardH)) {
        G.setting = s.id;
        G.phase = 'CHAR_SELECT';
        G.charSelectIdx = 0;
        G.primSelectIdx = 0;
        G.sideSelectIdx = 0;
        G.playerName = Names.generate();
      }
    });
  }

  // ── Character Select (combined: characters + weapons + name + start) ──
  function charLayout(W) {
    const cardW=162, cardH=148, gap=10, cols=3;
    const totalW=cols*cardW+(cols-1)*gap;
    const startX=(W-totalW)/2, startY=88;
    return { cardW, cardH, gap, cols, startX, startY };
  }

  function weaponLayout(W) {
    const chipW=180, chipH=42, chipGap=8;
    const pTotalW=5*chipW+4*chipGap;
    const sTotalW=3*chipW+2*chipGap;
    const pStartX=(W-pTotalW)/2;
    const sStartX=(W-sTotalW)/2;
    const primY=420, sideY=476;
    return { chipW, chipH, chipGap, pStartX, sStartX, primY, sideY };
  }

  function renderCharSelect(ctx, G, canvas) {
    const W = canvas.width, H = canvas.height;
    const accent = accentFor(G.setting);
    const L = charLayout(W);
    const WL = weaponLayout(W);

    bgGradient(ctx, W, H, '#0d0d1a', '#050508');

    // Title
    title(ctx, 'SELECT YOUR CHARACTER', W, 40, accent, 24);
    title(ctx, '← ' + G.setting.toUpperCase() + ' SETTING', W, 62, '#555', 12);

    // Character cards
    Characters.list.forEach((c, i) => {
      const col=i%L.cols, row=Math.floor(i/L.cols);
      const cx=L.startX+col*(L.cardW+L.gap);
      const cy=L.startY+row*(L.cardH+L.gap);
      const sel=G.charSelectIdx===i;
      const hov=isHover(G.mouse.x,G.mouse.y,cx,cy,L.cardW,L.cardH);

      ctx.fillStyle = sel ? 'rgba(255,255,255,0.13)' : hov ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.55)';
      ctx.beginPath(); roundRect(ctx,cx,cy,L.cardW,L.cardH,8); ctx.fill();
      ctx.strokeStyle = sel ? accent : hov ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = sel ? 3 : 1;
      ctx.beginPath(); roundRect(ctx,cx,cy,L.cardW,L.cardH,8); ctx.stroke();
      ctx.lineWidth=1;

      // Portrait bg
      ctx.fillStyle='rgba(0,0,0,0.3)';
      ctx.fillRect(cx+6, cy+6, L.cardW-12, 88);
      // Draw character sprite
      c.draw(ctx, cx+L.cardW/2, cy+52, 1.55);

      ctx.fillStyle = sel ? accent : '#fff';
      ctx.font='bold 11px monospace'; ctx.textAlign='center';
      ctx.fillText(c.name, cx+L.cardW/2, cy+105);

      ctx.fillStyle='#666'; ctx.font='9px monospace';
      const words=c.desc.split(' ');
      let line='';
      words.forEach(w => {
        const t=line+w+' ';
        if(ctx.measureText(t).width>L.cardW-14){ctx.fillText(line.trim(),cx+L.cardW/2,cy+119);line=w+' ';}
        else line=t;
      });
      ctx.fillText(line.trim(), cx+L.cardW/2, cy+130);

      // Selected check
      if (sel) {
        ctx.fillStyle=accent; ctx.font='bold 11px monospace';
        ctx.fillText('✓ SELECTED', cx+L.cardW/2, cy+144);
      }
    });

    // ── Primary weapon strip ────────────────────────────────
    ctx.fillStyle='#888'; ctx.font='bold 12px monospace'; ctx.textAlign='left';
    ctx.fillText('PRIMARY WEAPON:', WL.pStartX, WL.primY-8);

    Weapons.primaries.forEach((w,i) => {
      const x=WL.pStartX+i*(WL.chipW+WL.chipGap);
      const sel=G.primSelectIdx===i;
      const hov=isHover(G.mouse.x,G.mouse.y,x,WL.primY,WL.chipW,WL.chipH);

      ctx.fillStyle=sel?'rgba(255,255,255,0.13)':hov?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.4)';
      ctx.beginPath(); roundRect(ctx,x,WL.primY,WL.chipW,WL.chipH,6); ctx.fill();
      ctx.strokeStyle=sel?accent:hov?'rgba(255,255,255,0.25)':'rgba(255,255,255,0.07)';
      ctx.lineWidth=sel?2:1;
      ctx.beginPath(); roundRect(ctx,x,WL.primY,WL.chipW,WL.chipH,6); ctx.stroke();
      ctx.lineWidth=1;

      ctx.fillStyle=w.bulletColor;
      ctx.beginPath(); ctx.arc(x+14,WL.primY+WL.chipH/2,7,0,Math.PI*2); ctx.fill();

      ctx.fillStyle=sel?accent:'#ccc'; ctx.font='bold 11px monospace'; ctx.textAlign='left';
      ctx.fillText(w.name, x+26, WL.primY+16);
      ctx.fillStyle='#666'; ctx.font='9px monospace';
      ctx.fillText('DMG:'+w.damage+'  SPD:'+w.fireRate+'s', x+26, WL.primY+30);
    });

    // ── Side weapon strip ───────────────────────────────────
    ctx.fillStyle='#888'; ctx.font='bold 12px monospace'; ctx.textAlign='left';
    ctx.fillText('SIDE WEAPON: [F]', WL.sStartX, WL.sideY-8);

    Weapons.sides.forEach((w,i) => {
      const x=WL.sStartX+i*(WL.chipW+WL.chipGap);
      const sel=G.sideSelectIdx===i;
      const hov=isHover(G.mouse.x,G.mouse.y,x,WL.sideY,WL.chipW,WL.chipH);

      ctx.fillStyle=sel?'rgba(255,255,255,0.13)':hov?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.4)';
      ctx.beginPath(); roundRect(ctx,x,WL.sideY,WL.chipW,WL.chipH,6); ctx.fill();
      ctx.strokeStyle=sel?accent:hov?'rgba(255,255,255,0.25)':'rgba(255,255,255,0.07)';
      ctx.lineWidth=sel?2:1;
      ctx.beginPath(); roundRect(ctx,x,WL.sideY,WL.chipW,WL.chipH,6); ctx.stroke();
      ctx.lineWidth=1;

      ctx.fillStyle=w.color;
      ctx.beginPath(); ctx.arc(x+14,WL.sideY+WL.chipH/2,7,0,Math.PI*2); ctx.fill();

      ctx.fillStyle=sel?accent:'#ccc'; ctx.font='bold 11px monospace'; ctx.textAlign='left';
      ctx.fillText(w.name, x+26, WL.sideY+16);
      ctx.fillStyle='#666'; ctx.font='9px monospace';
      ctx.fillText('CD:'+w.cooldown+'s  '+w.desc.split(',')[0], x+26, WL.sideY+30);
    });

    // ── Name row ────────────────────────────────────────────
    const nameY=530;
    ctx.fillStyle='#777'; ctx.font='13px monospace'; ctx.textAlign='center';
    ctx.fillText('CHARACTER NAME  (type to change)', W/2, nameY);
    ctx.fillStyle='#fff'; ctx.font='bold 20px monospace';
    ctx.fillText((G.playerName||'___')+'_', W/2, nameY+26);

    // ── Buttons ─────────────────────────────────────────────
    const btnY=572;
    btn(ctx,'← BACK',30,btnY,110,46,isHover(G.mouse.x,G.mouse.y,30,btnY,110,46),'#777');
    btn(ctx,'🎲 RANDOM NAME',155,btnY,175,46,isHover(G.mouse.x,G.mouse.y,155,btnY,175,46),'#aaa');
    bigBtn(ctx,'▶  START GAME',W-345,btnY,315,46,isHover(G.mouse.x,G.mouse.y,W-345,btnY,315,46),accent);

    ctx.textAlign='left';
  }

  function handleCharClick(G, mx, my, canvas) {
    const W = canvas.width;
    const L = charLayout(W);
    const WL = weaponLayout(W);
    const accent = accentFor(G.setting);
    const btnY=572;

    // Character cards
    Characters.list.forEach((c,i) => {
      const col=i%L.cols, row=Math.floor(i/L.cols);
      const cx=L.startX+col*(L.cardW+L.gap);
      const cy=L.startY+row*(L.cardH+L.gap);
      if(isHover(mx,my,cx,cy,L.cardW,L.cardH)) G.charSelectIdx=i;
    });

    // Primary weapon chips
    Weapons.primaries.forEach((_,i) => {
      const x=WL.pStartX+i*(WL.chipW+WL.chipGap);
      if(isHover(mx,my,x,WL.primY,WL.chipW,WL.chipH)) G.primSelectIdx=i;
    });

    // Side weapon chips
    Weapons.sides.forEach((_,i) => {
      const x=WL.sStartX+i*(WL.chipW+WL.chipGap);
      if(isHover(mx,my,x,WL.sideY,WL.chipW,WL.chipH)) G.sideSelectIdx=i;
    });

    // Buttons
    if(isHover(mx,my,30,btnY,110,46)) G.phase='SETTING_SELECT';
    if(isHover(mx,my,155,btnY,175,46)) G.playerName=Names.generate();
    if(isHover(mx,my,W-345,btnY,315,46)) {
      G.charDef  = Characters.list[G.charSelectIdx];
      G.primDef  = Weapons.primaries[G.primSelectIdx];
      G.sideDef  = Weapons.sides[G.sideSelectIdx];
      G.phase    = 'START_GAME';
    }
  }

  // ── Level Complete ──────────────────────────────────────
  function renderLevelComplete(ctx, G, canvas) {
    const W=canvas.width, H=canvas.height;
    const accent=accentFor(G.setting);
    ctx.fillStyle='rgba(0,0,0,0.78)'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle=accent; ctx.font='bold 52px monospace'; ctx.textAlign='center';
    ctx.fillText('LEVEL COMPLETE!', W/2, H/2-55);
    ctx.fillStyle='#fff'; ctx.font='22px monospace';
    ctx.fillText('Score: '+G.score, W/2, H/2-5);
    ctx.fillText('Kills: '+G.player.kills, W/2, H/2+28);
    ctx.fillStyle='#888'; ctx.font='16px monospace';
    if(G.levelCompleteTimer>0) ctx.fillText('Next level in '+Math.ceil(G.levelCompleteTimer)+'s…', W/2, H/2+65);
    bigBtn(ctx,'▶  NEXT LEVEL',W/2-130,H/2+90,260,52,isHover(G.mouse.x,G.mouse.y,W/2-130,H/2+90,260,52),accent);
    ctx.textAlign='left';
  }

  function handleLevelCompleteClick(G, mx, my, canvas) {
    const W=canvas.width, H=canvas.height;
    if(isHover(mx,my,W/2-130,H/2+90,260,52)) Level.nextLevel(G);
  }

  // ── Game Over / Victory ─────────────────────────────────
  function renderGameOver(ctx, G, canvas) {
    const W=canvas.width, H=canvas.height;
    ctx.fillStyle=G.victory?'rgba(0,30,0,0.85)':'rgba(20,0,0,0.85)';
    ctx.fillRect(0,0,W,H);
    const col=G.victory?'#44ff88':'#ff4444';
    ctx.fillStyle=col; ctx.font='bold 52px monospace'; ctx.textAlign='center';
    ctx.fillText(G.victory?'VICTORY!':'GAME OVER', W/2, H/2-60);
    ctx.fillStyle='#fff'; ctx.font='22px monospace';
    ctx.fillText('Final Score: '+G.score, W/2, H/2-5);
    ctx.fillText('Total Kills: '+G.player.kills, W/2, H/2+30);
    bigBtn(ctx,'PLAY AGAIN',W/2-130,H/2+75,260,52,isHover(G.mouse.x,G.mouse.y,W/2-130,H/2+75,260,52),col);
    ctx.textAlign='left';
  }

  function handleGameOverClick(G, mx, my, canvas) {
    const W=canvas.width, H=canvas.height;
    if(isHover(mx,my,W/2-130,H/2+75,260,52)) {
      G.phase='SETTING_SELECT'; G.score=0; G.level=1; G.victory=false; G.player=null;
    }
  }

  return {
    renderSettingSelect, handleSettingClick,
    renderCharSelect, handleCharClick,
    renderLevelComplete, handleLevelCompleteClick,
    renderGameOver, handleGameOverClick,
  };
})();
