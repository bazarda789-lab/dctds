/**
 * DCTDS — Zombi Veri Dosyası (7 Zombi Türü: Yürüyen, Koşucu, Zırhlı, Kamuflajlı, Toksik, Kalkanlı, Dev Boss)
 */
window.TDData = window.TDData || {};

window.TDData.zombies = [
  {
    id: 'walker',
    name: 'Yürüyen Zombi',
    hp: 104,
    speed: 0.80,
    cost: 25,
    eco: 1.5,
    leakDamage: 1,
    image: 'zombies/walker.png',
    special: null,
    description: 'Standart erken oyun zombisi. Ekonomini dengeli büyütmek için ideal.'
  },
  {
    id: 'sprinter',
    name: 'Koşucu Zombi',
    hp: 88,
    speed: 1.68,
    cost: 60,
    eco: 2.5,
    leakDamage: 2,
    image: 'zombies/sprinter.png',
    special: null,
    description: 'Düşük canlı ama hızlı zombi. Yavaş kuleleri aşmak için kullanılır.'
  },
  {
    id: 'armored',
    name: 'Zırhlı Asker',
    hp: 550,
    speed: 0.60,
    cost: 140,
    eco: 4.5,
    leakDamage: 5,
    image: 'zombies/armored.png',
    special: null,
    description: 'Yüksek canı ve zırhıyla ön hat savunmasını zorlayan ağır zombi.'
  },
  {
    id: 'camo',
    name: 'Kamuflajlı',
    hp: 240,
    speed: 1.02,
    cost: 170,
    eco: 5,
    leakDamage: 6,
    image: 'zombies/camo_zombie.png',
    isCamo: true,
    special: null,
    description: 'Gizli yürür! Sadece Piyade Lv2+, Sniper Lv2+, VSS veya Radar menzilindekiler görebilir.'
  },
  {
    id: 'toxic',
    name: 'Toksik Zombi',
    hp: 380,
    speed: 0.92,
    cost: 220,
    eco: 6,
    leakDamage: 8,
    image: 'zombies/toxic.png',
    special: {
      trigger: 'onDeath',
      type: 'speed_aura',
      radius: 3.2,
      speedMultiplier: 1.25,
      duration: 2,
      description: 'Ölünce yakındaki zombilere 2 sn boyunca +%25 hız verir.'
    },
    description: 'Öldüğünde etrafındaki zombileri 2 saniye boyunca +%25 hızlandıran toksik bulut bırakır.'
  },
  {
    id: 'medic',
    name: 'Doktor Zombi',
    hp: 410,
    speed: 0.82,
    cost: 240,
    eco: 6,
    leakDamage: 7,
    image: 'zombies/medic_zombie.png',
    special: {
      trigger: 'periodic',
      type: 'heal_pulse',
      interval: 2.0,
      radius: 3.4,
      healPercent: 0.10,
      description: 'Her 2 saniyede bir etrafına yeşil iyileştirme halkası yayarak yakındaki zombileri %10 iyileştirir.'
    },
    description: 'Her 2 saniyede bir etrafındaki yaralı zombilerin canını %10 iyileştiren yeşil dalga yayar.'
  },
  {
    id: 'shield',
    name: 'Kalkanlı',
    hp: 320,
    shieldHp: 440,
    speed: 0.68,
    cost: 280,
    eco: 7,
    leakDamage: 10,
    image: 'zombies/shield_zombie.png',
    hasShield: true,
    special: null,
    description: 'Kalkanı kırılana kadar normal mermiler seker! Havan, Sniper Lv2+, VSS veya Alev Makinesi kalkanı kırar.'
  },
  {
    id: 'bomber',
    name: 'Bomba Zombisi',
    hp: 290,
    speed: 1.48,
    cost: 320,
    eco: -10,
    leakDamage: 12,
    image: 'zombies/bomber_zombie.png',
    special: {
      trigger: 'onDeath',
      type: 'stun_blast',
      radius: 3.8,
      stunDuration: 2.0,
      description: 'Öldüğünde patlar ve yakındaki askerleri 2 saniyeliğine sersemletir.'
    },
    description: 'Hızlı baskın zombisi (-10 Eco)! Öldüğünde patlayarak çevresindeki askerleri 2 sn sersemletir.'
  },
  {
    id: 'boss',
    name: 'Dev Boss',
    hp: 5200,
    speed: 0.40,
    cost: 1800,
    eco: -35,
    leakDamage: 50,
    minRound: 12,
    sendCooldown: 20,
    image: 'zombies/boss.png',
    special: {
      trigger: 'onDeath',
      type: 'spawn',
      spawnZombieId: 'armored',
      spawnCount: 2,
      description: 'Ölünce 2 adet Zırhlı Asker zombi çıkarır.'
    },
    description: 'Tur 12+ açılır (20 sn bekleme, -35 Eco). Devasa cana sahip oyun sonu tehdidi.'
  },
  {
    id: 'mega_boss',
    name: 'DEV BOSS ZOMBİ',
    hp: 16000,
    speed: 0.34,
    cost: 3200,
    eco: -50,
    leakDamage: 100,
    minRound: 15,
    sendCooldown: 25,
    isMegaBoss: true,
    image: 'zombies/boss_zombie.png',
    special: {
      trigger: 'onDeath',
      type: 'spawn',
      spawnZombieId: 'armored',
      spawnCount: 3,
      description: 'Ölünce 3 adet Zırhlı Asker zombi çıkarır.'
    },
    description: 'Tur 15+ açılır (25 sn bekleme, -50 Eco). Normal zombilerin 2 katı boyutunda süper boss!'
  }
];
