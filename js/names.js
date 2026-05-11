const Names = (() => {
  const adj = ['Iron','Shadow','Crimson','Void','Rusted','Ghost','Neon','Dust','Blaze','Storm',
                'Steel','Grim','Viper','Hex','Feral','Silent','Ember','Ashen','Hollow','Dread',
                'Lone','Crooked','Wild','Gilded','Scorched'];
  const noun = ['Hawk','Cipher','Drake','Nova','Marshal','Rook','Vex','Sable','Cruz','Wren',
                'Bolt','Kova','Jade','Rex','Wolf','Thorn','Pike','Dusk','Flint','Scar',
                'Buck','Reeve','Lark','Vale','Colt'];

  function generate() {
    return adj[Math.floor(Math.random() * adj.length)] + ' ' +
           noun[Math.floor(Math.random() * noun.length)];
  }

  return { generate };
})();
