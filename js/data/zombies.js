/**
 * DCTDS — Zombi Veri Dosyası (7 Zombi Türü: Yürüyen, Koşucu, Zırhlı, Kamuflajlı, Toksik, Kalkanlı, Dev Boss)
 */
window.TDData = window.TDData || {};

window.TDData.zombies = [
  {
    id: 'walker',
    name: 'Yürüyen Zombi',
    hp: 42,
    speed: 0.80,
    cost: 25,
    eco: 2,
    leakDamage: 1,
    image: 'zombies/walker.png',
    special: null,
    description: 'Standart erken oyun zombisi. Ekonomini hızlıca büyütmek için ideal.'
  },
  {
    id: 'sprinter',
    name: 'Koşucu Zombi',
    hp: 35,
    speed: 1.68,
    cost: 60,
    eco: 3.5,
    leakDamage: 2,
    image: 'zombies/sprinter.png',
    special: null,
    description: 'Düşük canlı ama hızlı zombi. Yavaş kuleleri aşmak için kullanılır.'
  },
  {
    id: 'armored',
    name: 'Zırhlı Asker',
    hp: 224,
    speed: 0.60,
    cost: 140,
    eco: 6,
    leakDamage: 5,
    image: 'zombies/armored.png',
    special: null,
    description: 'Yüksek canı ve zırhıyla ön hat savunmasını zorlayan ağır zombi.'
  },
  {
    id: 'camo',
    name: 'Kamuflajlı',
    hp: 95,
    speed: 1.02,
    cost: 170,
    eco: 6.5,
    leakDamage: 6,
    image: 'zombies/camo_zombie.png',
    isCamo: true,
    special: null,
    description: 'Gizli yürür! Sadece Piyade Lv2+, Sniper Lv2+, VSS veya Radar menzilindekiler görebilir.'
  },
  {
    id: 'toxic',
    name: 'Toksik Zombi',
    hp: 154,
    speed: 0.92,
    cost: 220,
    eco: 8.5,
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
    hp: 165,
    speed: 0.82,
    cost: 240,
    eco: 8,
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
    hp: 130,
    shieldHp: 180,
    speed: 0.68,
    cost: 280,
    eco: 9.5,
    leakDamage: 10,
    image: 'zombies/shield_zombie.png',
    hasShield: true,
    special: null,
    description: 'Kalkanı kırılana kadar normal mermiler seker! Havan, Sniper Lv2+ veya VSS kalkanı kırar.'
  },
  {
    id: 'bomber',
    name: 'Bomba Zombisi',
    hp: 115,
    speed: 1.48,
    cost: 320,
    eco: 10,
    leakDamage: 12,
    image: 'zombies/bomber_zombie.png',
    special: {
      trigger: 'onDeath',
      type: 'stun_blast',
      radius: 3.8,
      stunDuration: 2.0,
      description: 'Öldüğünde patlar ve yakındaki askerleri 2 saniyeliğine sersemletir.'
    },
    description: 'Hızlı koşar! Öldüğünde patlayarak çevresindeki askerleri 2 sn sersemletir.'
  },
  {
    id: 'boss',
    name: 'Dev Boss',
    hp: 2100,
    speed: 0.40,
    cost: 1800,
    eco: 0,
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
    description: 'Tur 12+ açılır (20 sn bekleme). Devasa cana sahip oyun sonu tehdidi; ölünce 2 Zırhlı Asker çıkar.'
  },
  {
    id: 'mega_boss',
    name: 'DEV BOSS ZOMBİ',
    hp: 6500,
    speed: 0.34,
    cost: 3200,
    eco: 0,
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
    description: 'Tur 15+ açılır (25 sn bekleme). Normal zombilerin 2 katı boyutunda, devasa canlı süper boss!'
  }
];
