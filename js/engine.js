const Engine = (() => {
  const keys = {};
  const mouse = { x: 0, y: 0, down: false, justClicked: false, justRight: false };

  function initInput(canvas) {
    window.addEventListener('keydown', e => {
      keys[e.key] = true;
      keys[e.code] = true;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    });
    window.addEventListener('keyup', e => {
      keys[e.key] = false;
      keys[e.code] = false;
    });
    canvas.addEventListener('mousemove', e => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', e => {
      if (e.button === 0) { mouse.down = true; mouse.justClicked = true; }
      if (e.button === 2) mouse.justRight = true;
    });
    canvas.addEventListener('mouseup', e => {
      if (e.button === 0) mouse.down = false;
    });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  function consumeClick() { const c = mouse.justClicked; mouse.justClicked = false; return c; }
  function consumeRight() { const c = mouse.justRight; mouse.justRight = false; return c; }

  function isDown(...codes) { return codes.some(c => keys[c]); }

  function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function dist(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function updateCamera(cam, px, py, worldW, worldH, viewW, viewH) {
    cam.x = clamp(px - viewW / 2, 0, worldW - viewW);
    cam.y = clamp(py - viewH / 2, 0, worldH - viewH);
  }

  let lastTime = 0;
  function startLoop(updateFn) {
    function loop(ts) {
      const dt = Math.min((ts - lastTime) / 1000, 0.05);
      lastTime = ts;
      updateFn(dt);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(ts => { lastTime = ts; requestAnimationFrame(loop); });
  }

  // Resolve a circle against solid tiles; returns { x, y }
  function resolveWalls(x, y, radius, getWalkable) {
    const T = 64;
    const cols = Math.ceil(radius * 2 / T) + 2;
    const rows = Math.ceil(radius * 2 / T) + 2;
    const tileX0 = Math.floor((x - radius) / T);
    const tileY0 = Math.floor((y - radius) / T);

    for (let ty = tileY0; ty <= tileY0 + rows; ty++) {
      for (let tx = tileX0; tx <= tileX0 + cols; tx++) {
        if (getWalkable(tx, ty)) continue;
        const wx = tx * T, wy = ty * T;
        const cx = clamp(x, wx, wx + T);
        const cy = clamp(y, wy, wy + T);
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < radius && d > 0) {
          x += (dx / d) * (radius - d);
          y += (dy / d) * (radius - d);
        } else if (d === 0) {
          // Directly on corner — push up
          y -= radius;
        }
      }
    }
    return { x, y };
  }

  function rand(lo, hi) { return lo + Math.random() * (hi - lo); }
  function randInt(lo, hi) { return Math.floor(rand(lo, hi + 1)); }
  function choice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  return { keys, mouse, initInput, consumeClick, consumeRight, isDown, aabb, dist, lerp, clamp, updateCamera, startLoop, resolveWalls, rand, randInt, choice };
})();
