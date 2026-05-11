const Weapons = (() => {
  const primaries = [
    {
      id: 'revolver', name: 'Revolver', type: 'primary',
      damage: 35, fireRate: 0.55, bulletSpeed: 700, spread: 0.04,
      ammoMax: 6, reloadTime: 1.2, bulletColor: '#ffd700', bulletSize: 5,
      desc: 'High damage, low fire rate', stats: [3,2,4,5]
    },
    {
      id: 'shotgun', name: 'Shotgun', type: 'primary',
      damage: 18, fireRate: 0.9, bulletSpeed: 550, spread: 0.22,
      ammoMax: 8, reloadTime: 1.8, bulletColor: '#ff8c00', bulletSize: 4,
      pellets: 6, desc: 'Wide spread, close range', stats: [4,2,3,3]
    },
    {
      id: 'smg', name: 'SMG', type: 'primary',
      damage: 12, fireRate: 0.1, bulletSpeed: 650, spread: 0.1,
      ammoMax: 30, reloadTime: 1.5, bulletColor: '#00cfff', bulletSize: 3,
      desc: 'Rapid fire, low damage', stats: [2,5,3,3]
    },
    {
      id: 'plasma', name: 'Plasma Rifle', type: 'primary',
      damage: 28, fireRate: 0.3, bulletSpeed: 580, spread: 0.05,
      ammoMax: 20, reloadTime: 2.0, bulletColor: '#7b2fff', bulletSize: 7,
      desc: 'Energy weapon, medium rate', stats: [4,3,4,4]
    },
    {
      id: 'railgun', name: 'Rail Gun', type: 'primary',
      damage: 80, fireRate: 1.8, bulletSpeed: 1200, spread: 0.0,
      ammoMax: 4, reloadTime: 2.5, bulletColor: '#fff', bulletSize: 3,
      pierce: true, desc: 'Piercing, devastating power', stats: [5,1,5,3]
    },
  ];

  const sides = [
    {
      id: 'dynamite', name: 'Dynamite', type: 'side',
      damage: 60, cooldown: 3.5, radius: 90, color: '#ff4422',
      desc: 'Explosive area damage', stats: [5,1,5,2]
    },
    {
      id: 'grenade', name: 'Frag Grenade', type: 'side',
      damage: 45, cooldown: 2.5, radius: 70, color: '#88cc22',
      desc: 'Bounces before exploding', stats: [4,2,4,3]
    },
    {
      id: 'blade', name: 'Laser Blade', type: 'side',
      damage: 25, cooldown: 0.4, radius: 55, color: '#ff2266',
      melee: true, desc: 'Fast melee swipe', stats: [3,5,2,4]
    },
  ];

  function getById(id) {
    return [...primaries, ...sides].find(w => w.id === id);
  }

  return { primaries, sides, getById };
})();
