/**
 * DCTDS — Asker Kuleleri (Towers) Veri Dosyası
 * Nadirlik sistemi, 3 kademeli yükseltmeler, Piyade Burst, Kamuflaj/Kalkan kırma ve Özel Kuvvet Birimi (VSS).
 */
window.TDData = window.TDData || {};

window.TDData.towers = [
  {
    id: 'tower-piyade',
    name: 'Piyade',
    category: 'Seri Burst Saldırı',
    rarity: 'common',
    rarityLabel: 'Sıradan',
    cost: 250,
    unlockCost: 0,
    image: 'towers/piyade.png',
    description: 'Seri burst ateş eder (Lv1: 3\'lü, Lv2: 4\'lü + Kamuflaj, Lv3: 8\'li Ağır Minigun).',
    combat: {
      damage: 5,
      attackSpeed: 1.05,
      burstCount: 3,
      burstInterval: 0.08,
      range: 6.2,
      sfx: 'shoot_piyade',
      laserColor: '#fde047',
      aoeRadius: 0,
      camoDetect: false,
      armorPierce: false
    },
    upgrades: [
      {
        level: 2,
        name: 'Lazer Nişangah',
        cost: 350,
        image: 'towers/piyade_2.png',
        description: '4\'lü burst, +3 hasar, +%25 hız, +%15 menzil ve Kamuflajlı zombileri görme!',
        mods: {
          damageAdd: 3,
          burstCount: 4,
          speedMult: 1.25,
          rangeMult: 1.15,
          camoDetect: true
        }
      },
      {
        level: 3,
        name: 'Ağır Minigun',
        cost: 1400,
        image: 'towers/piyade_3.png',
        description: '8\'li dev burst, yüksek atış hızı ve zırhlılara (+%60) ekstra delici hasar!',
        mods: {
          burstCount: 8,
          burstInterval: 0.055,
          speedMult: 1.45,
          armoredBonus: 0.6
        }
      }
    ],
    stats: { damage: 52, range: 60, fireRate: 82 }
  },
  {
    id: 'tower-pompali',
    name: 'Pompalı',
    category: 'Yakın Mesafe',
    rarity: 'common',
    rarityLabel: 'Sıradan',
    cost: 400,
    unlockCost: 0,
    image: 'towers/pompalı.png',
    description: 'Geniş saçma konisiyle yakın mesafeden gelen hızlı zombi sürülerini anında durdurur.',
    combat: {
      damage: 13,
      attackSpeed: 1.05,
      range: 4.8,
      sfx: 'shoot_pompali',
      laserColor: '#fbbf24',
      aoeRadius: 2.1,
      pellets: 4,
      camoDetect: false,
      armorPierce: false
    },
    upgrades: [
      {
        level: 2,
        name: 'Otomatik Susturuculu',
        cost: 450,
        image: 'towers/pompalı_2.png',
        description: '7 saçma ile geniş yayılım hasarı ve +%25 saldırı hızı.',
        mods: {
          damageAdd: 9,
          pellets: 7,
          speedMult: 1.25,
          aoeAdd: 0.5
        }
      },
      {
        level: 3,
        name: 'Ejderha Nefesi',
        cost: 1600,
        image: 'towers/pompalı_3.png',
        description: '3 sn yanma hasarı (12/sn) ve isabet eden zombilere geri itme uygular!',
        mods: {
          damageAdd: 12,
          burnDps: 12,
          burnDuration: 3.0,
          knockback: 1.35,
          laserColor: '#f97316'
        }
      }
    ],
    stats: { damage: 78, range: 38, fireRate: 54 }
  },
  {
    id: 'tower-havan',
    name: 'Havan Topu',
    category: 'Ağır Patlayıcı • Kalkan Kırar',
    rarity: 'rare',
    rarityLabel: 'Nadir',
    cost: 700,
    unlockCost: 0,
    image: 'towers/havan.png',
    description: '10 sn\'de bir uzun menzilli ağır patlayıcı atar, geniş alan hasarı verir ve Kalkan kırar.',
    combat: {
      damage: 58,
      attackSpeed: 10.0,
      range: 14.0,
      sfx: 'shoot_havan',
      laserColor: '#ef4444',
      aoeRadius: 2.8,
      salvo: 1,
      camoDetect: false,
      armorPierce: true
    },
    upgrades: [
      {
        level: 2,
        name: 'Çift Namlu',
        cost: 600,
        image: 'towers/havan_2.png',
        description: 'Her atışta 2\'li patlayıcı salvo ve +%25 patlama alanı.',
        mods: {
          salvo: 2,
          speedMult: 1.05,
          aoeMult: 1.25
        }
      },
      {
        level: 3,
        name: 'MLRS Roketatar',
        cost: 2200,
        image: 'towers/havan_3.png',
        description: '4\'lü roket salvosu, +19 hasar ve patlama alanında 0.2 sn sersemletme!',
        mods: {
          salvo: 4,
          damageAdd: 19,
          speedMult: 1.05,
          stunDuration: 0.2
        }
      }
    ],
    stats: { damage: 90, range: 85, fireRate: 28 }
  },
  {
    id: 'tower-radar',
    name: 'Radar / Destek',
    category: 'Taktik Destek • Kamuflaj Görüşü',
    rarity: 'rare',
    rarityLabel: 'Nadir',
    cost: 600,
    unlockCost: 0,
    image: 'towers/radar.png',
    description: 'Menzilindeki tüm dost askerlere Kamuflajlı zombileri görme, hız ve menzil bonusu verir.',
    combat: {
      damage: 0,
      attackSpeed: 0,
      range: 7.2,
      sfx: 'ui_click',
      laserColor: '#22c55e',
      aoeRadius: 0,
      camoDetect: true,
      buffAura: {
        attackSpeedBonus: 0.10,
        rangeBonus: 0.10,
        damageBonus: 0,
        roundCashBonus: 0,
        grantsCamo: true
      }
    },
    upgrades: [
      {
        level: 2,
        name: 'Uydu Bağlantısı',
        cost: 500,
        image: 'towers/radar_2.png',
        description: 'Menzildeki dostlara Kamuflaj görüşü, +%20 hız ve +%15 menzil kazandırır.',
        mods: {
          rangeMult: 1.15,
          buffAura: {
            attackSpeedBonus: 0.20,
            rangeBonus: 0.15,
            damageBonus: 0,
            roundCashBonus: 0,
            grantsCamo: true
          }
        }
      },
      {
        level: 3,
        name: 'Komuta Aurası',
        cost: 1800,
        image: 'towers/radar_3.png',
        description: 'Dostlara +%40 hız, +%25 hasar, Kamuflaj görüşü ve her tur +$150 ekstra para!',
        mods: {
          rangeMult: 1.15,
          buffAura: {
            attackSpeedBonus: 0.40,
            rangeBonus: 0.20,
            damageBonus: 0.25,
            roundCashBonus: 150,
            grantsCamo: true
          }
        }
      }
    ],
    stats: { damage: 15, range: 80, fireRate: 65 }
  },
  {
    id: 'tower-keskin',
    name: 'Keskin Nişancı',
    category: 'Uzun Menzil • Lv2+ Kamuflaj & Kalkan',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    cost: 550,
    unlockCost: 0,
    image: 'towers/sniper.png',
    description: 'Çok uzun menzilden yüksek hasar verir. Lv2+ Kamuflaj görür ve Kalkan kırar; Lv3 kırmızı lazer!',
    combat: {
      damage: 32,
      attackSpeed: 1.85,
      range: 16.5,
      sfx: 'shoot_sniper',
      laserColor: '#fde047',
      aoeRadius: 0,
      pierce: 1,
      camoDetect: false,
      armorPierce: false
    },
    upgrades: [
      {
        level: 2,
        name: 'Gece Görüşü',
        cost: 550,
        image: 'towers/sniper_2.png',
        description: '+29 hasar, +%20 hız, Kamuflajlı zombileri görme ve Kalkan kırma!',
        mods: {
          damageAdd: 29,
          speedMult: 1.2,
          rangeMult: 1.15,
          camoDetect: true,
          armorPierce: true
        }
      },
      {
        level: 3,
        name: 'Anti-Materyal Barrett',
        cost: 2100,
        image: 'towers/sniper_3.png',
        description: '+78 hasar, 2 zombi delme ve Dev Boss\'a +%50 ekstra hasar!',
        mods: {
          damageAdd: 78,
          pierce: 2,
          bossBonus: 0.5,
          laserColor: '#ef4444'
        }
      }
    ],
    stats: { damage: 95, range: 100, fireRate: 32 }
  },
  {
    id: 'tower-alev',
    name: 'Alev Makinesi',
    category: 'Kesintisiz Alev & %5/sn Yanma',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    cost: 500,
    unlockCost: 1000,
    image: 'towers/flamethrower_lv1.png',
    description: 'Kesintisiz alev konisi püskürtür: saniyede 1 direkt hasar + 2 sn süren Yanma (normal zombi %5/sn, Boss %2/sn maks can)!',
    combat: {
      damage: 1,
      attackSpeed: 0.1,
      range: 5.8,
      sfx: 'shoot_flamethrower',
      isFlamethrower: true,
      coneHalfAngle: 0.36,
      aoeRadius: 0
    },
    upgrades: [
      {
        level: 2,
        name: 'Napalm Tankı',
        cost: 650,
        image: 'towers/flamethrower_lv2.png',
        description: 'Alev menzili +%22 ve ateş konisi +%25 genişler.',
        mods: {
          rangeMult: 1.22,
          coneHalfAngleAdd: 0.10
        }
      },
      {
        level: 3,
        name: 'Cehennem Püskürtücü',
        cost: 1750,
        image: 'towers/flamethrower_lv3.png',
        description: 'Devasa alev konisi (+%25 menzil, +%35 koni genişliği) ile geniş sürüleri yakar!',
        mods: {
          rangeMult: 1.25,
          coneHalfAngleAdd: 0.14
        }
      }
    ],
    stats: { damage: 85, range: 52, fireRate: 100 }
  },
  {
    id: 'tower-vss',
    name: 'Özel Kuvvet (VSS)',
    category: 'Zırh Delici & Kamuflaj Avcısı',
    rarity: 'legendary',
    rarityLabel: 'Efsanevi',
    cost: 650,
    unlockCost: 1500,
    image: 'towers/vss_lv1.png',
    description: 'Susturuculu VSS tüfeğiyle çok hızlı ateş eder; doğuştan Zırh Delici (Kalkan kırar) ve Kamuflaj Görür!',
    combat: {
      damage: 5,
      attackSpeed: 0.28,
      range: 8.4,
      sfx: 'shoot_vss',
      laserColor: '#fde047',
      aoeRadius: 0,
      camoDetect: true,
      armorPierce: true
    },
    upgrades: [
      {
        level: 2,
        name: 'Taktik Susturucu',
        cost: 750,
        image: 'towers/vss_lv2.png',
        description: '+3 mermi hasarı, +%20 atış hızı ve +%15 menzil.',
        mods: {
          damageAdd: 3,
          speedMult: 1.2,
          rangeMult: 1.15
        }
      },
      {
        level: 3,
        name: 'Hayalet Operatör',
        cost: 1950,
        image: 'towers/vss_lv3.png',
        description: '+5 hasar, +%35 hız ve Kalkanlı zombilerin kalkanına 2× ekstra hasar!',
        mods: {
          damageAdd: 5,
          speedMult: 1.35,
          shieldBonus: 1.0
        }
      }
    ],
    stats: { damage: 72, range: 82, fireRate: 98 }
  },
  {
    id: 'tower-ozel-harekat-vsd',
    name: 'Özel Harekat (VSD)',
    category: 'Susturuculu VSD • 3× Hızlı Nişancı',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    cost: 600,
    unlockCost: 500,
    image: 'towers/ozel_harekat_vsd_lv1.png',
    description: 'Kalpaklı özel harekat askeri! Susturuculu VSD (SVD) ile Keskin Nişancı\'dan 3 kat daha hızlı ateş eder (-5 hasar, +50 maliyet).',
    combat: {
      damage: 27,
      attackSpeed: 0.62,
      range: 15.5,
      sfx: 'shoot_vss',
      laserColor: '#a855f7',
      aoeRadius: 0,
      pierce: 1,
      camoDetect: false,
      armorPierce: true
    },
    upgrades: [
      {
        level: 2,
        name: 'Taktik Dürbün & Susturucu',
        cost: 600,
        image: 'towers/ozel_harekat_vsd_lv2.png',
        description: '+24 hasar, +%20 atış hızı, +%12 menzil ve Kamuflajlı zombileri görme!',
        mods: {
          damageAdd: 24,
          speedMult: 1.2,
          rangeMult: 1.12,
          camoDetect: true,
          armorPierce: true
        }
      },
      {
        level: 3,
        name: 'Elit VSD Komando',
        cost: 2150,
        image: 'towers/ozel_harekat_vsd_lv3.png',
        description: '+73 hasar, 2 zombi delme ve Boss zombilere +%45 ekstra hasar!',
        mods: {
          damageAdd: 73,
          pierce: 2,
          bossBonus: 0.45,
          laserColor: '#38bdf8'
        }
      }
    ],
    stats: { damage: 88, range: 94, fireRate: 92 }
  },
  {
    id: 'tower-mafia',
    name: 'İtalyan Mafya (Don)',
    category: 'Mistik • Maçta Maks 1 Adet',
    rarity: 'mythic',
    rarityLabel: 'Mistik',
    cost: 800,
    unlockCost: 2500,
    maxPerPlayer: 1,
    image: 'towers/mafia_lv1.png',
    description: 'Maçta en fazla 1 adet koyulur! Lv1: Altın Luger; Lv2: 2 Tommy Gun koruması çağırır; Lv3: Her tur sonu rakibin canından 5 götürür (30 HP sınırı).',
    combat: {
      damage: 14,
      attackSpeed: 0.72,
      range: 7.4,
      sfx: 'shoot_piyade',
      laserColor: '#fbbf24',
      aoeRadius: 0,
      camoDetect: false,
      armorPierce: false
    },
    upgrades: [
      {
        level: 2,
        name: 'Tommy Gun Korumaları',
        cost: 950,
        image: 'towers/mafia_lv2.png',
        description: 'Yanına 2 adet Tommy Gun\'lı mafya koruması çağırır (seri destek ateşi) + Don +4 hasar.',
        mods: {
          damageAdd: 4,
          spawnTommyGuards: 2
        }
      },
      {
        level: 3,
        name: 'Büyük Patron (Don)',
        cost: 2400,
        image: 'towers/mafia_lv3.png',
        description: 'Her tur sonunda rakip üssün canından 5 götürür (rakip canı 30 veya altına inince durur) + Don +8 hasar.',
        mods: {
          damageAdd: 8,
          roundEnemyDrain: 5,
          roundEnemyDrainFloor: 30
        }
      }
    ],
    stats: { damage: 84, range: 74, fireRate: 86 }
  },
  {
    id: 'tower-agir-sniper',
    name: 'Ağır Keskin Nişancı',
    category: 'Anti-Materyal • Maks 3 Adet',
    rarity: 'legendary',
    rarityLabel: 'Efsanevi',
    cost: 950,
    unlockCost: 1800,
    maxPerPlayer: 3,
    image: 'towers/agir_sniper_lv1_idle.png',
    description: 'Maçta en fazla 3 adet koyulur! Her 25 sn\'de bir 5 sn kırmızı lazer kilidiyle hedef alır ve devasa zırh delici atış yapar (Lv1: 500, Lv2: 750, Lv3: 1000).',
    combat: {
      damage: 500,
      attackSpeed: 25.0,
      aimDuration: 5.0,
      reloadPoseDuration: 1.8,
      range: 20.0,
      sfx: 'heavy_sniper_shot',
      laserColor: '#ef4444',
      aoeRadius: 0,
      pierce: 2,
      camoDetect: true,
      armorPierce: true,
      isHeavySniper: true
    },
    upgrades: [
      {
        level: 2,
        name: 'Termal Lazer Kilidi',
        cost: 1200,
        image: 'towers/agir_sniper_lv2_idle.png',
        description: 'Hasar 750\'ye çıkar (+250), zırh ve kalkanları anında parçalar!',
        mods: {
          damageAdd: 250
        }
      },
      {
        level: 3,
        name: 'Kıyamet Anti-Materyal',
        cost: 2400,
        image: 'towers/agir_sniper_lv3_idle.png',
        description: 'Hasar 1000\'e çıkar (+250), 3 zombi delme ve dev ekran sarsıntılı ağır atış!',
        mods: {
          damageAdd: 250,
          pierce: 3
        }
      }
    ],
    stats: { damage: 100, range: 100, fireRate: 18 }
  },
  {
    id: 'tower-karargah',
    name: 'Karargah',
    category: 'Ekonomi Kulesi • Maks 5 Adet',
    rarity: 'rare',
    rarityLabel: 'Nadir',
    cost: 750,
    unlockCost: 0,
    maxPerPlayer: 5,
    image: 'towers/karargah_lv1.webp',
    description: 'Saldırı yapmaz; her tur sonunda otomatik para üretir (Lv1: +300$, Lv2: +500$, Lv3: +700$, Lv4: +900$, Lv5: +1900$). Maçta maks 5 adet!',
    combat: {
      damage: 0,
      attackSpeed: 0,
      range: 4.5,
      sfx: 'buy_sell',
      laserColor: '#fde047',
      aoeRadius: 0,
      isEconomy: true,
      roundCashBonus: 300
    },
    upgrades: [
      {
        level: 2,
        name: 'İkmal Deposu',
        cost: 1100,
        image: 'towers/karargah_lv2.webp',
        description: 'Her tur sonu +500$ para üretir.',
        mods: {
          roundCashBonus: 500
        }
      },
      {
        level: 3,
        name: 'Lojistik Merkezi',
        cost: 1800,
        image: 'towers/karargah_lv3.webp',
        description: 'Her tur sonu +700$ para üretir.',
        mods: {
          roundCashBonus: 700
        }
      },
      {
        level: 4,
        name: 'Taktik Hazine',
        cost: 3200,
        image: 'towers/karargah_lv4.webp',
        description: 'Her tur sonu +900$ para üretir.',
        mods: {
          roundCashBonus: 900
        }
      },
      {
        level: 5,
        name: 'Yüksek Komuta Karargahı',
        cost: 6500,
        image: 'towers/karargah_lv5.webp',
        description: 'Maksimum ekonomi! Her tur sonu devasa +1900$ para üretir!',
        mods: {
          roundCashBonus: 1900
        }
      }
    ],
    stats: { damage: 0, range: 35, fireRate: 100 }
  }
];
