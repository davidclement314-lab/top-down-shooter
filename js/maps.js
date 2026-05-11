const Maps = (() => {
  const T = 64; // tile size in pixels

  // Tile IDs
  const TID = {
    GROUND: 0,
    WALL: 1,
    BWALL: 2,   // building wall
    DOOR: 3,
    OBSTACLE: 4, // cactus / barrel / rock
    ROAD: 5,
    SPAWN: 6,   // vehicle spawn marker (drawn as ground)
    PSTART: 7,  // player start (drawn as ground)
  };

  // Which tiles block movement
  const SOLID = new Set([TID.WALL, TID.BWALL, TID.OBSTACLE]);

  // Tile colors per setting
  const COLORS = {
    western: {
      [TID.GROUND]:   '#c8a96e',
      [TID.WALL]:     '#5c3d11',
      [TID.BWALL]:    '#7a4a22',
      [TID.DOOR]:     '#5a3010',
      [TID.OBSTACLE]: '#4a7a2a',
      [TID.ROAD]:     '#c8a96e',
      [TID.SPAWN]:    '#c8a96e',
      [TID.PSTART]:   '#c8a96e',
    },
    city: {
      [TID.GROUND]:   '#3a3a3a',
      [TID.WALL]:     '#1a1a1a',
      [TID.BWALL]:    '#555',
      [TID.DOOR]:     '#334',
      [TID.OBSTACLE]: '#666',
      [TID.ROAD]:     '#2a2a2a',
      [TID.SPAWN]:    '#3a3a3a',
      [TID.PSTART]:   '#3a3a3a',
    },
    space: {
      [TID.GROUND]:   '#1a2035',
      [TID.WALL]:     '#080e1a',
      [TID.BWALL]:    '#253050',
      [TID.DOOR]:     '#0a3040',
      [TID.OBSTACLE]: '#0a1020',
      [TID.ROAD]:     '#1a2035',
      [TID.SPAWN]:    '#1a2035',
      [TID.PSTART]:   '#1a2035',
    },
  };

  // Accent colors drawn on top of tiles (details)
  const ACCENTS = {
    western: {
      [TID.OBSTACLE]: { type: 'cactus' },
      [TID.DOOR]:     { type: 'door_w' },
    },
    city: {
      [TID.OBSTACLE]: { type: 'barrel' },
      [TID.DOOR]:     { type: 'door_c' },
    },
    space: {
      [TID.OBSTACLE]: { type: 'rock' },
      [TID.DOOR]:     { type: 'door_s' },
    },
  };

  function makeFill(w, h, id) {
    return Array.from({ length: h }, () => Array(w).fill(id));
  }

  function border(map, id = TID.WALL) {
    const h = map.length, w = map[0].length;
    for (let x = 0; x < w; x++) { map[0][x] = id; map[h - 1][x] = id; }
    for (let y = 0; y < h; y++) { map[y][0] = id; map[y][w - 1] = id; }
  }

  function addBuilding(map, col, row, bw, bh, doors = []) {
    for (let y = row; y < row + bh; y++) {
      for (let x = col; x < col + bw; x++) {
        const edge = (y === row || y === row + bh - 1 || x === col || x === col + bw - 1);
        map[y][x] = edge ? TID.BWALL : TID.GROUND;
      }
    }
    doors.forEach(([dc, dr]) => { map[dr][dc] = TID.DOOR; });
  }

  // ─── WESTERN ────────────────────────────────────────────
  function makeWesternWorld(levelIdx) {
    const W = 40, H = 28;
    const map = makeFill(W, H, TID.GROUND);
    border(map);

    // Cacti scattered
    [[3,3],[36,3],[3,24],[36,24],[8,12],[31,12],[15,6],[25,19]].forEach(([x,y]) => {
      map[y][x] = TID.OBSTACLE;
    });

    // Sheriff's Office (top-left cluster)
    addBuilding(map, 5, 4, 7, 5, [[11, 6]]);
    // Barn (top-right)
    addBuilding(map, 27, 4, 7, 5, [[27, 6]]);
    // Saloon (center — large)
    addBuilding(map, 10, 11, 20, 7, [[29, 14]]);
    // Bank (bottom-left)
    addBuilding(map, 5, 20, 7, 5, [[11, 22]]);
    // Livery Stable (bottom-right)
    addBuilding(map, 27, 20, 7, 5, [[27, 22]]);

    // Player start & vehicle spawns
    map[16][20] = TID.PSTART;
    map[16][15] = TID.SPAWN;  // horse
    map[16][24] = TID.SPAWN;  // stagecoach

    return { grid: map, W, H, tileSize: T, setting: 'western' };
  }

  function makeWesternRoom(roomId) {
    const W = 16, H = 12;
    const map = makeFill(W, H, TID.GROUND);
    border(map, TID.BWALL);
    // Tables/chairs as obstacles
    if (roomId === 0) { // Saloon interior
      [[4,4],[4,5],[11,4],[11,5],[7,8],[8,8],[7,9],[8,9]].forEach(([x,y]) => map[y][x] = TID.OBSTACLE);
    }
    // Door back out
    map[11][8] = TID.DOOR;
    return { grid: map, W, H, tileSize: T, setting: 'western', isRoom: true };
  }

  // ─── CITY ───────────────────────────────────────────────
  function makeCityWorld(levelIdx) {
    const W = 40, H = 28;
    const map = makeFill(W, H, TID.ROAD);
    border(map);

    // City blocks (buildings)
    addBuilding(map, 2, 2, 10, 7, [[11, 5]]);
    addBuilding(map, 15, 2, 10, 7, [[24, 5]]);
    addBuilding(map, 28, 2, 10, 7, [[28, 5]]);
    addBuilding(map, 2, 13, 10, 7, [[11, 16]]);
    addBuilding(map, 15, 13, 10, 7, [[24, 16]]);
    addBuilding(map, 28, 13, 10, 7, [[28, 16]]);
    addBuilding(map, 8, 22, 12, 4, [[19, 24]]);
    addBuilding(map, 22, 22, 12, 4, [[22, 24]]);

    // Barriers / parked cars
    [[13,10],[14,10],[13,11],[26,10],[27,10],[26,11]].forEach(([x,y]) => map[y][x] = TID.OBSTACLE);

    map[10][20] = TID.PSTART;
    map[10][12] = TID.SPAWN;  // police car
    map[10][28] = TID.SPAWN;  // armored van

    return { grid: map, W, H, tileSize: T, setting: 'city' };
  }

  function makeCityRoom(roomId) {
    const W = 16, H = 12;
    const map = makeFill(W, H, TID.GROUND);
    border(map, TID.BWALL);
    [[5,4],[5,5],[10,4],[10,5],[7,3],[8,3]].forEach(([x,y]) => map[y][x] = TID.OBSTACLE);
    map[11][8] = TID.DOOR;
    return { grid: map, W, H, tileSize: T, setting: 'city', isRoom: true };
  }

  // ─── SPACE ──────────────────────────────────────────────
  function makeSpaceWorld(levelIdx) {
    const W = 40, H = 28;
    const map = makeFill(W, H, TID.GROUND);
    border(map);

    // Corridors and rooms
    addBuilding(map, 2, 2, 12, 9, [[13, 6]]);
    addBuilding(map, 17, 2, 12, 9, [[28, 6]]);
    addBuilding(map, 29, 2, 9, 9, [[29, 6]]);
    addBuilding(map, 2, 15, 12, 9, [[13, 19]]);
    addBuilding(map, 17, 15, 12, 9, [[28, 19]]);
    addBuilding(map, 29, 15, 9, 9, [[29, 19]]);

    // Rocks/debris
    [[15,12],[16,12],[15,13],[23,12],[24,12],[23,13]].forEach(([x,y]) => map[y][x] = TID.OBSTACLE);

    map[12][20] = TID.PSTART;
    map[12][15] = TID.SPAWN;  // hover bike
    map[12][25] = TID.SPAWN;  // scout mech

    return { grid: map, W, H, tileSize: T, setting: 'space' };
  }

  function makeSpaceRoom(roomId) {
    const W = 16, H = 12;
    const map = makeFill(W, H, TID.GROUND);
    border(map, TID.BWALL);
    [[4,3],[4,4],[11,3],[11,4],[7,8],[8,8]].forEach(([x,y]) => map[y][x] = TID.OBSTACLE);
    map[11][8] = TID.DOOR;
    return { grid: map, W, H, tileSize: T, setting: 'space', isRoom: true };
  }

  function getWorld(setting, levelIdx = 0) {
    if (setting === 'western') return makeWesternWorld(levelIdx);
    if (setting === 'city')    return makeCityWorld(levelIdx);
    return makeSpaceWorld(levelIdx);
  }

  function getRoom(setting, roomId = 0) {
    if (setting === 'western') return makeWesternRoom(roomId);
    if (setting === 'city')    return makeCityRoom(roomId);
    return makeSpaceRoom(roomId);
  }

  function getTile(map, tx, ty) {
    if (ty < 0 || ty >= map.H || tx < 0 || tx >= map.W) return TID.WALL;
    return map.grid[ty][tx];
  }

  function getTileAt(map, wx, wy) {
    return getTile(map, Math.floor(wx / T), Math.floor(wy / T));
  }

  function isWalkable(map, tx, ty) {
    return !SOLID.has(getTile(map, tx, ty));
  }

  function findSpecial(map, id) {
    const results = [];
    for (let y = 0; y < map.H; y++) {
      for (let x = 0; x < map.W; x++) {
        if (map.grid[y][x] === id) results.push({ tx: x, ty: y, wx: x * T + T / 2, wy: y * T + T / 2 });
      }
    }
    return results;
  }

  function worldSize(map) {
    return { w: map.W * T, h: map.H * T };
  }

  return { TID, SOLID, COLORS, ACCENTS, T, getWorld, getRoom, getTile, getTileAt, isWalkable, findSpecial, worldSize };
})();
