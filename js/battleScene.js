/**
 * DCTDS — Tam Ekran Özel Harita (maps/mapsbattle_map.jpeg) 1v1 Savaş Motoru
 * Kenarlarda sıfır siyah boşluk (%100 viewport), 3 U-dönüşlü asfalt yol hizalaması,
 * çimenlik alan kontrolü, 3 kademeli yükseltme ve 10 kahraman / 5 zombi mekaniği.
 */
(function () {
  'use strict';

  const ZOMBIES_DATA = () => (window.TDData && window.TDData.zombies) || [];
  const TOWERS_DATA = () => (window.TDData && window.TDData.towers) || [];
  const HEROES_DATA = () => (window.TDData && window.TDData.heroes) || [];
  const SKINS_DATA = () => (window.TDData && window.TDData.skins) || [];
  const AUDIO = () => window.GameAudio;

  const MAPS_DATA = () => (window.TDData && window.TDData.maps) || [];
  const MORTAR_SHELL_PATH = 'projectiles/bullet_mortar.png';
  const BULLET_SHOTGUN_PATH = 'projectiles/bullet_shotgun.png';
  const BULLET_RIFLE_PATH = 'projectiles/bullet_rifle.png';
  const BULLET_SNIPER_PATH = 'projectiles/bullet_sniper.png';
  const BULLET_VSS_PATH = 'projectiles/bullet_vss.png';
  const BULLET_PISTOL_PATH = 'projectiles/bullet_pistol.png';
  const POKER_CARD_PATH = 'projectiles/poker_card.png';
  const BRIEFCASE_PATH = 'projectiles/briefcase.png';
  const BEER_BOTTLE_PATH = 'projectiles/beer_bottle.png';
  const PUNCH_EFFECT_PATH = 'projectiles/punch_effect.png';
  const WRENCH_PATH = 'projectiles/wrench.png';
  const DONER_PATH = 'projectiles/doner.png';
  const TOXIC_CAKE_PATH = 'projectiles/toxic_cake.png';
  const WHITE_GLUE_PATH = 'projectiles/white_glue.png';
  const FLAME_STREAM_PATH = 'projectiles/flame_stream.png';
  const BURN_EFFECT_PATH = 'projectiles/burn_effect.png';
  const SNIPER_RETICLE_PATH = 'projectiles/sniper_reticle.png';
  const HELICOPTER_PATH = 'projectiles/helicopter.png';
  const ELECTRIC_TRAP_PATH = 'traps/elektrik_tuzagi.png';
  const WINE_GLASS_PATH = 'props/wine_glass.png';
  const CASINO_CHIPS_PATH = 'props/casino_chips.png';
  const BUNKER_HAZARD_TEX_PATH = 'textures/bunker_armor_hazard.jpeg';
  const MUZZLE_FLASH_PATH = 'effects/muzzle_flash.webp';

  // Her kule ve kahraman için silah namlu ucu (muzzle) offsetleri (sprite yüksekliğine oranlı)
  const MUZZLE_OFFSETS = {
    'tower-piyade':              { x: 0.36, y: -0.50 },
    'tower-pompali':             { x: 0.34, y: -0.47 },
    'tower-keskin':              { x: 0.48, y: -0.52 },
    'tower-agir-sniper':         { x: 0.50, y: -0.52 },
    'tower-havan':               { x: 0.12, y: -0.68 },
    'tower-vss':                 { x: 0.42, y: -0.50 },
    'tower-ozel-harekat-vsd':    { x: 0.46, y: -0.54 },
    'tower-mafia':               { x: 0.34, y: -0.52 },
    'tower-alev':                { x: 0.40, y: -0.46 },
    'hero-bazrcan':              { x: 0.36, y: -0.54 },
    'hero-teknoloji-uzmani-dodi':{ x: 0.30, y: -0.52 },
    'hero-kumarbaz-cekmen':      { x: 0.28, y: -0.52 },
    'hero-is-adami-mencik':      { x: 0.26, y: -0.48 },
    'hero-mekanik-akif':         { x: 0.30, y: -0.54 },
    'hero-yiyen-samet':          { x: 0.28, y: -0.52 },
    'hero-pasta-mirik':          { x: 0.26, y: -0.52 },
    'hero-arhan-hoca':           { x: 0.28, y: -0.52 },
    'hero-agir-komutan-durukan': { x: 0.04, y: -0.66 },
    'hero-komutan-sensel':       { x: 0.24, y: -0.52 },
    'hero-korucu-canikli':       { x: 0.44, y: -0.54 },
    'hero-ustun-yasam-formu':    { x: 0.38, y: -0.52 },
    'hero-ayibogan-firat':       { x: 0.42, y: -0.52 }
  };
  const SUMMON_IMAGES = {
    turret: 'summons/akif_turret.png',
    doner_shop: 'summons/samet_doner_shop.png',
    marcher: 'summons/eray_soldier.png',
    mafia_guard: 'towers/mafia_tommy_guard.png'
  };

  const EMOTES = {
    mirik_laugh:   { name: 'Gülen Mırık',     image: 'emotes/emote_mirik_laugh.png' },
    bazrcan_cool:  { name: 'Havalı Bazrcan',  image: 'emotes/emote_bazrcan_cool.png' },
    arhan_angry:   { name: 'Sinirli Arhan',   image: 'emotes/emote_arhan_angry.png' },
    samet_doner:   { name: 'Dönerci Samet',   image: 'emotes/emote_samet_doner.png' },
    cekmen_smug:   { name: 'As Kartlı Çekmen',image: 'emotes/emote_cekmen_smug.png' },
    canikli_smart: { name: 'Keskin Canikli',  image: 'emotes/emote_canikli_smart.png' }
  };

  const QUICK_TAUNTS = [
    'İyi Oyun!',
    'Geçmiş Olsun!',
    'Döner Ismarla!',
    'Kolaydı',
    'Boss Geliyor!',
    'Hesaplandı'
  ];

  let lastEmoteSentAt = 0;
  let muteOpponentEmotes = false;

  const ECO_INTERVAL = 6.0;
  const ROUND_INTERVAL = 15.0;
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 2.5;

  let activeMap = null;
  let tauntTimerId = null;
  let oppTauntTimerId = null;

  function playSfx(key) {
    if (AUDIO() && typeof AUDIO().play === 'function') {
      AUDIO().play(key);
    }
  }

  // maps/mapsbattle_map.jpeg üzerindeki SOL cephe asfalt yolu (normalize 0..1 koordinatlar)
  // Üst sol tünel -> 3 kıvrımlı U dönüşü -> Alt sol üs kapısı
  const LEFT_LANE_WAYPOINTS = [
    { u: 0.092, v: 0.135 },
    { u: 0.145, v: 0.215 },
    { u: 0.340, v: 0.215 },
    { u: 0.386, v: 0.246 },
    { u: 0.402, v: 0.312 },
    { u: 0.386, v: 0.380 },
    { u: 0.340, v: 0.412 },
    { u: 0.145, v: 0.412 },
    { u: 0.096, v: 0.442 },
    { u: 0.080, v: 0.512 },
    { u: 0.096, v: 0.580 },
    { u: 0.145, v: 0.610 },
    { u: 0.340, v: 0.610 },
    { u: 0.386, v: 0.642 },
    { u: 0.402, v: 0.708 },
    { u: 0.386, v: 0.775 },
    { u: 0.340, v: 0.805 },
    { u: 0.175, v: 0.805 },
    { u: 0.125, v: 0.840 },
    { u: 0.088, v: 0.895 }
  ];

  // SAĞ cephe (Bot) tam ayna simetrisi
  const RIGHT_LANE_WAYPOINTS = LEFT_LANE_WAYPOINTS.map((p) => ({ u: 1 - p.u, v: p.v }));

  // Bot'un sağ cephedeki yeşil çimenlik stratejik kule noktaları
  const BOT_SPOTS = [
    { u: 0.72, v: 0.31 },
    { u: 0.66, v: 0.51 },
    { u: 0.72, v: 0.71 },
    { u: 0.79, v: 0.31 },
    { u: 0.74, v: 0.51 },
    { u: 0.79, v: 0.71 },
    { u: 0.82, v: 0.51 },
    { u: 0.65, v: 0.31 },
    { u: 0.65, v: 0.71 },
    { u: 0.73, v: 0.14 },
    { u: 0.68, v: 0.88 },
    { u: 0.78, v: 0.88 }
  ];

  // Canvas & Görsel Önbelleği
  let containerEl = null;
  let canvas = null;
  let ctx = null;
  let viewW = 1280;
  let viewH = 800;
  let dpr = 1;

  let mapImg = null;
  let mapMaskData = null;
  const MASK_W = 256;
  const MASK_H = 144;
  const imageCache = new Map();

  // Olay & Döngü referansları
  let animFrameId = null;
  let resizeObserver = null;
  let resizeHandler = null;
  let pointerMoveHandler = null;
  let pointerDownHandler = null;
  let pointerUpHandler = null;
  let wheelHandler = null;
  let contextMenuHandler = null;
  let keyDownHandler = null;
  let keyUpHandler = null;

  let pointerU = -1;
  let pointerV = -1;
  let pointerInside = false;

  // Akıcı Zoom / Pan Kamera Durumu
  const cam = {
    zoom: 1.0,
    targetZoom: 1.0,
    panX: 0,
    panY: 0,
    targetPanX: 0,
    targetPanY: 0,
    isPanning: false,
    panButton: -1,
    panStartX: 0,
    panStartY: 0,
    panOriginX: 0,
    panOriginY: 0,
    panMoved: false,
    spaceHeld: false
  };

  // Maç durumu & HUD
  let game = null;
  let hudCallbacks = null;
  let lastFrameTime = 0;
  let hud = {};
  let hudBound = false;

  function cacheHudDom() {
    hud = {
      playerHp: document.getElementById('hud-player-hp'),
      playerCash: document.getElementById('hud-player-cash'),
      playerEco: document.getElementById('hud-player-eco'),
      ecoFill: document.getElementById('hud-eco-fill'),
      roundLabel: document.getElementById('hud-round-label'),
      roundTimerFill: document.getElementById('hud-round-timer-fill'),
      waveStatusLabel: document.getElementById('hud-wave-status'),
      botHp: document.getElementById('hud-bot-hp'),
      opponentLabel: document.getElementById('hud-opponent-label'),
      bossHealthBanner: document.getElementById('boss-health-banner'),
      bossHealthFill: document.getElementById('boss-health-fill'),
      bossHealthNums: document.getElementById('boss-health-nums'),
      resultMvpBox: document.getElementById('result-mvp-box'),
      resultMvpImg: document.getElementById('result-mvp-img'),
      resultMvpName: document.getElementById('result-mvp-name'),
      resultMvpStats: document.getElementById('result-mvp-stats'),
      speedToggleBtn: document.getElementById('speed-toggle-btn'),
      zoomResetBtn: document.getElementById('zoom-reset-btn'),
      boostTowerBtn: document.getElementById('boost-tower-btn'),
      boostTowerUses: document.getElementById('boost-tower-uses'),
      boostTowerCd: document.getElementById('boost-tower-cd'),
      boostZombieBtn: document.getElementById('boost-zombie-btn'),
      boostZombieUses: document.getElementById('boost-zombie-uses'),
      boostZombieCd: document.getElementById('boost-zombie-cd'),
      tauntToggleBtn: document.getElementById('taunt-toggle-btn'),
      tauntPopup: document.getElementById('taunt-popup'),
      tauntBubble: document.getElementById('taunt-bubble'),
      tauntBubbleImg: document.getElementById('taunt-bubble-img'),
      tauntBubbleSpeaker: document.getElementById('taunt-bubble-speaker'),
      tauntBubbleText: document.getElementById('taunt-bubble-text'),
      oppTauntBubble: document.getElementById('opp-taunt-bubble'),
      oppTauntBubbleImg: document.getElementById('opp-taunt-bubble-img'),
      oppTauntBubbleSpeaker: document.getElementById('opp-taunt-bubble-speaker'),
      oppTauntBubbleText: document.getElementById('opp-taunt-bubble-text'),
      unitPanel: document.getElementById('battle-unit-panel'),
      inspectorPanel: document.getElementById('tower-inspector-panel'),
      zombieBar: document.getElementById('hud-zombie-bar'),
      abilityBtn: document.getElementById('hero-ability-btn'),
      abilityKicker: document.getElementById('hud-ability-kicker'),
      abilityName: document.getElementById('hud-ability-name'),
      abilityCd: document.getElementById('hud-ability-cd'),
      choicePopup: document.getElementById('ability-choice-popup'),
      hintBanner: document.getElementById('battle-hint-banner'),
      resultOverlay: document.getElementById('battle-result-overlay'),
      resultTitle: document.getElementById('result-title'),
      resultSummary: document.getElementById('result-summary')
    };
  }

  /* =========================================================
     GÖRSEL YÜKLEME & ÇİMENLİK PİKSEL MASKESİ
     ========================================================= */
  function getImage(path) {
    const key = encodeURI(path);
    if (imageCache.has(key)) return imageCache.get(key);
    const img = new Image();
    img.src = key;
    imageCache.set(key, img);
    return img;
  }

  function loadMapImage() {
    const imgPath = (activeMap && activeMap.image) || 'maps/mapsbattle_map.jpeg';
    mapMaskData = null;
    mapImg = getImage(imgPath);
    const buildMask = () => {
      try {
        const off = document.createElement('canvas');
        off.width = MASK_W;
        off.height = MASK_H;
        const octx = off.getContext('2d', { willReadFrequently: true });
        octx.drawImage(mapImg, 0, 0, MASK_W, MASK_H);
        mapMaskData = octx.getImageData(0, 0, MASK_W, MASK_H).data;
      } catch {
        mapMaskData = null;
      }
    };
    if (mapImg.complete && mapImg.naturalWidth > 0) buildMask();
    else mapImg.addEventListener('load', buildMask, { once: true });
  }

  function isValidTerrainPixel(u, v) {
    if (!mapMaskData) return true;
    const mx = Math.max(0, Math.min(MASK_W - 1, Math.floor(u * MASK_W)));
    const my = Math.max(0, Math.min(MASK_H - 1, Math.floor(v * MASK_H)));
    const idx = (my * MASK_W + mx) * 4;
    const r = mapMaskData[idx];
    const g = mapMaskData[idx + 1];
    const b = mapMaskData[idx + 2];
    if (activeMap && typeof activeMap.isTerrainValid === 'function') {
      return activeMap.isTerrainValid(r, g, b);
    }
    return g > r + 8 && g > b + 22 && g > 75;
  }

  function getActiveWaypoints(side) {
    if (activeMap) {
      return side === 'player' ? activeMap.leftWaypoints : activeMap.rightWaypoints;
    }
    return side === 'player' ? LEFT_LANE_WAYPOINTS : RIGHT_LANE_WAYPOINTS;
  }

  function getActiveBotSpots() {
    return (activeMap && activeMap.botSpots) || BOT_SPOTS;
  }

  /* =========================================================
     KOORDİNAT & MESAFE YARDIMCILARI (EKRAN ORANINA BAĞIMSIZ)
     ========================================================= */
  function normDist(u1, v1, u2, v2) {
    // 16:9 oranına göre dengeli mesafe (ekran genişliği 1.0, yüksekliği ~0.5625)
    const du = u2 - u1;
    const dv = (v2 - v1) * 0.58;
    return Math.hypot(du, dv);
  }

  function distToSegment(pu, pv, u1, v1, u2, v2) {
    const sx = 1;
    const sy = 0.58;
    const px = pu * sx;
    const py = pv * sy;
    const ax = u1 * sx;
    const ay = v1 * sy;
    const bx = u2 * sx;
    const by = v2 * sy;

    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);
    let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  const MAX_MORTARS = 3;
  const MAX_MAFIA = 1;
  const MAX_HEAVY_SNIPERS = 3;
  const MAX_KARARGAH = 5;

  function getPlayerMafiaCount() {
    if (!game) return 0;
    return game.units.filter((u) => u.side === 'player' && !u.isHero && u.def.id === 'tower-mafia').length;
  }

  function getPlayerHeavySniperCount() {
    if (!game) return 0;
    return game.units.filter((u) => u.side === 'player' && !u.isHero && u.def.id === 'tower-agir-sniper').length;
  }

  function getPlayerKarargahCount() {
    if (!game) return 0;
    return game.units.filter((u) => u.side === 'player' && !u.isHero && u.def.id === 'tower-karargah').length;
  }
  const MAX_HERO_MATCH_LEVEL = 20;

  function getHeroMatchXpReq(lvl) {
    return 100 + Math.max(0, lvl - 1) * 65;
  }

  function getHeroMatchLevelCost(lvl) {
    return 180 + lvl * 95;
  }

  function getAmmoDamageMultiplier(z) {
    const ammo = (game && game.ammoType) || 'fmj';
    const isArmoredOrShielded =
      z.id === 'armored' ||
      z.id === 'shield' ||
      (z.shieldHp || 0) > 0 ||
      Boolean(z.def && z.def.hasShield);
    if (ammo === 'ap') return isArmoredOrShielded ? 1.05 : 0.95;
    if (ammo === 'hp') return isArmoredOrShielded ? 0.93 : 1.10;
    return 1.03; // FMJ: tüm zombilere +%3 hasar
  }

  function isHighGroundUnit(def) {
    if (!def) return false;
    return (
      def.id === 'tower-havan' ||
      def.id === 'tower-keskin' ||
      def.id === 'tower-agir-sniper' ||
      def.id === 'hero-korucu-canikli'
    );
  }

  function getPlayerMortarCount() {
    if (!game) return 0;
    return game.units.reduce(
      (acc, u) => (u.side === 'player' && !u.isHero && u.def.id === 'tower-havan' ? acc + 1 : acc),
      0
    );
  }

  function isOnHighGround(u, v, side) {
    const zones = (activeMap && activeMap.highGroundZones) || [];
    const checkU = side === 'player' ? u : 1 - u;
    for (let i = 0; i < zones.length; i += 1) {
      const z = zones[i];
      if (checkU >= z.minU && checkU <= z.maxU && v >= z.minV && v <= z.maxV) {
        return true;
      }
    }
    return false;
  }

  function isValidPlacement(u, v, side, def = null) {
    const onRoof = isOnHighGround(u, v, side);

    // Bina tepeleri (yüksek alanlar): SADECE Havan Topu, Keskin Nişancı ve Korucu Canikli koyulabilir
    if (onRoof) {
      if (!isHighGroundUnit(def)) return false;
    } else {
      const b = (activeMap && activeMap.bounds) || { minU: 0.018, maxU: 0.452, minV: 0.045, maxV: 0.955 };
      if (side === 'player') {
        if (u < b.minU || u > b.maxU || v < b.minV || v > b.maxV) return false;
      } else {
        if (u < 1 - b.maxU || u > 1 - b.minU || v < b.minV || v > b.maxV) return false;
      }
    }

    // Asfalt yolun tam üstüne hiçbir birim koyulamaz
    const pts = getActiveWaypoints(side);
    const clearance = (activeMap && activeMap.roadClearance) || 0.036;
    for (let i = 0; i < pts.length - 1; i += 1) {
      if (distToSegment(u, v, pts[i].u, pts[i].v, pts[i + 1].u, pts[i + 1].v) < clearance) {
        return false;
      }
    }

    if (!onRoof && !isValidTerrainPixel(u, v)) return false;

    // Daha esnek birim çarpışma yarıçapı (0.042 -> 0.032)
    for (let i = 0; i < game.units.length; i += 1) {
      const other = game.units[i];
      if (other.side === side && normDist(u, v, other.u, other.v) < 0.032) {
        return false;
      }
    }

    return true;
  }

  // Harita normalize menziline çevrim (1 birim eski menzil ≈ 0.022 normalize genişlik)
  function rangeToNorm(r) {
    return r * 0.021;
  }

  function getUnitRangeNorm(unitDef, isHero) {
    if (!isHero) return rangeToNorm((unitDef.combat && unitDef.combat.range) || 6.0);
    const label = (unitDef.basicAttack && unitDef.basicAttack.rangeLabel) || '';
    if (label.includes('Uzun')) return rangeToNorm(12.5);
    if (label.includes('Yakın')) return rangeToNorm(5.2);
    if (label.includes('Yok')) return rangeToNorm(6.0);
    return rangeToNorm(8.0);
  }

  /* =========================================================
     YÜKSELTME STAT HESAPLAYICI (LV 1 / LV 2 / LV 3)
     ========================================================= */
  function computeTowerStats(def, level) {
    const base = def.combat;
    const stats = {
      damage: base.damage || 0,
      attackSpeed: base.attackSpeed || 0,
      range: rangeToNorm(base.range || 6.0),
      sfx: base.sfx || 'shoot_piyade',
      projectileColor: base.projectileColor || '#fbbf24',
      laserColor: base.laserColor || '#fde047',
      burstCount: base.burstCount || 1,
      burstInterval: base.burstInterval || 0.075,
      camoDetect: Boolean(base.camoDetect),
      armorPierce: Boolean(base.armorPierce),
      shieldBonus: base.shieldBonus || 0,
      grantsCamo: Boolean(base.grantsCamo),
      isFlamethrower: Boolean(base.isFlamethrower),
      coneHalfAngle: base.coneHalfAngle || 0.36,
      aoeRadius: rangeToNorm(base.aoeRadius || 0),
      pellets: base.pellets || 1,
      pierce: base.pierce || 1,
      salvo: base.salvo || 1,
      armoredBonus: 0,
      bossBonus: 0,
      burnDps: 0,
      burnDuration: 0,
      knockback: 0,
      stunDuration: 0,
      isEconomy: Boolean(base.isEconomy),
      roundCashBonus: base.roundCashBonus || 0,
      buffAura: base.buffAura ? { ...base.buffAura } : null,
      image: def.image,
      tierName: 'Temel'
    };

    const upgrades = def.upgrades || [];
    for (let i = 0; i < upgrades.length; i += 1) {
      const up = upgrades[i];
      if (up.level <= level) {
        stats.image = up.image || stats.image;
        stats.tierName = up.name;
        const m = up.mods || {};
        if (m.damageAdd) stats.damage += m.damageAdd;
        if (m.speedMult && stats.attackSpeed > 0) stats.attackSpeed /= m.speedMult;
        if (m.rangeMult) stats.range *= m.rangeMult;
        if (m.aoeAdd) stats.aoeRadius += rangeToNorm(m.aoeAdd);
        if (m.aoeMult) stats.aoeRadius *= m.aoeMult;
        if (m.pellets) stats.pellets = m.pellets;
        if (m.pierce) stats.pierce = m.pierce;
        if (m.salvo) stats.salvo = m.salvo;
        if (m.burstCount) stats.burstCount = m.burstCount;
        if (m.burstInterval) stats.burstInterval = m.burstInterval;
        if (m.camoDetect) stats.camoDetect = true;
        if (m.armorPierce) stats.armorPierce = true;
        if (m.shieldBonus) stats.shieldBonus = m.shieldBonus;
        if (m.laserColor) stats.laserColor = m.laserColor;
        if (m.coneHalfAngleAdd) stats.coneHalfAngle += m.coneHalfAngleAdd;
        if (m.armoredBonus) stats.armoredBonus = m.armoredBonus;
        if (m.bossBonus) stats.bossBonus = m.bossBonus;
        if (m.burnDps) stats.burnDps = m.burnDps;
        if (m.burnDuration) stats.burnDuration = m.burnDuration;
        if (m.knockback) stats.knockback = rangeToNorm(m.knockback);
        if (m.stunDuration) stats.stunDuration = m.stunDuration;
        if (m.projectileColor) stats.projectileColor = m.projectileColor;
        if (m.roundCashBonus !== undefined) stats.roundCashBonus = m.roundCashBonus;
        if (m.buffAura) stats.buffAura = { ...m.buffAura };
      }
    }
    return stats;
  }

  /* =========================================================
     EFEKTLER
     ========================================================= */
  function getUnitMuzzleNorm(u) {
    if (!u) return { u: 0.5, v: 0.5 };
    const off = MUZZLE_OFFSETS[u.def.id] || { x: 0.28, y: -0.50 };
    const baseH = u.isHero ? Math.max(72, viewH * 0.14) : Math.max(54, viewH * 0.104);
    const facing = u.facing || (u.side === 'player' ? 1 : -1);
    const px = u.u * viewW + off.x * baseH * facing;
    const py = u.v * viewH + off.y * baseH;
    return {
      u: px / Math.max(1, viewW),
      v: py / Math.max(1, viewH)
    };
  }

  function spawnBulletSprite(fromU, fromV, toU, toV, imagePath, trailColor = '#fbbf24', heightPx = 18, duration = 0.10) {
    game.effects.push({
      type: 'bullet_sprite',
      fromU,
      fromV,
      toU,
      toV,
      imagePath,
      trailColor,
      heightPx,
      age: 0,
      duration
    });
  }

  function spawnHitSparks(u, v) {
    for (let i = 0; i < 4; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.025 + Math.random() * 0.04;
      game.effects.push({
        type: 'particle',
        u,
        v: v - 0.015,
        vu: Math.cos(ang) * spd,
        vv: Math.sin(ang) * spd - 0.015,
        radius: 2.4 + Math.random() * 2.2,
        color: i % 2 === 0 ? '#ef4444' : '#fca5a5',
        age: 0,
        duration: 0.20 + Math.random() * 0.08
      });
    }
  }

  function spawnLaserTracer(fromU, fromV, toU, toV, color = '#fde047', width = 2.6, duration = 0.072, isExactMuzzle = false) {
    game.effects.push({
      type: 'laser_tracer',
      fromU,
      fromV,
      toU,
      toV,
      color,
      width,
      isExactMuzzle,
      age: 0,
      duration
    });
  }

  function spawnOffmapLaser(fromU, fromV, toU, toV, color = '#ef4444', duration = 0.38, isHitmanGoldRed = false) {
    game.effects.push({
      type: 'offmap_laser',
      fromU,
      fromV,
      toU,
      toV,
      color,
      isHitmanGoldRed,
      age: 0,
      duration
    });
  }

  function spawnGiantSlam(toU, toV, imagePath, sizePx, onImpact) {
    game.effects.push({
      type: 'giant_slam',
      toU,
      toV,
      imagePath,
      sizePx,
      impacted: false,
      onImpact,
      age: 0,
      duration: 0.62
    });
  }

  function spawnHeroPopVfx(u, v, imagePath, sizePx = 76, duration = 0.72) {
    game.effects.push({
      type: 'hero_pop_vfx',
      u,
      v,
      imagePath,
      sizePx,
      age: 0,
      duration
    });
  }

  function spawnHoloScan(u, v, color = '#22c55e', duration = 0.65) {
    game.effects.push({
      type: 'holo_scan',
      u,
      v,
      color,
      age: 0,
      duration
    });
  }

  function spawnProjectile(fromU, fromV, toU, toV, color, duration = 0.14, aoeRadius = 0) {
    game.effects.push({
      type: 'projectile',
      fromU,
      fromV,
      toU,
      toV,
      color: color || '#fbbf24',
      age: 0,
      duration,
      aoeRadius
    });
  }

  function spawnRingEffect(u, v, radiusNorm, color, duration = 0.38) {
    game.effects.push({
      type: 'ring',
      u,
      v,
      radiusNorm,
      color: color || '#f59e0b',
      age: 0,
      duration
    });
  }

  function spawnUpgradeFlash(u, v) {
    spawnRingEffect(u, v, 0.068, '#fbbf24', 0.52);
    spawnRingEffect(u, v, 0.046, '#4ade80', 0.36);
  }

  function spawnFloatingText(u, v, text, color = '#4ade80') {
    game.effects.push({
      type: 'float_text',
      u,
      v,
      text,
      color,
      age: 0,
      duration: 1.05
    });
  }

  function spawnMortarShell(fromU, fromV, toU, toV, payload) {
    game.effects.push({
      type: 'mortar_shell',
      fromU,
      fromV,
      toU,
      toV,
      age: 0,
      duration: 0.56,
      payload
    });
  }

  function spawnSpinningSpriteProjectile(fromU, fromV, toU, toV, imagePath, sizePx, spinSpeed, duration = 0.22) {
    game.effects.push({
      type: 'sprite_projectile',
      fromU,
      fromV,
      toU,
      toV,
      imagePath,
      sizePx,
      spinSpeed,
      age: 0,
      duration
    });
  }

  function spawnPunchEffect(fromU, fromV, toU, toV) {
    const angle = Math.atan2((toV - fromV) * viewH, (toU - fromU) * viewW);
    game.effects.push({
      type: 'punch_effect',
      u: toU,
      v: toV,
      angle,
      age: 0,
      duration: 0.18
    });
  }

  function triggerUnitAttackAnim(u, targetU, targetV) {
    if (!u) return;
    u.animTimer = 0.12;
    if (Math.abs(targetU - u.u) > 0.002) {
      u.facing = targetU >= u.u ? 1 : -1;
    }
    const dx = targetU - u.u;
    const dy = (targetV - u.v) * 0.58;
    const len = Math.hypot(dx, dy) || 1;
    u.recoilDirU = dx / len;
    u.recoilDirV = dy / len;
  }

  function spawnSmokeBurst(u, v, color = '#64748b', count = 9, spread = 0.04) {
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = spread * (0.5 + Math.random() * 0.8);
      game.effects.push({
        type: 'particle',
        u,
        v,
        vu: Math.cos(ang) * spd,
        vv: Math.sin(ang) * spd - 0.025,
        radius: 6 + Math.random() * 10,
        color,
        age: 0,
        duration: 0.45 + Math.random() * 0.35
      });
    }
  }

  function spawnPoisonCakeZone(u, v, radiusNorm) {
    game.groundZones.push({
      type: 'poison_cake',
      side: 'player',
      u,
      v,
      radiusNorm,
      ttl: 2.0
    });
  }

  function triggerScreenShake(duration = 0.28, intensity = 8) {
    game.shakeTimer = Math.max(game.shakeTimer, duration);
    game.shakeIntensity = Math.max(game.shakeIntensity, intensity);
  }

  function hasPlayerHeroId(heroId) {
    return Boolean(game && game.selectedHero && game.selectedHero.id === heroId);
  }

  function getEffectiveUpgradeCost(unit, nextUp) {
    let cost = nextUp.cost;
    // Ağır Komutan Durukan Kimyası: Piyadeler %15 daha ucuza yükseltilir
    if (unit.def.id === 'tower-piyade' && hasPlayerHeroId('hero-agir-komutan-durukan')) {
      cost = Math.round(cost * 0.85);
    }
    return cost;
  }

  /* =========================================================
     AKICI KAMERA (ZOOM & PAN + KENAR KİLİDİ)
     ========================================================= */
  function clampPan(px, py, z) {
    const minX = viewW * (1 - z);
    const minY = viewH * (1 - z);
    return {
      x: Math.max(minX, Math.min(0, px)),
      y: Math.max(minY, Math.min(0, py))
    };
  }

  function clampTargetCamera() {
    cam.targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.targetZoom));
    const clamped = clampPan(cam.targetPanX, cam.targetPanY, cam.targetZoom);
    cam.targetPanX = clamped.x;
    cam.targetPanY = clamped.y;
  }

  function resetCamera(instant = false) {
    cam.targetZoom = 1.0;
    cam.targetPanX = 0;
    cam.targetPanY = 0;
    if (instant) {
      cam.zoom = 1.0;
      cam.panX = 0;
      cam.panY = 0;
    }
  }

  function updateCameraSmooth(dt) {
    const k = 1 - Math.exp(-14 * dt);
    cam.zoom += (cam.targetZoom - cam.zoom) * k;
    cam.panX += (cam.targetPanX - cam.panX) * k;
    cam.panY += (cam.targetPanY - cam.panY) * k;

    if (Math.abs(cam.targetZoom - cam.zoom) < 0.0008) cam.zoom = cam.targetZoom;
    if (Math.abs(cam.targetPanX - cam.panX) < 0.15) cam.panX = cam.targetPanX;
    if (Math.abs(cam.targetPanY - cam.panY) < 0.15) cam.panY = cam.targetPanY;

    const clamped = clampPan(cam.panX, cam.panY, cam.zoom);
    cam.panX = clamped.x;
    cam.panY = clamped.y;
  }

  /* =========================================================
     ZOMBİ SPAWN, HASAR & ÖZEL ÖLÜM MEKANİKLERİ
     ========================================================= */
  function spawnZombie(zombieId, side, startWpIdx = 0, customPos = null, isWaveNatural = false) {
    const def = ZOMBIES_DATA().find((z) => z.id === zombieId) || ZOMBIES_DATA()[0];
    if (!def) return null;

    const waypoints = getActiveWaypoints(side);
    const startPt = customPos || waypoints[Math.min(startWpIdx, waypoints.length - 1)];

    const u = startPt.u + (Math.random() - 0.5) * 0.01;
    const v = startPt.v + (Math.random() - 0.5) * 0.012;

    // Tur ilerledikçe zombi canı dengeli şekilde güçlenir (+%3.6 / tur)
    const roundScale = 1 + Math.max(0, (game.round || 1) - 1) * 0.036;
    const scaledHp = Math.round(def.hp * roundScale);
    const scaledShield = def.shieldHp ? Math.round(def.shieldHp * roundScale) : 0;

    const zombie = {
      uid: ++game.uidCounter,
      id: def.id,
      def,
      side,
      isWaveNatural: Boolean(isWaveNatural),
      waypoints,
      wpIndex: Math.max(1, startWpIdx + 1),
      u,
      v,
      hp: scaledHp,
      displayHp: scaledHp,
      maxHp: scaledHp,
      shieldHp: scaledShield,
      maxShieldHp: scaledShield,
      isCamo: Boolean(def.isCamo),
      walkPhase: Math.random() * Math.PI * 2,
      hitFlashTimer: 0,
      lastRicochetAt: 0,
      baseSpeed: def.speed * 0.056,
      progress: startWpIdx,
      slowTimer: 0,
      slowFactor: 1,
      poisonTimer: 0,
      poisonRate: 0,
      burnTimer: 0,
      burnDps: 0,
      flameBurnTimer: 0,
      flameBurnSourceUnit: null,
      healPulseTimer: def.special && def.special.type === 'heal_pulse' ? (def.special.interval || 2.0) : 0,
      stunTimer: 0,
      hasteTimer: 0,
      hasteFactor: 1,
      dead: false
    };

    getImage(def.image);
    game.zombies.push(zombie);
    return zombie;
  }

  function knockbackZombie(z, amountNorm) {
    if (!z || z.dead || z.id === 'boss') return;
    const prevWp = z.waypoints[Math.max(0, z.wpIndex - 1)];
    if (!prevWp) return;
    const d = normDist(z.u, z.v, prevWp.u, prevWp.v);
    if (d > 0.004) {
      const ratio = Math.min(1, amountNorm / d);
      z.u += (prevWp.u - z.u) * ratio;
      z.v += (prevWp.v - z.v) * ratio;
    }
  }

  function damageZombie(z, amount, options = {}) {
    if (!z || z.dead || amount <= 0) return;
    const src = options.sourceUnit || null;
    // Maç öncesi seçilen Mermi Tipi (FMJ / AP / HP) hasar çarpanını oyuncu hasarına uygula
    const ammoMult = z.side === 'player' ? getAmmoDamageMultiplier(z) : 1.0;
    const finalAmount = amount * ammoMult;

    if (z.shieldHp > 0) {
      if (!options.armorPierce) {
        // Normal mermiler kalkandan seker!
        const now = performance.now();
        if (now - (z.lastRicochetAt || 0) > 260) {
          z.lastRicochetAt = now;
          spawnRingEffect(z.u, z.v, 0.022, '#93c5fd', 0.22);
          spawnFloatingText(z.u, z.v - 0.03, 'SEKTİ!', '#93c5fd');
        }
        return;
      }
      const shieldDmg = finalAmount * (1 + (options.shieldBonus || 0));
      const dealt = Math.min(z.shieldHp, shieldDmg);
      z.shieldHp = Math.max(0, z.shieldHp - shieldDmg);
      if (src) src.damageDealt = (src.damageDealt || 0) + dealt;
      if (!options.silentHit) {
        z.hitFlashTimer = 0.10;
        spawnHitSparks(z.u, z.v);
        playSfx('zombie_hit');
      }
      if (z.shieldHp <= 0) {
        if (!z.shieldBroken) {
          z.shieldBroken = true;
          const rageMult = z.def.shieldBreakSpeedMult || 1.4;
          z.baseSpeed *= rageMult;
        }
        spawnRingEffect(z.u, z.v, 0.052, '#f97316', 0.45);
        spawnFloatingText(z.u, z.v - 0.04, 'KALKAN KIRILDI! +%40 HIZ!', '#fb923c');
      }
      return;
    }

    const dealt = Math.min(z.hp, finalAmount);
    z.hp -= finalAmount;
    if (src) src.damageDealt = (src.damageDealt || 0) + dealt;
    if (!options.silentHit) {
      z.hitFlashTimer = 0.10; // 100ms net kırmızı hasar flashı!
      spawnHitSparks(z.u, z.v);
      playSfx('zombie_hit');
    }
    if (z.hp <= 0) {
      if (src) src.kills = (src.kills || 0) + 1;
      killZombie(z);
    }
  }

  function killZombie(z) {
    if (z.dead) return;
    z.dead = true;
    playSfx('zombie_die');
    if (z.side === 'player' && z.isWaveNatural) {
      game.waveClearedPlayer = Math.min(game.waveTotalPlayer || 1, (game.waveClearedPlayer || 0) + 1);
    }

    const bounty = Math.max(6, Math.round(z.def.cost * 0.25));
    if (z.side === 'player') {
      game.playerCash += bounty;
      game.zombiesDefeated += 1;
      if (hudCallbacks && hudCallbacks.onQuestProgress) {
        hudCallbacks.onQuestProgress('kill_zombies', 1);
      }
    } else {
      game.botCash += bounty;
    }

    if (z.def.special && z.def.special.type === 'speed_aura') {
      const rad = rangeToNorm(z.def.special.radius);
      spawnRingEffect(z.u, z.v, rad, '#22c55e', 0.45);
      game.zombies.forEach((other) => {
        if (!other.dead && other.side === z.side && normDist(other.u, other.v, z.u, z.v) <= rad) {
          other.hasteTimer = Math.max(other.hasteTimer, z.def.special.duration);
          other.hasteFactor = z.def.special.speedMultiplier;
        }
      });
    } else if (z.def.special && z.def.special.type === 'stun_blast') {
      // Bomba Zombisi: Büyük patlama + explosion.mp3 + yakındaki askerleri 2 sn sersemletir!
      const rad = rangeToNorm(z.def.special.radius || 3.8);
      if (z.side === 'player') playSfx('explosion');
      spawnRingEffect(z.u, z.v, rad, '#ef4444', 0.48);
      spawnRingEffect(z.u, z.v, rad * 0.65, '#facc15', 0.32);
      spawnSmokeBurst(z.u, z.v, '#f97316', 12, 0.06);
      triggerScreenShake(0.22, 6);
      game.units.forEach((u) => {
        if (u.side === z.side && normDist(u.u, u.v, z.u, z.v) <= rad) {
          u.stunTimer = Math.max(u.stunTimer || 0, z.def.special.stunDuration || 2.0);
          u.flameActive = false;
          spawnFloatingText(u.u, u.v - 0.05, 'SERSEMLEDİ!', '#facc15');
        }
      });
    } else if (z.def.special && z.def.special.type === 'spawn') {
      spawnRingEffect(z.u, z.v, 0.06, '#ef4444', 0.5);
      for (let i = 0; i < z.def.special.spawnCount; i += 1) {
        spawnZombie(z.def.special.spawnZombieId, z.side, Math.max(0, z.wpIndex - 1), {
          u: z.u + (i === 0 ? -0.01 : 0.01),
          v: z.v
        });
      }
    }
  }

  /* =========================================================
     BİRİM YERLEŞTİRME, YÜKSELTME & SATIŞ
     ========================================================= */
  function getUnitDisplayImage(u) {
    if (!u) return '';
    if (u.isHero) return (u.skin && u.skin.image) || u.def.image;
    if (u.def && u.def.id === 'tower-agir-sniper') {
      const lv = Math.max(1, Math.min(3, u.level || 1));
      const pose = u.heavyState || 'idle';
      const primary = `towers/agir_sniper_lv${lv}_${pose}.png`;
      const img = getImage(primary);
      if (img && img.complete && img.naturalWidth > 0) return primary;
      return `towers/agir_sniper_lv1_${pose}.png`;
    }
    if (u.def && u.def.id === 'tower-vss' && (u.vssAimTimer || 0) > 0) {
      const lv = Math.max(1, Math.min(3, u.level || 1));
      const aimPath = `towers/vss_lv${lv}_aim.png`;
      const aimImg = getImage(aimPath);
      if (aimImg && aimImg.complete && aimImg.naturalWidth > 0) return aimPath;
    }
    if (u.def && u.def.id === 'tower-pompali' && (u.shotgunAimTimer || 0) > 0) {
      const lv = Math.max(1, Math.min(3, u.level || 1));
      const aimPath = `towers/shotgun_lv${lv}_aim.png`;
      const aimImg = getImage(aimPath);
      if (aimImg && aimImg.complete && aimImg.naturalWidth > 0) return aimPath;
    }
    if (u.def && u.def.id === 'tower-piyade' && (u.piyadeAimTimer || 0) > 0) {
      const lv = Math.max(1, Math.min(3, u.level || 1));
      const aimPath = `towers/piyade_lv${lv}_aim.png`;
      const aimImg = getImage(aimPath);
      if (aimImg && aimImg.complete && aimImg.naturalWidth > 0) return aimPath;
    }
    if (u.def && u.def.id === 'tower-ozel-harekat-vsd' && (u.vsdAimTimer || 0) > 0) {
      const lv = Math.max(1, Math.min(3, u.level || 1));
      const aimPath = `towers/ozel_harekat_vsd_lv${lv}_aim.png`;
      const aimImg = getImage(aimPath);
      if (aimImg && aimImg.complete && aimImg.naturalWidth > 0) return aimPath;
    }
    if (u.def && u.def.id === 'tower-keskin' && (u.sniperAimTimer || 0) > 0) {
      const lv = Math.max(1, Math.min(3, u.level || 1));
      const aimPath = `towers/ghillie_sniper_lv${lv}_aim.webp`;
      const aimImg = getImage(aimPath);
      if (aimImg && aimImg.complete && aimImg.naturalWidth > 0) return aimPath;
    }
    return (u.computed && u.computed.image) || u.def.image;
  }

  function placeUnit(def, isHero, u, v, side) {
    const computed = isHero ? null : computeTowerStats(def, 1);
    // Teknoloji Uzmanı Dodi Kimyası: Radar kulelerinin menzili +%30 artar
    if (!isHero && side === 'player' && def.id === 'tower-radar' && hasPlayerHeroId('hero-teknoloji-uzmani-dodi')) {
      computed.range *= 1.3;
    }
    const skin = isHero && side === 'player' ? game.selectedHeroSkin || null : null;
    const imgPath = isHero ? (skin ? skin.image : def.image) : computed.image;
    getImage(imgPath);

    const unit = {
      uid: ++game.uidCounter,
      def,
      skin,
      isHero,
      side,
      u,
      v,
      level: 1,
      inMatchLevel: 1,
      inMatchXp: 0,
      totalSpent: def.cost,
      priority: 'first',
      computed,
      range: isHero ? getUnitRangeNorm(def, true) : computed.range,
      cooldown: 0,
      passiveTimer: isHero && def.ability && def.ability.kind === 'passive' ? 3 : 0,
      tempSpeedMult: 1,
      tempSpeedTimer: 0,
      stunTimer: 0,
      damageDealt: 0,
      kills: 0,
      facing: side === 'player' ? 1 : -1,
      overclockMult: 1.0,
      overclockGrace: 0,
      revolverShots: 0,
      reloadTimer: 0,
      heavyState: 'idle',
      heavyCycle: 18.0,
      aimTarget: null,
      vssAimTimer: 0,
      shotgunAimTimer: 0,
      piyadeAimTimer: 0,
      vsdAimTimer: 0,
      sniperAimTimer: 0,
      flameActive: false,
      flameAngle: 0,
      animTimer: 0,
      recoilDirU: 0,
      recoilDirV: 0
    };

    game.units.push(unit);

    if (isHero && side === 'player') {
      game.playerHeroUnit = unit;
      game.heroAbilityCd = 0;
    }

    spawnRingEffect(u, v, 0.042, isHero ? def.accentColor || '#f59e0b' : '#22c55e', 0.35);
    if (side === 'player') syncOnlineMyState();
    return unit;
  }

  function syncOnlineMyState() {
    if (!game || !game.isOnline || !window.OnlineRoom) return;
    const myUnits = game.units
      .filter((u) => u.side === 'player')
      .map((u) => ({
        id: u.def.id,
        skinId: u.skin ? u.skin.id : null,
        isHero: u.isHero,
        level: u.level,
        u: Number(u.u.toFixed(4)),
        v: Number(u.v.toFixed(4))
      }));
    window.OnlineRoom.syncMyState(game.playerHp, myUnits);
  }

  function applyOpponentUnitsSnapshot(remoteUnits) {
    if (!game || !game.isOnline) return;
    // Sağ taraftaki eski rakip kulelerini temizle ve güncellerini ayna simetrisiyle koy
    game.units = game.units.filter((u) => u.side === 'player');
    if (!Array.isArray(remoteUnits)) return;

    const allTowers = TOWERS_DATA();
    const allHeroes = HEROES_DATA();
    const allSkins = SKINS_DATA();

    remoteUnits.forEach((ru) => {
      const def = ru.isHero
        ? allHeroes.find((h) => h.id === ru.id)
        : allTowers.find((t) => t.id === ru.id);
      if (!def) return;
      const skin = ru.isHero && ru.skinId ? allSkins.find((s) => s.id === ru.skinId) || null : null;
      const computed = ru.isHero ? null : computeTowerStats(def, ru.level || 1);
      const imgPath = ru.isHero ? (skin ? skin.image : def.image) : computed.image;
      getImage(imgPath);
      game.units.push({
        uid: ++game.uidCounter,
        def,
        skin,
        isHero: Boolean(ru.isHero),
        side: 'bot',
        u: 1 - ru.u,
        v: ru.v,
        level: ru.level || 1,
        totalSpent: def.cost,
        priority: 'first',
        computed,
        range: ru.isHero ? getUnitRangeNorm(def, true) : computed.range,
        cooldown: 0,
        passiveTimer: 0,
        tempSpeedMult: 1,
        tempSpeedTimer: 0,
        animTimer: 0,
        recoilDirU: 0,
        recoilDirV: 0
      });
    });
  }

  function handleOpponentEvent(ev) {
    if (!game || game.over || !ev) return;
    if (ev.type === 'send_zombie' && ev.zombieId) {
      spawnZombie(ev.zombieId, 'player');
    } else if (ev.type === 'ability_durukan') {
      game.globalBuffs.playerSpeedPenalty = 0.25;
      game.globalBuffs.playerSpeedPenaltyTimer = 8;
      notify('⚠️ Rakip Durukan Savaş Narası attı! Asker hızın -%25 (8 sn).', 'warn');
    } else if (ev.type === 'ability_cekmen') {
      game.globalBuffs.playerEcoDebuffTimer = 25;
      notify('⚠️ Rakip Çekmen Eco Sabotajı yaptı! Eco gelirin %50 düştü (25 sn).', 'warn');
    } else if (ev.type === 'ability_mirik_dmg') {
      game.playerHp = Math.max(0, game.playerHp - 5);
      syncOnlineMyState();
      notify('⚠️ Rakip Pasta Mırık üssüne -5 Can hasarı verdi!', 'warn');
      checkGameOver();
    } else if (ev.type === 'mafia_drain') {
      const floor = ev.floor || 30;
      const amt = ev.amount || 5;
      if (game.playerHp > floor) {
        game.playerHp = Math.max(floor, game.playerHp - amt);
        syncOnlineMyState();
        spawnRingEffect(0.24, 0.5, 0.22, '#e11d48', 0.5);
        notify(`🎩 Rakip İtalyan Mafya (Don) tur sonu -${amt} Can kesti! (${floor} HP sınırı)`, 'warn');
      }
    } else if (ev.type === 'ability_dodi_slow') {
      const target = game.units.find((u) => u.side === 'player');
      if (target) {
        target.tempSpeedMult = 1 / 3.5;
        target.tempSpeedTimer = 8;
        notify(`⚠️ Rakip Dodi ${target.def.name} askerini 3.5× yavaşlattı (8 sn)!`, 'warn');
      }
    } else if (ev.type === 'zombie_boost') {
      game.boosts.playerSideZombieBoostTimer = 10;
      spawnRingEffect(0.24, 0.5, 0.28, '#ef4444', 0.6);
      notify('🔥 Rakip ZOMBİ BOOST bastı! Haritandaki zombiler +%35 hızlı!', 'warn');
    } else if (ev.type === 'emote' && ev.emoteId && EMOTES[ev.emoteId]) {
      if (!muteOpponentEmotes) {
        const em = EMOTES[ev.emoteId];
        showComicBubble(true, { image: em.image, speaker: 'RAKİP', text: '', emoteOnly: true });
      }
    } else if (ev.type === 'quick_taunt' && typeof ev.tauntIdx === 'number' && QUICK_TAUNTS[ev.tauntIdx]) {
      if (!muteOpponentEmotes) {
        showComicBubble(true, {
          image: 'ui/default_avatar.svg',
          speaker: (game.onlineMatch && game.onlineMatch.opponentUsername) || 'RAKİP',
          text: QUICK_TAUNTS[ev.tauntIdx],
          emoteOnly: false
        });
      }
    }
  }

  function grantHeroMatchXp(heroUnit, xpAmount) {
    if (!heroUnit || !heroUnit.isHero || (heroUnit.inMatchLevel || 1) >= MAX_HERO_MATCH_LEVEL) return;
    heroUnit.inMatchXp = (heroUnit.inMatchXp || 0) + xpAmount;
    let leveledUp = false;
    while ((heroUnit.inMatchLevel || 1) < MAX_HERO_MATCH_LEVEL) {
      const req = getHeroMatchXpReq(heroUnit.inMatchLevel || 1);
      if (heroUnit.inMatchXp >= req) {
        heroUnit.inMatchXp -= req;
        heroUnit.inMatchLevel = (heroUnit.inMatchLevel || 1) + 1;
        leveledUp = true;
      } else {
        break;
      }
    }
    if (leveledUp) {
      spawnUpgradeFlash(heroUnit.u, heroUnit.v);
      spawnFloatingText(heroUnit.u, heroUnit.v - 0.07, `LV.${heroUnit.inMatchLevel}!`, '#fbbf24');
      playSfx('upgrade');
      if (heroUnit.inMatchLevel % 5 === 0) {
        notify(`⭐ ${heroUnit.def.name} LV.${heroUnit.inMatchLevel} oldu! Güçlendi!`);
      }
      if (game.inspectedUnit === heroUnit) renderInspectorPanel();
    }
  }

  function buyHeroMatchLevel(heroUnit) {
    if (!heroUnit || !heroUnit.isHero || heroUnit.side !== 'player') return;
    const curLvl = heroUnit.inMatchLevel || 1;
    if (curLvl >= MAX_HERO_MATCH_LEVEL) return;
    const cost = getHeroMatchLevelCost(curLvl);
    if (game.playerCash < cost) {
      notify(`Seviye atlatmak için $${cost} gerekiyor!`, 'warn');
      return;
    }
    game.playerCash -= cost;
    heroUnit.totalSpent += cost;
    heroUnit.inMatchLevel = curLvl + 1;
    heroUnit.inMatchXp = 0;
    spawnUpgradeFlash(heroUnit.u, heroUnit.v);
    spawnFloatingText(heroUnit.u, heroUnit.v - 0.07, `LV.${heroUnit.inMatchLevel}!`, '#fbbf24');
    playSfx('upgrade');
    if (heroUnit.inMatchLevel % 5 === 0) {
      notify(`⭐ ${heroUnit.def.name} LV.${heroUnit.inMatchLevel} oldu! Yeni kozmetik evrim açıldı!`);
    }
    renderInspectorPanel();
    updateHud();
  }

  function upgradeUnit(unit) {
    if (!unit || unit.isHero || unit.side !== 'player') return;
    const nextUp = (unit.def.upgrades || []).find((up) => up.level === unit.level + 1);
    if (!nextUp) return;

    const effectiveCost = getEffectiveUpgradeCost(unit, nextUp);
    if (game.playerCash < effectiveCost) {
      notify(`Yükseltme için $${effectiveCost} gerekiyor!`, 'warn');
      return;
    }

    game.playerCash -= effectiveCost;
    unit.level = nextUp.level;
    unit.totalSpent += effectiveCost;
    unit.computed = computeTowerStats(unit.def, unit.level);
    if (unit.def.id === 'tower-radar' && hasPlayerHeroId('hero-teknoloji-uzmani-dodi')) {
      unit.computed.range *= 1.3;
    }
    unit.range = unit.computed.range;
    getImage(unit.computed.image);

    spawnUpgradeFlash(unit.u, unit.v);
    playSfx('upgrade');
    // İtalyan Mafya (Don): Lv2'de yanına 2 Tommy Gun koruması çağırır; Lv3'te korumaları güçlendirir
    if (unit.def.id === 'tower-mafia') {
      if (unit.level === 2) {
        const offsets = [
          { du: -0.032, dv: 0.012 },
          { du: 0.032, dv: 0.012 }
        ];
        offsets.forEach((off) => {
          const gu = Math.max(0.03, Math.min(0.46, unit.u + off.du));
          const gv = Math.max(0.07, Math.min(0.93, unit.v + off.dv));
          game.summons.push({
            type: 'mafia_guard',
            ownerUid: unit.uid,
            owner: unit,
            side: unit.side,
            u: gu,
            v: gv,
            range: rangeToNorm(6.2),
            damage: 4,
            attackSpeed: 0.34,
            cooldown: 0,
            ttl: 999999
          });
          spawnRingEffect(gu, gv, 0.03, '#e11d48', 0.35);
        });
      } else if (unit.level === 3) {
        game.summons.forEach((s) => {
          if (s.type === 'mafia_guard' && s.ownerUid === unit.uid) {
            s.damage = 6;
          }
        });
      }
    }
    if (hudCallbacks && hudCallbacks.onQuestProgress) {
      hudCallbacks.onQuestProgress('upgrade_towers', 1);
    }
    notify(`${unit.def.name} → Lv${unit.level} ${nextUp.name} yükseltildi!`);
    syncOnlineMyState();
    renderInspectorPanel();
    updateHud();
  }

  function sellUnit(unit) {
    if (!unit || unit.side !== 'player') return;
    const refund = Math.round(unit.totalSpent * 0.7);
    game.playerCash += refund;

    if (unit.damageDealt > 0) {
      game.soldUnitRecords.push({
        name: unit.isHero && unit.skin ? unit.skin.name : unit.def.name,
        image: getUnitDisplayImage(unit),
        damageDealt: unit.damageDealt,
        kills: unit.kills || 0
      });
    }

    const idx = game.units.indexOf(unit);
    if (idx !== -1) game.units.splice(idx, 1);

    // Satılan kuleye bağlı kalıcı korumaları (Mafya Tommy Gun korumaları) temizle
    for (let si = game.summons.length - 1; si >= 0; si -= 1) {
      if (game.summons[si].ownerUid === unit.uid) {
        game.summons.splice(si, 1);
      }
    }

    if (unit.isHero && game.playerHeroUnit === unit) {
      game.playerHeroUnit = null;
      game.heroAbilityCd = 0;
    }
    if (game.inspectedUnit === unit) {
      selectUnitForInspection(null);
    }

    spawnRingEffect(unit.u, unit.v, 0.04, '#ef4444', 0.3);
    playSfx('buy_sell');
    syncOnlineMyState();
    notify(`${unit.def.name} satıldı (+$${refund} iade).`);
    updateHud();
  }

  function selectUnitForInspection(unit) {
    game.inspectedUnit = unit;
    renderInspectorPanel();
  }

  function renderInspectorPanel() {
    if (!hud.inspectorPanel || !game) return;
    const u = game.inspectedUnit;
    if (!u) {
      hud.inspectorPanel.hidden = true;
      return;
    }

    const imgPath = getUnitDisplayImage(u);
    const heroMatchLvl = u.inMatchLevel || 1;
    const tierText = u.isHero
      ? `KOMUTAN • MAÇ LV.${heroMatchLvl}/${MAX_HERO_MATCH_LEVEL}`
      : `Kademe ${u.level} / 3 • ${u.computed.tierName}`;
    const refund = Math.round(u.totalSpent * 0.7);
    const nextUp = u.isHero ? null : (u.def.upgrades || []).find((up) => up.level === u.level + 1);
    const effectiveCost = nextUp ? getEffectiveUpgradeCost(u, nextUp) : 0;
    const canAfford = nextUp ? game.playerCash >= effectiveCost : false;

    let upgradeSectionHtml = '';
    if (u.isHero) {
      if (heroMatchLvl >= MAX_HERO_MATCH_LEVEL) {
        upgradeSectionHtml = `<div class="inspector-max-badge">★ ELİT KOMUTAN (LV.${MAX_HERO_MATCH_LEVEL} MAKS) ★</div>`;
      } else {
        const reqXp = getHeroMatchXpReq(heroMatchLvl);
        const xpPct = Math.min(100, Math.round(((u.inMatchXp || 0) / reqXp) * 100));
        const lvlCost = getHeroMatchLevelCost(heroMatchLvl);
        const canBuyLvl = game.playerCash >= lvlCost;
        upgradeSectionHtml = `
          <div class="inspector-upgrade-box">
            <div class="inspector-upgrade-head">
              <span class="inspector-upgrade-name">Sonraki: LV.${heroMatchLvl + 1}</span>
              <span class="zombie-cost-tag">${Math.floor(u.inMatchXp || 0)}/${reqXp} XP</span>
            </div>
            <div class="hero-card-prog-track" style="margin:4px 0 8px">
              <div class="hero-card-prog-fill" style="width:${xpPct}%"></div>
            </div>
            <button type="button" class="btn-upgrade-tower" data-action="hero-levelup" ${canBuyLvl ? '' : 'disabled'}>
              ANINDA SEVİYE ATLAT ($${lvlCost})
            </button>
          </div>
        `;
      }
    } else if (nextUp) {
      upgradeSectionHtml = `
        <div class="inspector-upgrade-box">
          <div class="inspector-upgrade-head">
            <span class="inspector-upgrade-name">Lv${nextUp.level}: ${nextUp.name}</span>
            <span class="zombie-cost-tag">$${effectiveCost}</span>
          </div>
          <p class="inspector-upgrade-desc">${nextUp.description}</p>
          <button type="button" class="btn-upgrade-tower" data-action="upgrade" ${canAfford ? '' : 'disabled'}>
            YÜKSELT ($${effectiveCost})
          </button>
        </div>
      `;
    } else {
      upgradeSectionHtml = `<div class="inspector-max-badge">★ MAKSİMUM SEVİYE (LV 3) ★</div>`;
    }

    // Detaylı Canlı İstatistikler & Özellikler (Hasar, Saldırı Hızı, Menzil, Özel Yetenekler)
    let statDmgText = 'Yok';
    let statSpdText = 'Yok';
    let statRangeText = `${(u.range / 0.021).toFixed(1)}`;
    const traitBadges = [];

    if (u.isHero) {
      const ba = u.def.basicAttack || {};
      const heroLvlMult = (1 + (game.heroLevel - 1) * 0.1) * (1 + (heroMatchLvl - 1) * 0.08);
      if (ba.damage) {
        const effDmg = Math.round(ba.damage * heroLvlMult);
        statDmgText = ba.projectiles ? `${ba.projectiles}×${effDmg}` : String(effDmg);
      }
      if (ba.attackSpeed) {
        const heroSpdMult = 1 + (heroMatchLvl - 1) * 0.035;
        statSpdText = `${(ba.attackSpeed / heroSpdMult).toFixed(2)} sn`;
      }
      const heroRangeMult = 1 + (heroMatchLvl - 1) * 0.018;
      statRangeText = `${((u.range * heroRangeMult) / 0.021).toFixed(1)}`;
      traitBadges.push('👁️ Kamuflaj Görür');
      if (ba.armorPierce) traitBadges.push('🛡️ Zırh/Kalkan Delici');
      if (ba.slowPercent) traitBadges.push(`❄️ %${ba.slowPercent} Yavaşlatma`);
      if (ba.poisonDuration) traitBadges.push(`☠️ Zehir (${ba.poisonDuration}s)`);
      if (u.def.ability) {
        const abKind = u.def.ability.kind === 'passive' ? 'Pasif' : 'Aktif';
        traitBadges.push(`⚡ ${abKind}: ${u.def.ability.name}`);
      }
      if (u.def.chemistry) traitBadges.push(`🧬 Kimya: ${u.def.chemistry.title}`);
    } else if (u.computed) {
      const c = u.computed;
      if (c.isFlamethrower) {
        statDmgText = '1/sn + %5 Yanma';
        statSpdText = 'Kesintisiz';
        traitBadges.push('🔥 %5/sn Yanma (Boss %2)');
        traitBadges.push('🛡️ Kalkan Eritir');
      } else if (c.buffAura && !c.damage) {
        statDmgText = 'Destek';
        statSpdText = 'Pasif Aura';
        if (c.buffAura.attackSpeedBonus) traitBadges.push(`⚡ +%${Math.round(c.buffAura.attackSpeedBonus * 100)} Hız`);
        if (c.buffAura.rangeBonus) traitBadges.push(`🎯 +%${Math.round(c.buffAura.rangeBonus * 100)} Menzil`);
        if (c.buffAura.damageBonus) traitBadges.push(`💥 +%${Math.round(c.buffAura.damageBonus * 100)} Hasar`);
        if (c.buffAura.roundCashBonus) traitBadges.push(`💵 +$${c.buffAura.roundCashBonus}/Tur`);
      } else {
        statDmgText =
          c.burstCount > 1
            ? `${c.burstCount}×${Math.round(c.damage)}`
            : c.salvo > 1
              ? `${c.salvo}×${Math.round(c.damage)}`
              : String(Math.round(c.damage));
        statSpdText = c.attackSpeed > 0 ? `${c.attackSpeed.toFixed(2)} sn` : 'Yok';
      }
      if (c.camoDetect || (c.buffAura && c.buffAura.grantsCamo)) traitBadges.push('👁️ Kamuflaj Görür');
      if (c.armorPierce) traitBadges.push('🛡️ Zırh/Kalkan Delici');
      if (c.aoeRadius > 0) traitBadges.push('💥 Alan Hasarı');
      if (c.pierce > 1) traitBadges.push(`🎯 ${c.pierce}× Delme`);
      if (c.burstCount > 1) traitBadges.push(`🔫 ${c.burstCount}'lü Burst`);
      if (c.salvo > 1) traitBadges.push(`🚀 ${c.salvo}'lü Salvo`);
      if (c.burnDuration > 0) traitBadges.push(`🔥 Yanma (${c.burnDps}/sn)`);
      if (c.knockback > 0) traitBadges.push('💨 Geri İtme');
      if (c.stunDuration > 0) traitBadges.push(`⚡ Sersemletme (${c.stunDuration}s)`);
      if (c.armoredBonus > 0) traitBadges.push(`🛡️ Zırhlıya +%${Math.round(c.armoredBonus * 100)}`);
      if (c.bossBonus > 0) traitBadges.push(`☠️ Boss'a +%${Math.round(c.bossBonus * 100)}`);
    }

    const statsBlockHtml = `
      <div class="inspector-stats-grid">
        <div class="inspector-stat-cell">
          <span>HASAR</span>
          <strong>${statDmgText}</strong>
        </div>
        <div class="inspector-stat-cell">
          <span>ATIŞ HIZI</span>
          <strong>${statSpdText}</strong>
        </div>
        <div class="inspector-stat-cell">
          <span>MENZİL</span>
          <strong>${statRangeText}</strong>
        </div>
      </div>
      ${
        traitBadges.length
          ? `<div class="inspector-traits-list">${traitBadges.map((t) => `<span class="inspector-trait-chip">${t}</span>`).join('')}</div>`
          : ''
      }
    `;

    hud.inspectorPanel.innerHTML = `
      <div class="inspector-header">
        <img class="inspector-thumb" src="${encodeURI(imgPath)}" alt="${u.def.name}">
        <div class="inspector-title-wrap">
          <div class="inspector-name">${u.def.name}</div>
          <span class="inspector-tier-badge">${tierText}</span>
        </div>
        <button type="button" class="inspector-close-btn" data-action="close" aria-label="Kapat">✕</button>
      </div>

      <div class="inspector-damage-pill">
        <span>💥 Toplam Hasar</span>
        <strong id="inspector-damage-val">${Math.round(u.damageDealt || 0).toLocaleString('tr-TR')}</strong>
      </div>

      ${statsBlockHtml}

      <div>
        <span class="inspector-section-label">HEDEF ÖNCELİĞİ</span>
        <div class="priority-group">
          <button type="button" class="priority-btn ${u.priority === 'first' ? 'priority-btn--active' : ''}" data-priority="first">İlk</button>
          <button type="button" class="priority-btn ${u.priority === 'last' ? 'priority-btn--active' : ''}" data-priority="last">Son</button>
          <button type="button" class="priority-btn ${u.priority === 'strong' ? 'priority-btn--active' : ''}" data-priority="strong">En Güçlü</button>
          <button type="button" class="priority-btn ${u.priority === 'close' ? 'priority-btn--active' : ''}" data-priority="close">En Yakın</button>
        </div>
      </div>

      ${upgradeSectionHtml}

      <button type="button" class="btn-sell-tower" data-action="sell">
        SAT (+$${refund} • %70 İade)
      </button>
    `;

    hud.inspectorPanel.hidden = false;
  }

  /* =========================================================
     ÇAĞRILAN BİRİMLER (TARET, TERS ASKER, DÖNER DÜKKANI)
     ========================================================= */
  function spawnTurret(owner) {
    const angle = Math.random() * Math.PI * 2;
    const tu = Math.max(0.04, Math.min(0.43, owner.u + Math.cos(angle) * 0.036));
    const tv = Math.max(0.08, Math.min(0.92, owner.v + Math.sin(angle) * 0.055));

    game.summons.push({
      type: 'turret',
      side: owner.side,
      u: tu,
      v: tv,
      range: rangeToNorm(6.8),
      damage: owner.def.ability.turretDamage || 10,
      attackSpeed: owner.def.ability.turretAttackSpeed || 0.45,
      cooldown: 0,
      ttl: owner.def.ability.turretDuration || 30
    });
    spawnRingEffect(tu, tv, 0.034, '#fb923c', 0.3);
  }

  function spawnReverseSoldiers(owner) {
    const waypoints = getActiveWaypoints(owner.side).slice().reverse();
    for (let i = 0; i < (owner.def.ability.summonCount || 2); i += 1) {
      const start = waypoints[0];
      game.summons.push({
        type: 'marcher',
        side: owner.side,
        waypoints,
        wpIndex: 1,
        u: start.u + (i === 0 ? -0.008 : 0.008),
        v: start.v,
        speed: 0.095,
        range: rangeToNorm(4.2),
        damage: owner.def.ability.summonDamage || 12,
        attackSpeed: owner.def.ability.summonAttackSpeed || 0.5,
        cooldown: 0,
        ttl: owner.def.ability.summonLifetime || 8
      });
    }
  }

  function spawnDonerShop(u, v) {
    game.summons.push({
      type: 'doner_shop',
      side: 'player',
      u,
      v,
      incomePerSec: 50,
      incomeAcc: 0,
      ttl: 90
    });
    spawnRingEffect(u, v, 0.055, '#84cc16', 0.5);
  }

  /* =========================================================
     KAHRAMAN YETENEKLERİ
     ========================================================= */
  function activateHeroAbility(choiceKey = null, targetArg = null) {
    const heroUnit = game.playerHeroUnit;
    if (!heroUnit || game.over) return;
    const hero = heroUnit.def;
    const ab = hero.ability;
    if (!ab || ab.kind !== 'active' || game.heroAbilityCd > 0) return;

    if (ab.choice && !choiceKey) {
      openAbilityChoicePopup(hero);
      return;
    }

    if (ab.targetType === 'single_zombie' && !targetArg) {
      game.targetingMode = 'bazrcan_snipe';
      game.selectedCard = null;
      if (canvas) canvas.style.cursor = 'crosshair';
      setHint('TEK MERMİ İNFAZ: Nişangahı zombinin üstüne getirip tıkla! (İptal: ESC / Sağ Tık)');
      return;
    }

    if (ab.targetType === 'map_point' && !targetArg) {
      game.targetingMode = 'samet_doner';
      game.selectedCard = null;
      if (canvas) canvas.style.cursor = 'crosshair';
      setHint('DÖNER DÜKKANI: Sol cephede yeşil çimenliğe tıkla! (İptal: ESC / Sağ Tık)');
      return;
    }

    if (ab.targetType === 'any_point' && !targetArg) {
      game.targetingMode = 'electric_trap';
      game.selectedCard = null;
      if (canvas) canvas.style.cursor = 'crosshair';
      setHint('⚡ ELEKTRİK TUZAĞI: Sol cephede yol üstüne veya istediğin noktaya tıkla! (İptal: ESC / Sağ Tık)');
      return;
    }

    if (hero.id === 'hero-agir-komutan-durukan') {
      playSfx('durukan_shout');
      playSfx('ability_buff');
      game.globalBuffs.playerSpeedBonus = 0.25;
      game.globalBuffs.playerSpeedTimer = ab.duration;
      game.globalBuffs.botSpeedPenalty = 0.25;
      game.globalBuffs.botSpeedPenaltyTimer = ab.duration;
      if (game.isOnline && window.OnlineRoom) window.OnlineRoom.sendEvent({ type: 'ability_durukan' });
      // Arka arkaya 3 kalın altın-kırmızı ses dalgası halkası + ekran sarsıntısı
      triggerScreenShake(0.28, 7);
      spawnRingEffect(heroUnit.u, heroUnit.v, 0.24, '#fbbf24', 0.72);
      spawnRingEffect(heroUnit.u, heroUnit.v, 0.18, '#ef4444', 0.56);
      spawnRingEffect(heroUnit.u, heroUnit.v, 0.12, '#f59e0b', 0.40);
      notify('Savaş Narası! Dostlara +%25 hız, rakibe -%25 hız (8 sn).');
    } else if (hero.id === 'hero-arhan-hoca') {
      playSfx('arhan_protein');
      // Devasa (4.5x) yumruk (punch_effect.png) yukarıdan haritanın ortasına iner ve yere çarpar!
      spawnGiantSlam(0.24, 0.50, PUNCH_EFFECT_PATH, 240, () => {
        triggerScreenShake(0.42, 14);
        spawnRingEffect(0.24, 0.50, 0.28, '#38bdf8', 0.65);
        spawnRingEffect(0.24, 0.50, 0.18, '#ffffff', 0.45);
        spawnSmokeBurst(0.24, 0.48, '#e0f2fe', 16, 0.10);
        spawnSmokeBurst(0.24, 0.52, '#38bdf8', 14, 0.11);
        game.zombies.forEach((z) => {
          if (!z.dead && z.side === 'player') {
            damageZombie(z, Math.max(1, z.hp * ab.currentHpPercentDamage), { sourceUnit: heroUnit, armorPierce: true });
          }
        });
      });
      notify('Protein Tozu Kutusu! Devasa yumruk iniyor — tüm zombilerin canı %30 azaldı!');
    } else if (hero.id === 'hero-bazrcan' && targetArg) {
      playSfx('bazrcan_snipe');
      // Harita dışından keskin nişancı lazeri (Hitman / Kırmızı Halı Bazrcan: kalın altın-kırmızı suikast lazeri!)
      const isHitman = Boolean(
        heroUnit.skin && (heroUnit.skin.id === 'skin-bazrcan-hitman' || heroUnit.skin.id === 'skin-bazrcan-kirmizi-hali')
      );
      const offOriginU = targetArg.u < 0.25 ? -0.05 : 1.05;
      const offOriginV = -0.06;
      spawnOffmapLaser(offOriginU, offOriginV, targetArg.u, targetArg.v, isHitman ? '#f59e0b' : '#ef4444', isHitman ? 0.46 : 0.38, isHitman);
      spawnRingEffect(targetArg.u, targetArg.v, isHitman ? 0.082 : 0.068, isHitman ? '#fbbf24' : '#ef4444', 0.48);
      spawnSmokeBurst(targetArg.u, targetArg.v, '#ef4444', 12, 0.055);
      if (isHitman) {
        spawnSmokeBurst(targetArg.u, targetArg.v, '#fbbf24', 14, 0.07);
      }
      triggerScreenShake(isHitman ? 0.42 : 0.35, isHitman ? 13 : 11);
      heroUnit.damageDealt = (heroUnit.damageDealt || 0) + targetArg.hp + (targetArg.shieldHp || 0);
      heroUnit.kills = (heroUnit.kills || 0) + 1;
      killZombie(targetArg);
      notify(isHitman ? '🎯 Hitman Suikast Lazeri! Hedef anında yok edildi!' : 'Harita Dışı Nişancı Desteği! Hedef tek lazerle yok edildi!');
    } else if (hero.id === 'hero-kumarbaz-cekmen') {
      playSfx('ability_buff');
      game.globalBuffs.botEcoDebuffTimer = ab.duration;
      if (game.isOnline && window.OnlineRoom) window.OnlineRoom.sendEvent({ type: 'ability_cekmen' });
      // 10 adet poker_card.png yelpaze gibi dönerek fırlar (Kasa Arkası Çekmen: casino_chips.png fişleriyle!)
      const isCasinoSkin = Boolean(heroUnit.skin && heroUnit.skin.id === 'skin-cekmen-kasa-arkasi');
      for (let k = 0; k < 10; k += 1) {
        const ang = (Math.PI * 2 * k) / 10;
        const destU = heroUnit.u + Math.cos(ang) * 0.22;
        const destV = heroUnit.v + Math.sin(ang) * 0.26;
        const projImg = isCasinoSkin && k % 2 === 1 ? CASINO_CHIPS_PATH : POKER_CARD_PATH;
        spawnSpinningSpriteProjectile(heroUnit.u, heroUnit.v, destU, destV, projImg, 32, 26, 0.55);
      }
      spawnSmokeBurst(heroUnit.u, heroUnit.v, '#facc15', 14, 0.07);
      spawnRingEffect(0.75, 0.5, 0.22, '#a855f7', 0.6);
      notify('Eco Sabotajı! Rakibin Eco geliri 25 sn %50 düştü.');
    } else if (hero.id === 'hero-pasta-mirik') {
      if (choiceKey === 'heal') {
        playSfx('ability_buff');
        game.playerHp += ab.healSelf;
        syncOnlineMyState();
        spawnHeroPopVfx(heroUnit.u, heroUnit.v - 0.04, TOXIC_CAKE_PATH, 84, 0.65);
        spawnSmokeBurst(heroUnit.u, heroUnit.v, '#22c55e', 10, 0.05);
        notify('+5 Üs Canı kazandın!');
      } else if (choiceKey === 'damage') {
        if (game.botHp < 75) {
          notify('Rakibin canı %50\'nin altında, hasar seçeneği kullanılamaz!', 'warn');
          return;
        }
        playSfx('explosion');
        // Rakip yoluna devasa toxic_cake.png düşer + yeşil zehir sıçraması + hafif ekran sarsıntısı
        spawnGiantSlam(0.76, 0.52, TOXIC_CAKE_PATH, 165, () => {
          triggerScreenShake(0.24, 6);
          spawnRingEffect(0.76, 0.52, 0.14, '#22c55e', 0.55);
          spawnSmokeBurst(0.76, 0.52, '#84cc16', 14, 0.08);
        });
        if (game.isOnline && window.OnlineRoom) {
          window.OnlineRoom.sendEvent({ type: 'ability_mirik_dmg' });
        } else {
          game.botHp = Math.max(0, game.botHp - ab.damageEnemy);
          checkGameOver();
        }
        notify('Rakip üsse devasa Zehirli Pasta düştü (-5 Can)!');
      }
    } else if (hero.id === 'hero-teknoloji-uzmani-dodi') {
      if (choiceKey === 'buff_ally') {
        playSfx('ability_buff');
        const allies = game.units.filter((u) => u.side === 'player' && !u.isHero);
        const target = allies[0] || heroUnit;
        target.tempSpeedMult = ab.allyAttackSpeedMultiplier;
        target.tempSpeedTimer = ab.allyDuration;
        // Neon yeşil hologram tarama halkası + white_glue.png sıçrama efekti
        spawnHoloScan(target.u, target.v, '#22c55e', 0.7);
        spawnHeroPopVfx(target.u, target.v - 0.03, WHITE_GLUE_PATH, 68, 0.55);
        spawnSmokeBurst(target.u, target.v, '#f8fafc', 10, 0.05);
        notify(`${target.def.name} 10 sn boyunca 3.5× saldırı hızı kazandı!`);
      } else if (choiceKey === 'debuff_enemy') {
        const enemies = game.units.filter((u) => u.side === 'bot');
        if (enemies.length === 0) {
          notify('Rakip haritada henüz asker yok!', 'warn');
          return;
        }
        playSfx('ability_buff');
        const target = enemies[0];
        target.tempSpeedMult = 1 / ab.enemySlowMultiplier;
        target.tempSpeedTimer = ab.enemyDuration;
        if (game.isOnline && window.OnlineRoom) window.OnlineRoom.sendEvent({ type: 'ability_dodi_slow' });
        spawnHoloScan(target.u, target.v, '#ef4444', 0.7);
        spawnHeroPopVfx(target.u, target.v - 0.03, WHITE_GLUE_PATH, 68, 0.55);
        spawnSmokeBurst(target.u, target.v, '#f8fafc', 10, 0.05);
        notify(`Rakip ${target.def.name} 8 sn boyunca 3.5× yavaşlatıldı!`);
      }
    } else if (hero.id === 'hero-yiyen-samet' && targetArg) {
      playSfx('samet_shop');
      spawnDonerShop(targetArg.u, targetArg.v);
      // Döner Dükkanı açılırken dönen parlak doner.png efekti + altın hız dalgası
      for (let k = 0; k < 6; k += 1) {
        const ang = (Math.PI * 2 * k) / 6;
        spawnSpinningSpriteProjectile(
          targetArg.u,
          targetArg.v,
          targetArg.u + Math.cos(ang) * 0.14,
          targetArg.v + Math.sin(ang) * 0.18,
          DONER_PATH,
          36,
          18,
          0.55
        );
      }
      spawnRingEffect(0.24, 0.5, 0.28, '#fbbf24', 0.65);
      notify('Döner Dükkanı kuruldu! 90 sn boyunca +$50/sn ve tüm askerlere +%20 hız.');
    } else if (hero.id === 'hero-korucu-canikli') {
      // Korucu Canikli: 10 saniyelik Saldırı Helikopteri Desteği!
      game.summons.push({
        type: 'helicopter',
        side: 'player',
        owner: heroUnit,
        u: -0.14,
        v: 0.16,
        facing: 1,
        patrolPhase: 0,
        fireCd: 0,
        ttl: ab.duration || 10,
        exiting: false,
        exitTimer: 1.5
      });
      if (AUDIO() && typeof AUDIO().startHelicopterLoop === 'function') {
        AUDIO().startHelicopterLoop();
      }
      triggerScreenShake(0.2, 5);
      notify('🚁 Helikopter Desteği cepheye girdi! 10 sn boyunca zombileri tarıyor!');
    } else if (hero.id === 'hero-ustun-yasam-formu' && targetArg) {
      // Üstün Yaşam Formu: 8 saniye aktif kalan Elektrik Tuzağı!
      playSfx('ability_buff');
      game.groundZones.push({
        type: 'electric_trap',
        side: 'player',
        owner: heroUnit,
        u: targetArg.u,
        v: targetArg.v,
        radiusNorm: 0.054,
        ttl: ab.duration || 8.0,
        bossShockCds: {}
      });
      spawnRingEffect(targetArg.u, targetArg.v, 0.068, '#38bdf8', 0.48);
      spawnRingEffect(targetArg.u, targetArg.v, 0.045, '#facc15', 0.35);
      notify('⚡ Elektrik Tuzağı kuruldu! 8 sn boyunca temas eden zombileri anında yok eder!');
    } else if (hero.id === 'hero-ayibogan-firat') {
      // Ayıboğan Fırat: 6 saniye süren Mermi Yağmuru — haritadaki TÜM zombilere toplam %70 hasar!
      playSfx('shoot_vss');
      triggerScreenShake(0.32, 8);
      game.bulletRain = {
        active: true,
        timer: ab.duration || 6.0,
        duration: ab.duration || 6.0,
        totalPct: ab.totalMaxHpPercent || 0.70,
        tickInterval: 0.25,
        tickAcc: 0,
        visualAcc: 0,
        owner: heroUnit
      };
      spawnRingEffect(0.24, 0.50, 0.28, '#10b981', 0.65);
      notify('🌧️ MERMİ YAĞMURU! 6 sn boyunca haritadaki tüm zombilere toplam %70 9x39 hasarı!');
    }

    // Kahraman seviyesine + Maç içi seviyesine (her 5 seviyede -1.5s) göre CD indirimi
    const matchCdBonus = Math.floor((heroUnit.inMatchLevel || 1) / 5) * 1.5;
    game.heroAbilityCd = Math.max(5, ab.cooldown - (game.heroLevel - 1) - matchCdBonus);
    game.targetingMode = null;
    if (canvas) canvas.style.cursor = 'default';
    closeAbilityChoicePopup();
    setHint('');
    updateHud();
  }

  function openAbilityChoicePopup(hero) {
    if (!hud.choicePopup) return;
    if (hero.id === 'hero-pasta-mirik') {
      const canDamageBot = game.botHp >= 75;
      hud.choicePopup.innerHTML = `
        <button type="button" class="ability-choice-btn" data-ab-choice="heal">💚 Kendine +5 Can Al</button>
        <button type="button" class="ability-choice-btn" data-ab-choice="damage" ${canDamageBot ? '' : 'disabled'}>
          ☠️ Rakibe -5 Can Ver ${canDamageBot ? '' : '(Can < %50)'}
        </button>
      `;
    } else if (hero.id === 'hero-teknoloji-uzmani-dodi') {
      hud.choicePopup.innerHTML = `
        <button type="button" class="ability-choice-btn" data-ab-choice="buff_ally">⚡ Dost Askere 3.5× Hız (10 sn)</button>
        <button type="button" class="ability-choice-btn" data-ab-choice="debuff_enemy">🧊 Rakip Askeri 3.5× Yavaşlat (8 sn)</button>
      `;
    }
    hud.choicePopup.hidden = false;
  }

  function closeAbilityChoicePopup() {
    if (hud.choicePopup) hud.choicePopup.hidden = true;
  }

  function notify(msg, variant = 'success') {
    if (hudCallbacks && hudCallbacks.onToast) hudCallbacks.onToast(msg, variant);
  }

  function setHint(text) {
    if (!hud.hintBanner) return;
    if (!text) {
      hud.hintBanner.hidden = true;
      hud.hintBanner.textContent = '';
    } else {
      hud.hintBanner.textContent = text;
      hud.hintBanner.hidden = false;
    }
  }

  /* =========================================================
     DALGALAR, BOT AI & SAVAŞ DÖNGÜSÜ
     ========================================================= */
  function queueNaturalWave(roundNum) {
    // Bloons TD tarzı aralıklı, tempolu ve kademeli tur dalgaları
    const wave = [];
    if (roundNum <= 3) {
      // İlk 3 tur: sadece normal yürüyen zombiler tek tek / küçük gruplar halinde
      const count = 4 + roundNum * 2; // Tur 1: 6, Tur 2: 8, Tur 3: 10
      for (let i = 0; i < count; i += 1) wave.push('walker');
    } else if (roundNum <= 5) {
      // Tur 4-5: Hızlı Koşucular oyuna girer
      const walkers = 6 + roundNum;
      const sprinters = 2 + (roundNum - 3) * 2;
      for (let i = 0; i < walkers; i += 1) wave.push('walker');
      for (let i = 0; i < sprinters; i += 1) wave.push('sprinter');
    } else if (roundNum <= 7) {
      // Tur 6-7: Kamuflajlı Zombiler (ve Tur 7'den itibaren Doktor Zombi!)
      for (let i = 0; i < 8; i += 1) wave.push('walker');
      for (let i = 0; i < 4; i += 1) wave.push('sprinter');
      for (let i = 0; i < 3 + (roundNum - 6) * 2; i += 1) wave.push('camo');
      if (roundNum >= 7) {
        for (let i = 0; i < 2; i += 1) wave.push('medic');
      }
    } else if (roundNum <= 9) {
      // Tur 8-9: Kalkanlı & Zırhlı (ve Tur 9'dan itibaren Bomba Zombisi!)
      for (let i = 0; i < 6; i += 1) wave.push('sprinter');
      for (let i = 0; i < 4; i += 1) wave.push('camo');
      for (let i = 0; i < 2; i += 1) wave.push('medic');
      for (let i = 0; i < 2 + (roundNum - 8) * 2; i += 1) wave.push('shield');
      for (let i = 0; i < 3; i += 1) wave.push('armored');
      if (roundNum >= 9) {
        for (let i = 0; i < 2; i += 1) wave.push('bomber');
      }
    } else {
      // Tur 10+: Tüm türler + Tur 15 & Tur 20'de DEV BOSS ZOMBİ!
      for (let i = 0; i < 6; i += 1) wave.push('sprinter');
      for (let i = 0; i < 4; i += 1) wave.push('camo');
      for (let i = 0; i < 3; i += 1) wave.push('medic');
      for (let i = 0; i < Math.min(5, 2 + Math.floor((roundNum - 9) / 2)); i += 1) wave.push('bomber');
      for (let i = 0; i < Math.min(6, 2 + Math.floor((roundNum - 8) / 2)); i += 1) wave.push('shield');
      for (let i = 0; i < Math.min(6, 3 + Math.floor((roundNum - 9) / 2)); i += 1) wave.push('armored');
      for (let i = 0; i < Math.min(5, 2 + Math.floor((roundNum - 9) / 2)); i += 1) wave.push('toxic');
      if (roundNum === 15 || roundNum === 20 || (roundNum > 20 && roundNum % 5 === 0)) {
        wave.push('mega_boss');
        notify(`⚠️ TUR ${roundNum}: DEV BOSS ZOMBİ SAHAYA ÇIKTI!`, 'warn');
      } else if (roundNum === 10 || (roundNum > 10 && (roundNum - 10) % 3 === 0)) {
        wave.push('boss');
      }
    }

    // Zombileri bir anda yığmak yerine nefes alan aralıklı zamanlama ile gönder
    game.waveTotalPlayer = wave.length;
    game.waveClearedPlayer = 0;
    game.waitingForWaveClear = false;
    const spacing = Math.max(0.58, 1.18 - roundNum * 0.045);
    wave.forEach((zId, idx) => {
      const groupGap = Math.floor(idx / 3) * 0.45;
      const delay = idx * spacing + groupGap;
      game.pendingSpawns.push({ delay, zombieId: zId, side: 'player', isWaveNatural: true });
      game.pendingSpawns.push({ delay, zombieId: zId, side: 'bot', isWaveNatural: true });
    });
  }

  function upgradeBotUnit(unit) {
    if (!unit || unit.isHero || unit.side !== 'bot') return false;
    const nextUp = (unit.def.upgrades || []).find((up) => up.level === unit.level + 1);
    if (!nextUp || game.botCash < nextUp.cost) return false;
    game.botCash -= nextUp.cost;
    unit.level = nextUp.level;
    unit.totalSpent += nextUp.cost;
    unit.computed = computeTowerStats(unit.def, unit.level);
    unit.range = unit.computed.range;
    getImage(unit.computed.image);
    spawnUpgradeFlash(unit.u, unit.v);
    return true;
  }

  function updateBotAI(dt) {
    game.botDecisionTimer -= dt;
    if (game.botEmergencyBoostCd > 0) game.botEmergencyBoostCd = Math.max(0, game.botEmergencyBoostCd - dt);
    if (game.botEmergencyBoostTimer > 0) game.botEmergencyBoostTimer = Math.max(0, game.botEmergencyBoostTimer - dt);
    if (game.botDecisionTimer > 0) return;

    // Oyuncunun kupasına (trophies) göre dinamik Bot zeka & zorluk kademesi
    const trophies = game.playerTrophies || 0;
    const tier = trophies >= 1000 ? 'high' : trophies >= 300 ? 'mid' : 'low';
    const decisionCd = tier === 'high' ? 1.0 : tier === 'mid' ? 1.55 : 2.4;
    const upgradeChance = tier === 'high' ? 0.85 : tier === 'mid' ? 0.65 : 0.35;
    const maxUpgradeLvl = tier === 'low' ? 2 : 3;
    const reserveCash = tier === 'high' ? 240 : tier === 'mid' ? 200 : 140;
    game.botDecisionTimer = decisionCd;

    const allTowers = TOWERS_DATA();
    const botTowers = game.units.filter((u) => u.side === 'bot');
    const spots = getActiveBotSpots();
    const botZombies = game.zombies.filter((z) => !z.dead && z.side === 'bot');
    const hasThreatBoss = botZombies.some((z) => z.id === 'boss' || z.id === 'mega_boss' || z.id === 'shield' || z.id === 'armored');

    // Yüksek / Orta kupa: Kritik dalgada veya can düşünce Bot acil savunma takviyesi açar
    if (tier !== 'low' && game.botEmergencyBoostCd <= 0 && (hasThreatBoss || game.botHp < 95) && botTowers.length >= 2) {
      game.botEmergencyBoostTimer = 6.0;
      game.botEmergencyBoostCd = tier === 'high' ? 36 : 50;
      spawnRingEffect(0.75, 0.5, 0.24, '#f59e0b', 0.55);
    }

    // 1. Önce mevcut kuleleri yükselt (özellikle Orta/Yüksek kupada israfı önler ve erken ölümü engeller)
    const upgradable = botTowers
      .filter((u) => {
        if (u.level >= maxUpgradeLvl) return false;
        const nextUp = (u.def.upgrades || []).find((up) => up.level === u.level + 1);
        return nextUp && game.botCash >= nextUp.cost;
      })
      .sort((a, b) => (b.damageDealt || 0) - (a.damageDealt || 0));

    if (upgradable.length > 0 && (botTowers.length >= 3 || hasThreatBoss) && Math.random() < upgradeChance) {
      if (upgradeBotUnit(upgradable[0])) return;
    }

    // 2. Stratejik kule seçimi (yol kapsaması, erken kalabalık, R5+ kamuflaj, R7+ zırh/kalkan/boss)
    if (botTowers.length < spots.length) {
      const hasRadar = botTowers.some((u) => u.def.id === 'tower-radar');
      const hasAntiArmor = botTowers.some(
        (u) => u.def.id === 'tower-vss' || u.def.id === 'tower-havan' || u.def.id === 'tower-ozel-harekat-vsd' || u.def.id === 'tower-agir-sniper'
      );
      const mortarCount = botTowers.filter((u) => u.def.id === 'tower-havan').length;
      const heavyCount = botTowers.filter((u) => u.def.id === 'tower-agir-sniper').length;
      const karargahCount = botTowers.filter((u) => u.def.id === 'tower-karargah').length;
      const maxBotKarargah = tier === 'high' ? 2 : 1;

      let preferredIds = ['tower-piyade', 'tower-pompali'];
      if (game.round >= 2 && game.round <= 10 && botTowers.length >= 2 && karargahCount < maxBotKarargah && game.botCash >= 750 && Math.random() < 0.55) {
        preferredIds = ['tower-karargah'];
      } else if (game.round >= 5 && !hasRadar && tier !== 'low') {
        preferredIds = ['tower-radar', 'tower-vss', 'tower-keskin'];
      } else if ((game.round >= 7 || hasThreatBoss) && !hasAntiArmor) {
        preferredIds = ['tower-vss', 'tower-ozel-harekat-vsd', 'tower-havan', 'tower-agir-sniper', 'tower-keskin'];
      } else if (game.round >= 10) {
        preferredIds = ['tower-agir-sniper', 'tower-ozel-harekat-vsd', 'tower-vss', 'tower-havan', 'tower-keskin', 'tower-alev'];
      } else if (botTowers.length >= 2) {
        preferredIds = ['tower-pompali', 'tower-vss', 'tower-keskin', 'tower-piyade', 'tower-havan'];
      }

      const pool = allTowers.filter((t) => {
        if (t.cost > game.botCash) return false;
        if (t.id === 'tower-mafia') return false;
        if (t.id === 'tower-havan' && mortarCount >= 3) return false;
        if (t.id === 'tower-agir-sniper' && heavyCount >= 3) return false;
        if (t.id === 'tower-karargah' && karargahCount >= maxBotKarargah) return false;
        return true;
      });
      const preferred = pool.filter((t) => preferredIds.includes(t.id));
      const pickList = preferred.length > 0 ? preferred : pool;

      if (pickList.length > 0 && (botTowers.length < 4 || game.botCash >= reserveCash || Math.random() < 0.7)) {
        const pick = pickList[Math.floor(Math.random() * pickList.length)];
        const spot = spots[botTowers.length];
        if (spot) {
          game.botCash -= pick.cost;
          placeUnit(pick, false, spot.u, spot.v, 'bot');
          return;
        }
      }
    }

    // 3. Kupa seviyesine göre ekonomi & baskı zombisi gönderimi
    const zombies = ZOMBIES_DATA();
    let sendId = 'walker';
    if (tier === 'high' && game.round >= 9 && game.botCash >= 600 && Math.random() < 0.35) sendId = 'bomber';
    else if (game.round >= 8 && game.botCash >= 480 && Math.random() < (tier === 'high' ? 0.45 : 0.3)) sendId = 'shield';
    else if (game.round >= 6 && game.botCash >= 340 && Math.random() < 0.38) sendId = 'camo';
    else if (game.round >= 5 && game.botCash >= 360 && Math.random() < 0.32) sendId = 'toxic';
    else if (game.round >= 4 && game.botCash >= 220 && Math.random() < 0.55) sendId = 'sprinter';

    const zDef = zombies.find((z) => z.id === sendId);
    if (zDef && game.botCash >= zDef.cost + reserveCash) {
      game.botCash -= zDef.cost;
      game.botEco = Math.max(100, game.botEco + zDef.eco);
      spawnZombie(zDef.id, 'player');
    }
  }

  function pickTarget(u, effectiveRange, canSeeCamo = true) {
    let best = null;
    let bestScore = -Infinity;
    for (let i = 0; i < game.zombies.length; i += 1) {
      const z = game.zombies[i];
      if (z.dead || z.side !== u.side) continue;
      if (z.isCamo && !canSeeCamo) continue;
      const dist = normDist(z.u, z.v, u.u, u.v);
      if (dist > effectiveRange) continue;

      let score = z.progress;
      if (u.priority === 'last') score = -z.progress;
      else if (u.priority === 'strong') score = (z.hp + z.shieldHp) * 1000 + z.progress;
      else if (u.priority === 'close') score = -dist;

      if (score > bestScore) {
        bestScore = score;
        best = z;
      }
    }
    return best;
  }

  function fireTowerAttack(u, target, damageMult, canSeeCamo = true) {
    const c = u.computed;
    const isPlayer = u.side === 'player';

    const calcDmg = (z) => {
      let d = c.damage * damageMult;
      if (c.armoredBonus && z.id === 'armored') d *= 1 + c.armoredBonus;
      if (c.bossBonus && z.id === 'boss') d *= 1 + c.bossBonus;

      if (isPlayer) {
        // Ağır Komutan Durukan Kimyası: Piyadeler zırhlılara +%20 hasar
        if (u.def.id === 'tower-piyade' && z.id === 'armored' && hasPlayerHeroId('hero-agir-komutan-durukan')) {
          d *= 1.2;
        }
        // Arhan Hoca Kimyası: Pompalılar +%20 hasar
        if (u.def.id === 'tower-pompali' && hasPlayerHeroId('hero-arhan-hoca')) {
          d *= 1.2;
        }
        // Bazrcan Kimyası: Keskin Nişancılar %20 ihtimalle 2x kritik
        if (u.def.id === 'tower-keskin' && hasPlayerHeroId('hero-bazrcan') && Math.random() < 0.2) {
          d *= 2.0;
          spawnFloatingText(z.u, z.v - 0.04, 'KRİTİK 2x!', '#f97316');
        }
        // Kumarbaz Çekmen Kimyası: Piyade & Pompalı %15 ihtimalle 2.5x Jackpot + $5
        if (
          (u.def.id === 'tower-piyade' || u.def.id === 'tower-pompali') &&
          hasPlayerHeroId('hero-kumarbaz-cekmen') &&
          Math.random() < 0.15
        ) {
          d *= 2.5;
          game.playerCash += 5;
          spawnFloatingText(z.u, z.v - 0.04, 'JACKPOT +$5', '#c084fc');
        }
      }
      return d;
    };

    const dmgOpts = {
      armorPierce: Boolean(c.armorPierce),
      shieldBonus: c.shieldBonus || 0,
      sourceUnit: u
    };

    // PİYADE: Seri Burst Ateş (Lv1: 3'lü, Lv2: 4'lü, Lv3: 8'li) + Sarı Lazer İzli Mermi
    if (u.def.id === 'tower-piyade' && (c.burstCount || 1) > 1) {
      const count = c.burstCount;
      const interval = c.burstInterval || 0.075;
      u.piyadeAimTimer = Math.max(u.piyadeAimTimer || 0, count * interval + 0.25);
      for (let i = 0; i < count; i += 1) {
        game.pendingBursts.push({
          kind: 'tower_burst',
          delay: i * interval,
          unit: u,
          target,
          calcDmg,
          dmgOpts,
          canSeeCamo,
          laserColor: c.laserColor || '#fde047',
          sfx: 'shoot_piyade'
        });
      }
      return;
    }

    // Squish & geri tepme animasyonu
    triggerUnitAttackAnim(u, target.u, target.v);

    // Kesin ses eşleştirmesi
    if (isPlayer) {
      if (u.def.id === 'tower-piyade' || u.def.id === 'tower-mafia') playSfx('shoot_piyade');
      else if (u.def.id === 'tower-pompali') playSfx('shoot_pompali');
      else if (u.def.id === 'tower-keskin') playSfx('shoot_sniper');
      else if (u.def.id === 'tower-agir-sniper') playSfx('heavy_sniper_shot');
      else if (u.def.id === 'tower-havan') playSfx('shoot_havan');
      else if (u.def.id === 'tower-vss' || u.def.id === 'tower-ozel-harekat-vsd') playSfx('shoot_vss');
    }

    // HAVAN TOPU: Parabolik (bombeli) mermi yörüngesi (mortar_shell.png) — Kalkan kırar!
    if (u.def.id === 'tower-havan') {
      const muzzle = getUnitMuzzleNorm(u);
      const shots = c.salvo || 1;
      const aoeRad =
        isPlayer && hasPlayerHeroId('hero-mekanik-akif') ? c.aoeRadius * 1.25 : c.aoeRadius;

      for (let s = 0; s < shots; s += 1) {
        const ju = shots > 1 ? (Math.random() - 0.5) * 0.03 : 0;
        const jv = shots > 1 ? (Math.random() - 0.5) * 0.035 : 0;
        spawnMortarShell(muzzle.u, muzzle.v, target.u + ju, target.v + jv, {
          side: u.side,
          aoeRad,
          damage: c.damage * damageMult,
          stunDuration: c.stunDuration || 0,
          leavePoisonCake: isPlayer && hasPlayerHeroId('hero-pasta-mirik'),
          sourceUnit: u
        });
      }
      return;
    }

    // POMPALI, KESKİN NİŞANCI & ÖZEL KUVVET (VSS): Namlu ucundan gerçekçi mermi projektilleri + sade iz (tracer)
    const muzzle = getUnitMuzzleNorm(u);
    const extraKnockback = isPlayer && u.def.id === 'tower-pompali' && hasPlayerHeroId('hero-arhan-hoca') ? 0.026 : 0;

    if (u.def.id === 'tower-pompali') {
      u.shotgunAimTimer = 0.42;
      const rays = Math.min(4, Math.max(2, Math.round((c.pellets || 5) * 0.5)));
      for (let r = 0; r < rays; r += 1) {
        const spreadU = (Math.random() - 0.5) * 0.036;
        const spreadV = (Math.random() - 0.5) * 0.036;
        spawnBulletSprite(muzzle.u, muzzle.v, target.u + spreadU, target.v + spreadV, BULLET_SHOTGUN_PATH, '#fb923c', 18, 0.11);
      }
    } else if (u.def.id === 'tower-keskin') {
      u.sniperAimTimer = 0.58;
      const trailCol = u.level >= 3 ? '#f59e0b' : '#38bdf8';
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_SNIPER_PATH, trailCol, 22, 0.085);
    } else if (u.def.id === 'tower-agir-sniper') {
      spawnLaserTracer(muzzle.u, muzzle.v, target.u, target.v, '#ef4444', u.level >= 3 ? 5.2 : 4.0, true);
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_SNIPER_PATH, '#ef4444', 26, 0.08);
      spawnRingEffect(target.u, target.v, 0.055, '#ef4444', 0.38);
      spawnSmokeBurst(muzzle.u, muzzle.v, '#f8fafc', 5, 0.025);
      if (isPlayer) triggerScreenShake(u.level >= 3 ? 0.28 : 0.18, u.level >= 3 ? 8 : 5);
    } else if (u.def.id === 'tower-vss') {
      u.vssAimTimer = 0.48;
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_VSS_PATH, '#a855f7', 17, 0.095);
    } else if (u.def.id === 'tower-ozel-harekat-vsd') {
      u.vsdAimTimer = 0.44;
      const trailCol = u.level >= 3 ? '#38bdf8' : '#a855f7';
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_SNIPER_PATH, trailCol, 20, 0.085);
      // Susturuculu VSD hafif namlu dumanı + atış parçacık izi
      spawnSmokeBurst(muzzle.u, muzzle.v, 'rgba(226, 232, 240, 0.72)', 3, 0.016);
      const midU = muzzle.u + (target.u - muzzle.u) * 0.45;
      const midV = muzzle.v + (target.v - muzzle.v) * 0.45;
      spawnSmokeBurst(midU, midV, trailCol, 2, 0.012);
    } else if (u.def.id === 'tower-mafia') {
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_PISTOL_PATH, '#fbbf24', 17, 0.09);
    } else {
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_RIFLE_PATH, '#f59e0b', 17, 0.095);
    }

    const effectivePierce = u.def.id === 'tower-vss' ? Math.max(2, c.pierce || 1) : (c.pierce || 1);

    const isPenetrationBlocker = (z) =>
      Boolean(z && (z.id === 'boss' || z.id === 'mega_boss' || (z.def && z.def.isMegaBoss) || z.id === 'shield' || (z.def && z.def.hasShield)));

    const tu = target.u;
    const tv = target.v;
    if (c.aoeRadius > 0) {
      if (isPenetrationBlocker(target)) {
        // Boss veya Kalkanlı zombide mermi/splash durur, arkadaki zombilere geçmez!
        damageZombie(target, calcDmg(target), dmgOpts);
      } else {
        game.zombies.forEach((z) => {
          if (!z.dead && z.side === u.side && normDist(z.u, z.v, tu, tv) <= c.aoeRadius) {
            damageZombie(z, calcDmg(z), dmgOpts);
            if (c.burnDuration > 0 && z.shieldHp <= 0) {
              z.burnTimer = Math.max(z.burnTimer, c.burnDuration);
              z.burnDps = Math.max(z.burnDps, c.burnDps);
            }
            const kb = (c.knockback || 0) + extraKnockback;
            if (kb > 0 && z.shieldHp <= 0) knockbackZombie(z, kb);
            if (c.stunDuration > 0) z.stunTimer = Math.max(z.stunTimer, c.stunDuration);
          }
        });
      }
    } else {
      damageZombie(target, calcDmg(target), dmgOpts);
      // Boss veya Kalkanlı zombiye çarpan mermi arkadaki diğer zombilere geçmez (no penetration)!
      if (effectivePierce > 1 && !isPenetrationBlocker(target)) {
        let extra = effectivePierce - 1;
        for (let i = 0; i < game.zombies.length && extra > 0; i += 1) {
          const other = game.zombies[i];
          if (!other.dead && other !== target && other.side === u.side) {
            if (normDist(other.u, other.v, target.u, target.v) <= 0.075) {
              damageZombie(other, calcDmg(other), dmgOpts);
              extra -= 1;
              if (isPenetrationBlocker(other)) break;
            }
          }
        }
      }
    }
  }

  function fireHeroAttack(u, target, damageMult) {
    const ba = u.def.basicAttack;
    // Kahraman kalıcı seviye (+%10/sv) + Maç içi seviye (Lv 1-20, +%8/sv) hasar bonusu
    const levelMult = (1 + (game.heroLevel - 1) * 0.1) * (1 + ((u.inMatchLevel || 1) - 1) * 0.08);
    const dmg = ba.damage * damageMult * levelMult;

    // Squish & geri tepme animasyonu (ve yön çevirme)
    triggerUnitAttackAnim(u, target.u, target.v);
    const muzzle = getUnitMuzzleNorm(u);

    if (u.def.id === 'hero-arhan-hoca') {
      // Arhan Hoca: Hedef üzerinde 180ms yönlü yumruk efekti (punch_effect.png)
      playSfx('shoot_pompali');
      spawnPunchEffect(muzzle.u, muzzle.v, target.u, target.v);
      damageZombie(target, dmg, { sourceUnit: u });
    } else if (u.def.id === 'hero-kumarbaz-cekmen') {
      // Kumarbaz Çekmen: 80ms aralıklı 3'lü hızlı seri kart atışı (poker_card.png)
      const count = ba.projectiles || 3;
      for (let i = 0; i < count; i += 1) {
        game.pendingBursts.push({
          delay: i * 0.08,
          unit: u,
          target,
          dmg
        });
      }
    } else if (u.def.id === 'hero-is-adami-mencik') {
      // Efsanevi Ayyaş Mencik: Bira Şişesi | Efsanevi Don'un Vekili Mencik: Şarap Kadehi (wine_glass.png)!
      const isAyyas = Boolean(u.skin && u.skin.id === 'skin-mencik-ayyas');
      const isDonVekili = Boolean(u.skin && u.skin.id === 'skin-mencik-don-vekili');
      playSfx('shoot_piyade');
      if (isDonVekili) {
        spawnSpinningSpriteProjectile(muzzle.u, muzzle.v, target.u, target.v, WINE_GLASS_PATH, 30, 18, 0.24);
        spawnSmokeBurst(target.u, target.v, '#9f1239', 6, 0.034);
        spawnSmokeBurst(target.u, target.v, '#fda4af', 4, 0.032);
        spawnRingEffect(target.u, target.v, 0.03, '#e11d48', 0.26);
      } else if (isAyyas) {
        spawnSpinningSpriteProjectile(muzzle.u, muzzle.v, target.u, target.v, BEER_BOTTLE_PATH, 30, 18, 0.24);
        spawnSmokeBurst(target.u, target.v, '#f8fafc', 6, 0.032);
        spawnSmokeBurst(target.u, target.v, '#84cc16', 5, 0.036);
        spawnRingEffect(target.u, target.v, 0.028, '#fef08a', 0.26);
      } else {
        spawnSpinningSpriteProjectile(muzzle.u, muzzle.v, target.u, target.v, BRIEFCASE_PATH, 30, 15, 0.24);
      }
      damageZombie(target, dmg, { sourceUnit: u });
    } else if (u.def.id === 'hero-mekanik-akif') {
      // Mekanik Akif: Havada dönen İngiliz anahtarı (wrench.png)
      playSfx('shoot_piyade');
      spawnSpinningSpriteProjectile(muzzle.u, muzzle.v, target.u, target.v, WRENCH_PATH, 28, 18, 0.22);
      damageZombie(target, dmg, { sourceUnit: u });
    } else if (u.def.id === 'hero-yiyen-samet') {
      // Yiyen Samet: Havada dönen döner (doner.png)
      playSfx('shoot_piyade');
      spawnSpinningSpriteProjectile(muzzle.u, muzzle.v, target.u, target.v, DONER_PATH, 30, 16, 0.22);
      damageZombie(target, dmg, { sourceUnit: u });
    } else if (ba.type === 'melee_aoe') {
      playSfx('durukan_shout');
      const rad = rangeToNorm(ba.aoeRadius || 3.6);
      spawnRingEffect(u.u, u.v, rad, '#fbbf24', 0.42);
      game.zombies.forEach((z) => {
        if (!z.dead && z.side === u.side && normDist(z.u, z.v, u.u, u.v) <= rad) {
          damageZombie(z, dmg, { sourceUnit: u });
        }
      });
    } else if (ba.type === 'ranged_ground_dot') {
      // Pasta Mırık: Zehirli pasta (toxic_cake.png) + yolda yeşil zehirli pasta izi
      playSfx('shoot_havan');
      const rad = rangeToNorm(2.2);
      spawnSpinningSpriteProjectile(muzzle.u, muzzle.v, target.u, target.v, TOXIC_CAKE_PATH, 28, 12, 0.22);
      spawnPoisonCakeZone(target.u, target.v, rad);
      game.zombies.forEach((z) => {
        if (!z.dead && z.side === u.side && normDist(z.u, z.v, target.u, target.v) <= rad) {
          damageZombie(z, dmg, { sourceUnit: u });
          z.slowTimer = Math.max(z.slowTimer, 2.5);
          z.slowFactor = 1 - (ba.slowPercent || 35) / 100;
          z.poisonTimer = ba.poisonDuration || 4;
          z.poisonRate = ba.poisonMaxHpPerSec || 0.04;
        }
      });
    } else if (ba.type === 'ranged_slow') {
      // Teknoloji Uzmanı Dodi: Beyaz tutkal (white_glue.png) + OVERCLOCK hızlanma pasifi (maks 3.0x)!
      u.overclockMult = Math.min(3.0, (u.overclockMult || 1.0) + 0.22);
      u.overclockGrace = 1.6;
      playSfx('shoot_piyade');
      spawnSpinningSpriteProjectile(muzzle.u, muzzle.v, target.u, target.v, WHITE_GLUE_PATH, 26, 14, 0.19);
      spawnSmokeBurst(target.u, target.v, '#f8fafc', 7, 0.032);
      spawnRingEffect(target.u, target.v, 0.032, '#ffffff', 0.3);
      damageZombie(target, dmg, { sourceUnit: u });
      target.slowTimer = Math.max(target.slowTimer, ba.slowDuration || 2);
      target.slowFactor = 1 - (ba.slowPercent || 40) / 100;
    } else if (u.def.id === 'hero-ustun-yasam-formu') {
      // Üstün Yaşam Formu: Altın Revolver — 8 atıştan sonra 2 sn reload + $120 bonus!
      playSfx('shoot_sniper');
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_PISTOL_PATH, '#fbbf24', 18, 0.085);
      damageZombie(target, dmg, { sourceUnit: u });
      const magSize = ba.magSize || 8;
      u.revolverShots = (u.revolverShots || 0) + 1;
      if (u.revolverShots >= magSize) {
        u.reloadTimer = ba.reloadDuration || 2.0;
        spawnSmokeBurst(u.u, u.v - 0.03, '#facc15', 10, 0.048);
        spawnRingEffect(u.u, u.v, 0.045, '#fde047', 0.34);
        spawnFloatingText(u.u, u.v - 0.06, '🔄 8/8 ŞARJÖR!', '#fde047');
      }
    } else if (u.def.id === 'hero-ayibogan-firat') {
      // Ayıboğan Fırat: Entegre susturuculu AS Val (9x39) — Zombi yaklaştıkça hasar 2.5x'e kadar artar!
      playSfx('shoot_vss');
      const dist = normDist(target.u, target.v, u.u, u.v);
      const distRatio = Math.max(0, Math.min(1, dist / Math.max(0.01, u.range)));
      const closeMult = 1 + (1 - distRatio) * 1.5;
      const finalDmg = dmg * closeMult;
      const isBearSkin = Boolean(u.skin && u.skin.id === 'skin-firat-ayi-postlu');
      const trailCol = isBearSkin ? '#fbbf24' : closeMult >= 1.85 ? '#10b981' : '#a855f7';
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_VSS_PATH, trailCol, 18, 0.085);
      spawnSmokeBurst(muzzle.u, muzzle.v, 'rgba(226, 232, 240, 0.6)', 2, 0.014);
      damageZombie(target, finalDmg, { sourceUnit: u, armorPierce: true });
    } else if (u.def.id === 'hero-korucu-canikli') {
      // Korucu Canikli: .50 Cal Ağır Zırh Delici mermi (yüksek delme / pierce + mavi-altın izli!)
      playSfx('shoot_sniper');
      spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_SNIPER_PATH, '#38bdf8', 22, 0.085);
      damageZombie(target, dmg, { sourceUnit: u, armorPierce: true });
      // Yüksek delme (Boss veya Kalkanlı zombide durur, arkaya geçmez!)
      const blockedByTarget =
        target.id === 'boss' ||
        target.id === 'mega_boss' ||
        Boolean(target.def && target.def.isMegaBoss) ||
        target.id === 'shield' ||
        Boolean(target.def && target.def.hasShield);
      if (!blockedByTarget) {
        const second = game.zombies.find(
          (other) => !other.dead && other !== target && other.side === u.side && normDist(other.u, other.v, target.u, target.v) <= 0.075
        );
        if (second) damageZombie(second, dmg * 0.85, { sourceUnit: u, armorPierce: true });
      }
    } else {
      const isHitman =
        u.def.id === 'hero-bazrcan' &&
        Boolean(u.skin && (u.skin.id === 'skin-bazrcan-hitman' || u.skin.id === 'skin-bazrcan-kirmizi-hali'));
      playSfx(u.def.id === 'hero-bazrcan' ? 'shoot_sniper' : 'shoot_piyade');
      if (isHitman) {
        // Efsanevi Hitman Bazrcan: Gümüş-altın 9mm susturuculu mermi
        spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_PISTOL_PATH, '#fbbf24', 17, 0.09);
      } else {
        // Standart Tabanca / Bazrcan 9mm mermisi (sade turuncu izli)
        spawnBulletSprite(muzzle.u, muzzle.v, target.u, target.v, BULLET_PISTOL_PATH, '#fb923c', 16, 0.095);
      }
      damageZombie(target, dmg, { sourceUnit: u });
    }
  }

  function updateSimulation(dt) {
    if (!game || game.over || game.paused) return;

    if (game.shakeTimer > 0) game.shakeTimer = Math.max(0, game.shakeTimer - dt);

    // Ayıboğan Fırat — Mermi Yağmuru (6 sn boyunca tepeden tüm zombilere toplam %70 hasar)
    if (game.bulletRain && game.bulletRain.active) {
      const br = game.bulletRain;
      br.timer -= dt;
      br.tickAcc += dt;
      br.visualAcc += dt;

      if (br.visualAcc >= 0.055) {
        br.visualAcc = 0;
        const isBearRain = Boolean(br.owner && br.owner.skin && br.owner.skin.id === 'skin-firat-ayi-postlu');
        for (let k = 0; k < 3; k += 1) {
          const tu = 0.04 + Math.random() * 0.42;
          const tv = 0.12 + Math.random() * 0.78;
          const fu = tu - 0.04 + (Math.random() - 0.5) * 0.04;
          spawnBulletSprite(fu, -0.05, tu, tv, BULLET_VSS_PATH, isBearRain ? '#fbbf24' : '#10b981', 16, 0.14);
          if (k === 0) spawnSmokeBurst(tu, tv, '#fbbf24', 2, 0.016);
        }
      }

      const tickStep = br.tickInterval || 0.25;
      while (br.tickAcc >= tickStep) {
        br.tickAcc -= tickStep;
        const totalTicks = Math.max(1, Math.round((br.duration || 6.0) / tickStep));
        const pctPerTick = (br.totalPct || 0.70) / totalTicks;
        playSfx('shoot_vss');
        game.zombies.forEach((z) => {
          if (!z.dead && z.side === 'player') {
            damageZombie(z, Math.max(1, z.maxHp * pctPerTick), {
              sourceUnit: br.owner,
              armorPierce: true,
              silentHit: true
            });
            if (!z.dead) z.hitFlashTimer = 0.08;
          }
        });
      }

      if (br.timer <= 0) {
        br.active = false;
      }
    }

    if (game.globalBuffs.playerSpeedTimer > 0) {
      game.globalBuffs.playerSpeedTimer = Math.max(0, game.globalBuffs.playerSpeedTimer - dt);
      if (game.globalBuffs.playerSpeedTimer === 0) game.globalBuffs.playerSpeedBonus = 0;
    }
    if (game.globalBuffs.botSpeedPenaltyTimer > 0) {
      game.globalBuffs.botSpeedPenaltyTimer = Math.max(0, game.globalBuffs.botSpeedPenaltyTimer - dt);
      if (game.globalBuffs.botSpeedPenaltyTimer === 0) game.globalBuffs.botSpeedPenalty = 0;
    }
    if (game.globalBuffs.botEcoDebuffTimer > 0) {
      game.globalBuffs.botEcoDebuffTimer = Math.max(0, game.globalBuffs.botEcoDebuffTimer - dt);
    }
    if (game.heroAbilityCd > 0) game.heroAbilityCd = Math.max(0, game.heroAbilityCd - dt);
    if (game.zombieSendCds) {
      Object.keys(game.zombieSendCds).forEach((k) => {
        if (game.zombieSendCds[k] > 0) {
          game.zombieSendCds[k] = Math.max(0, game.zombieSendCds[k] - dt);
        }
      });
    }

    // BTD Battles 2 Boost zamanlayıcıları
    if (game.boosts.towerActiveTimer > 0) game.boosts.towerActiveTimer = Math.max(0, game.boosts.towerActiveTimer - dt);
    if (game.boosts.towerCd > 0) game.boosts.towerCd = Math.max(0, game.boosts.towerCd - dt);
    if (game.boosts.zombieActiveTimer > 0) game.boosts.zombieActiveTimer = Math.max(0, game.boosts.zombieActiveTimer - dt);
    if (game.boosts.zombieCd > 0) game.boosts.zombieCd = Math.max(0, game.boosts.zombieCd - dt);

    if (game.globalBuffs.playerSpeedPenaltyTimer > 0) {
      game.globalBuffs.playerSpeedPenaltyTimer = Math.max(0, game.globalBuffs.playerSpeedPenaltyTimer - dt);
      if (game.globalBuffs.playerSpeedPenaltyTimer === 0) game.globalBuffs.playerSpeedPenalty = 0;
    }
    if (game.globalBuffs.playerEcoDebuffTimer > 0) {
      game.globalBuffs.playerEcoDebuffTimer = Math.max(0, game.globalBuffs.playerEcoDebuffTimer - dt);
    }
    if (game.boosts.playerSideZombieBoostTimer > 0) {
      game.boosts.playerSideZombieBoostTimer = Math.max(0, game.boosts.playerSideZombieBoostTimer - dt);
    }

    // 6s Eco
    game.ecoTimer += dt;
    if (game.ecoTimer >= ECO_INTERVAL) {
      game.ecoTimer -= ECO_INTERVAL;
      const myEcoMult = game.globalBuffs.playerEcoDebuffTimer > 0 ? 0.5 : 1.0;
      game.playerCash += Math.round(game.playerEco * myEcoMult);
      const botMult = game.globalBuffs.botEcoDebuffTimer > 0 ? 0.5 : 1.0;
      game.botCash += Math.round(game.botEco * botMult);
    }

    // 15s Tur + Tur Başlama Kilidi: Mevcut turdaki TÜM zombiler temizlenmeden yeni tur ASLA başlamaz!
    const hasAlivePlayerZombies = game.zombies.some((z) => !z.dead && z.side === 'player');
    const hasPendingPlayerSpawns = game.pendingSpawns.some((s) => s.side === 'player');
    game.roundTimer = Math.min(ROUND_INTERVAL, game.roundTimer + dt);
    if (game.roundTimer >= ROUND_INTERVAL) {
      if (hasAlivePlayerZombies || hasPendingPlayerSpawns) {
        game.waitingForWaveClear = true;
      } else {
        game.waitingForWaveClear = false;
        game.roundTimer = 0;
        game.round += 1;

      // Maç içi Komutan otomatik XP kazanımı (her tur sonunda)
      if (game.playerHeroUnit) {
        grantHeroMatchXp(game.playerHeroUnit, 120 + game.round * 25);
      }

      if (game.playerHeroUnit && game.playerHeroUnit.def.id === 'hero-is-adami-mencik') {
        // 1. Turda $50, sonraki her turda +$25 artan sabit pasif gelir (50, 75, 100, 125...)
        const bonus = 50 + (game.round - 1) * 25;
        game.playerCash += bonus;
        const isAyyas = Boolean(game.playerHeroUnit.skin && game.playerHeroUnit.skin.id === 'skin-mencik-ayyas');
        const isDonVekili = Boolean(game.playerHeroUnit.skin && game.playerHeroUnit.skin.id === 'skin-mencik-don-vekili');
        const popProp = isDonVekili ? WINE_GLASS_PATH : isAyyas ? BEER_BOTTLE_PATH : BRIEFCASE_PATH;
        spawnHeroPopVfx(game.playerHeroUnit.u, game.playerHeroUnit.v - 0.05, popProp, 78, 0.8);
        spawnSmokeBurst(game.playerHeroUnit.u, game.playerHeroUnit.v - 0.02, '#facc15', 14, 0.065);
        spawnFloatingText(game.playerHeroUnit.u, game.playerHeroUnit.v - 0.06, `+$${bonus}!`, '#facc15');
        notify(`İş Adamı Mencik tur bonusu: +$${bonus}!`);
      }

      // İş Adamı Mencik Kimyası: Haritadaki her Radar kulesi tur sonunda +$75 verir
      let radarCash = 0;
      const mencikSynergy = hasPlayerHeroId('hero-is-adami-mencik');
      game.units.forEach((u) => {
        if (u.side === 'player' && !u.isHero && u.def.id === 'tower-radar') {
          if (u.computed && u.computed.buffAura && u.computed.buffAura.roundCashBonus) {
            radarCash += u.computed.buffAura.roundCashBonus;
          }
          if (mencikSynergy) radarCash += 75;
        }
      });
      if (radarCash > 0) {
        game.playerCash += radarCash;
        notify(`Radar tur geliri: +$${radarCash}!`);
      }

      // KARARGAH (Ekonomi Kulesi): Her tur sonunda seviye bazlı para üretir (+300 / +500 / +700 / +900 / +1900$)
      let playerKarargahTotal = 0;
      game.units.forEach((u) => {
        if (!u.isHero && u.def.id === 'tower-karargah' && u.computed && u.computed.roundCashBonus > 0) {
          const amt = u.computed.roundCashBonus;
          if (u.side === 'player') {
            game.playerCash += amt;
            playerKarargahTotal += amt;
          } else if (!game.isOnline) {
            game.botCash += amt;
          }
          spawnRingEffect(u.u, u.v, 0.048, '#fde047', 0.42);
          spawnFloatingText(u.u, u.v - 0.06, `+${amt}$`, '#fde047');
        }
      });
      if (playerKarargahTotal > 0) {
        playSfx('buy_sell');
        notify(`🏛️ Karargah tur geliri: +$${playerKarargahTotal}!`);
      }

      // İtalyan Mafya (Don) Lv3 (Max): Her tur sonunda rakibin canından 5 götürür (30 HP sınırında durur!)
      const mafiaLv3 = game.units.find(
        (u) => u.side === 'player' && !u.isHero && u.def.id === 'tower-mafia' && u.level >= 3
      );
      if (mafiaLv3 && game.botHp > 30) {
        if (game.isOnline && window.OnlineRoom) {
          window.OnlineRoom.sendEvent({ type: 'mafia_drain', amount: 5, floor: 30 });
        } else {
          game.botHp = Math.max(30, game.botHp - 5);
        }
        spawnRingEffect(0.75, 0.5, 0.16, '#e11d48', 0.5);
        spawnFloatingText(mafiaLv3.u, mafiaLv3.v - 0.06, '🎩 RAKİP -5 HP!', '#fb7185');
        notify('🎩 Büyük Patron (Don) tur sonu rakip üsten -5 Can kesti (30 HP sınırı)!');
      }

      queueNaturalWave(game.round);
      }
    }

    // Zehirli Pasta Alanları & Elektrik Tuzağı (Üstün Yaşam Formu)
    for (let i = game.groundZones.length - 1; i >= 0; i -= 1) {
      const gz = game.groundZones[i];
      gz.ttl -= dt;
      if (gz.ttl <= 0) {
        game.groundZones.splice(i, 1);
        continue;
      }
      if (gz.type === 'electric_trap') {
        if (gz.bossShockCds) {
          Object.keys(gz.bossShockCds).forEach((k) => {
            if (gz.bossShockCds[k] > 0) gz.bossShockCds[k] = Math.max(0, gz.bossShockCds[k] - dt);
          });
        }
        game.zombies.forEach((z) => {
          if (z.dead || z.side !== gz.side) return;
          if (normDist(z.u, z.v, gz.u, gz.v) <= gz.radiusNorm) {
            const isBossUnit = z.id === 'boss' || z.id === 'mega_boss' || Boolean(z.def.isMegaBoss);
            if (isBossUnit) {
              if (!gz.bossShockCds) gz.bossShockCds = {};
              if ((gz.bossShockCds[z.uid] || 0) <= 0) {
                gz.bossShockCds[z.uid] = 1.0;
                if (z.shieldHp > 0) z.shieldHp = 0;
                damageZombie(z, 450, { sourceUnit: gz.owner, armorPierce: true });
                if (!z.dead) {
                  z.stunTimer = Math.max(z.stunTimer, 0.5);
                  z.slowTimer = Math.max(z.slowTimer, 2.0);
                  z.slowFactor = Math.min(z.slowFactor, 0.70);
                }
                spawnRingEffect(z.u, z.v, 0.075, '#38bdf8', 0.42);
                spawnSmokeBurst(z.u, z.v, '#facc15', 10, 0.05);
                spawnFloatingText(z.u, z.v - 0.05, '⚡ ŞOK (-%30 HIZ)!', '#38bdf8');
              }
            } else {
              if (gz.owner) {
                gz.owner.damageDealt = (gz.owner.damageDealt || 0) + z.hp + (z.shieldHp || 0);
                gz.owner.kills = (gz.owner.kills || 0) + 1;
              }
              spawnRingEffect(z.u, z.v, 0.045, '#38bdf8', 0.28);
              spawnSmokeBurst(z.u, z.v, '#facc15', 6, 0.035);
              killZombie(z);
            }
          }
        });
      } else {
        game.zombies.forEach((z) => {
          if (!z.dead && z.side === gz.side && normDist(z.u, z.v, gz.u, gz.v) <= gz.radiusNorm) {
            damageZombie(z, z.maxHp * 0.05 * dt);
            z.slowTimer = Math.max(z.slowTimer, 0.35);
            z.slowFactor = Math.min(z.slowFactor, 0.72);
          }
        });
      }
    }

    // Dalga spawn
    for (let i = game.pendingSpawns.length - 1; i >= 0; i -= 1) {
      game.pendingSpawns[i].delay -= dt;
      if (game.pendingSpawns[i].delay <= 0) {
        const s = game.pendingSpawns[i];
        spawnZombie(s.zombieId, s.side, 0, null, Boolean(s.isWaveNatural));
        game.pendingSpawns.splice(i, 1);
      }
    }

    // Zombiler
    for (let i = game.zombies.length - 1; i >= 0; i -= 1) {
      const z = game.zombies[i];
      if (z.dead) {
        game.zombies.splice(i, 1);
        continue;
      }

      if (z.hitFlashTimer > 0) z.hitFlashTimer = Math.max(0, z.hitFlashTimer - dt);
      if (typeof z.displayHp !== 'number') z.displayHp = z.hp;
      if (z.displayHp > z.hp) {
        z.displayHp = Math.max(z.hp, z.displayHp - z.maxHp * 1.45 * dt);
      } else {
        z.displayHp = z.hp;
      }
      if (z.slowTimer > 0) {
        z.slowTimer -= dt;
        if (z.slowTimer <= 0) z.slowFactor = 1;
      }
      if (z.hasteTimer > 0) {
        z.hasteTimer -= dt;
        if (z.hasteTimer <= 0) z.hasteFactor = 1;
      }
      if (z.poisonTimer > 0) {
        z.poisonTimer -= dt;
        damageZombie(z, z.maxHp * z.poisonRate * dt);
        if (z.dead) {
          game.zombies.splice(i, 1);
          continue;
        }
      }
      if (z.burnTimer > 0) {
        z.burnTimer -= dt;
        damageZombie(z, z.burnDps * dt, { silentHit: true });
        if (z.dead) {
          game.zombies.splice(i, 1);
          continue;
        }
      }
      // Alev Makinesi Yanma Etkisi: normal zombide %5/sn, Dev Boss'ta %2/sn maks can (Kalkanı da eritir!)
      if (z.flameBurnTimer > 0) {
        z.flameBurnTimer = Math.max(0, z.flameBurnTimer - dt);
        const isBossUnit = z.id === 'boss' || z.id === 'mega_boss' || Boolean(z.def.isMegaBoss);
        const pctPerSec = isBossUnit ? 0.02 : 0.05;
        damageZombie(z, z.maxHp * pctPerSec * dt, {
          sourceUnit: z.flameBurnSourceUnit,
          armorPierce: true,
          silentHit: true
        });
        if (z.dead) {
          game.zombies.splice(i, 1);
          continue;
        }
      }
      // Doktor Zombi: Her 2 saniyede bir etrafına yeşil iyileştirme halkası yayar (+%10 can)
      if (z.def.special && z.def.special.type === 'heal_pulse') {
        z.healPulseTimer -= dt;
        if (z.healPulseTimer <= 0) {
          z.healPulseTimer = z.def.special.interval || 2.0;
          const rad = rangeToNorm(z.def.special.radius || 3.4);
          const healPct = z.def.special.healPercent || 0.10;
          spawnRingEffect(z.u, z.v, rad, '#22c55e', 0.48);
          game.zombies.forEach((other) => {
            if (!other.dead && other.side === z.side && normDist(other.u, other.v, z.u, z.v) <= rad) {
              if (other.hp < other.maxHp) {
                other.hp = Math.min(other.maxHp, other.hp + other.maxHp * healPct);
              }
            }
          });
        }
      }
      if (z.stunTimer > 0) {
        z.stunTimer -= dt;
        continue;
      }

      const wp = z.waypoints[z.wpIndex];
      if (!wp) {
        z.dead = true;
        game.zombies.splice(i, 1);
        if (z.side === 'player' && z.isWaveNatural) {
          game.waveClearedPlayer = Math.min(game.waveTotalPlayer || 1, (game.waveClearedPlayer || 0) + 1);
        }
        if (z.side === 'player') {
          game.playerHp = Math.max(0, game.playerHp - z.def.leakDamage);
          syncOnlineMyState();
        } else if (!game.isOnline) {
          game.botHp = Math.max(0, game.botHp - z.def.leakDamage);
        }
        checkGameOver();
        continue;
      }

      const zombieBoostMult =
        (z.side === 'bot' && game.boosts.zombieActiveTimer > 0) ||
        (z.side === 'player' && game.boosts.playerSideZombieBoostTimer > 0)
          ? 1.35
          : 1.0;
      const speed = z.baseSpeed * z.slowFactor * z.hasteFactor * zombieBoostMult;
      z.walkPhase = (z.walkPhase || 0) + dt * (5.2 + speed * 52);
      const d = normDist(z.u, z.v, wp.u, wp.v);
      const step = speed * dt;
      if (d <= step) {
        z.u = wp.u;
        z.v = wp.v;
        z.wpIndex += 1;
        z.progress = z.wpIndex;
      } else {
        const ratio = step / d;
        z.u += (wp.u - z.u) * ratio;
        z.v += (wp.v - z.v) * ratio;
        z.progress = z.wpIndex - d;
      }
    }

    // Birimler (Kimya bonusları, Bazrcan Kalabalık Paniği & Dodi Overclock dahil)
    const donerActive =
      hasPlayerHeroId('hero-yiyen-samet') && game.summons.some((s) => s.type === 'doner_shop');
    const activePlayerZombies = game.zombies.reduce(
      (acc, z) => (!z.dead && z.side === 'player' ? acc + 1 : acc),
      0
    );
    const bazrcanCrowdBonus =
      game.playerHeroUnit && game.playerHeroUnit.def.id === 'hero-bazrcan'
        ? Math.min(0.60, activePlayerZombies * 0.02)
        : 0;

    // Seri atış (Burst) kuyruğu: Piyade Burst (3/4/8) + Kumarbaz Çekmen 3'lü kart (tam namlu ucundan)
    for (let i = game.pendingBursts.length - 1; i >= 0; i -= 1) {
      const b = game.pendingBursts[i];
      b.delay -= dt;
      if (b.delay <= 0) {
        game.pendingBursts.splice(i, 1);
        if (!game.units.includes(b.unit) || (b.unit.stunTimer || 0) > 0) continue;
        const canSee = b.kind === 'tower_burst' ? Boolean(b.canSeeCamo) : true;
        let t = b.target && !b.target.dead ? b.target : pickTarget(b.unit, b.unit.range, canSee);
        if (!t) continue;
        triggerUnitAttackAnim(b.unit, t.u, t.v);
        const muzzle = getUnitMuzzleNorm(b.unit);
        if (b.kind === 'tower_burst') {
          if (b.unit.def && b.unit.def.id === 'tower-piyade') b.unit.piyadeAimTimer = 0.30;
          if (b.unit.side === 'player') playSfx(b.sfx || 'shoot_piyade');
          spawnBulletSprite(muzzle.u, muzzle.v, t.u, t.v, BULLET_RIFLE_PATH, '#f59e0b', 17, 0.095);
          damageZombie(t, b.calcDmg(t), b.dmgOpts || {});
        } else {
          playSfx('shoot_piyade');
          const useChips =
            b.unit.skin && b.unit.skin.id === 'skin-cekmen-kasa-arkasi' && Math.random() < 0.45;
          spawnSpinningSpriteProjectile(
            muzzle.u,
            muzzle.v,
            t.u,
            t.v,
            useChips ? CASINO_CHIPS_PATH : POKER_CARD_PATH,
            24,
            24,
            0.19
          );
          damageZombie(t, b.dmg, { sourceUnit: b.unit });
        }
      }
    }

    game.units.forEach((u) => {
      if (u.animTimer > 0) u.animTimer = Math.max(0, u.animTimer - dt);
      if (u.vssAimTimer > 0) u.vssAimTimer = Math.max(0, u.vssAimTimer - dt);
      if (u.shotgunAimTimer > 0) u.shotgunAimTimer = Math.max(0, u.shotgunAimTimer - dt);
      if (u.piyadeAimTimer > 0) u.piyadeAimTimer = Math.max(0, u.piyadeAimTimer - dt);
      if (u.vsdAimTimer > 0) u.vsdAimTimer = Math.max(0, u.vsdAimTimer - dt);
      if (u.sniperAimTimer > 0) u.sniperAimTimer = Math.max(0, u.sniperAimTimer - dt);
      if (u.tempSpeedTimer > 0) {
        u.tempSpeedTimer -= dt;
        if (u.tempSpeedTimer <= 0) u.tempSpeedMult = 1;
      }
      // Teknoloji Uzmanı Dodi: Overclock (Hızlanma) Pasifi — vurmayı bırakınca kademeli normale döner
      if (u.isHero && u.def.id === 'hero-teknoloji-uzmani-dodi') {
        if ((u.overclockGrace || 0) > 0) {
          u.overclockGrace = Math.max(0, u.overclockGrace - dt);
        } else if ((u.overclockMult || 1.0) > 1.0) {
          u.overclockMult = Math.max(1.0, u.overclockMult - 0.55 * dt);
        }
      }
      // Bomba Zombisi sersemletmesi: sersemleyen asker 2 sn ateş edemez
      if (u.stunTimer > 0) {
        u.stunTimer = Math.max(0, u.stunTimer - dt);
        u.flameActive = false;
        return;
      }

      // Üstün Yaşam Formu: 8 atıştan sonra 2 sn yeniden doldurma + $120 bonus
      if (u.isHero && u.def.id === 'hero-ustun-yasam-formu' && u.reloadTimer > 0) {
        u.reloadTimer -= dt;
        if (u.reloadTimer <= 0) {
          u.reloadTimer = 0;
          u.revolverShots = 0;
          const bonus = (u.def.basicAttack && u.def.basicAttack.reloadGoldBonus) || 120;
          if (u.side === 'player') {
            game.playerCash += bonus;
            playSfx('buy_sell');
            spawnRingEffect(u.u, u.v, 0.06, '#facc15', 0.45);
            spawnSmokeBurst(u.u, u.v - 0.03, '#fde047', 12, 0.055);
            spawnFloatingText(u.u, u.v - 0.06, `+${bonus} Altın`, '#fde047');
          }
        }
        return;
      }

      if (u.isHero && u.def.ability && u.def.ability.kind === 'passive' && u.def.ability.cooldown > 0) {
        u.passiveTimer -= dt;
        if (u.passiveTimer <= 0) {
          u.passiveTimer = Math.max(5, u.def.ability.cooldown - (game.heroLevel - 1));
          if (u.def.id === 'hero-komutan-sensel') spawnReverseSoldiers(u);
          else if (u.def.id === 'hero-mekanik-akif') spawnTurret(u);
        }
      }

      const baseDmg = u.isHero ? u.def.basicAttack.damage : u.computed.damage;
      const baseCd = u.isHero ? u.def.basicAttack.attackSpeed : u.computed.attackSpeed;
      if (!baseDmg || !baseCd) return;

      let radarSpeed = 0;
      let radarRange = 0;
      let radarDmg = 0;
      let radarGrantsCamo = false;
      game.units.forEach((other) => {
        if (other !== u && other.side === u.side && !other.isHero && other.computed && (other.computed.buffAura || other.computed.grantsCamo)) {
          if (normDist(other.u, other.v, u.u, u.v) <= other.range) {
            if (other.computed.grantsCamo || other.def.id === 'tower-radar') radarGrantsCamo = true;
            if (other.computed.buffAura) {
              radarSpeed = Math.max(radarSpeed, other.computed.buffAura.attackSpeedBonus || 0);
              radarRange = Math.max(radarRange, other.computed.buffAura.rangeBonus || 0);
              radarDmg = Math.max(radarDmg, other.computed.buffAura.damageBonus || 0);
            }
          }
        }
      });

      // Komutan Şensel Kimyası: Kendi menzilindeki tüm dost askerlere +%15 hasar ve +%10 menzil
      if (
        u.side === 'player' &&
        !u.isHero &&
        game.playerHeroUnit &&
        game.playerHeroUnit.def.id === 'hero-komutan-sensel' &&
        normDist(game.playerHeroUnit.u, game.playerHeroUnit.v, u.u, u.v) <= game.playerHeroUnit.range
      ) {
        radarDmg += 0.15;
        radarRange += 0.10;
      }

      const heroMatchLvl = u.isHero ? (u.inMatchLevel || 1) : 1;
      const heroRangeMult = u.isHero ? 1 + (heroMatchLvl - 1) * 0.018 : 1;
      const heroSpeedMult = u.isHero ? 1 + (heroMatchLvl - 1) * 0.035 : 1;
      const effectiveRange = u.range * (1 + radarRange) * heroRangeMult;
      const canSeeCamo = u.isHero || Boolean(u.computed && u.computed.camoDetect) || radarGrantsCamo;
      let speedMult = u.tempSpeedMult * (1 + radarSpeed) * heroSpeedMult;

      if (u.side === 'player') {
        speedMult *= 1 + game.globalBuffs.playerSpeedBonus;
        speedMult *= Math.max(0.35, 1 - (game.globalBuffs.playerSpeedPenalty || 0));
        // ASKER BOOST: 10 sn boyunca tüm askerlere +%40 saldırı hızı
        if (game.boosts.towerActiveTimer > 0) speedMult *= 1.4;
        // Bazrcan Ek Pasifi (Kalabalık Paniği): Haritadaki her aktif zombi başına +%2 hız (maks +%60)
        if (!u.isHero && bazrcanCrowdBonus > 0) {
          speedMult *= 1 + bazrcanCrowdBonus;
        }
        // Dodi Ek Pasifi (Overclock): Kendi saldırı hızı 3.0x'e kadar artar
        if (u.isHero && u.def.id === 'hero-teknoloji-uzmani-dodi' && (u.overclockMult || 1) > 1) {
          speedMult *= u.overclockMult;
        }
        // Bazrcan Kimyası: Keskin Nişancılar %20 daha hızlı ateş eder
        if (!u.isHero && u.def.id === 'tower-keskin' && hasPlayerHeroId('hero-bazrcan')) {
          speedMult *= 1.2;
        }
        // Yiyen Samet Kimyası: Döner Dükkanı aktifken tüm askerler +%20 saldırı hızı
        if (!u.isHero && donerActive) {
          speedMult *= 1.2;
        }
        // Üstün Yaşam Formu Kimyası: Tüm dost askerlere +%8 saldırı hızı
        if (!u.isHero && hasPlayerHeroId('hero-ustun-yasam-formu')) {
          speedMult *= 1.08;
        }
        // Ayıboğan Fırat Kimyası: VSS ve Özel Harekat (VSD) kuleleri +%12 saldırı hızı
        if (
          !u.isHero &&
          (u.def.id === 'tower-vss' || u.def.id === 'tower-ozel-harekat-vsd') &&
          hasPlayerHeroId('hero-ayibogan-firat')
        ) {
          speedMult *= 1.12;
        }
      } else {
        speedMult *= Math.max(0.35, 1 - game.globalBuffs.botSpeedPenalty);
        if ((game.botEmergencyBoostTimer || 0) > 0) speedMult *= 1.25;
      }

      // AĞIR KESKİN NİŞANCI: 25 sn atış döngüsü (0..1.8s reload -> 1.8..20s idle -> 20..25s 5 sn kırmızı lazer kilidi -> ATEŞ!)
      // Hedef 5 sn içinde ölürse kalan nişan süresi ASLA sıfırlanmaz; anında sıradaki hedefe kilitlenip devam eder!
      if (!u.isHero && u.def.id === 'tower-agir-sniper') {
        const cycleDur = baseCd || 25.0;
        const aimWindow = (u.def.combat && u.def.combat.aimDuration) || 5.0;
        const reloadDur = (u.def.combat && u.def.combat.reloadPoseDuration) || 1.8;
        const aimStart = Math.max(reloadDur, cycleDur - aimWindow);

        u.heavyCycle = (typeof u.heavyCycle === 'number' ? u.heavyCycle : 0) + dt * speedMult;

        if (u.heavyCycle < reloadDur) {
          u.heavyState = 'reload';
          u.aimTarget = null;
        } else if (u.heavyCycle < aimStart) {
          u.heavyState = 'idle';
          u.aimTarget = null;
        } else {
          u.heavyState = 'aim';
          if (!u.aimTarget || u.aimTarget.dead || normDist(u.aimTarget.u, u.aimTarget.v, u.u, u.v) > effectiveRange) {
            u.aimTarget = pickTarget(u, effectiveRange, canSeeCamo);
          }
          if (u.aimTarget) {
            if (Math.abs(u.aimTarget.u - u.u) > 0.002) {
              u.facing = u.aimTarget.u >= u.u ? 1 : -1;
            }
          }
          if (u.heavyCycle >= cycleDur) {
            if (u.aimTarget && !u.aimTarget.dead) {
              const heliActive =
                u.side === 'player' &&
                hasPlayerHeroId('hero-korucu-canikli') &&
                game.summons.some((s) => s.type === 'helicopter' && !s.exiting);
              const dmgMult = 1 + radarDmg + (heliActive ? 0.15 : 0);
              fireTowerAttack(u, u.aimTarget, dmgMult, canSeeCamo);
              u.heavyCycle = 0;
              u.heavyState = 'reload';
              u.aimTarget = null;
            } else {
              u.heavyCycle = cycleDur;
            }
          }
        }
        return;
      }

      // ALEV MAKİNESİ: Menzilde zombi olduğu sürece kesintisiz alev konisi püskürtür
      if (!u.isHero && u.computed && u.computed.isFlamethrower) {
        const target = pickTarget(u, effectiveRange, canSeeCamo);
        if (!target) {
          u.flameActive = false;
          return;
        }
        u.flameActive = true;
        if (Math.abs(target.u - u.u) > 0.002) {
          u.facing = target.u >= u.u ? 1 : -1;
        }
        const muzzle = getUnitMuzzleNorm(u);
        u.flameAngle = Math.atan2((target.v - muzzle.v) * viewH, (target.u - muzzle.u) * viewW);
        if (u.side === 'player') playSfx('shoot_flamethrower');

        const halfCone = u.computed.coneHalfAngle || 0.36;
        game.zombies.forEach((z) => {
          if (z.dead || z.side !== u.side) return;
          if (z.isCamo && !canSeeCamo) return;
          const dist = normDist(z.u, z.v, u.u, u.v);
          if (dist > effectiveRange * 1.06) return;
          const ang = Math.atan2((z.v - u.v) * viewH, (z.u - u.u) * viewW);
          let diff = Math.abs(ang - u.flameAngle);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff <= halfCone || dist < 0.045) {
            // Saniyede 1 direkt hasar (kalkanı da eritir!) + 2 sn süren Yanma etkisini sürekli yenile
            damageZombie(z, 1 * dt, { sourceUnit: u, armorPierce: true, silentHit: true });
            if (!z.dead) {
              z.flameBurnTimer = 2.0;
              z.flameBurnSourceUnit = u;
            }
          }
        });
        return;
      }

      u.cooldown -= dt * speedMult;
      if (u.cooldown > 0) return;

      const target = pickTarget(u, effectiveRange, canSeeCamo);
      if (!target) return;

      u.cooldown = baseCd;
      const heliActive =
        u.side === 'player' &&
        hasPlayerHeroId('hero-korucu-canikli') &&
        game.summons.some((s) => s.type === 'helicopter' && !s.exiting);
      const dmgMult = 1 + radarDmg + (heliActive && !u.isHero ? 0.15 : 0);
      if (u.isHero) fireHeroAttack(u, target, dmgMult);
      else fireTowerAttack(u, target, dmgMult, canSeeCamo);
    });

    // Çağrılan birimler (Taret, Ters Asker, Döner Dükkanı & Korucu Canikli Helikopteri)
    for (let i = game.summons.length - 1; i >= 0; i -= 1) {
      const s = game.summons[i];
      if (s.type === 'helicopter') {
        if (!s.exiting) {
          s.ttl -= dt;
          if (s.ttl <= 0) {
            s.exiting = true;
            if (AUDIO() && typeof AUDIO().stopHelicopterLoop === 'function') {
              AUDIO().stopHelicopterLoop(0.75);
            }
          } else {
            // Zombilerin üzerinde süzül / devriye gez
            s.patrolPhase = (s.patrolPhase || 0) + dt * 1.4;
            const liveZ = game.zombies
              .filter((z) => !z.dead && z.side === s.side)
              .sort((a, b) => b.progress - a.progress)[0];
            const goalU = liveZ
              ? Math.max(0.08, Math.min(0.42, liveZ.u + Math.cos(s.patrolPhase) * 0.04))
              : 0.24 + Math.cos(s.patrolPhase) * 0.11;
            const goalV = liveZ
              ? Math.max(0.14, Math.min(0.82, liveZ.v - 0.07 + Math.sin(s.patrolPhase * 1.3) * 0.04))
              : 0.48 + Math.sin(s.patrolPhase * 1.2) * 0.18;

            const du = goalU - s.u;
            const dv = goalV - s.v;
            if (Math.abs(du) > 0.004) s.facing = du >= 0 ? 1 : -1;
            const followK = 1 - Math.exp(-3.4 * dt);
            s.u += du * followK;
            s.v += dv * followK;

            // Altındaki minigun ile çok seri Zırh Delici tarama!
            s.fireCd -= dt;
            if (s.fireCd <= 0 && liveZ) {
              s.fireCd = 0.11;
              const muzzleU = s.u + 0.024 * (s.facing || 1);
              const muzzleV = s.v + 0.016;
              playSfx('shoot_piyade');
              spawnBulletSprite(muzzleU, muzzleV, liveZ.u, liveZ.v, BULLET_RIFLE_PATH, '#fbbf24', 17, 0.09);
              damageZombie(liveZ, 16, { sourceUnit: s.owner, armorPierce: true });
            }
          }
        } else {
          // 10 saniye dolunca haritanın dışına uçup gider
          s.facing = -1;
          s.u -= 0.36 * dt;
          s.v -= 0.18 * dt;
          s.exitTimer -= dt;
          if (s.exitTimer <= 0 || s.u < -0.25) {
            game.summons.splice(i, 1);
          }
        }
        continue;
      }

      if (s.type === 'mafia_guard') {
        s.cooldown -= dt;
        if (s.cooldown <= 0) {
          const target = game.zombies.find(
            (z) => !z.dead && z.side === s.side && normDist(z.u, z.v, s.u, s.v) <= s.range
          );
          if (target) {
            s.cooldown = s.attackSpeed;
            spawnBulletSprite(s.u, s.v - 0.02, target.u, target.v, BULLET_RIFLE_PATH, '#fbbf24', 14, 0.085);
            playSfx('shoot_piyade');
            damageZombie(target, s.damage, { sourceUnit: s.owner });
          }
        }
        continue;
      }

      s.ttl -= dt;
      if (s.ttl <= 0) {
        game.summons.splice(i, 1);
        continue;
      }

      if (s.type === 'doner_shop') {
        s.incomeAcc += s.incomePerSec * dt;
        if (s.incomeAcc >= 50) {
          game.playerCash += 50;
          s.incomeAcc -= 50;
          spawnFloatingText(s.u, s.v - 0.05, '+$50', '#4ade80');
        }
      } else if (s.type === 'turret') {
        s.cooldown -= dt;
        if (s.cooldown <= 0) {
          const target = game.zombies.find(
            (z) => !z.dead && z.side === s.side && normDist(z.u, z.v, s.u, s.v) <= s.range
          );
          if (target) {
            s.cooldown = s.attackSpeed;
            spawnProjectile(s.u, s.v, target.u, target.v, '#fb923c', 0.12, 0);
            playSfx('shoot_piyade');
            damageZombie(target, s.damage);
          }
        }
      } else if (s.type === 'marcher') {
        const wp = s.waypoints[s.wpIndex];
        if (wp) {
          const d = normDist(s.u, s.v, wp.u, wp.v);
          const step = s.speed * dt;
          if (d <= step) s.wpIndex += 1;
          else {
            s.u += (wp.u - s.u) * (step / d);
            s.v += (wp.v - s.v) * (step / d);
          }
        }

        const collided = game.zombies.find(
          (z) => !z.dead && z.side === s.side && normDist(z.u, z.v, s.u, s.v) < 0.025
        );
        if (collided) {
          damageZombie(collided, s.damage * 2);
          game.summons.splice(i, 1);
          continue;
        }

        s.cooldown -= dt;
        if (s.cooldown <= 0) {
          const target = game.zombies.find(
            (z) => !z.dead && z.side === s.side && normDist(z.u, z.v, s.u, s.v) <= s.range
          );
          if (target) {
            s.cooldown = s.attackSpeed;
            spawnProjectile(s.u, s.v, target.u, target.v, '#f59e0b', 0.1, 0);
            playSfx('shoot_piyade');
            damageZombie(target, s.damage);
          }
        }
      }
    }

    // Efektler (Parabolik Havan Patlaması, Dev Yumruk/Pasta İnişi & Partiküller dahil)
    for (let i = game.effects.length - 1; i >= 0; i -= 1) {
      const e = game.effects[i];
      e.age += dt;
      if (e.type === 'particle') {
        e.u += e.vu * dt;
        e.v += e.vv * dt;
      } else if (e.type === 'giant_slam' && !e.impacted && e.age >= e.duration * 0.45) {
        e.impacted = true;
        if (typeof e.onImpact === 'function') e.onImpact();
      }
      if (e.age >= e.duration) {
        if (e.type === 'projectile' && e.aoeRadius > 0) {
          spawnRingEffect(e.toU, e.toV, e.aoeRadius, e.color, 0.28);
        } else if (e.type === 'mortar_shell' && e.payload) {
          const p = e.payload;
          if (p.side === 'player') playSfx('explosion');
          // Turuncu/sarı patlama halkası + duman partikülleri
          spawnRingEffect(e.toU, e.toV, p.aoeRad, '#f97316', 0.36);
          spawnRingEffect(e.toU, e.toV, p.aoeRad * 0.62, '#fde047', 0.25);
          spawnSmokeBurst(e.toU, e.toV, '#475569', 9, 0.045);

          game.zombies.forEach((z) => {
            if (!z.dead && z.side === p.side && normDist(z.u, z.v, e.toU, e.toV) <= p.aoeRad) {
              damageZombie(z, p.damage, { armorPierce: true, sourceUnit: p.sourceUnit });
              if (p.stunDuration > 0) z.stunTimer = Math.max(z.stunTimer, p.stunDuration);
            }
          });

          if (p.leavePoisonCake) {
            spawnPoisonCakeZone(e.toU, e.toV, p.aoeRad * 0.9);
          }
        }
        game.effects.splice(i, 1);
      }
    }

    if (!game.isOnline) {
      updateBotAI(dt);
    }
  }

  function checkGameOver(reason = '') {
    if (game.over) return;
    if (game.playerHp <= 0 || game.botHp <= 0) {
      game.over = true;
      const surBtn = document.getElementById('surrender-battle-btn');
      if (surBtn) surBtn.hidden = true;
      const won = game.botHp <= 0;
      // MAÇIN YILDIZI (MVP) hesapla
      const candidates = [
        ...(game.soldUnitRecords || []),
        ...game.units
          .filter((u) => u.side === 'player')
          .map((u) => ({
            name: u.isHero && u.skin ? u.skin.name : u.def.name,
            image: getUnitDisplayImage(u),
            damageDealt: u.damageDealt || 0,
            kills: u.kills || 0
          }))
      ];
      candidates.sort((a, b) => b.damageDealt - a.damageDealt);
      const mvp = candidates[0] || null;

      let rewardText = '';
      if (hudCallbacks && hudCallbacks.onMatchEnd) {
        const heroDmg = game.playerHeroUnit ? (game.playerHeroUnit.damageDealt || 0) : 0;
        rewardText = hudCallbacks.onMatchEnd(won, {
          heroId: game.selectedHero ? game.selectedHero.id : null,
          heroDamage: heroDmg,
          round: game.round,
          mapName: (activeMap && activeMap.name) || 'Askeri Cephe',
          mvpName: mvp && mvp.damageDealt > 0 ? mvp.name : 'Yok',
          mvpDamage: mvp ? Math.round(mvp.damageDealt) : 0,
          reason
        }) || '';
      }
      if (hud.resultOverlay) {
        hud.resultTitle.textContent = won ? 'ZAFER!' : 'YENİLGİ!';
        const totalDamage = Math.round(
          candidates.reduce((sum, c) => sum + (c.damageDealt || 0), 0)
        );
        const summaryPrefix =
          reason === 'opponent_forfeit'
            ? '🏳️ Rakip maçtan ayrıldı veya bağlantısı koptu! Hükmen ZAFER kazandın! '
            : won
              ? `Rakip üssü ${game.round}. turda yıkıldı! `
              : `Üssün ${game.round}. turda düştü. `;
        hud.resultSummary.innerHTML = `
          <div>${summaryPrefix}${rewardText}</div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px;font-variant-numeric:tabular-nums;">
            <div style="padding:6px;border-radius:6px;background:rgba(15,23,19,0.9);border:1px solid rgba(148,163,184,0.25);">
              <div style="font-size:0.65rem;color:#94a3b8;">TUR</div>
              <strong style="font-size:0.9rem;color:#f8fafc;">${game.round}</strong>
            </div>
            <div style="padding:6px;border-radius:6px;background:rgba(15,23,19,0.9);border:1px solid rgba(148,163,184,0.25);">
              <div style="font-size:0.65rem;color:#94a3b8;">YOK EDİLEN</div>
              <strong style="font-size:0.9rem;color:#4ade80;">☠️ ${game.zombiesDefeated}</strong>
            </div>
            <div style="padding:6px;border-radius:6px;background:rgba(15,23,19,0.9);border:1px solid rgba(148,163,184,0.25);">
              <div style="font-size:0.65rem;color:#94a3b8;">TOPLAM HASAR</div>
              <strong style="font-size:0.9rem;color:#fde047;">💥 ${totalDamage.toLocaleString('tr-TR')}</strong>
            </div>
          </div>
        `;

        if (hud.resultMvpBox && mvp && mvp.damageDealt > 0) {
          hud.resultMvpImg.src = encodeURI(mvp.image);
          hud.resultMvpName.textContent = mvp.name;
          hud.resultMvpStats.textContent = `💥 ${Math.round(mvp.damageDealt).toLocaleString('tr-TR')} Hasar • ☠️ ${mvp.kills} Zombi`;
          hud.resultMvpBox.hidden = false;
        } else if (hud.resultMvpBox) {
          hud.resultMvpBox.hidden = true;
        }

        hud.resultOverlay.hidden = false;
      }
    }
  }

  /* =========================================================
     TAM EKRAN CANVAS ÇİZİMİ (%100 VIEWPORT, SIFIR SİYAH BOŞLUK)
     ========================================================= */
  function drawSprite(img, cx, cy, heightPx, alpha = 1) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const w = heightPx * aspect;
    const h = heightPx;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, cx - w / 2, cy - h + heightPx * 0.12, w, h);
    ctx.restore();
  }

  function drawRangeCircle(u, v, rangeNorm, strokeColor, fillColor) {
    const cx = u * viewW;
    const cy = v * viewH;
    const rx = rangeNorm * viewW;
    const ry = (rangeNorm / 0.58) * viewH;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.restore();
  }

  function renderFrame() {
    if (!ctx || !game) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);

    // Kamera Zoom / Pan + Ekran Sarsıntısı (Screen Shake) dönüşümü
    let shakeX = 0;
    let shakeY = 0;
    if (game.shakeTimer > 0) {
      const mag = game.shakeIntensity * (game.shakeTimer / 0.28);
      shakeX = (Math.random() - 0.5) * mag * 2;
      shakeY = (Math.random() - 0.5) * mag * 2;
    }

    ctx.save();
    ctx.translate(cam.panX + shakeX, cam.panY + shakeY);
    ctx.scale(cam.zoom, cam.zoom);

    // 1. Tam Ekran Özel Harita (kenarlarda SIFIR siyah boşluk)
    if (mapImg && mapImg.complete && mapImg.naturalWidth > 0) {
      ctx.drawImage(mapImg, 0, 0, viewW, viewH);
    } else {
      ctx.fillStyle = '#1b261e';
      ctx.fillRect(0, 0, viewW, viewH);
    }

    // 1.5 Zehirli Pasta Alanları & Elektrik Tuzağı
    game.groundZones.forEach((gz) => {
      if (gz.type === 'electric_trap') {
        const pulse = 0.72 + Math.sin(performance.now() * 0.015) * 0.28;
        const cx = gz.u * viewW;
        const cy = gz.v * viewH;
        // Bunker Prototipi kostümü aktifse tuzağın altında zırhlı tehlike dokusu kaplaması göster
        const isBunkerSkin = Boolean(
          gz.owner && gz.owner.skin && gz.owner.skin.id === 'skin-ustun-bunker-prototipi'
        );
        if (isBunkerSkin) {
          const hazTex = getImage(BUNKER_HAZARD_TEX_PATH);
          if (hazTex && hazTex.complete && hazTex.naturalWidth > 0) {
            const radPx = gz.radiusNorm * viewW;
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
            ctx.clip();
            ctx.globalAlpha = 0.55;
            ctx.drawImage(hazTex, cx - radPx, cy - radPx, radPx * 2, radPx * 2);
            ctx.restore();
          }
        }
        drawRangeCircle(
          gz.u,
          gz.v,
          gz.radiusNorm,
          `rgba(56, 189, 248, ${0.65 * pulse + 0.25})`,
          'rgba(56, 189, 248, 0.18)'
        );
        const trapImg = getImage(ELECTRIC_TRAP_PATH);
        if (trapImg && trapImg.complete && trapImg.naturalWidth > 0) {
          const sz = Math.max(46, viewH * 0.088);
          ctx.save();
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 14 * pulse;
          ctx.drawImage(trapImg, cx - sz / 2, cy - sz / 2, sz, sz);
          ctx.restore();
        }
        ctx.save();
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(9, 13, 11, 0.92)';
        const lbl = `⚡ ${Math.ceil(gz.ttl)}s`;
        ctx.strokeText(lbl, cx, cy - 26);
        ctx.fillStyle = '#fde047';
        ctx.fillText(lbl, cx, cy - 26);
        ctx.restore();
      } else {
        drawRangeCircle(
          gz.u,
          gz.v,
          gz.radiusNorm,
          'rgba(236, 72, 153, 0.85)',
          'rgba(132, 204, 22, 0.26)'
        );
      }
    });

    // 2. Radar auraları & Seçili kule menzil dairesi
    game.units.forEach((u) => {
      if (!u.isHero && u.computed && u.computed.buffAura) {
        const col = u.level >= 3 ? 'rgba(245, 158, 11, 0.55)' : 'rgba(34, 197, 94, 0.45)';
        const fill = u.level >= 3 ? 'rgba(245, 158, 11, 0.09)' : 'rgba(34, 197, 94, 0.08)';
        drawRangeCircle(u.u, u.v, u.range, col, fill);
      }
    });

    if (game.inspectedUnit) {
      drawRangeCircle(
        game.inspectedUnit.u,
        game.inspectedUnit.v,
        game.inspectedUnit.range,
        'rgba(245, 158, 11, 0.92)',
        'rgba(245, 158, 11, 0.16)'
      );
    }

    // 3. Tüm dinamik varlıkları Y (v) eksenine göre sırala (2.5D derinlik)
    const drawList = [];
    game.units.forEach((u) => drawList.push({ kind: 'unit', v: u.v, obj: u }));
    game.zombies.forEach((z) => {
      if (!z.dead) drawList.push({ kind: 'zombie', v: z.v, obj: z });
    });
    game.summons.forEach((s) => drawList.push({ kind: 'summon', v: s.v, obj: s }));
    drawList.sort((a, b) => a.v - b.v);

    const unitBaseH = Math.max(54, viewH * 0.104);
    const heroBaseH = Math.max(72, viewH * 0.14);
    const zombieBaseH = Math.max(42, viewH * 0.078);

    drawList.forEach((item) => {
      if (item.kind === 'unit') {
        const u = item.obj;
        const cx = u.u * viewW;
        const cy = u.v * viewH;
        const h = u.isHero ? heroBaseH : unitBaseH;

        // Dairesel yumuşak zemin gölgesi
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, h * 0.34, h * 0.16, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
        ctx.fill();
        ctx.lineWidth = u === game.inspectedUnit ? 2.5 : 1.5;
        ctx.strokeStyle = u.isHero
          ? u.def.accentColor || '#f59e0b'
          : u.side === 'player'
            ? u.level === 3
              ? '#f59e0b'
              : u.level === 2
                ? '#38bdf8'
                : '#22c55e'
            : '#ef4444';
        ctx.stroke();
        ctx.restore();

        const imgPath = getUnitDisplayImage(u);
        const primaryImg = getImage(imgPath);
        const drawImg =
          primaryImg && primaryImg.complete && primaryImg.naturalWidth > 0
            ? primaryImg
            : getImage(u.def.image);

        // Squish (scaleX: 1.15, scaleY: 0.88 -> 120ms) & hafif geri tepme (recoil)
        let scaleX = 1;
        let scaleY = 1;
        let recoilX = 0;
        let recoilY = 0;
        if (u.animTimer > 0) {
          const p = u.animTimer / 0.12;
          scaleX = 1 + 0.15 * p;
          scaleY = 1 - 0.12 * p;
          const kick = 4.5 * Math.sin(p * Math.PI);
          recoilX = -u.recoilDirU * kick;
          recoilY = -u.recoilDirV * kick;
        }

        ctx.save();
        ctx.translate(cx + recoilX, cy + recoilY);
        ctx.scale(scaleX * (u.facing || 1), scaleY);
        // ASKER BOOST aktifken oyuncu askerleri sarı parlar; Dodi Overclock yeşil elektrik parıltısı verir
        const dodiOverclock = u.isHero && u.def.id === 'hero-teknoloji-uzmani-dodi' ? Math.max(0, (u.overclockMult || 1) - 1) : 0;
        if (dodiOverclock > 0.08) {
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 10 + dodiOverclock * 12;
        } else if (u.side === 'player' && game.boosts.towerActiveTimer > 0) {
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 18;
        } else if (!u.isHero && u.level >= 3) {
          ctx.shadowColor = 'rgba(245, 158, 11, 0.7)';
          ctx.shadowBlur = 12;
        }
        drawSprite(drawImg, 0, 0, h, 1);
        ctx.restore();

        // Dodi Overclock hız halkası & göstergesi
        if (dodiOverclock > 0.08) {
          ctx.save();
          ctx.strokeStyle = `rgba(74, 222, 128, ${0.35 + dodiOverclock * 0.25})`;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.ellipse(cx, cy - h * 0.1, h * 0.42, h * 0.2, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = 'bold 11px "Chakra Petch", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#4ade80';
          ctx.fillText(`⚡${(u.overclockMult || 1).toFixed(1)}x`, cx, cy - h - 2);
          ctx.restore();
        }

        // AĞIR KESKİN NİŞANCI: 5 sn ince parlak kırmızı lazer çizgisi + Bazrcan dönen nişangah imleci (sniper_reticle.png)
        if (!u.isHero && u.def.id === 'tower-agir-sniper' && u.heavyState === 'aim' && u.aimTarget && !u.aimTarget.dead) {
          const muzzle = getUnitMuzzleNorm(u);
          const mx = muzzle.u * viewW;
          const my = muzzle.v * viewH;
          const zx = u.aimTarget.u * viewW;
          const zy = u.aimTarget.v * viewH - 22;
          const leftSec = Math.max(0.1, 25 - (u.heavyCycle || 20));
          const progress = Math.max(0, Math.min(1, ((u.heavyCycle || 20) - 20) / 5));

          ctx.save();
          // İnce parlak kırmızı lazer çizgisi
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.92)';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 8 + progress * 8;
          ctx.lineWidth = 1.8 + progress * 0.9;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(zx, zy);
          ctx.stroke();

          // Bazrcan aktif yeteneğindeki dönen dairesel nişangah imleci (sniper_reticle.png) zombiyle birlikte hareket eder
          ctx.save();
          ctx.translate(zx, zy);
          ctx.rotate(performance.now() * 0.004);
          const reticleImg = getImage(SNIPER_RETICLE_PATH);
          const retSz = 56 - progress * 12;
          if (reticleImg && reticleImg.complete && reticleImg.naturalWidth > 0) {
            ctx.drawImage(reticleImg, -retSz / 2, -retSz / 2, retSz, retSz);
          } else {
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, retSz * 0.4, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();

          ctx.font = 'bold 11px "Chakra Petch", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fca5a5';
          ctx.fillText(`🎯 ${leftSec.toFixed(1)}s`, zx, zy - retSz * 0.5 - 4);
          ctx.restore();
        }

        if (!u.isHero && u.computed && u.computed.isFlamethrower && u.flameActive) {
          const flameImg = getImage(FLAME_STREAM_PATH);
          if (flameImg && flameImg.complete && flameImg.naturalWidth > 0) {
            const muzzle = getUnitMuzzleNorm(u);
            const mx = muzzle.u * viewW;
            const my = muzzle.v * viewH;
            const nowMs = performance.now();
            const flickerLen = 0.92 + Math.sin(nowMs * 0.032 + u.uid) * 0.1;
            const flickerW = 0.92 + Math.cos(nowMs * 0.027 + u.uid * 2) * 0.12;
            const coneLen = u.range * viewW * 1.02 * flickerLen;
            const coneW = coneLen * Math.tan(u.computed.coneHalfAngle || 0.36) * 2.15 * flickerW;

            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(u.flameAngle);
            ctx.globalAlpha = 0.9;
            ctx.drawImage(flameImg, 0, -coneW / 2, coneLen, coneW);
            ctx.restore();
          }
        }

        // Bomba Zombisi sersemletme efekti (dönen yıldız/şok ikonu)
        if (u.stunTimer > 0) {
          const tNow = performance.now() * 0.008;
          ctx.save();
          ctx.translate(cx, cy - h - 2);
          for (let k = 0; k < 3; k += 1) {
            const ang = tNow + (k * Math.PI * 2) / 3;
            const sx = Math.cos(ang) * 14;
            const sy = Math.sin(ang) * 5;
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#facc15';
            ctx.fillText('⚡', sx, sy);
          }
          ctx.restore();
        }

        // KOMUTAN MAÇ İÇİ SEVİYE ROZETİ (Lv. X) VE HER 5 SEVİYEDE KOZMETİK OVERLAY (Lv 5/10/15/20)
        if (u.isHero) {
          const mLvl = u.inMatchLevel || 1;
          const nowT = performance.now() * 0.003;
          const dir = u.facing || 1;
          const isArmed =
            u.def.id === 'hero-bazrcan' ||
            u.def.id === 'hero-korucu-canikli' ||
            u.def.id === 'hero-agir-komutan-durukan' ||
            u.def.id === 'hero-ustun-yasam-formu' ||
            u.def.id === 'hero-ayibogan-firat';
          const isArhan = u.def.id === 'hero-arhan-hoca';

          if (mLvl >= 5) {
            ctx.save();
            // Lv 20: Dönen altın elit komutan aurası
            if (mLvl >= 20) {
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.88)';
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 14;
              ctx.lineWidth = 2.4;
              ctx.setLineDash([7, 5]);
              ctx.lineDashOffset = -nowT * 18;
              ctx.beginPath();
              ctx.ellipse(cx, cy - h * 0.06, h * 0.48, h * 0.21, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
            } else if (mLvl >= 15) {
              // Lv 15: Taktik enerji halkası / omuz parıltısı
              ctx.strokeStyle = isArhan ? 'rgba(249, 115, 22, 0.85)' : 'rgba(56, 189, 248, 0.78)';
              ctx.shadowColor = isArhan ? '#f97316' : '#38bdf8';
              ctx.shadowBlur = 12;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(cx, cy - h * 0.08, h * 0.42, h * 0.18, 0, 0, Math.PI * 2);
              ctx.stroke();
            }

            if (isArhan) {
              // Arhan Hoca: Lv 5 beyaz dövüş bandajı (el sargısı), Lv 10 bilek enerjisi, Lv 15 alevli yumruk
              const fistX = cx + dir * h * 0.22;
              const fistY = cy - h * 0.46;
              ctx.fillStyle = '#f8fafc';
              ctx.strokeStyle = '#cbd5e1';
              ctx.lineWidth = 1.2;
              ctx.fillRect(fistX - 5, fistY - 3, 10, 6);
              ctx.strokeRect(fistX - 5, fistY - 3, 10, 6);
              if (mLvl >= 10) {
                ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(fistX, fistY, 7 + Math.sin(nowT * 3) * 1.5, 0, Math.PI * 2);
                ctx.stroke();
              }
              if (mLvl >= 15) {
                ctx.fillStyle = 'rgba(249, 115, 22, 0.45)';
                ctx.shadowColor = '#f97316';
                ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.arc(fistX, fistY, 10 + Math.sin(nowT * 4) * 2, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (isArmed) {
              // Silahlı Komutanlar: Lv 5 kırmızı nokta / taktik dürbün, Lv 10 namlu eklentisi / parlak şarjör
              const gunX = cx + dir * h * 0.24;
              const gunY = cy - h * 0.56;
              ctx.fillStyle = '#ef4444';
              ctx.shadowColor = '#ef4444';
              ctx.shadowBlur = 7;
              ctx.beginPath();
              ctx.arc(gunX, gunY, 2.8, 0, Math.PI * 2);
              ctx.fill();
              if (mLvl >= 10) {
                ctx.strokeStyle = '#38bdf8';
                ctx.shadowColor = '#38bdf8';
                ctx.shadowBlur = 8;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(gunX + dir * 4, gunY + 2);
                ctx.lineTo(gunX + dir * 12, gunY + 2);
                ctx.stroke();
              }
            } else {
              // Diğer Komutanlar: Lv 5 aksesuar parıltısı, Lv 10 güç halkası
              ctx.fillStyle = '#fde047';
              ctx.shadowColor = '#facc15';
              ctx.shadowBlur = 8;
              ctx.beginPath();
              ctx.arc(cx + dir * h * 0.12, cy - h * 0.72, 2.6, 0, Math.PI * 2);
              ctx.fill();
              if (mLvl >= 10 && mLvl < 15) {
                ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.ellipse(cx, cy - h * 0.06, h * 0.38, h * 0.16, 0, 0, Math.PI * 2);
                ctx.stroke();
              }
            }
            ctx.restore();
          }

          ctx.save();
          ctx.font = 'bold 11px "Chakra Petch", sans-serif';
          ctx.textAlign = 'center';
          const lvTxt = `Lv.${mLvl}`;
          const badgeY = cy - h - 4;
          ctx.fillStyle = 'rgba(9, 13, 11, 0.86)';
          ctx.fillRect(cx - 18, badgeY - 11, 36, 14);
          ctx.strokeStyle = mLvl >= 20 ? '#fbbf24' : mLvl >= 10 ? '#38bdf8' : '#22c55e';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(cx - 18, badgeY - 11, 36, 14);
          ctx.fillStyle = mLvl >= 20 ? '#fde68a' : '#ffffff';
          ctx.fillText(lvTxt, cx, badgeY);
          ctx.restore();
        }

        // Lv2..Lv5 yıldız / seviye rozeti
        if (!u.isHero && u.level > 1) {
          ctx.save();
          ctx.font = 'bold 12px "Chakra Petch", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = u.level >= 5 ? '#fde047' : u.level >= 3 ? '#fbbf24' : '#38bdf8';
          ctx.strokeStyle = '#090d0b';
          ctx.lineWidth = 3;
          const label = u.level >= 4 ? `★ LV.${u.level}` : u.level === 3 ? '★★★' : '★★';
          ctx.strokeText(label, cx, cy - h + 6);
          ctx.fillText(label, cx, cy - h + 6);
          ctx.restore();
        }
      } else if (item.kind === 'zombie') {
        const z = item.obj;
        const cx = z.u * viewW;
        const cy = z.v * viewH;
        const isMegaBoss = z.id === 'mega_boss' || Boolean(z.def.isMegaBoss);
        const isBoss = z.id === 'boss' || isMegaBoss;
        const h = isMegaBoss ? zombieBaseH * 2.0 : isBoss ? zombieBaseH * 1.55 : zombieBaseH;

        // Canlı yürüme animasyonu (hafif sağa-sola sallanma + minik adım zıplaması)
        const wpPhase = z.walkPhase || 0;
        const wobble = z.stunTimer > 0 ? 0 : Math.sin(wpPhase) * 0.085;
        const bounceY = z.stunTimer > 0 ? 0 : -Math.abs(Math.sin(wpPhase)) * (isBoss ? 3.5 : 5.2);

        // Gölge
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, h * 0.3, h * 0.14, 0, 0, Math.PI * 2);
        ctx.fillStyle = z.isCamo ? 'rgba(0, 0, 0, 0.24)' : 'rgba(0, 0, 0, 0.48)';
        ctx.fill();
        ctx.restore();

        // ZOMBİ BOOST aktifken boosted zombiler kırmızı parlar; Kamuflajlı zombiler yarı saydam yürür
        const isRedBoosted =
          (z.side === 'bot' && game.boosts.zombieActiveTimer > 0) ||
          (z.side === 'player' && game.boosts.playerSideZombieBoostTimer > 0);
        const spriteAlpha = z.isCamo ? 0.48 : 1;

        ctx.save();
        ctx.translate(cx, cy + bounceY);
        ctx.rotate(wobble);
        if (z.hitFlashTimer > 0) {
          // 100ms net kırmızı hasar flashı (Red Hit Tint)
          ctx.filter = 'sepia(1) saturate(6) hue-rotate(-50deg) brightness(1.12)';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 14;
        } else if (isRedBoosted) {
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 16;
        } else if (z.shieldHp > 0) {
          ctx.shadowColor = 'rgba(56, 189, 248, 0.65)';
          ctx.shadowBlur = 10;
        }
        drawSprite(getImage(z.def.image), 0, 0, h, spriteAlpha);
        ctx.filter = 'none';
        // Yanma Etkisi (burn_effect.png): Alev Makinesi veya Ejderha Nefesi yanması aktifken titreyip parlar
        if ((z.flameBurnTimer > 0 || z.burnTimer > 0)) {
          const burnImg = getImage(BURN_EFFECT_PATH);
          if (burnImg && burnImg.complete && burnImg.naturalWidth > 0) {
            const bPulse = 0.88 + Math.sin(performance.now() * 0.025 + z.uid) * 0.14;
            ctx.globalAlpha = 0.88;
            drawSprite(burnImg, 0, 2, h * 0.92 * bPulse, 0.88);
          }
        }
        ctx.restore();

        // TÜM ZOMBİLER İÇİN KOMPAKT KALPLİ KIRMIZI SIVI CAN BARI (32x6px normal, Boss'larda büyük)
        {
          const barW = isMegaBoss ? 76 : isBoss ? 58 : 32;
          const barH = isMegaBoss ? 9 : isBoss ? 8 : 6;
          const heartR = isBoss ? 5.2 : 4.0;
          const totalW = barW + heartR * 1.4;
          const bx = cx - totalW / 2 + heartR * 1.15;
          const by = cy - h - (isBoss ? 8 : 5) + bounceY * 0.45;
          const ratio = Math.max(0, Math.min(1, z.hp / Math.max(1, z.maxHp)));
          const trailRatio = Math.max(ratio, Math.min(1, (typeof z.displayHp === 'number' ? z.displayHp : z.hp) / Math.max(1, z.maxHp)));
          const waveT = performance.now() * 0.008 + z.uid * 1.3;

          ctx.save();
          // Kalkanlı Zombide kalkan barı üstte ince mavi çizgi olarak görünür
          if (z.shieldHp > 0 && z.maxShieldHp > 0) {
            const sRatio = Math.max(0, Math.min(1, z.shieldHp / z.maxShieldHp));
            ctx.fillStyle = '#091522';
            ctx.fillRect(bx - 1, by - 4, barW + 2, 3);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(bx, by - 3.5, barW * sRatio, 2);
          }

          // Tank gövdesi & ince koyu çerçeve (#1a0505)
          ctx.fillStyle = 'rgba(26, 5, 5, 0.9)';
          ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);

          // Hasar yendiğinde anlık beyaz/açık kırmızı eksilme izi
          if (trailRatio > ratio + 0.004) {
            ctx.fillStyle = 'rgba(254, 202, 202, 0.92)';
            ctx.fillRect(bx, by, barW * trailRatio, barH);
          }

          // Dalgalı / akışkan kırmızı sıvı dolgusu (vibrant red fluid)
          const fillW = barW * ratio;
          if (fillW > 0.5) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(bx, by, barW, barH);
            ctx.clip();

            const grad = ctx.createLinearGradient(bx, by, bx, by + barH);
            grad.addColorStop(0, '#ff6b6b');
            grad.addColorStop(0.45, '#ef4444');
            grad.addColorStop(1, '#b91c1c');
            ctx.fillStyle = grad;

            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + fillW, by);
            // Sağ sıvı yüzeyinde akışkan dalga menisküsü
            const midY = by + barH * 0.5;
            const waveAmp = ratio < 0.99 ? Math.min(2.2, barH * 0.32) : 0.6;
            const waveX = Math.sin(waveT) * waveAmp;
            ctx.quadraticCurveTo(bx + fillW + waveX, midY, bx + fillW, by + barH);
            ctx.lineTo(bx, by + barH);
            ctx.closePath();
            ctx.fill();

            // Üst cam parlama çizgisi
            ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
            ctx.fillRect(bx, by + 0.6, fillW, Math.max(1, barH * 0.24));
            ctx.restore();
          }

          // Dış ince çerçeve
          ctx.strokeStyle = '#1a0505';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx - 0.5, by - 0.5, barW + 1, barH + 1);

          // Sol tarafta şirin 2D stilize kırmızı sıvılı Kalp (Heart) ikonu
          const hx = bx - heartR * 0.55;
          const hy = by + barH * 0.5;
          const hs = heartR;
          ctx.beginPath();
          ctx.moveTo(hx, hy + hs * 0.72);
          ctx.bezierCurveTo(hx - hs * 1.15, hy + hs * 0.05, hx - hs * 0.95, hy - hs * 0.95, hx, hy - hs * 0.32);
          ctx.bezierCurveTo(hx + hs * 0.95, hy - hs * 0.95, hx + hs * 1.15, hy + hs * 0.05, hx, hy + hs * 0.72);
          ctx.closePath();
          ctx.fillStyle = '#3b0a0a';
          ctx.fill();

          ctx.save();
          ctx.clip();
          const heartFillTop = hy + hs * 0.72 - (hs * 1.65) * ratio;
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(hx - hs * 1.3, heartFillTop, hs * 2.6, hs * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
          ctx.fillRect(hx - hs * 0.55, hy - hs * 0.42, hs * 0.38, hs * 0.28);
          ctx.restore();

          ctx.strokeStyle = '#1a0505';
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();
        }
      } else if (item.kind === 'summon') {
        const s = item.obj;
        if (s.type === 'helicopter') return; // Helikopter tüm zemin varlıklarının üstünde uçarak çizilir
        const cx = s.u * viewW;
        const cy = s.v * viewH;

        let h = unitBaseH * 0.85;
        if (s.type === 'doner_shop') h = unitBaseH * 1.28;
        else if (s.type === 'marcher') h = unitBaseH * 0.84;

        // Yumuşak zemin gölgesi
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, h * 0.34, h * 0.15, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fill();
        ctx.restore();

        const imgPath = SUMMON_IMAGES[s.type];
        if (imgPath) {
          drawSprite(getImage(imgPath), cx, cy, h, 1);
        }
      }
    });

    // 3.5 KORUCU CANİKLİ SALDIRI HELİKOPTERİ (tüm birimlerin üzerinde uçar)
    game.summons.forEach((s) => {
      if (s.type !== 'helicopter') return;
      const cx = s.u * viewW;
      const bobY = Math.sin(performance.now() * 0.01) * 5;
      const cy = s.v * viewH + bobY;
      const heliH = Math.max(88, viewH * 0.165);

      // Yerdeki yüksekten düşen gölge
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 54, heliH * 0.45, heliH * 0.16, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fill();
      ctx.restore();

      const heliImg = getImage(HELICOPTER_PATH);
      if (heliImg && heliImg.complete && heliImg.naturalWidth > 0) {
        const aspect = heliImg.naturalWidth / heliImg.naturalHeight;
        const w = heliH * aspect;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(s.facing || 1, 1);
        ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
        ctx.shadowBlur = 14;
        ctx.drawImage(heliImg, -w / 2, -heliH / 2, w, heliH);
        ctx.restore();
      }
    });

    // 4. Mermiler, Namlu Lazer İzleri, Patlama Halkaları ve Süzülen Yazılar (+$50)
    game.effects.forEach((e) => {
      const t = Math.min(1, e.age / e.duration);
      if (e.type === 'bullet_sprite') {
        // Gerçekçi mermi projektili (bullet_*.png) + arkasında sade hafif mermi izi (tracer trail) + namlu parlaması
        const x1 = e.fromU * viewW;
        const y1 = e.fromV * viewH;
        const x2 = e.toU * viewW;
        const y2 = e.toV * viewH - 18;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        const tailT = Math.max(0, t - 0.32);
        const tx = x1 + (x2 - x1) * tailT;
        const ty = y1 + (y2 - y1) * tailT;
        const angle = Math.atan2(y2 - y1, x2 - x1);

        ctx.save();
        // Sade mermi izi (tracer trail)
        ctx.strokeStyle = e.trailColor || '#fbbf24';
        ctx.globalAlpha = Math.max(0, (1 - t * 0.6) * 0.65);
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Dinamik Namlu Ucu Alevi (effects/muzzle_flash.webp — hedef açısına göre döndürülmüş 75ms ölçek/opaklık efekti)
        if (t < 0.68) {
          const fp = 1 - t / 0.68;
          const flashImg = getImage(MUZZLE_FLASH_PATH);
          ctx.save();
          ctx.translate(x1, y1);
          ctx.rotate(angle);
          ctx.globalAlpha = Math.min(1, fp * 1.15);
          if (flashImg && flashImg.complete && flashImg.naturalWidth > 0) {
            const fSize = (28 + (e.heightPx || 18) * 0.7) * (0.75 + 0.45 * Math.sin(fp * Math.PI * 0.65));
            const fAspect = flashImg.naturalWidth / flashImg.naturalHeight;
            ctx.drawImage(flashImg, -fSize * 0.18, -fSize * 0.5, fSize * fAspect, fSize);
          } else {
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(0, 0, 7 * fp, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Dönen yönlü mermi sprite'ı
        const bImg = getImage(e.imagePath);
        ctx.globalAlpha = 1;
        ctx.translate(px, py);
        ctx.rotate(angle);
        if (bImg && bImg.complete && bImg.naturalWidth > 0) {
          const bh = e.heightPx || 18;
          const bw = bh * (bImg.naturalWidth / bImg.naturalHeight);
          ctx.drawImage(bImg, -bw * 0.65, -bh / 2, bw, bh);
        } else {
          ctx.fillStyle = e.trailColor || '#fbbf24';
          ctx.fillRect(-6, -2, 12, 4);
        }
        ctx.restore();
      } else if (e.type === 'laser_tracer') {
        // Silahın tam namlu ucundan (muzzle offset) hedefe anlık parlak sarı/kırmızı lazer izli mermi
        let mx = e.fromU * viewW;
        let my = e.fromV * viewH;
        const tx = e.toU * viewW;
        const ty = e.toV * viewH - 18;
        if (!e.isExactMuzzle) {
          my -= 24;
          const dx = tx - mx;
          const dy = ty - my;
          const dist = Math.hypot(dx, dy) || 1;
          const muzzleDist = Math.min(22, dist * 0.35);
          mx += (dx / dist) * muzzleDist;
          my += (dy / dist) * muzzleDist;
        }
        const alpha = Math.max(0, 1 - t * t);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        // Dış parlak lazer halesi
        ctx.strokeStyle = e.color;
        ctx.shadowColor = e.color;
        ctx.shadowBlur = 10;
        ctx.lineWidth = e.width || 2.6;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Beyaz-sıcak çekirdek çizgi
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, (e.width || 2.6) * 0.42);
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Namlu ucu parlaması (muzzle flash)
        const flashR = (5.5 + (e.width || 2.6) * 0.9) * (1 - t * 0.5);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mx, my, flashR * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = e.color;
        ctx.globalAlpha = alpha * 0.72;
        ctx.beginPath();
        ctx.arc(mx, my, flashR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (e.type === 'offmap_laser') {
        // Bazrcan Harita Dışı Kalın Keskin Nişancı Lazer Işını (Hitman Efsanevi: çift katmanlı altın-kırmızı suikast lazeri!)
        const x1 = e.fromU * viewW;
        const y1 = e.fromV * viewH;
        const x2 = e.toU * viewW;
        const y2 = e.toV * viewH - 20;
        const alpha = Math.max(0, 1 - t);
        const beamW = (e.isHitmanGoldRed ? 20 : 14) * (1 - t * 0.6);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        ctx.strokeStyle = e.isHitmanGoldRed ? '#ef4444' : (e.color || '#ef4444');
        ctx.shadowColor = e.isHitmanGoldRed ? '#fbbf24' : '#ef4444';
        ctx.shadowBlur = e.isHitmanGoldRed ? 30 : 24;
        ctx.lineWidth = beamW;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (e.isHitmanGoldRed) {
          ctx.shadowBlur = 14;
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = Math.max(4, beamW * 0.56);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(2, beamW * 0.28);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      } else if (e.type === 'giant_slam') {
        // Arhan Hoca Dev Yumruk / Pasta Mırık Dev Pasta İnişi
        const dropPhase = Math.min(1, t / 0.45);
        const easeDrop = dropPhase * dropPhase;
        const tx = e.toU * viewW;
        const ty = e.toV * viewH;
        const curY = -120 + (ty + 120) * easeDrop;
        const fade = t > 0.55 ? Math.max(0, 1 - (t - 0.55) / 0.45) : 1;
        const scale = t >= 0.45 ? 1 + 0.16 * Math.sin(((t - 0.45) / 0.55) * Math.PI) : 0.9 + 0.2 * easeDrop;
        const img = getImage(e.imagePath);

        ctx.save();
        ctx.translate(tx, curY);
        ctx.globalAlpha = fade;
        if (img && img.complete && img.naturalWidth > 0) {
          const h = e.sizePx * scale;
          const w = h * (img.naturalWidth / img.naturalHeight);
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
        }
        ctx.restore();
      } else if (e.type === 'hero_pop_vfx') {
        // Mencik Evrak Çantası / Dodi Tutkal / Mırık Pasta Büyüyen Parıltı
        const px = e.u * viewW;
        const py = e.v * viewH - t * 28;
        const scale = 0.5 + 0.85 * Math.sin(t * Math.PI * 0.75);
        const img = getImage(e.imagePath);
        ctx.save();
        ctx.translate(px, py);
        ctx.globalAlpha = Math.max(0, 1 - t * t);
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 16;
        if (img && img.complete && img.naturalWidth > 0) {
          const h = e.sizePx * scale;
          const w = h * (img.naturalWidth / img.naturalHeight);
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
        }
        ctx.restore();
      } else if (e.type === 'holo_scan') {
        // Teknoloji Uzmanı Dodi: Neon yeşil/kırmızı hologram tarama halkası
        const cx = e.u * viewW;
        const cy = e.v * viewH;
        const r = 18 + t * 52;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = e.color || '#22c55e';
        ctx.shadowColor = e.color || '#22c55e';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.ellipse(cx, cy - 16, r, r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(cx - r, cy - 16 - (t - 0.5) * 44);
        ctx.lineTo(cx + r, cy - 16 - (t - 0.5) * 44);
        ctx.stroke();
        ctx.restore();
      } else if (e.type === 'projectile') {
        const x1 = e.fromU * viewW;
        const y1 = e.fromV * viewH - 22;
        const x2 = e.toU * viewW;
        const y2 = e.toV * viewH - 14;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;

        ctx.save();
        ctx.strokeStyle = e.color;
        ctx.globalAlpha = (1 - t) * 0.75;
        ctx.lineWidth = e.aoeRadius > 0 ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(px, py, e.aoeRadius > 0 ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (e.type === 'ring') {
        const cx = e.u * viewW;
        const cy = e.v * viewH;
        const rx = e.radiusNorm * viewW * (0.45 + t * 0.65);
        const ry = (e.radiusNorm / 0.58) * viewH * (0.45 + t * 0.65);
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.8;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (e.type === 'mortar_shell') {
        // Parabolik (bombeli) Havan Mermisi: yükselirken büyür, alçalırken küçülür, uçuş açısına döner
        const x1 = e.fromU * viewW;
        const y1 = e.fromV * viewH - 24;
        const x2 = e.toU * viewW;
        const y2 = e.toV * viewH - 8;
        const peakPx = Math.max(85, Math.hypot(x2 - x1, y2 - y1) * 0.42);

        const px = x1 + (x2 - x1) * t;
        const arcY = 4 * peakPx * t * (1 - t);
        const py = y1 + (y2 - y1) * t - arcY;

        // Uçuş teğet açısı (türev)
        const dx = x2 - x1;
        const dy = y2 - y1 - 4 * peakPx * (1 - 2 * t);
        const angle = Math.atan2(dy, dx);
        const scale = 0.72 + 0.72 * Math.sin(t * Math.PI);

        // Yerdeki takip gölgesi
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(px, y1 + (y2 - y1) * t + 8, 12 * (1 - 0.35 * Math.sin(t * Math.PI)), 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.fill();
        ctx.restore();

        const shellImg = getImage(MORTAR_SHELL_PATH);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle);
        if (shellImg && shellImg.complete && shellImg.naturalWidth > 0) {
          const baseSize = 30 * scale;
          const aspect = shellImg.naturalWidth / shellImg.naturalHeight;
          ctx.drawImage(shellImg, (-baseSize * aspect) / 2, -baseSize / 2, baseSize * aspect, baseSize);
        } else {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.arc(0, 0, 7 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (e.type === 'sprite_projectile') {
        // Havada dönen özel kahraman mermisi (poker_card.png & briefcase.png)
        const x1 = e.fromU * viewW;
        const y1 = e.fromV * viewH - 26;
        const x2 = e.toU * viewW;
        const y2 = e.toV * viewH - 16;
        const px = x1 + (x2 - x1) * t;
        const arcY = 24 * 4 * t * (1 - t);
        const py = y1 + (y2 - y1) * t - arcY;

        const img = getImage(e.imagePath);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(e.age * e.spinSpeed);
        if (img && img.complete && img.naturalWidth > 0) {
          const aspect = img.naturalWidth / img.naturalHeight;
          const h = e.sizePx;
          const w = h * aspect;
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
        } else {
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(-6, -6, 12, 12);
        }
        ctx.restore();
      } else if (e.type === 'punch_effect') {
        // Arhan Hoca: 180ms yönlü büyüyüp parlayan yumruk efekti (punch_effect.png)
        const px = e.u * viewW;
        const py = e.v * viewH - 22;
        const scale = 0.55 + 0.85 * Math.sin(t * Math.PI * 0.75);
        const img = getImage(PUNCH_EFFECT_PATH);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(e.angle);
        ctx.globalAlpha = Math.max(0, 1 - t * t);
        if (img && img.complete && img.naturalWidth > 0) {
          const h = 58 * scale;
          const w = h * (img.naturalWidth / img.naturalHeight);
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
        }
        ctx.restore();
      } else if (e.type === 'particle') {
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.72;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(e.u * viewW, e.v * viewH, e.radius * (0.6 + t * 0.9), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (e.type === 'float_text') {
        const cx = e.u * viewW;
        const cy = e.v * viewH - t * 38;
        ctx.save();
        ctx.globalAlpha = 1 - t * t;
        ctx.font = 'bold 16px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(7, 12, 8, 0.92)';
        ctx.strokeText(e.text, cx, cy);
        ctx.fillStyle = e.color;
        ctx.fillText(e.text, cx, cy);
        ctx.restore();
      }
    });

    // 4.5 BAZRCAN HARİTA DIŞI NİŞANCI DESTEĞİ VFX: Köşe dışından kırmızı lazer + dönen sniper_reticle.png
    if (game.targetingMode === 'bazrcan_snipe' && game.playerHeroUnit && pointerInside && !game.over) {
      let hovered = null;
      let minDist = 0.06;
      game.zombies.forEach((z) => {
        if (!z.dead && z.side === 'player') {
          const d = normDist(z.u, z.v, pointerU, pointerV);
          if (d < minDist) {
            minDist = d;
            hovered = z;
          }
        }
      });

      if (hovered) {
        const offOriginX = (hovered.u < 0.25 ? -0.05 : 1.05) * viewW;
        const offOriginY = -0.06 * viewH;
        const zx = hovered.u * viewW;
        const zy = hovered.v * viewH - 22;

        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.92)';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        ctx.moveTo(offOriginX, offOriginY);
        ctx.lineTo(zx, zy);
        ctx.stroke();
        ctx.setLineDash([]);

        // Zombinin tam üstünde dönen sniper_reticle.png nişangahı
        ctx.translate(zx, zy);
        ctx.rotate(performance.now() * 0.004);
        const reticleImg = getImage(SNIPER_RETICLE_PATH);
        if (reticleImg && reticleImg.complete && reticleImg.naturalWidth > 0) {
          const sz = 62;
          ctx.drawImage(reticleImg, -sz / 2, -sz / 2, sz, sz);
        } else {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 4.6 ÜSTÜN YAŞAM FORMU ELEKTRİK TUZAĞI YERLEŞTİRME ÖNİZLEMESİ
    if (game.targetingMode === 'electric_trap' && pointerInside && !game.over) {
      const validTrap = pointerU >= 0.02 && pointerU <= 0.48 && pointerV >= 0.04 && pointerV <= 0.96;
      drawRangeCircle(
        pointerU,
        pointerV,
        0.054,
        validTrap ? 'rgba(56, 189, 248, 0.92)' : 'rgba(239, 68, 68, 0.9)',
        validTrap ? 'rgba(56, 189, 248, 0.22)' : 'rgba(239, 68, 68, 0.2)'
      );
      const trapImg = getImage(ELECTRIC_TRAP_PATH);
      if (trapImg && trapImg.complete && trapImg.naturalWidth > 0) {
        const sz = Math.max(46, viewH * 0.088);
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.drawImage(trapImg, pointerU * viewW - sz / 2, pointerV * viewH - sz / 2, sz, sz);
        ctx.restore();
      }
    }

    // 5. Yerleştirme Hayaleti (Bina Tepesi Vurgusu + Menzil Dairesi + Ayak İzi Çemberi + Önizleme Sprite)
    if (game.selectedCard && pointerInside && !game.over) {
      const { isHero, def } = game.selectedCard;

      // Havan / Keskin Nişancı / Korucu Canikli seçiliyken yüksek çatı bölgelerini (rooftops) vurgula
      if (isHighGroundUnit(def) && activeMap && Array.isArray(activeMap.highGroundZones)) {
        ctx.save();
        activeMap.highGroundZones.forEach((z) => {
          const rx = z.minU * viewW;
          const ry = z.minV * viewH;
          const rw = (z.maxU - z.minU) * viewW;
          const rh = (z.maxV - z.minV) * viewH;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.setLineDash([]);
        });
        ctx.restore();
      }

      const valid = isValidPlacement(pointerU, pointerV, 'player', def);
      const range = getUnitRangeNorm(def, isHero);
      const h = isHero ? heroBaseH : unitBaseH;
      const px = pointerU * viewW;
      const py = pointerV * viewH;

      // Menzil dairesi
      drawRangeCircle(
        pointerU,
        pointerV,
        range,
        valid ? 'rgba(34, 197, 94, 0.88)' : 'rgba(239, 68, 68, 0.88)',
        valid ? 'rgba(34, 197, 94, 0.16)' : 'rgba(239, 68, 68, 0.18)'
      );

      // Net ayak izi çemberi (Footprint Circle — konulabilirse parlak yeşil, yasaksa kırmızı)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(px, py, h * 0.36, h * 0.17, 0, 0, Math.PI * 2);
      ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.36)' : 'rgba(239, 68, 68, 0.40)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = valid ? '#22c55e' : '#ef4444';
      ctx.shadowColor = valid ? '#22c55e' : '#ef4444';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();

      const previewImgPath = isHero && game.selectedHeroSkin ? game.selectedHeroSkin.image : def.image;
      drawSprite(getImage(previewImgPath), px, py, h, 0.84);
    }

    ctx.restore();
  }

  /* =========================================================
     HUD RENDER & GÜNCELLEME
     ========================================================= */
  function renderStaticHudCards() {
    const cardsHtml = [];
    if (game.selectedHero) {
      const h = game.selectedHero;
      const heroImg = game.selectedHeroSkin ? game.selectedHeroSkin.image : h.image;
      const heroName = game.selectedHeroSkin ? game.selectedHeroSkin.name : h.name;
      cardsHtml.push(`
        <button type="button" class="unit-dock-card unit-dock-card--hero" data-dock-type="hero" data-dock-id="${h.id}">
          <span class="unit-dock-tag" id="hero-dock-tag">KAHRAMAN</span>
          <img class="unit-dock-thumb" src="${encodeURI(heroImg)}" alt="${heroName}">
          <span class="unit-dock-name">${heroName}</span>
          <span class="unit-dock-cost">$${h.cost}</span>
        </button>
      `);
    }

    game.selectedTowers.forEach((t) => {
      const mortarBadge =
        t.id === 'tower-havan'
          ? `<span class="unit-dock-tag" id="mortar-dock-tag">0/${MAX_MORTARS}</span>`
          : t.id === 'tower-mafia'
            ? `<span class="unit-dock-tag" id="mafia-dock-tag">0/${MAX_MAFIA}</span>`
            : t.id === 'tower-agir-sniper'
              ? `<span class="unit-dock-tag" id="heavy-sniper-dock-tag">0/${MAX_HEAVY_SNIPERS}</span>`
              : t.id === 'tower-karargah'
                ? `<span class="unit-dock-tag" id="karargah-dock-tag">0/${MAX_KARARGAH}</span>`
                : '';
      cardsHtml.push(`
        <button type="button" class="unit-dock-card" data-dock-type="tower" data-dock-id="${t.id}">
          ${mortarBadge}
          <img class="unit-dock-thumb" src="${encodeURI(t.image)}" alt="${t.name}">
          <span class="unit-dock-name">${t.name}</span>
          <span class="unit-dock-cost">$${t.cost}</span>
        </button>
      `);
    });

    hud.unitPanel.innerHTML = cardsHtml.join('');

    hud.zombieBar.innerHTML = ZOMBIES_DATA()
      .map((z) => {
        const isNeg = z.eco < 0;
        const ecoLabel = z.eco > 0 ? `+${z.eco} Eco` : z.eco < 0 ? `${z.eco} ECO` : 'BOSS';
        return `
        <button type="button" class="zombie-send-btn" data-send-zombie="${z.id}" title="${z.description}">
          <img class="zombie-send-thumb" src="${encodeURI(z.image)}" alt="${z.name}">
          <span class="zombie-send-name">${z.name}</span>
          <span class="zombie-send-meta">
            <span class="zombie-cost-tag">$${z.cost}</span>
            <span class="zombie-eco-tag ${isNeg ? 'zombie-eco-tag--neg' : ''}">${ecoLabel}</span>
          </span>
        </button>
      `;
      })
      .join('');
  }

  function updateHud() {
    if (!game) return;
    hud.playerHp.textContent = Math.ceil(game.playerHp);
    hud.playerCash.textContent = Math.floor(game.playerCash);
    hud.playerEco.textContent = `+${Math.round(game.playerEco)}`;
    hud.ecoFill.style.width = `${Math.min(100, (game.ecoTimer / ECO_INTERVAL) * 100)}%`;

    hud.roundLabel.textContent = `TUR ${game.round}`;
    const waveTotal = Math.max(1, game.waveTotalPlayer || 1);
    const waveCleared = Math.min(waveTotal, game.waveClearedPlayer || 0);
    const wavePct = Math.min(100, Math.round((waveCleared / waveTotal) * 100));
    hud.roundTimerFill.style.width = `${wavePct}%`;
    if (hud.waveStatusLabel) {
      if (game.waitingForWaveClear) {
        hud.waveStatusLabel.textContent = `⚠️ Tüm zombileri temizle! (%${wavePct})`;
        hud.waveStatusLabel.classList.add('hud-wave-status--waiting');
      } else {
        hud.waveStatusLabel.textContent = `Tur İlerlemesi: %${wavePct}`;
        hud.waveStatusLabel.classList.remove('hud-wave-status--waiting');
      }
    }
    hud.botHp.textContent = Math.ceil(game.botHp);

    if (hud.speedToggleBtn) {
      const isFast = game.speedMult === 2;
      hud.speedToggleBtn.textContent = isFast ? '2x HIZ' : '1x HIZ';
      hud.speedToggleBtn.classList.toggle('hud-zoom-btn--zoomed', isFast);
    }

    if (hud.boostTowerBtn) {
      const b = game.boosts;
      hud.boostTowerUses.textContent = b.towerUses;
      if (b.towerActiveTimer > 0) hud.boostTowerCd.textContent = `AKTİF ${Math.ceil(b.towerActiveTimer)}s`;
      else if (b.towerCd > 0) hud.boostTowerCd.textContent = `${Math.ceil(b.towerCd)}s CD`;
      else if (b.towerUses <= 0) hud.boostTowerCd.textContent = 'BİTTİ';
      else hud.boostTowerCd.textContent = 'HAZIR';
      hud.boostTowerBtn.disabled = game.over || b.towerUses <= 0 || b.towerCd > 0 || b.towerActiveTimer > 0;
    }

    if (hud.boostZombieBtn) {
      const b = game.boosts;
      hud.boostZombieUses.textContent = b.zombieUses;
      if (b.zombieActiveTimer > 0) hud.boostZombieCd.textContent = `AKTİF ${Math.ceil(b.zombieActiveTimer)}s`;
      else if (b.zombieCd > 0) hud.boostZombieCd.textContent = `${Math.ceil(b.zombieCd)}s CD`;
      else if (b.zombieUses <= 0) hud.boostZombieCd.textContent = 'BİTTİ';
      else hud.boostZombieCd.textContent = 'HAZIR';
      hud.boostZombieBtn.disabled = game.over || b.zombieUses <= 0 || b.zombieCd > 0 || b.zombieActiveTimer > 0;
    }

    if (hud.zoomResetBtn) {
      const isZoomed = cam.targetZoom > 1.02;
      hud.zoomResetBtn.textContent = isZoomed ? `${cam.targetZoom.toFixed(1)}x` : '1x';
      hud.zoomResetBtn.classList.toggle('hud-zoom-btn--zoomed', isZoomed);
    }

    hud.unitPanel.querySelectorAll('.unit-dock-card').forEach((btn) => {
      const isHero = btn.dataset.dockType === 'hero';
      const id = btn.dataset.dockId;
      const def = isHero ? game.selectedHero : game.selectedTowers.find((t) => t.id === id);
      if (!def) return;

      const isSelected =
        game.selectedCard && game.selectedCard.isHero === isHero && game.selectedCard.def.id === id;
      const isPlacedHero = isHero && Boolean(game.playerHeroUnit);
      const isMortar = !isHero && id === 'tower-havan';
      const mortarCount = isMortar ? getPlayerMortarCount() : 0;
      const isMortarMaxed = isMortar && mortarCount >= MAX_MORTARS;
      const isMafia = !isHero && id === 'tower-mafia';
      const mafiaCount = isMafia ? getPlayerMafiaCount() : 0;
      const isMafiaMaxed = isMafia && mafiaCount >= MAX_MAFIA;
      const isHeavySniper = !isHero && id === 'tower-agir-sniper';
      const heavySniperCount = isHeavySniper ? getPlayerHeavySniperCount() : 0;
      const isHeavySniperMaxed = isHeavySniper && heavySniperCount >= MAX_HEAVY_SNIPERS;
      const isKarargah = !isHero && id === 'tower-karargah';
      const karargahCount = isKarargah ? getPlayerKarargahCount() : 0;
      const isKarargahMaxed = isKarargah && karargahCount >= MAX_KARARGAH;
      const canAfford = game.playerCash >= def.cost;

      btn.classList.toggle('unit-dock-card--selected', Boolean(isSelected));
      btn.classList.toggle(
        'unit-dock-card--placed',
        isPlacedHero || isMortarMaxed || isMafiaMaxed || isHeavySniperMaxed || isKarargahMaxed
      );
      btn.classList.toggle(
        'unit-dock-card--poor',
        !isPlacedHero && !isMortarMaxed && !isMafiaMaxed && !isHeavySniperMaxed && !isKarargahMaxed && !canAfford
      );
      btn.disabled = isPlacedHero || isMafiaMaxed || isHeavySniperMaxed || isKarargahMaxed;

      if (isHero) {
        const tag = btn.querySelector('#hero-dock-tag');
        if (tag) {
          tag.textContent = isPlacedHero ? 'SAHADA ✓' : 'KAHRAMAN';
          tag.classList.toggle('unit-dock-tag--placed', isPlacedHero);
        }
      } else if (isMortar) {
        const mTag = btn.querySelector('#mortar-dock-tag');
        if (mTag) {
          mTag.textContent = isMortarMaxed ? `${MAX_MORTARS}/${MAX_MORTARS} (MAKS)` : `${mortarCount}/${MAX_MORTARS}`;
          mTag.classList.toggle('unit-dock-tag--limit', isMortarMaxed);
        }
      } else if (isMafia) {
        const mfTag = btn.querySelector('#mafia-dock-tag');
        if (mfTag) {
          mfTag.textContent = isMafiaMaxed ? `${MAX_MAFIA}/${MAX_MAFIA} (MAKS)` : `${mafiaCount}/${MAX_MAFIA}`;
          mfTag.classList.toggle('unit-dock-tag--limit', isMafiaMaxed);
        }
      } else if (isHeavySniper) {
        const hsTag = btn.querySelector('#heavy-sniper-dock-tag');
        if (hsTag) {
          hsTag.textContent = isHeavySniperMaxed
            ? `${MAX_HEAVY_SNIPERS}/${MAX_HEAVY_SNIPERS} (MAKS)`
            : `${heavySniperCount}/${MAX_HEAVY_SNIPERS}`;
          hsTag.classList.toggle('unit-dock-tag--limit', isHeavySniperMaxed);
        }
      } else if (isKarargah) {
        const kTag = btn.querySelector('#karargah-dock-tag');
        if (kTag) {
          kTag.textContent = isKarargahMaxed
            ? `${MAX_KARARGAH}/${MAX_KARARGAH} (MAKS)`
            : `${karargahCount}/${MAX_KARARGAH}`;
          kTag.classList.toggle('unit-dock-tag--limit', isKarargahMaxed);
        }
      }
    });

    hud.zombieBar.querySelectorAll('.zombie-send-btn').forEach((btn) => {
      const z = ZOMBIES_DATA().find((item) => item.id === btn.dataset.sendZombie);
      if (!z) return;
      const lockedByRound = Boolean(z.minRound && game.round < z.minRound);
      const cdLeft = (game.zombieSendCds && game.zombieSendCds[z.id]) || 0;
      btn.disabled = game.over || lockedByRound || cdLeft > 0 || game.playerCash < z.cost;

      const ecoTag = btn.querySelector('.zombie-eco-tag');
      if (ecoTag) {
        const isNeg = z.eco < 0;
        if (lockedByRound) {
          ecoTag.textContent = `🔒 Tur ${z.minRound}+`;
          ecoTag.classList.remove('zombie-eco-tag--neg');
        } else if (cdLeft > 0) {
          ecoTag.textContent = `⏱ ${Math.ceil(cdLeft)}s`;
          ecoTag.classList.remove('zombie-eco-tag--neg');
        } else {
          ecoTag.textContent = z.eco > 0 ? `+${z.eco} Eco` : z.eco < 0 ? `${z.eco} ECO` : 'BOSS';
          ecoTag.classList.toggle('zombie-eco-tag--neg', isNeg);
        }
      }
    });

    if (game.inspectedUnit && hud.inspectorPanel && !hud.inspectorPanel.hidden) {
      const dmgEl = hud.inspectorPanel.querySelector('#inspector-damage-val');
      if (dmgEl) dmgEl.textContent = Math.round(game.inspectedUnit.damageDealt || 0).toLocaleString('tr-TR');
      if (game.inspectedUnit.isHero) {
        const heroLvlBtn = hud.inspectorPanel.querySelector('[data-action="hero-levelup"]');
        if (heroLvlBtn) {
          const cost = getHeroMatchLevelCost(game.inspectedUnit.inMatchLevel || 1);
          heroLvlBtn.disabled = game.playerCash < cost;
        }
      } else {
        const upBtn = hud.inspectorPanel.querySelector('[data-action="upgrade"]');
        const nextUp = (game.inspectedUnit.def.upgrades || []).find((u) => u.level === game.inspectedUnit.level + 1);
        if (upBtn && nextUp) upBtn.disabled = game.playerCash < getEffectiveUpgradeCost(game.inspectedUnit, nextUp);
      }
    }

    // SADECE BOSS ZOMBİLERİN BÜYÜK ÜST CAN BARI (Dev Boss & DEV BOSS ZOMBİ)
    if (hud.bossHealthBanner) {
      const isBossZ = (z) => !z.dead && (z.id === 'mega_boss' || z.id === 'boss' || Boolean(z.def.isMegaBoss));
      const activeBoss =
        game.zombies.find((z) => z.side === 'player' && isBossZ(z)) ||
        game.zombies.find((z) => isBossZ(z));
      if (activeBoss) {
        const pct = Math.max(0, Math.min(100, (activeBoss.hp / activeBoss.maxHp) * 100));
        const titleEl = hud.bossHealthBanner.querySelector('.boss-health-title');
        if (titleEl) titleEl.textContent = `☠️ ${activeBoss.def.name.toUpperCase()}`;
        hud.bossHealthFill.style.width = `${pct}%`;
        hud.bossHealthNums.textContent = `${Math.ceil(activeBoss.hp).toLocaleString('tr-TR')} / ${Math.ceil(activeBoss.maxHp).toLocaleString('tr-TR')}`;
        hud.bossHealthBanner.hidden = false;
      } else {
        hud.bossHealthBanner.hidden = true;
      }
    }

    const abBtn = hud.abilityBtn;
    const hero = game.selectedHero;
    if (!game.playerHeroUnit || !hero) {
      abBtn.disabled = true;
      abBtn.className = 'hud-ability-btn hud-ability-btn--locked';
      hud.abilityKicker.textContent = 'KAHRAMAN YETENEĞİ';
      hud.abilityName.textContent = hero ? hero.ability.name : 'Önce Kahramanı Koy';
      hud.abilityCd.textContent = 'Önce Kahramanı Haritaya Yerleştir';
    } else if (hero.ability.kind === 'passive') {
      abBtn.disabled = true;
      abBtn.className = 'hud-ability-btn hud-ability-btn--passive';
      hud.abilityKicker.textContent = 'PASİF YETENEK AKTİF';
      hud.abilityName.textContent = hero.ability.name;
      hud.abilityCd.textContent =
        hero.ability.cooldown > 0
          ? `Sonraki Tetikleme: ${Math.ceil(game.playerHeroUnit.passiveTimer)} sn`
          : 'Her Tur Sonunda Otomatik Aktif';
    } else if (game.heroAbilityCd > 0) {
      abBtn.disabled = true;
      abBtn.className = 'hud-ability-btn hud-ability-btn--cooldown';
      hud.abilityKicker.textContent = 'BEKLEME SÜRESİ';
      hud.abilityName.textContent = hero.ability.name;
      hud.abilityCd.textContent = `${Math.ceil(game.heroAbilityCd)} sn kaldı`;
    } else {
      abBtn.disabled = game.over;
      abBtn.className = 'hud-ability-btn';
      hud.abilityKicker.textContent = 'KULLANIMA HAZIR';
      hud.abilityName.textContent = hero.ability.name;
      hud.abilityCd.textContent = `AKTİFLEŞTİR (${hero.ability.cooldown}s CD)`;
    }
  }

  /* =========================================================
     FARE & KLAVYE ETKİLEŞİMLERİ
     ========================================================= */
  function clientToNorm(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    // Zoom / Pan ters dönüşümü: fare koordinatları haritayla %100 hizalı kalır
    const worldX = (sx - cam.panX) / cam.zoom;
    const worldY = (sy - cam.panY) / cam.zoom;
    return {
      u: worldX / Math.max(1, viewW),
      v: worldY / Math.max(1, viewH)
    };
  }

  function selectCardForPlacement(isHero, id) {
    if (!game || game.over) return;
    closeAbilityChoicePopup();
    selectUnitForInspection(null);
    game.targetingMode = null;

    const def = isHero ? game.selectedHero : game.selectedTowers.find((t) => t.id === id);
    if (!def) return;
    if (isHero && game.playerHeroUnit) return;
    if (!isHero && def.id === 'tower-havan' && getPlayerMortarCount() >= MAX_MORTARS) {
      notify(`Maksimum ${MAX_MORTARS} Havan Topu koyabilirsin!`, 'warn');
      return;
    }
    if (!isHero && def.id === 'tower-mafia' && getPlayerMafiaCount() >= MAX_MAFIA) {
      notify(`Maçta en fazla ${MAX_MAFIA} İtalyan Mafya (Don) koyabilirsin!`, 'warn');
      return;
    }
    if (!isHero && def.id === 'tower-agir-sniper' && getPlayerHeavySniperCount() >= MAX_HEAVY_SNIPERS) {
      notify(`Maçta en fazla ${MAX_HEAVY_SNIPERS} Ağır Keskin Nişancı koyabilirsin!`, 'warn');
      return;
    }
    if (!isHero && def.id === 'tower-karargah' && getPlayerKarargahCount() >= MAX_KARARGAH) {
      notify(`Maçta en fazla ${MAX_KARARGAH} Karargah koyabilirsin!`, 'warn');
      return;
    }
    if (game.playerCash < def.cost) {
      notify(`Yetersiz para! ($${def.cost} gerekiyor)`, 'warn');
      return;
    }

    if (game.selectedCard && game.selectedCard.isHero === isHero && game.selectedCard.def.id === id) {
      cancelSelection();
      return;
    }

    game.selectedCard = { isHero, def };
    getImage(def.image);
    playSfx('ui_click');
    const roofHint = isHighGroundUnit(def) ? ' veya mavi yüksek çatıya' : '';
    setHint(`${def.name} ($${def.cost}): Sol cephede uygun alana${roofHint} tıkla • İptal: Sağ Tık / ESC`);
    updateHud();
  }

  function cancelSelection() {
    if (!game) return;
    game.selectedCard = null;
    game.targetingMode = null;
    if (canvas) canvas.style.cursor = 'default';
    closeAbilityChoicePopup();
    setHint('');
    updateHud();
  }

  function bindCanvasEvents() {
    wheelHandler = (e) => {
      if (!game) return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
      const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.targetZoom * factor));
      if (Math.abs(newZoom - cam.targetZoom) < 0.001) return;

      // İmlecin altındaki harita noktasını sabit tutarak yakınlaştır/uzaklaştır
      const worldX = (sx - cam.targetPanX) / cam.targetZoom;
      const worldY = (sy - cam.targetPanY) / cam.targetZoom;

      cam.targetZoom = newZoom;
      cam.targetPanX = sx - worldX * newZoom;
      cam.targetPanY = sy - worldY * newZoom;
      clampTargetCamera();
    };

    pointerMoveHandler = (e) => {
      if (cam.isPanning) {
        const dx = e.clientX - cam.panStartX;
        const dy = e.clientY - cam.panStartY;
        if (Math.hypot(dx, dy) > 4) cam.panMoved = true;
        cam.targetPanX = cam.panOriginX + dx;
        cam.targetPanY = cam.panOriginY + dy;
        clampTargetCamera();
      }
      const pos = clientToNorm(e.clientX, e.clientY);
      pointerU = pos.u;
      pointerV = pos.v;
      pointerInside = true;
    };

    pointerDownHandler = (e) => {
      if (!game || game.over) return;

      // Sağ tuş, orta tuş veya Boşluk + Sol tık ile haritada kaydırma (Pan)
      const startPan = e.button === 2 || e.button === 1 || (e.button === 0 && cam.spaceHeld);
      if (startPan) {
        cam.isPanning = true;
        cam.panButton = e.button;
        cam.panStartX = e.clientX;
        cam.panStartY = e.clientY;
        cam.panOriginX = cam.targetPanX;
        cam.panOriginY = cam.targetPanY;
        cam.panMoved = false;
        if (e.button === 1) e.preventDefault();
        return;
      }

      if (e.button !== 0) return;

      const { u, v } = clientToNorm(e.clientX, e.clientY);

      // 1. Bazrcan tek zombi infazı
      if (game.targetingMode === 'bazrcan_snipe') {
        let closest = null;
        let minDist = 0.055;
        game.zombies.forEach((z) => {
          if (!z.dead && z.side === 'player') {
            const d = normDist(z.u, z.v, u, v);
            if (d < minDist) {
              minDist = d;
              closest = z;
            }
          }
        });
        if (closest) activateHeroAbility(null, closest);
        else {
          notify('Bir zombinin üzerine tıkla!', 'warn');
        }
        return;
      }

      // 2. Yiyen Samet Döner Dükkanı
      if (game.targetingMode === 'samet_doner') {
        if (isValidPlacement(u, v, 'player')) activateHeroAbility(null, { u, v });
        else {
          notify('Sol cephede yeşil çimenlik bir alan seç!', 'warn');
        }
        return;
      }

      // 2.5 Üstün Yaşam Formu Elektrik Tuzağı (yol üstü dahil sol cephede herhangi bir nokta)
      if (game.targetingMode === 'electric_trap') {
        if (u >= 0.02 && u <= 0.48 && v >= 0.04 && v <= 0.96) {
          activateHeroAbility(null, { u, v });
        } else {
          notify('Sol cephede bir nokta seç!', 'warn');
        }
        return;
      }

      // 3. Kule / Kahraman yerleştirme
      if (game.selectedCard) {
        const { isHero, def } = game.selectedCard;
        if (!isHero && def.id === 'tower-havan' && getPlayerMortarCount() >= MAX_MORTARS) {
          notify(`Maksimum ${MAX_MORTARS} Havan Topu koyabilirsin!`, 'warn');
          cancelSelection();
          return;
        }
        if (!isHero && def.id === 'tower-mafia' && getPlayerMafiaCount() >= MAX_MAFIA) {
          notify(`Maçta en fazla ${MAX_MAFIA} İtalyan Mafya (Don) koyabilirsin!`, 'warn');
          cancelSelection();
          return;
        }
        if (!isHero && def.id === 'tower-agir-sniper' && getPlayerHeavySniperCount() >= MAX_HEAVY_SNIPERS) {
          notify(`Maçta en fazla ${MAX_HEAVY_SNIPERS} Ağır Keskin Nişancı koyabilirsin!`, 'warn');
          cancelSelection();
          return;
        }
        if (!isHero && def.id === 'tower-karargah' && getPlayerKarargahCount() >= MAX_KARARGAH) {
          notify(`Maçta en fazla ${MAX_KARARGAH} Karargah koyabilirsin!`, 'warn');
          cancelSelection();
          return;
        }
        if (!isValidPlacement(u, v, 'player', def)) {
          notify('Buraya yerleştirilemez! Yol üstüne veya yasak alana koyulamaz.', 'warn');
          return;
        }
        if (game.playerCash < def.cost) {
          cancelSelection();
          return;
        }

        game.playerCash -= def.cost;
        const placed = placeUnit(def, isHero, u, v, 'player');
        playSfx('place_tower');
        if (isHero) notify(`${def.name} sahaya indi! Özel yeteneği aktifleşti.`);
        cancelSelection();
        if (!isHero) selectUnitForInspection(placed);
        return;
      }

      // 4. Haritadaki mevcut askere tıklama -> Bilgi & Yükseltme Panelini Aç
      let clicked = null;
      let minDist = 0.04;
      for (let i = 0; i < game.units.length; i += 1) {
        const unit = game.units[i];
        if (unit.side !== 'player') continue;
        const d = normDist(unit.u, unit.v, u, v);
        if (d < minDist) {
          minDist = d;
          clicked = unit;
        }
      }
      if (clicked) {
        playSfx('ui_click');
        selectUnitForInspection(clicked);
      } else {
        selectUnitForInspection(null);
      }
    };

    pointerUpHandler = (e) => {
      if (!cam.isPanning) return;
      const wasQuickRightClick = cam.panButton === 2 && !cam.panMoved;
      cam.isPanning = false;
      cam.panButton = -1;
      if (wasQuickRightClick) {
        cancelSelection();
        selectUnitForInspection(null);
      }
    };

    contextMenuHandler = (e) => {
      e.preventDefault();
    };

    keyDownHandler = (e) => {
      if (e.code === 'Space') cam.spaceHeld = true;
      if (e.key === 'Escape' && game && !game.over) {
        if (game.selectedCard || game.targetingMode || game.inspectedUnit) {
          cancelSelection();
          selectUnitForInspection(null);
        } else if (game.paused) {
          if (hudCallbacks && hudCallbacks.onRequestResume) hudCallbacks.onRequestResume();
        } else {
          if (hudCallbacks && hudCallbacks.onRequestPause) hudCallbacks.onRequestPause();
        }
      }
    };

    keyUpHandler = (e) => {
      if (e.code === 'Space') cam.spaceHeld = false;
    };

    canvas.addEventListener('wheel', wheelHandler, { passive: false });
    canvas.addEventListener('pointermove', pointerMoveHandler);
    canvas.addEventListener('pointerdown', pointerDownHandler);
    window.addEventListener('pointerup', pointerUpHandler);
    canvas.addEventListener('contextmenu', contextMenuHandler);
    window.addEventListener('keydown', keyDownHandler);
    window.addEventListener('keyup', keyUpHandler);
  }

  function bindHudEvents() {
    if (hudBound) return;
    hudBound = true;

    hud.unitPanel.addEventListener('click', (e) => {
      const btn = e.target.closest('.unit-dock-card');
      if (!btn || btn.disabled) return;
      selectCardForPlacement(btn.dataset.dockType === 'hero', btn.dataset.dockId);
    });

    hud.inspectorPanel.addEventListener('click', (e) => {
      if (!game || !game.inspectedUnit) return;

      const prioBtn = e.target.closest('[data-priority]');
      if (prioBtn) {
        game.inspectedUnit.priority = prioBtn.dataset.priority;
        playSfx('ui_click');
        renderInspectorPanel();
        return;
      }

      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.action;

      if (action === 'close') {
        playSfx('ui_click');
        selectUnitForInspection(null);
      } else if (action === 'upgrade') {
        upgradeUnit(game.inspectedUnit);
      } else if (action === 'hero-levelup') {
        buyHeroMatchLevel(game.inspectedUnit);
      } else if (action === 'sell') {
        sellUnit(game.inspectedUnit);
      }
    });

    hud.zombieBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.zombie-send-btn');
      if (!btn || btn.disabled || !game || game.over || game.paused) return;
      const zDef = ZOMBIES_DATA().find((z) => z.id === btn.dataset.sendZombie);
      if (!zDef || game.playerCash < zDef.cost) return;
      if (zDef.minRound && game.round < zDef.minRound) return;
      if (game.zombieSendCds && (game.zombieSendCds[zDef.id] || 0) > 0) return;

      game.playerCash -= zDef.cost;
      game.playerEco = Math.max(100, game.playerEco + zDef.eco);
      if (zDef.sendCooldown) {
        game.zombieSendCds[zDef.id] = zDef.sendCooldown;
      }
      spawnZombie(zDef.id, 'bot');
      if (game.isOnline && window.OnlineRoom) {
        window.OnlineRoom.sendEvent({ type: 'send_zombie', zombieId: zDef.id });
      }
      playSfx('ui_click');
      updateHud();
    });

    hud.abilityBtn.addEventListener('click', () => activateHeroAbility());

    hud.choicePopup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ab-choice]');
      if (!btn || btn.disabled) return;
      activateHeroAbility(btn.dataset.abChoice);
    });

    if (hud.zoomResetBtn) {
      hud.zoomResetBtn.addEventListener('click', () => {
        playSfx('ui_click');
        resetCamera(false);
      });
    }

    if (hud.speedToggleBtn) {
      hud.speedToggleBtn.addEventListener('click', () => {
        if (!game || game.over || game.isOnline) return;
        playSfx('ui_click');
        game.speedMult = game.speedMult === 1 ? 2 : 1;
        updateHud();
      });
    }

    if (hud.boostTowerBtn) {
      hud.boostTowerBtn.addEventListener('click', () => {
        if (!game || game.over || game.paused) return;
        const b = game.boosts;
        if (b.towerUses <= 0 || b.towerCd > 0 || b.towerActiveTimer > 0) return;
        b.towerUses -= 1;
        b.towerActiveTimer = 10.0;
        b.towerCd = 15.0;
        playSfx('ability_buff');
        spawnRingEffect(0.24, 0.5, 0.28, '#facc15', 0.6);
        notify('⚡ ASKER HIZLANDIRMA! 10 sn tüm askerlere +%40 saldırı hızı!');
        updateHud();
      });
    }

    if (hud.boostZombieBtn) {
      hud.boostZombieBtn.addEventListener('click', () => {
        if (!game || game.over || game.paused) return;
        const b = game.boosts;
        if (b.zombieUses <= 0 || b.zombieCd > 0 || b.zombieActiveTimer > 0) return;
        b.zombieUses -= 1;
        b.zombieActiveTimer = 10.0;
        b.zombieCd = 15.0;
        playSfx('ability_buff');
        if (game.isOnline && window.OnlineRoom) {
          window.OnlineRoom.sendEvent({ type: 'zombie_boost' });
        }
        spawnRingEffect(0.76, 0.5, 0.28, '#ef4444', 0.6);
        notify('🔥 ZOMBİ HIZLANDIRMA! 10 sn rakibin tüm zombileri +%35 hızlı!');
        updateHud();
      });
    }

    if (hud.tauntToggleBtn && hud.tauntPopup) {
      hud.tauntToggleBtn.addEventListener('click', () => {
        playSfx('ui_click');
        hud.tauntPopup.hidden = !hud.tauntPopup.hidden;
      });

      const muteBtn = document.getElementById('emote-mute-btn');
      if (muteBtn) {
        muteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          muteOpponentEmotes = !muteOpponentEmotes;
          muteBtn.textContent = muteOpponentEmotes ? '🔇' : '🔊';
          muteBtn.classList.toggle('emote-mute-btn--muted', muteOpponentEmotes);
          playSfx('ui_click');
          notify(muteOpponentEmotes ? '🔇 Rakip emoteları susturuldu.' : '🔊 Rakip emoteları açıldı.');
        });
      }

      hud.tauntPopup.addEventListener('click', (e) => {
        // Sekme geçişi (Emote / Laf At)
        const tabBtn = e.target.closest('[data-emote-tab]');
        if (tabBtn) {
          const tab = tabBtn.dataset.emoteTab;
          hud.tauntPopup.querySelectorAll('[data-emote-tab]').forEach((b) => {
            b.classList.toggle('emote-tab-btn--active', b.dataset.emoteTab === tab);
          });
          const emPane = document.getElementById('emote-tab-emotes');
          const tnPane = document.getElementById('emote-tab-taunts');
          if (emPane) emPane.hidden = tab !== 'emotes';
          if (tnPane) tnPane.hidden = tab !== 'taunts';
          playSfx('ui_click');
          return;
        }

        // 3 saniye spam bekleme süresi (cooldown) kontrolü
        const now = performance.now();
        const emBtn = e.target.closest('[data-emote-id]');
        const qtBtn = e.target.closest('[data-quick-taunt]');
        if (!emBtn && !qtBtn) return;

        const remMs = 3000 - (now - lastEmoteSentAt);
        if (remMs > 0) {
          notify(`Emote / laf atmak için ${Math.ceil(remMs / 1000)} sn bekle!`, 'warn');
          return;
        }
        lastEmoteSentAt = now;
        playSfx('ui_click');
        hud.tauntPopup.hidden = true;

        if (emBtn) {
          const emId = emBtn.dataset.emoteId;
          const em = EMOTES[emId];
          if (!em) return;
          showComicBubble(false, { image: em.image, speaker: 'SEN', text: '', emoteOnly: true });
          if (game && game.isOnline && window.OnlineRoom) {
            window.OnlineRoom.sendEvent({ type: 'emote', emoteId: emId });
          }
        } else if (qtBtn) {
          const idx = Number(qtBtn.dataset.quickTaunt);
          const txt = QUICK_TAUNTS[idx];
          if (!txt) return;
          showComicBubble(false, { image: 'ui/default_avatar.svg', speaker: 'SEN', text: txt, emoteOnly: false });
          if (game && game.isOnline && window.OnlineRoom) {
            window.OnlineRoom.sendEvent({ type: 'quick_taunt', tauntIdx: idx });
          }
        }
      });
    }
  }

  function showComicBubble(isOpponent, { image, speaker, text, emoteOnly }) {
    const bubbleEl = isOpponent ? hud.oppTauntBubble : hud.tauntBubble;
    const imgEl = isOpponent ? hud.oppTauntBubbleImg : hud.tauntBubbleImg;
    const spkEl = isOpponent ? hud.oppTauntBubbleSpeaker : hud.tauntBubbleSpeaker;
    const txtEl = isOpponent ? hud.oppTauntBubbleText : hud.tauntBubbleText;
    if (!bubbleEl) return;

    if (isOpponent) {
      if (oppTauntTimerId) clearTimeout(oppTauntTimerId);
    } else {
      if (tauntTimerId) clearTimeout(tauntTimerId);
    }

    bubbleEl.classList.toggle('taunt-bubble--emote-only', Boolean(emoteOnly));
    if (imgEl) {
      imgEl.src = encodeURI(image || 'ui/default_avatar.svg');
      imgEl.hidden = !image;
    }
    if (spkEl) spkEl.textContent = speaker || '';
    if (txtEl) {
      txtEl.textContent = text ? `"${text}"` : '';
      txtEl.hidden = !text;
    }

    // Pop-in animasyonunu yeniden tetikle
    bubbleEl.hidden = true;
    void bubbleEl.offsetWidth;
    bubbleEl.hidden = false;

    const timer = setTimeout(() => {
      bubbleEl.hidden = true;
    }, 3000);
    if (isOpponent) oppTauntTimerId = timer;
    else tauntTimerId = timer;
  }

  /* =========================================================
     BOYUTLANDIRMA, DÖNGÜ, BAŞLATMA & TEMİZLİK
     ========================================================= */
  function resizeCanvas() {
    if (!canvas || !containerEl) return;
    viewW = containerEl.clientWidth || window.innerWidth;
    viewH = containerEl.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    clampTargetCamera();
  }

  function animate(now) {
    animFrameId = requestAnimationFrame(animate);
    if (!ctx || !game) return;
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    updateCameraSmooth(rawDt);
    updateSimulation(rawDt * (game.speedMult || 1));
    renderFrame();
    updateHud();
  }

  function init(container, options = {}) {
    dispose();
    cacheHudDom();
    bindHudEvents();

    activeMap = options.map || MAPS_DATA()[0] || null;
    loadMapImage();
    getImage(MORTAR_SHELL_PATH);
    getImage(BULLET_SHOTGUN_PATH);
    getImage(BULLET_RIFLE_PATH);
    getImage(BULLET_SNIPER_PATH);
    getImage(BULLET_VSS_PATH);
    getImage(BULLET_PISTOL_PATH);
    getImage(POKER_CARD_PATH);
    getImage(BRIEFCASE_PATH);
    getImage(BEER_BOTTLE_PATH);
    getImage(PUNCH_EFFECT_PATH);
    getImage(WRENCH_PATH);
    getImage(DONER_PATH);
    getImage(TOXIC_CAKE_PATH);
    getImage(WHITE_GLUE_PATH);
    getImage(FLAME_STREAM_PATH);
    getImage(BURN_EFFECT_PATH);
    getImage(SNIPER_RETICLE_PATH);
    getImage(HELICOPTER_PATH);
    getImage(ELECTRIC_TRAP_PATH);
    getImage(WINE_GLASS_PATH);
    getImage(CASINO_CHIPS_PATH);
    getImage(BUNKER_HAZARD_TEX_PATH);
    getImage(MUZZLE_FLASH_PATH);
    [1, 2, 3, 4, 5].forEach((lv) => getImage(`towers/karargah_lv${lv}.webp`));
    [1, 2, 3].forEach((lv) => {
      ['idle', 'aim', 'reload'].forEach((pose) => {
        getImage(`towers/agir_sniper_lv${lv}_${pose}.png`);
      });
      getImage(`towers/vss_lv${lv}_aim.png`);
      getImage(`towers/shotgun_lv${lv}_aim.png`);
      getImage(`towers/piyade_lv${lv}_aim.png`);
      getImage(`towers/ozel_harekat_vsd_lv${lv}_aim.png`);
      getImage(`towers/ghillie_sniper_lv${lv}_aim.webp`);
    });
    Object.values(SUMMON_IMAGES).forEach((p) => getImage(p));

    containerEl = container;
    containerEl.innerHTML = '';
    hudCallbacks = options;
    pointerInside = false;
    resetCamera(true);

    canvas = document.createElement('canvas');
    containerEl.appendChild(canvas);
    ctx = canvas.getContext('2d');

    const isOnline = Boolean(options.onlineMatch);
    game = {
      uidCounter: 0,
      isOnline,
      onlineMatch: options.onlineMatch || null,
      ammoType: options.ammoType || 'fmj',
      playerTrophies: options.playerTrophies || 0,
      botEmergencyBoostCd: 0,
      botEmergencyBoostTimer: 0,
      selectedHero: options.hero || null,
      selectedHeroSkin: options.heroSkin || null,
      heroLevel: options.heroLevel || 1,
      selectedTowers: options.towers || [],
      playerHp: 150,
      playerCash: 600,
      playerEco: 200,
      botHp: 150,
      botCash: 600,
      botEco: 200,
      round: 1,
      roundTimer: 0,
      waveTotalPlayer: 0,
      waveClearedPlayer: 0,
      waitingForWaveClear: false,
      ecoTimer: 0,
      botDecisionTimer: 2.2,
      zombiesDefeated: 0,
      over: false,
      paused: false,
      speedMult: 1,
      boosts: {
        towerUses: 3,
        towerCd: 0,
        towerActiveTimer: 0,
        zombieUses: 3,
        zombieCd: 0,
        zombieActiveTimer: 0,
        playerSideZombieBoostTimer: 0
      },
      shakeTimer: 0,
      shakeIntensity: 0,
      selectedCard: null,
      inspectedUnit: null,
      targetingMode: null,
      playerHeroUnit: null,
      heroAbilityCd: 0,
      bulletRain: null,
      zombieSendCds: {},
      globalBuffs: {
        playerSpeedBonus: 0,
        playerSpeedTimer: 0,
        playerSpeedPenalty: 0,
        playerSpeedPenaltyTimer: 0,
        playerEcoDebuffTimer: 0,
        botSpeedPenalty: 0,
        botSpeedPenaltyTimer: 0,
        botEcoDebuffTimer: 0
      },
      units: [],
      soldUnitRecords: [],
      zombies: [],
      summons: [],
      groundZones: [],
      effects: [],
      pendingSpawns: [],
      pendingBursts: []
    };

    if (hud.opponentLabel) {
      if (isOnline) {
        const oppProf = options.onlineMatch.opponentProfile || {};
        const tTag = oppProf.title ? ` [${oppProf.title}]` : '';
        hud.opponentLabel.textContent = `${options.onlineMatch.opponentUsername || 'RAKİP'}${tTag}`;
      } else {
        hud.opponentLabel.textContent = 'BOT';
      }
    }
    if (hud.speedToggleBtn) {
      hud.speedToggleBtn.disabled = isOnline;
      hud.speedToggleBtn.title = isOnline ? 'Online maçta hız 1x sabittir' : 'Oyun Hızı (1x / 2x)';
    }
    if (hud.oppTauntBubble) hud.oppTauntBubble.hidden = true;

    const surBtn = document.getElementById('surrender-battle-btn');
    if (surBtn) surBtn.hidden = false;

    if (isOnline && window.OnlineRoom) {
      syncOnlineMyState();
      window.OnlineRoom.startMatchSync({
        onOpponentEvent: handleOpponentEvent,
        onOpponentForfeit: () => {
          if (!game || game.over) return;
          game.botHp = 0;
          notify('🏳️ Rakip maçtan ayrıldı veya bağlantısı koptu! Hükmen ZAFER!');
          checkGameOver('opponent_forfeit');
        },
        onOpponentState: (st) => {
          if (!game || game.over) return;
          if (typeof st.hp === 'number') {
            game.botHp = Math.max(0, st.hp);
            checkGameOver();
          }
          if (st.units) {
            applyOpponentUnitsSnapshot(st.units);
          }
        }
      });
    }

    if (hud.resultOverlay) hud.resultOverlay.hidden = true;
    if (hud.inspectorPanel) hud.inspectorPanel.hidden = true;
    if (hud.tauntPopup) hud.tauntPopup.hidden = true;
    if (hud.tauntBubble) hud.tauntBubble.hidden = true;
    closeAbilityChoicePopup();
    setHint('');

    resizeCanvas();
    renderStaticHudCards();
    updateHud();
    bindCanvasEvents();

    queueNaturalWave(1);

    resizeHandler = () => resizeCanvas();
    window.addEventListener('resize', resizeHandler);
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => resizeCanvas());
      resizeObserver.observe(containerEl);
    }

    lastFrameTime = performance.now();
    animFrameId = requestAnimationFrame(animate);
  }

  function dispose() {
    if (AUDIO() && typeof AUDIO().stopHelicopterLoop === 'function') {
      AUDIO().stopHelicopterLoop(0.15);
    }
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    if (resizeHandler) {
      window.removeEventListener('resize', resizeHandler);
      resizeHandler = null;
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (keyDownHandler) {
      window.removeEventListener('keydown', keyDownHandler);
      keyDownHandler = null;
    }
    if (keyUpHandler) {
      window.removeEventListener('keyup', keyUpHandler);
      keyUpHandler = null;
    }
    if (pointerUpHandler) {
      window.removeEventListener('pointerup', pointerUpHandler);
      pointerUpHandler = null;
    }
    if (canvas) {
      if (wheelHandler) canvas.removeEventListener('wheel', wheelHandler);
      if (pointerMoveHandler) canvas.removeEventListener('pointermove', pointerMoveHandler);
      if (pointerDownHandler) canvas.removeEventListener('pointerdown', pointerDownHandler);
      if (contextMenuHandler) canvas.removeEventListener('contextmenu', contextMenuHandler);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }

    canvas = null;
    ctx = null;
    game = null;
    containerEl = null;
  }

  function setPaused(paused) {
    if (!game) return;
    game.paused = Boolean(paused);
    if (!game.paused) {
      lastFrameTime = performance.now();
    }
  }

  window.BattleScene = {
    init,
    dispose,
    setPaused,
    isMatchOngoing: () => Boolean(game && !game.over)
  };
})();
