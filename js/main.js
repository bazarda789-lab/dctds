/**
 * DCTDS — Ana Menü, Hesap (Altın/Kupa/Kart), Dükkan, Kahraman Yükseltme & Pause Kontrolcüsü
 */
(function () {
  'use strict';

  const HEROES = (window.TDData && window.TDData.heroes) || [];
  const SKINS = (window.TDData && window.TDData.skins) || [];
  const MASTERY_TITLES = (window.TDData && window.TDData.masteryTitles) || {};
  const RANK_FRAMES = (window.TDData && window.TDData.rankFrames) || [];
  const getMasteryProg = (xp) =>
    window.TDData && window.TDData.getMasteryProgress
      ? window.TDData.getMasteryProgress(xp)
      : { level: 1, xp: 0, currentInLvl: 0, needed: 200, pct: 0, isMax: false };
  const SKIN_REFUNDS = (window.TDData && window.TDData.skinRarityRefund) || { common: 25, rare: 50, epic: 75, legendary: 100 };
  const SKIN_RARITY_META = (window.TDData && window.TDData.skinRarityMeta) || {};
  const TOWERS = (window.TDData && window.TDData.towers) || [];
  const MAPS = (window.TDData && window.TDData.maps) || [];
  const DEFAULT_AVATAR = 'ui/default_avatar.svg';
  const MAX_LOADOUT = 3;
  const STATE_KEY = 'deadline_td_menu_state_v1';

  const DAILY_QUEST_DEFS = [
    { id: 'kill_zombies',   title: '100 Zombi Öldür',  target: 100, reward: 200 },
    { id: 'win_match',      title: '1 Maç Kazan',      target: 1,   reward: 300 },
    { id: 'upgrade_towers', title: '20 Asker Yükselt', target: 20,  reward: 250 }
  ];

  const PACKS = {
    standard:      { name: 'Standart Kart Kasası',    cost: 200, kind: 'cards', lanes: 1, cardCounts: [3],       image: 'ui/standard_pack.png' },
    epic:          { name: 'Destansı Kart Kasası',    cost: 500, kind: 'cards', lanes: 3, cardCounts: [3, 3, 2], image: 'ui/epic_pack.png' },
    skin_standard: { name: 'Standart Kostüm Kasası',  cost: 250, kind: 'skins', lanes: 1, highOdds: false,       image: 'ui/standard_pack.png' },
    skin_epic:     { name: 'Destansı Kostüm Kasası',  cost: 650, kind: 'skins', lanes: 3, highOdds: true,        image: 'ui/epic_pack.png' }
  };

  const TROPHY_ROAD_MILESTONES = [
    { id: 'tr_100',  trophies: 100,  type: 'gold', amount: 300,  title: '+300 Altın',            sub: 'Hazine Ödülü' },
    { id: 'tr_250',  trophies: 250,  type: 'pack', packKey: 'standard', title: '1× Standart Sandık', sub: '3 Kahraman Kartı' },
    { id: 'tr_500',  trophies: 500,  type: 'gold', amount: 750,  title: '+750 Altın',            sub: 'Büyük Hazine' },
    { id: 'tr_800',  trophies: 800,  type: 'pack', packKey: 'epic',     title: '1× Destansı Sandık', sub: '8 Kahraman Kartı' },
    { id: 'tr_1200', trophies: 1200, type: 'gold', amount: 1500, title: '+1500 Altın',           sub: 'Komutan Hazinesi' }
  ];

  /* =========================================================
     UYGULAMA & HESAP DURUMU (localStorage)
     ========================================================= */
  const defaultState = {
    selectedHeroId: HEROES[0] ? HEROES[0].id : null,
    selectedTowerIds: TOWERS.slice(0, MAX_LOADOUT).map((t) => t.id),
    selectedMode: 'bot',
    queueMode: 'ranked', // 'ranked' | 'unranked'
    selectedMap: 'military' // 'military' | 'snow' | 'city' | 'random'
  };

  function createFallbackAccount() {
    const heroLevels = {};
    const heroCards = {};
    HEROES.forEach((h) => {
      heroLevels[h.id] = 1;
      heroCards[h.id] = 0;
    });
    return {
      username: 'KOMUTAN',
      level: 1,
      gold: 500,
      trophies: 0,
      wins: 0,
      losses: 0,
      heroLevels,
      heroCards,
      unlockedTowers: [],
      claimedTrophyRewards: [],
      unlockedSkins: [],
      equippedSkins: {},
      heroMasteryXp: {},
      profileTitle: '',
      profileAvatar: '',
      profileFrame: 'bronze',
      matchHistory: []
    };
  }

  function getHeroMasteryLevel(heroId) {
    const xp = (account.heroMasteryXp && account.heroMasteryXp[heroId]) || 0;
    return getMasteryProg(xp).level;
  }

  function getFrameById(frameId) {
    return RANK_FRAMES.find((f) => f.id === frameId) || RANK_FRAMES[0] || { id: 'bronze', name: 'Bronz', minTrophies: 0, image: 'ui/frames/bronze.png' };
  }

  function getMyProfilePayload() {
    const frameObj = getFrameById(account.profileFrame || 'bronze');
    return {
      title: account.profileTitle || '',
      avatar: account.profileAvatar || DEFAULT_AVATAR,
      frame: frameObj.image
    };
  }

  function isSkinUnlocked(skinId) {
    if (Array.isArray(account.unlockedSkins) && account.unlockedSkins.includes(skinId)) return true;
    const s = SKINS.find((item) => item.id === skinId);
    if (s && s.masteryLevelReq) {
      const mXp = (account.heroMasteryXp && account.heroMasteryXp[s.heroId]) || 0;
      return getMasteryProg(mXp).level >= s.masteryLevelReq;
    }
    return false;
  }

  function getEquippedSkin(heroId) {
    if (!account || !account.equippedSkins) return null;
    const skinId = account.equippedSkins[heroId];
    if (!skinId || !isSkinUnlocked(skinId)) return null;
    return SKINS.find((s) => s.id === skinId && s.heroId === heroId) || null;
  }

  function getHeroDisplayImage(hero) {
    if (!hero) return '';
    const skin = getEquippedSkin(hero.id);
    return skin ? skin.image : hero.image;
  }

  function getHeroDisplayName(hero) {
    if (!hero) return '';
    const skin = getEquippedSkin(hero.id);
    return skin ? skin.name : hero.name;
  }

  function isTowerUnlocked(towerId) {
    const t = TOWERS.find((item) => item.id === towerId);
    if (!t) return false;
    if (!t.unlockCost || t.unlockCost <= 0) return true;
    return Array.isArray(account.unlockedTowers) && account.unlockedTowers.includes(towerId);
  }

  function sanitizeSelectedTowers() {
    state.selectedTowerIds = state.selectedTowerIds.filter((id) => isTowerUnlocked(id));
    if (state.selectedTowerIds.length === 0) {
      state.selectedTowerIds = TOWERS.filter((t) => isTowerUnlocked(t.id))
        .slice(0, MAX_LOADOUT)
        .map((t) => t.id);
    }
    saveState();
  }

  let state = loadState();
  let account = createFallbackAccount();
  let inspectedHeroId = state.selectedHeroId;
  let authMode = 'login'; // 'login' | 'register'
  let activeOnlineMatch = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      const validHero = HEROES.some((h) => h.id === parsed.selectedHeroId)
        ? parsed.selectedHeroId
        : defaultState.selectedHeroId;
      const validTowers = Array.isArray(parsed.selectedTowerIds)
        ? parsed.selectedTowerIds.filter((id) => TOWERS.some((t) => t.id === id)).slice(0, MAX_LOADOUT)
        : [...defaultState.selectedTowerIds];
      const validQueue = parsed.queueMode === 'unranked' ? 'unranked' : 'ranked';
      const validMaps = ['military', 'snow', 'city', 'random'];
      const validMap = validMaps.includes(parsed.selectedMap) ? parsed.selectedMap : 'military';
      return {
        selectedHeroId: validHero,
        selectedTowerIds: validTowers,
        selectedMode: 'bot',
        queueMode: validQueue,
        selectedMap: validMap
      };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {}
  }

  function saveAccount() {
    if (window.GameAuth && account && account.username) {
      window.GameAuth.saveCurrentUser(account);
    }
  }

  function getHeroLevel(heroId) {
    return account.heroLevels[heroId] || 1;
  }

  function getHeroCards(heroId) {
    return account.heroCards[heroId] || 0;
  }

  function getHeroUpgradeReq(level) {
    return {
      cardsNeeded: level * 2 + 1, // Lv1->2: 3 kart, Lv2->3: 5 kart, Lv3->4: 7 kart...
      goldCost: level * 150       // Lv1->2: 150 Altın, Lv2->3: 300 Altın...
    };
  }

  function getScaledHeroDamage(hero, level) {
    if (!hero.basicAttack || !hero.basicAttack.damage) return 'Yok';
    const mult = 1 + (level - 1) * 0.1;
    const scaled = Math.round(hero.basicAttack.damage * mult);
    if (hero.basicAttack.projectiles) return `${hero.basicAttack.projectiles}×${scaled}`;
    if (hero.basicAttack.type === 'melee_aoe') return `${scaled} (Alan)`;
    return String(scaled);
  }

  function getScaledCooldown(hero, level) {
    if (!hero.ability || !hero.ability.cooldown) return 0;
    return Math.max(5, hero.ability.cooldown - (level - 1));
  }

  /* =========================================================
     SES YARDIMCISI (KESİN EŞLEŞTİRME)
     ========================================================= */
  function playAudio(key) {
    if (window.GameAudio) window.GameAudio.play(key);
  }

  /* =========================================================
     DOM REFERANSLARI
     ========================================================= */
  const dom = {
    authScreen: document.getElementById('auth-screen'),
    authForm: document.getElementById('auth-form'),
    authTabLogin: document.getElementById('auth-tab-login'),
    authTabRegister: document.getElementById('auth-tab-register'),
    authUsername: document.getElementById('auth-username'),
    authPassword: document.getElementById('auth-password'),
    authError: document.getElementById('auth-error'),
    authSubmitLabel: document.getElementById('auth-submit-label'),

    mainMenuScreen: document.getElementById('main-menu-screen'),
    mapSelectScreen: document.getElementById('map-select-screen'),
    mapSelectEyebrow: document.getElementById('map-select-eyebrow'),
    mapSelectTitle: document.getElementById('map-select-title'),
    mapVoteTimer: document.getElementById('map-vote-timer'),
    mapSelectBackBtn: document.getElementById('map-select-back-btn'),
    mapTiebreakBanner: document.getElementById('map-tiebreak-banner'),
    mapSelectGrid: document.getElementById('map-select-grid'),
    betPanel: document.getElementById('bet-panel'),
    betModeLabel: document.getElementById('bet-mode-label'),
    betPoolSummary: document.getElementById('bet-pool-summary'),
    betMyStatus: document.getElementById('bet-my-status'),
    betOppStatus: document.getElementById('bet-opp-status'),
    betOptionsGroup: document.getElementById('bet-options-group'),
    betConfirmBtn: document.getElementById('bet-confirm-btn'),
    ammoGrid: document.getElementById('ammo-grid'),
    surrenderBattleBtn: document.getElementById('surrender-battle-btn'),
    loadingScreen: document.getElementById('loading-screen'),
    battleScreen: document.getElementById('battle-screen'),

    menuPlayerName: document.getElementById('menu-player-name'),
    menuPlayerTitle: document.getElementById('menu-player-title'),
    menuPlayerLevel: document.getElementById('menu-player-level'),
    menuPlayerRank: document.getElementById('menu-player-rank'),
    menuProfileAvatar: document.getElementById('menu-profile-avatar'),
    menuProfileFrame: document.getElementById('menu-profile-frame'),
    openProfileBtn: document.getElementById('open-profile-btn'),
    openProfilePillBtn: document.getElementById('open-profile-pill-btn'),
    profileModal: document.getElementById('profile-modal'),
    profilePreviewAvatar: document.getElementById('profile-preview-avatar'),
    profilePreviewFrame: document.getElementById('profile-preview-frame'),
    profilePreviewName: document.getElementById('profile-preview-name'),
    profilePreviewTitle: document.getElementById('profile-preview-title'),
    profilePreviewRank: document.getElementById('profile-preview-rank'),
    profileFramesGrid: document.getElementById('profile-frames-grid'),
    profileTitlesGrid: document.getElementById('profile-titles-grid'),
    profileAvatarsGrid: document.getElementById('profile-avatars-grid'),
    profileTabCustomize: document.getElementById('profile-tab-customize'),
    profileTabHistory: document.getElementById('profile-tab-history'),
    profileCustomizePane: document.getElementById('profile-customize-pane'),
    profileHistoryPane: document.getElementById('profile-history-pane'),
    matchHistoryList: document.getElementById('match-history-list'),
    menuTrophyValue: document.getElementById('menu-trophy-value'),
    menuGoldValue: document.getElementById('menu-gold-value'),
    shopGoldValue: document.getElementById('shop-gold-value'),
    logoutBtn: document.getElementById('logout-btn'),

    queueRankedBtn: document.getElementById('queue-ranked-btn'),
    queueUnrankedBtn: document.getElementById('queue-unranked-btn'),
    modeBotBtn: document.getElementById('mode-bot-btn'),
    modeOnlineBtn: document.getElementById('mode-online-btn'),
    startBattleKicker: document.getElementById('start-battle-kicker'),

    onlineModal: document.getElementById('online-modal'),
    closeOnlineModalBtn: document.getElementById('close-online-modal-btn'),
    createRoomBtn: document.getElementById('create-room-btn'),
    waitingRoomBox: document.getElementById('waiting-room-box'),
    onlineRoomCode: document.getElementById('online-room-code'),
    copyRoomCodeBtn: document.getElementById('copy-room-code-btn'),
    joinRoomCodeInput: document.getElementById('join-room-code-input'),
    joinRoomBtn: document.getElementById('join-room-btn'),
    onlineError: document.getElementById('online-error'),

    loadingHeroImg: document.getElementById('loading-hero-img'),
    loadingHeroName: document.getElementById('loading-hero-name'),
    loadingHeroRole: document.getElementById('loading-hero-role'),
    loadingProgressFill: document.getElementById('loading-progress-fill'),
    loadingPercent: document.getElementById('loading-percent'),
    loadingStatusText: document.getElementById('loading-status-text'),
    loadingTipText: document.getElementById('loading-tip-text'),

    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    soundIcon: document.getElementById('sound-icon'),
    soundLabel: document.getElementById('sound-label'),

    showcaseCodename: document.getElementById('showcase-codename'),
    showcaseRole: document.getElementById('showcase-role'),
    showcaseHeroAvatar: document.getElementById('showcase-hero-avatar'),
    showcaseHeroName: document.getElementById('showcase-hero-name'),
    showcaseHeroBio: document.getElementById('showcase-hero-bio'),
    showcaseAbilityKind: document.getElementById('showcase-ability-kind'),
    showcaseAbilityName: document.getElementById('showcase-ability-name'),
    showcaseAbilityCd: document.getElementById('showcase-ability-cd'),
    showcaseAbilitySummary: document.getElementById('showcase-ability-summary'),
    showcaseBasicSummary: document.getElementById('showcase-basic-summary'),
    showcaseHeroStats: document.getElementById('showcase-hero-stats'),

    menuLoadoutCount: document.getElementById('menu-loadout-count'),
    menuLoadoutSlots: document.getElementById('menu-loadout-slots'),
    navHeroSub: document.getElementById('nav-hero-sub'),
    navLoadoutSub: document.getElementById('nav-loadout-sub'),
    navShopSub: document.getElementById('nav-shop-sub'),
    navRankSub: document.getElementById('nav-rank-sub'),

    startBattleBtn: document.getElementById('start-battle-btn'),
    backToMenuBtn: document.getElementById('back-to-menu-btn'),
    battleSettingsBtn: document.getElementById('battle-settings-btn'),
    battleSoundBtn: document.getElementById('battle-sound-btn'),
    battleRematchBtn: document.getElementById('battle-rematch-btn'),
    battleExitBtn: document.getElementById('battle-exit-btn'),
    battleCanvasContainer: document.getElementById('battle-canvas-container'),

    openHeroesBtn: document.getElementById('open-heroes-btn'),
    quickChangeHeroBtn: document.getElementById('quick-change-hero-btn'),
    openLoadoutBtn: document.getElementById('open-loadout-btn'),
    openShopBtn: document.getElementById('open-shop-btn'),
    openLeaderboardBtn: document.getElementById('open-leaderboard-btn'),
    openQuestsBtn: document.getElementById('open-quests-btn'),
    questNotifyDot: document.getElementById('quest-notify-dot'),
    navQuestsSub: document.getElementById('nav-quests-sub'),
    openTrophyRoadBtn: document.getElementById('open-trophy-road-btn'),
    trophyRoadNotifyDot: document.getElementById('trophy-road-notify-dot'),
    trophyRoadModal: document.getElementById('trophy-road-modal'),
    trophyRoadCurrent: document.getElementById('trophy-road-current'),
    trophyRoadTrack: document.getElementById('trophy-road-track'),
    confirmLoadoutBtn: document.getElementById('confirm-loadout-btn'),

    leaderboardModal: document.getElementById('leaderboard-modal'),
    leaderboardList: document.getElementById('leaderboard-list'),
    questsModal: document.getElementById('quests-modal'),
    questsList: document.getElementById('quests-list'),

    heroesModal: document.getElementById('heroes-modal'),
    heroesGrid: document.getElementById('heroes-grid'),
    heroDetailPanel: document.getElementById('hero-detail-panel'),

    loadoutModal: document.getElementById('loadout-modal'),
    loadoutModalCounter: document.getElementById('loadout-modal-counter'),
    towersGrid: document.getElementById('towers-grid'),

    shopModal: document.getElementById('shop-modal'),
    packOpeningOverlay: document.getElementById('pack-opening-overlay'),
    packFlashBurst: document.getElementById('pack-flash-burst'),
    rouletteEyebrow: document.getElementById('roulette-eyebrow'),
    rouletteLanes: document.getElementById('roulette-lanes'),
    rouletteSummary: document.getElementById('roulette-summary'),
    packRevealTitle: document.getElementById('pack-reveal-title'),
    packCardsReveal: document.getElementById('pack-cards-reveal'),
    packCollectBtn: document.getElementById('pack-collect-btn'),

    pauseModal: document.getElementById('pause-modal'),
    pauseCloseX: document.getElementById('pause-close-x'),
    pauseFullscreenBtn: document.getElementById('pause-fullscreen-btn'),
    resumeBattleBtn: document.getElementById('resume-battle-btn'),
    pauseExitBtn: document.getElementById('pause-exit-btn'),
    sliderMaster: document.getElementById('slider-master'),
    sliderMusic: document.getElementById('slider-music'),
    sliderSfx: document.getElementById('slider-sfx'),
    valMaster: document.getElementById('val-master'),
    valMusic: document.getElementById('val-music'),
    valSfx: document.getElementById('val-sfx'),

    toastContainer: document.getElementById('toast-container')
  };

  /* =========================================================
     YARDIMCILAR
     ========================================================= */
  function getSelectedHero() {
    return HEROES.find((h) => h.id === state.selectedHeroId) || HEROES[0];
  }

  function getInspectedHero() {
    return HEROES.find((h) => h.id === inspectedHeroId) || getSelectedHero();
  }

  function getSelectedTowers() {
    return state.selectedTowerIds
      .map((id) => TOWERS.find((t) => t.id === id))
      .filter(Boolean);
  }

  function formatCooldown(hero, level) {
    const cd = getScaledCooldown(hero, level);
    if (cd > 0) return `${cd} sn CD`;
    return 'Sürekli Pasif';
  }

  function formatAttackSpeed(basicAttack) {
    if (!basicAttack || !basicAttack.attackSpeed) return 'Yok';
    return `${basicAttack.attackSpeed} sn`;
  }

  function showToast(message, variant = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast--${variant}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 2400);
  }

  function tryEnterFullscreen() {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {}
  }

  function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {}
  }

  /* =========================================================
     RENDER FONKSİYONLARI
     ========================================================= */
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function ensureDailyQuests() {
    const today = getTodayKey();
    if (!account.dailyQuests || account.dailyQuests.date !== today) {
      account.dailyQuests = {
        date: today,
        progress: { kill_zombies: 0, win_match: 0, upgrade_towers: 0 },
        claimed: { kill_zombies: false, win_match: false, upgrade_towers: false }
      };
      saveAccount();
    }
    return account.dailyQuests;
  }

  function addQuestProgress(questId, amount = 1) {
    const dq = ensureDailyQuests();
    dq.progress[questId] = (dq.progress[questId] || 0) + amount;
    saveAccount();
    renderQuestIndicator();
  }

  function renderQuestIndicator() {
    const dq = ensureDailyQuests();
    let claimable = 0;
    let completed = 0;
    DAILY_QUEST_DEFS.forEach((q) => {
      const p = dq.progress[q.id] || 0;
      const isClaimed = Boolean(dq.claimed[q.id]);
      if (isClaimed) completed += 1;
      else if (p >= q.target) claimable += 1;
    });
    if (dom.questNotifyDot) dom.questNotifyDot.hidden = claimable === 0;
    if (dom.navQuestsSub) {
      dom.navQuestsSub.textContent = claimable > 0 ? `${claimable} Ödül Hazır!` : `${completed} / 3 Tamamlandı`;
    }
  }

  function renderQuestsModal() {
    if (!dom.questsList) return;
    const dq = ensureDailyQuests();
    dom.questsList.innerHTML = DAILY_QUEST_DEFS.map((q) => {
      const current = Math.min(q.target, dq.progress[q.id] || 0);
      const pct = Math.round((current / q.target) * 100);
      const isClaimed = Boolean(dq.claimed[q.id]);
      const isReady = !isClaimed && current >= q.target;

      let btnClass = 'btn-claim-quest';
      let btnText = `${current} / ${q.target}`;
      if (isClaimed) {
        btnClass += ' btn-claim-quest--claimed';
        btnText = 'ALINDI ✓';
      } else if (isReady) {
        btnClass += ' btn-claim-quest--ready';
        btnText = 'ÖDÜLÜ AL';
      }

      return `
        <div class="quest-row ${isReady ? 'quest-row--ready' : ''}">
          <div>
            <div class="quest-title-row">
              <span class="quest-title">${q.title}</span>
              <span class="quest-reward-pill">🪙 +${q.reward} Altın</span>
            </div>
            <div class="quest-prog-meta">
              <span>İlerleme</span>
              <strong>${current} / ${q.target}</strong>
            </div>
            <div class="hero-card-prog-track">
              <div class="hero-card-prog-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <button type="button" class="${btnClass}" data-claim-quest="${q.id}" ${isReady ? '' : 'disabled'}>
            ${btnText}
          </button>
        </div>
      `;
    }).join('');
  }

  function getMapById(mapId) {
    return MAPS.find((m) => m.id === mapId) || MAPS[0] || null;
  }

  function renderTrophyRoadIndicator() {
    const trophies = account.trophies || 0;
    const claimed = Array.isArray(account.claimedTrophyRewards) ? account.claimedTrophyRewards : [];
    const hasReady = TROPHY_ROAD_MILESTONES.some(
      (m) => trophies >= m.trophies && !claimed.includes(m.id)
    );
    if (dom.trophyRoadNotifyDot) dom.trophyRoadNotifyDot.hidden = !hasReady;
  }

  function renderTrophyRoadModal() {
    if (!dom.trophyRoadTrack) return;
    const trophies = account.trophies || 0;
    const claimed = Array.isArray(account.claimedTrophyRewards) ? account.claimedTrophyRewards : [];
    if (dom.trophyRoadCurrent) dom.trophyRoadCurrent.textContent = trophies.toLocaleString('tr-TR');

    dom.trophyRoadTrack.innerHTML = TROPHY_ROAD_MILESTONES.map((m) => {
      const isClaimed = claimed.includes(m.id);
      const isReached = trophies >= m.trophies;
      const isReady = isReached && !isClaimed;
      const visualHtml =
        m.type === 'pack'
          ? `<img src="${PACKS[m.packKey].image}" alt="${m.title}">`
          : '🪙';

      let cardCls = 'tr-milestone-card';
      if (isClaimed) cardCls += ' tr-milestone-card--claimed';
      else if (isReady) cardCls += ' tr-milestone-card--ready';
      else if (isReached) cardCls += ' tr-milestone-card--reached';

      let btnCls = 'btn-tr-claim';
      let btnText = `🔒 ${m.trophies} Kupa`;
      if (isClaimed) {
        btnCls += ' btn-tr-claim--claimed';
        btnText = 'ALINDI ✓';
      } else if (isReady) {
        btnCls += ' btn-tr-claim--ready';
        btnText = m.type === 'pack' ? 'SANDIĞI AÇ' : 'AL';
      }

      return `
        <div class="${cardCls}">
          <span class="tr-trophy-node">🏆 ${m.trophies}</span>
          <div class="tr-reward-visual">${visualHtml}</div>
          <div class="tr-reward-title">${m.title}</div>
          <div class="tr-reward-sub">${m.sub}</div>
          <button type="button" class="${btnCls}" data-claim-tr="${m.id}" ${isReady ? '' : 'disabled'}>
            ${btnText}
          </button>
        </div>
      `;
    }).join('');
  }

  function renderAccountBar() {
    renderQuestIndicator();
    renderTrophyRoadIndicator();
    const rank = window.GameAuth
      ? window.GameAuth.getRankInfo(account.trophies)
      : { name: 'Er', badge: '★', color: '#94a3b8' };

    if (dom.menuPlayerName) dom.menuPlayerName.textContent = account.username || 'KOMUTAN';
    if (dom.menuPlayerTitle) {
      if (account.profileTitle) {
        dom.menuPlayerTitle.textContent = `[${account.profileTitle}]`;
        dom.menuPlayerTitle.hidden = false;
      } else {
        dom.menuPlayerTitle.hidden = true;
      }
    }
    if (dom.menuProfileAvatar) {
      dom.menuProfileAvatar.src = encodeURI(account.profileAvatar || DEFAULT_AVATAR);
    }
    if (dom.menuProfileFrame) {
      const f = getFrameById(account.profileFrame || 'bronze');
      dom.menuProfileFrame.src = encodeURI(f.image);
    }
    if (dom.menuPlayerLevel) dom.menuPlayerLevel.textContent = `SV. ${account.level || 1}`;
    if (dom.menuPlayerRank) {
      dom.menuPlayerRank.textContent = `${rank.badge} ${rank.name}`;
      dom.menuPlayerRank.style.color = rank.color;
    }
    if (dom.menuTrophyValue) dom.menuTrophyValue.textContent = (account.trophies || 0).toLocaleString('tr-TR');
    if (dom.menuGoldValue) dom.menuGoldValue.textContent = (account.gold || 0).toLocaleString('tr-TR');
    if (dom.shopGoldValue) dom.shopGoldValue.textContent = (account.gold || 0).toLocaleString('tr-TR');
    if (dom.navShopSub) dom.navShopSub.textContent = `Bakiye: ${account.gold || 0} Altın`;
    if (dom.navRankSub) dom.navRankSub.textContent = `Rütbe: ${rank.name}`;

    document.querySelectorAll('[data-buy-pack]').forEach((btn) => {
      const pack = PACKS[btn.dataset.buyPack];
      if (pack) btn.disabled = account.gold < pack.cost;
    });
  }

  function renderQueueMode() {
    const isRanked = state.queueMode === 'ranked';
    if (dom.queueRankedBtn) {
      dom.queueRankedBtn.classList.toggle('ranked-pill--active', isRanked);
      dom.queueRankedBtn.setAttribute('aria-checked', String(isRanked));
    }
    if (dom.queueUnrankedBtn) {
      dom.queueUnrankedBtn.classList.toggle('ranked-pill--active', !isRanked);
      dom.queueUnrankedBtn.setAttribute('aria-checked', String(!isRanked));
    }
    if (dom.startBattleKicker) {
      dom.startBattleKicker.textContent = isRanked
        ? 'DERECELİ • KAZAN +500 / KAYBET +250 ALTIN'
        : 'DERECESİZ • KAZAN +500 / KAYBET +250 ALTIN';
    }
  }

  function renderMatchMode() {
    const isOnline = state.selectedMode === 'online';
    if (dom.modeBotBtn) {
      dom.modeBotBtn.classList.toggle('mode-card--active', !isOnline);
      dom.modeBotBtn.setAttribute('aria-checked', String(!isOnline));
    }
    if (dom.modeOnlineBtn) {
      dom.modeOnlineBtn.classList.toggle('mode-card--active', isOnline);
      dom.modeOnlineBtn.setAttribute('aria-checked', String(isOnline));
    }
  }

  async function renderLeaderboardModal() {
    if (!dom.leaderboardList || !window.GameAuth) return;
    dom.leaderboardList.innerHTML =
      '<div class="lb-row"><span class="lb-pos">⏳</span><div class="lb-player-info"><span class="lb-name">Firebase sıralaması yükleniyor...</span></div><span></span><span></span></div>';

    const rows = await window.GameAuth.getLeaderboard();
    const myKey = String(account.username || '').trim().toLowerCase();

    if (!rows.length) {
      dom.leaderboardList.innerHTML =
        '<div class="lb-row"><span class="lb-pos">-</span><div class="lb-player-info"><span class="lb-name">Henüz kayıtlı oyuncu yok.</span></div><span></span><span></span></div>';
      return;
    }

    dom.leaderboardList.innerHTML = rows
      .map((entry, idx) => {
        const rank = window.GameAuth.getRankInfo(entry.trophies);
        const isMe = entry.username.trim().toLowerCase() === myKey;
        const posLabel = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
        return `
          <div class="lb-row ${isMe ? 'lb-row--me' : ''}">
            <span class="lb-pos">${posLabel}</span>
            <div class="lb-player-info">
              <span class="lb-name">${entry.username}</span>
              <span class="lb-tag ${isMe ? 'lb-tag--me' : ''}">${isMe ? 'SEN' : `SV.${entry.level}`}</span>
            </div>
            <span class="lb-rank-badge" style="color:${rank.color}">${rank.badge} ${rank.name}</span>
            <span class="lb-trophies">🏆 ${entry.trophies.toLocaleString('tr-TR')}</span>
          </div>
        `;
      })
      .join('');
  }

  function renderSoundButton() {
    const on = window.GameAudio ? window.GameAudio.isEnabled() : true;
    dom.soundToggleBtn.setAttribute('aria-pressed', String(on));
    dom.soundLabel.textContent = on ? 'SES: AÇIK' : 'SES: KAPALI';
    if (dom.battleSoundBtn) dom.battleSoundBtn.textContent = on ? '🔊' : '🔇';
    dom.soundIcon.innerHTML = on
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
           <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
           <path d="M15.5 8.5a5 5 0 0 1 0 7"/>
           <path d="M18.8 5.8a9 9 0 0 1 0 12.4"/>
         </svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
           <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
           <line x1="22" y1="9" x2="16" y2="15"/>
           <line x1="16" y1="9" x2="22" y2="15"/>
         </svg>`;
  }

  function syncAudioSliders() {
    if (!window.GameAudio) return;
    const s = window.GameAudio.getSettings();
    const m = Math.round(s.master * 100);
    const mu = Math.round(s.music * 100);
    const sx = Math.round(s.sfx * 100);
    dom.sliderMaster.value = m;
    dom.valMaster.textContent = `${m}%`;
    dom.sliderMusic.value = mu;
    dom.valMusic.textContent = `${mu}%`;
    dom.sliderSfx.value = sx;
    dom.valSfx.textContent = `${sx}%`;
  }

  function renderHeroShowcase() {
    const hero = getSelectedHero();
    if (!hero) return;

    const lvl = getHeroLevel(hero.id);
    const isPassive = hero.ability.kind === 'passive';
    const displayImg = getHeroDisplayImage(hero);
    const displayName = getHeroDisplayName(hero);
    dom.showcaseCodename.textContent = `${hero.codename} • LV.${lvl} • $${hero.cost}`;
    dom.showcaseRole.textContent = `${hero.role} • ${hero.roleTag}`;
    dom.showcaseHeroAvatar.innerHTML = `<img src="${encodeURI(displayImg)}" alt="${displayName}">`;
    dom.showcaseHeroName.textContent = displayName;
    dom.showcaseHeroBio.textContent = hero.bio;

    dom.showcaseAbilityKind.textContent = isPassive ? 'PASİF YETENEK' : 'AKTİF YETENEK';
    dom.showcaseAbilityKind.classList.toggle('ability-chip--passive', isPassive);
    dom.showcaseAbilityName.textContent = hero.ability.name;
    dom.showcaseAbilityCd.textContent = formatCooldown(hero, lvl);
    dom.showcaseAbilitySummary.textContent = hero.ability.description;
    dom.showcaseBasicSummary.textContent = `Kimya (${hero.chemistry.title}): ${hero.chemistry.description}`;

    dom.showcaseHeroStats.innerHTML = `
      <div class="stat-item">
        <div class="stat-label-row"><span>HASAR (LV.${lvl})</span><strong>${getScaledHeroDamage(hero, lvl)}</strong></div>
        <div class="stat-track"><div class="stat-fill" style="width:${Math.min(100, hero.stats.damage + (lvl - 1) * 4)}%"></div></div>
      </div>
      <div class="stat-item">
        <div class="stat-label-row"><span>SALDIRI HIZI</span><strong>${formatAttackSpeed(hero.basicAttack)}</strong></div>
        <div class="stat-track"><div class="stat-fill" style="width:${hero.stats.speed}%"></div></div>
      </div>
      <div class="stat-item">
        <div class="stat-label-row"><span>TAKTİK GÜÇ</span><strong>${hero.stats.utility}</strong></div>
        <div class="stat-track"><div class="stat-fill" style="width:${hero.stats.utility}%"></div></div>
      </div>
    `;

    dom.navHeroSub.textContent = `${HEROES.length} Kahraman • Lv.${lvl} ${hero.name}`;
  }

  function renderLoadoutStrip() {
    const selectedTowers = getSelectedTowers();
    const count = selectedTowers.length;

    dom.menuLoadoutCount.textContent = count === MAX_LOADOUT
      ? `${count} / ${MAX_LOADOUT} HAZIR`
      : `${count} / ${MAX_LOADOUT} EKSİK`;
    dom.menuLoadoutCount.classList.toggle('strip-count--warn', count < MAX_LOADOUT);
    dom.navLoadoutSub.textContent = `${count} / ${MAX_LOADOUT} Asker Seçili`;

    const slotsHtml = [];
    for (let i = 0; i < MAX_LOADOUT; i += 1) {
      const tower = selectedTowers[i];
      if (tower) {
        slotsHtml.push(`
          <button type="button" class="loadout-slot" data-open-loadout="true" title="${tower.name} — Değiştirmek için tıkla">
            <span class="loadout-slot-icon"><img src="${encodeURI(tower.image)}" alt="${tower.name}"></span>
            <span class="loadout-slot-name">${tower.name}</span>
          </button>
        `);
      } else {
        slotsHtml.push(`
          <button type="button" class="loadout-slot loadout-slot--empty" data-open-loadout="true" title="Asker seçmek için tıkla">
            <span class="loadout-slot-name">Boş Slot</span>
          </button>
        `);
      }
    }
    dom.menuLoadoutSlots.innerHTML = slotsHtml.join('');
  }

  function renderHeroesModal() {
    dom.heroesGrid.innerHTML = HEROES.map((hero) => {
      const isSelected = hero.id === state.selectedHeroId;
      const isInspected = hero.id === inspectedHeroId;
      const lvl = getHeroLevel(hero.id);
      const cards = getHeroCards(hero.id);
      const req = getHeroUpgradeReq(lvl);
      const pct = Math.min(100, Math.round((cards / req.cardsNeeded) * 100));

      return `
        <button
          type="button"
          class="hero-card ${isSelected ? 'hero-card--selected' : ''} ${isInspected ? 'hero-card--inspected' : ''}"
          data-hero-id="${hero.id}"
        >
          <div class="hero-card-visual">
            ${isSelected ? '<span class="hero-card-equipped-tag">SEÇİLİ</span>' : ''}
            <span class="hero-card-cost">LV.${lvl}</span>
            <img src="${encodeURI(getHeroDisplayImage(hero))}" alt="${hero.name}" loading="lazy">
          </div>
          <div>
            <div class="hero-card-title">${hero.name}</div>
            <span class="hero-card-role">${hero.role}</span>
            <div class="hero-card-prog">
              <div class="hero-card-prog-row">
                <span>Kartlar</span>
                <strong>${cards} / ${req.cardsNeeded}</strong>
              </div>
              <div class="hero-card-prog-track">
                <div class="hero-card-prog-fill" style="width:${pct}%"></div>
              </div>
            </div>
          </div>
        </button>
      `;
    }).join('');

    renderHeroDetailPanel();
  }

  function renderMatchHistoryList() {
    if (!dom.matchHistoryList) return;
    const list = Array.isArray(account.matchHistory) ? account.matchHistory : [];
    if (!list.length) {
      dom.matchHistoryList.innerHTML =
        '<div class="mh-empty">Henüz oynanmış maç kaydı yok. İlk maçını tamamla!</div>';
      return;
    }

    dom.matchHistoryList.innerHTML = list
      .slice(0, 10)
      .map((m) => {
        const isWin = Boolean(m.won);
        const badgeText = isWin
          ? (m.forfeitNote ? 'ZAFER (HÜKMEN)' : 'ZAFER')
          : (m.forfeitNote ? 'YENİLGİ (ÇIKIŞ)' : 'YENİLGİ');
        const goldVal = Number(m.goldDelta) || 0;
        const goldText = goldVal >= 0 ? `+${goldVal} Altın` : `${goldVal} Altın`;
        return `
          <div class="mh-card ${isWin ? 'mh-card--win' : 'mh-card--loss'}">
            <span class="mh-badge ${isWin ? 'mh-badge--win' : 'mh-badge--loss'}">${badgeText}</span>
            <div class="mh-main">
              <div class="mh-mode-row">${m.modeLabel || 'Tek Oyunculu (Bot)'}</div>
              <div class="mh-meta-row">🗺️ ${m.mapName || 'Askeri Cephe'} • Tur ${m.round || 1}</div>
              <div class="mh-mvp-row">★ MVP: ${m.mvpName || 'Yok'} (${(m.mvpDamage || 0).toLocaleString('tr-TR')} Hasar)</div>
            </div>
            <div class="mh-right">
              <span class="mh-gold ${goldVal >= 0 ? 'mh-gold--pos' : 'mh-gold--neg'}">🪙 ${goldText}</span>
              <span class="mh-date">${m.dateStr || ''}</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function setProfileTab(tab) {
    const isHist = tab === 'history';
    if (dom.profileTabCustomize) dom.profileTabCustomize.classList.toggle('profile-tab-btn--active', !isHist);
    if (dom.profileTabHistory) dom.profileTabHistory.classList.toggle('profile-tab-btn--active', isHist);
    if (dom.profileCustomizePane) dom.profileCustomizePane.hidden = isHist;
    if (dom.profileHistoryPane) dom.profileHistoryPane.hidden = !isHist;
    if (isHist) renderMatchHistoryList();
  }

  function renderProfileModal() {
    if (!dom.profileModal) return;
    const trophies = account.trophies || 0;
    const rank = window.GameAuth ? window.GameAuth.getRankInfo(trophies) : getFrameById('bronze');
    const curFrame = getFrameById(account.profileFrame || 'bronze');
    const curAvatar = account.profileAvatar || DEFAULT_AVATAR;

    if (dom.profilePreviewAvatar) dom.profilePreviewAvatar.src = encodeURI(curAvatar);
    if (dom.profilePreviewFrame) dom.profilePreviewFrame.src = encodeURI(curFrame.image);
    if (dom.profilePreviewName) {
      dom.profilePreviewName.textContent = account.profileTitle
        ? `${account.username} - [${account.profileTitle}]`
        : account.username;
    }
    if (dom.profilePreviewTitle) {
      dom.profilePreviewTitle.textContent = account.profileTitle
        ? `Aktif Lakap: [${account.profileTitle}]`
        : 'Aktif Lakap: Yok (Komutan Ustalık Lv.5 ile açılır)';
    }
    if (dom.profilePreviewRank) {
      dom.profilePreviewRank.textContent = `${rank.badge} ${rank.name} • ${trophies.toLocaleString('tr-TR')} Kupa`;
    }

    // 8 Rütbe Çerçevesi
    if (dom.profileFramesGrid) {
      dom.profileFramesGrid.innerHTML = RANK_FRAMES.map((f) => {
        const unlocked = trophies >= f.minTrophies;
        const active = curFrame.id === f.id;
        return `
          <button
            type="button"
            class="profile-pick-card ${active ? 'profile-pick-card--active' : ''} ${unlocked ? '' : 'profile-pick-card--locked'}"
            data-pick-frame="${f.id}"
            title="${unlocked ? `${f.name} Çerçevesi` : `${f.minTrophies} Kupa ile açılır`}"
          >
            <img src="${encodeURI(f.image)}" alt="${f.name}">
            <span style="color:${f.color}">${f.name}</span>
            <small>${unlocked ? (active ? 'SEÇİLİ ✓' : 'SEÇ') : `🔒 ${f.minTrophies}🏆`}</small>
          </button>
        `;
      }).join('');
    }

    // Komutan Lakapları (Ustalık Lv.5 ile açılır)
    if (dom.profileTitlesGrid) {
      const noTitleBtn = `
        <button type="button" class="profile-title-chip ${!account.profileTitle ? 'profile-title-chip--active' : ''}" data-pick-title="">
          Lakap Yok
        </button>
      `;
      const heroTitleBtns = HEROES.map((h) => {
        const title = MASTERY_TITLES[h.id] || h.role;
        const mLvl = getHeroMasteryLevel(h.id);
        const unlocked = mLvl >= 5;
        const active = account.profileTitle === title;
        return `
          <button
            type="button"
            class="profile-title-chip ${active ? 'profile-title-chip--active' : ''} ${unlocked ? '' : 'profile-title-chip--locked'}"
            data-pick-title="${title}"
            data-title-unlocked="${unlocked ? '1' : '0'}"
            title="${unlocked ? `${h.name} Ustalık Lakabı` : `${h.name} Ustalık Lv.5 ile açılır (Şu an Lv.${mLvl})`}"
          >
            ${unlocked ? `[${title}]` : `🔒 [${title}] (${h.name} Lv.5)`}
          </button>
        `;
      }).join('');
      dom.profileTitlesGrid.innerHTML = noTitleBtn + heroTitleBtns;
    }

    // Profil Fotoğrafları (Varsayılan + Ustalık Lv.10 ile açılan Komutan PP'leri)
    if (dom.profileAvatarsGrid) {
      const defaultAvatars = [
        { label: 'Varsayılan', img: DEFAULT_AVATAR, unlocked: true }
      ];
      const heroAvatars = HEROES.map((h) => {
        const mLvl = getHeroMasteryLevel(h.id);
        return { label: h.name, img: h.image, unlocked: mLvl >= 10, req: `Lv.10 (${mLvl}/10)` };
      });
      const all = [...defaultAvatars, ...heroAvatars];
      dom.profileAvatarsGrid.innerHTML = all
        .map((a) => {
          const active = curAvatar === a.img;
          return `
            <button
              type="button"
              class="profile-pick-card ${active ? 'profile-pick-card--active' : ''} ${a.unlocked ? '' : 'profile-pick-card--locked'}"
              data-pick-avatar="${a.img}"
              data-avatar-unlocked="${a.unlocked ? '1' : '0'}"
            >
              <img src="${encodeURI(a.img)}" alt="${a.label}">
              <span>${a.label}</span>
              <small>${a.unlocked ? (active ? 'SEÇİLİ ✓' : 'SEÇ') : `🔒 ${a.req}`}</small>
            </button>
          `;
        })
        .join('');
    }
  }

  function renderHeroDetailPanel() {
    const hero = getInspectedHero();
    if (!hero || !dom.heroDetailPanel) return;

    const isEquipped = hero.id === state.selectedHeroId;
    const isPassive = hero.ability.kind === 'passive';
    const lvl = getHeroLevel(hero.id);
    const cards = getHeroCards(hero.id);
    const req = getHeroUpgradeReq(lvl);
    const canUpgrade = cards >= req.cardsNeeded && account.gold >= req.goldCost;
    const pct = Math.min(100, Math.round((cards / req.cardsNeeded) * 100));

    const equippedSkin = getEquippedSkin(hero.id);
    const heroSkins = SKINS.filter((s) => s.heroId === hero.id);
    const skinPanelHtml = `
      <div class="skin-selector-box">
        <div class="skin-selector-head">
          <span class="skin-selector-title">🎭 KOSTÜM SEÇ (${heroSkins.filter((s) => isSkinUnlocked(s.id)).length}/${heroSkins.length} Açık)</span>
        </div>
        <div class="skin-options-row">
          <button
            type="button"
            class="skin-opt-btn ${!equippedSkin ? 'skin-opt-btn--active' : ''}"
            data-equip-skin-hero="${hero.id}"
            data-equip-skin-id=""
          >
            <img src="${encodeURI(hero.image)}" alt="Varsayılan">
            <span>Varsayılan</span>
          </button>
          ${heroSkins
            .map((s) => {
              const owned = isSkinUnlocked(s.id);
              const isAct = Boolean(equippedSkin && equippedSkin.id === s.id);
              const bgStyle = s.textureBg
                ? `style="background-image: linear-gradient(180deg, rgba(12,16,14,0.48), rgba(12,16,14,0.84)), url('${encodeURI(s.textureBg)}'); background-size: cover; background-position: center;"`
                : '';
              const propBadge = s.propImage
                ? `<img class="skin-prop-badge" src="${encodeURI(s.propImage)}" alt="">`
                : '';
              return `
                <button
                  type="button"
                  class="skin-opt-btn skin-opt-btn--${s.rarity} ${isAct ? 'skin-opt-btn--active' : ''} ${owned ? '' : 'skin-opt-btn--locked'}"
                  data-equip-skin-hero="${hero.id}"
                  data-equip-skin-id="${s.id}"
                  title="${owned ? s.description : s.crateExcluded ? 'Kilitli — 15. Seviye Komutan Ustalık Ödülü (kasalardan çıkmaz)!' : 'Kilitli — Kostüm Kasasından çıkar!'}"
                  ${bgStyle}
                >
                  ${propBadge}
                  <img src="${encodeURI(s.image)}" alt="${s.name}">
                  <span>${owned ? s.name : `🔒 ${s.name}`}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        ${equippedSkin && equippedSkin.vfxNote ? `<p class="skin-vfx-note">✨ ${equippedSkin.vfxNote}</p>` : ''}
      </div>
    `;

    const masteryXp = (account.heroMasteryXp && account.heroMasteryXp[hero.id]) || 0;
    const mp = getMasteryProg(masteryXp);
    const heroTitle = MASTERY_TITLES[hero.id] || hero.role;
    const goldMasterySkin = SKINS.find((s) => s.heroId === hero.id && s.masteryLevelReq === 15) || null;
    const goldNodeUnlocked = Boolean(goldMasterySkin && mp.level >= 15);
    const goldNodeLabel = goldMasterySkin
      ? `${goldNodeUnlocked ? '✓ ' : '🔒 '}${goldMasterySkin.name}`
      : '🔒 Lv.15 Altın Ödül';
    const masteryHtml = `
      <div class="mastery-track-box">
        <div class="mastery-head">
          <span>🎖️ KOMUTAN USTALIK YOLU — <strong>LV.${mp.level} / 15</strong></span>
          <span>${mp.isMax ? 'MAKSİMUM' : `${mp.currentInLvl} / ${mp.needed} XP`}</span>
        </div>
        <div class="hero-card-prog-track">
          <div class="hero-card-prog-fill" style="width:${mp.pct}%"></div>
        </div>
        <div class="mastery-milestones">
          <div class="mastery-node ${mp.level >= 5 ? 'mastery-node--unlocked' : ''}">
            <strong>LV.5 LAKAP</strong>
            <span>${mp.level >= 5 ? '✓ ' : '🔒 '}"${heroTitle}"</span>
          </div>
          <div class="mastery-node ${mp.level >= 10 ? 'mastery-node--unlocked' : ''}">
            <strong>LV.10 PROFİL PP</strong>
            <span>${mp.level >= 10 ? '✓ Açıldı' : '🔒 Komutan PP'}</span>
          </div>
          <div class="mastery-node mastery-node--gold ${goldNodeUnlocked ? 'mastery-node--unlocked' : ''}">
            <strong>LV.15 ALTIN SKİN</strong>
            <span>${goldNodeLabel}</span>
          </div>
        </div>
      </div>
    `;

    dom.heroDetailPanel.innerHTML = `
      <div class="detail-top">
        <div class="detail-portrait">
          <img src="${encodeURI(getHeroDisplayImage(hero))}" alt="${getHeroDisplayName(hero)}">
        </div>
        <div>
          <div class="detail-badges">
            <span class="codename-badge">LV.${lvl}</span>
            <span class="detail-cost-pill">Maç: $${hero.cost}</span>
          </div>
          <h3 class="detail-name">${getHeroDisplayName(hero)}</h3>
          <span class="detail-role">${hero.role} • ${hero.roleTag}</span>
          <p class="detail-bio">${hero.bio}</p>
        </div>
      </div>
      ${skinPanelHtml}
      ${masteryHtml}

      <div class="detail-stats-grid">
        <div class="detail-stat-card">
          <span class="detail-stat-label">DÜZ VURUŞ HASARI</span>
          <span class="detail-stat-value">${getScaledHeroDamage(hero, lvl)}</span>
        </div>
        <div class="detail-stat-card">
          <span class="detail-stat-label">SALDIRI HIZI</span>
          <span class="detail-stat-value">${formatAttackSpeed(hero.basicAttack)}</span>
        </div>
        <div class="detail-stat-card">
          <span class="detail-stat-label">MENZİL / TÜR</span>
          <span class="detail-stat-value">${hero.basicAttack.rangeLabel}</span>
        </div>
        <div class="detail-stat-card">
          <span class="detail-stat-label">SEVİYE BONUSU</span>
          <span class="detail-stat-value">+%${(lvl - 1) * 10} Hasar, -${lvl - 1}s CD</span>
        </div>
      </div>

      <div class="detail-section">
        <div class="detail-section-head">
          <span class="ability-chip ability-chip--passive">DÜZ VURUŞ</span>
          <strong class="detail-section-title">${hero.basicAttack.name}</strong>
        </div>
        <p class="detail-section-desc">${hero.basicAttack.description}</p>
      </div>

      <div class="detail-section detail-section--ability">
        <div class="detail-section-head">
          <span class="ability-chip ${isPassive ? 'ability-chip--passive' : ''}">
            ${isPassive ? 'PASİF YETENEK' : 'AKTİF YETENEK'}
          </span>
          <strong class="detail-section-title">${hero.ability.name}</strong>
          <span class="ability-cd-pill">${formatCooldown(hero, lvl)}</span>
        </div>
        <p class="detail-section-desc">${hero.ability.description}</p>
      </div>

      <div class="detail-section detail-section--chemistry">
        <div class="detail-section-head">
          <span class="ability-chip ability-chip--chemistry">KİMYA (SİNERJİ)</span>
          <strong class="detail-section-title">${hero.chemistry.title}</strong>
        </div>
        <p class="detail-section-desc">${hero.chemistry.description}</p>
      </div>

      ${
        hero.extraPassive
          ? `
            <div class="detail-section detail-section--ability">
              <div class="detail-section-head">
                <span class="ability-chip ability-chip--passive">EK PASİF</span>
                <strong class="detail-section-title">${hero.extraPassive.title}</strong>
              </div>
              <p class="detail-section-desc">${hero.extraPassive.description}</p>
            </div>
          `
          : ''
      }

      <div class="detail-upgrade-bar">
        <div class="detail-upgrade-top">
          <span>Sonraki Seviye: <strong>LV.${lvl + 1}</strong> (+%10 Hasar, -1s CD)</span>
          <strong>${cards} / ${req.cardsNeeded} Kart</strong>
        </div>
        <div class="hero-card-prog-track">
          <div class="hero-card-prog-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="detail-actions-row">
        <button
          type="button"
          class="btn-hero-levelup"
          data-upgrade-hero-id="${hero.id}"
          ${canUpgrade ? '' : 'disabled'}
        >
          YÜKSELT (🪙 ${req.goldCost})
        </button>

        <button
          type="button"
          class="btn-equip-hero ${isEquipped ? 'btn-equip-hero--equipped' : ''}"
          data-equip-hero-id="${hero.id}"
          ${isEquipped ? 'disabled' : ''}
        >
          ${isEquipped ? 'SEÇİLİ ✓' : 'SEÇ'}
        </button>
      </div>
    `;
  }

  function renderLoadoutModal() {
    const count = state.selectedTowerIds.length;
    dom.loadoutModalCounter.textContent = `${count} / ${MAX_LOADOUT} Seçili`;
    dom.loadoutModalCounter.classList.toggle('selection-counter--incomplete', count < MAX_LOADOUT);

    dom.towersGrid.innerHTML = TOWERS.map((tower) => {
      const unlocked = isTowerUnlocked(tower.id);
      const isSelected = unlocked && state.selectedTowerIds.includes(tower.id);
      const rarity = tower.rarity || 'common';
      const rarityLabel = tower.rarityLabel || 'SIRADAN';
      const canAfford = (account.gold || 0) >= (tower.unlockCost || 0);

      return `
        <div
          class="tower-card tower-card--${rarity} ${isSelected ? 'tower-card--selected' : ''} ${unlocked ? '' : 'tower-card--locked'}"
          data-tower-id="${tower.id}"
          role="button"
          tabindex="0"
        >
          <div class="tower-card-top-meta">
            <span class="tower-rarity-badge tower-rarity--${rarity}">${rarityLabel}</span>
            <span class="tower-cost">$${tower.cost}</span>
          </div>
          <div class="tower-card-header">
            <div class="tower-icon"><img src="${encodeURI(tower.image)}" alt="${tower.name}"></div>
            <div>
              <div class="tower-name">${tower.name}</div>
              <div class="tower-cat">${tower.category}</div>
            </div>
          </div>
          <p class="tower-desc">${tower.description}</p>
          <div class="tower-mini-stats">
            <div class="mini-stat-row"><span>Hasar</span><div class="mini-bar"><div class="mini-bar-fill" style="width:${tower.stats.damage}%"></div></div></div>
            <div class="mini-stat-row"><span>Menzil</span><div class="mini-bar"><div class="mini-bar-fill" style="width:${tower.stats.range}%"></div></div></div>
            <div class="mini-stat-row"><span>Atış Hızı</span><div class="mini-bar"><div class="mini-bar-fill" style="width:${tower.stats.fireRate}%"></div></div></div>
          </div>
          ${
            unlocked
              ? `<span class="tower-select-badge">${isSelected ? 'BİRLİKTE ✓' : 'EKLE +'}</span>`
              : `<button type="button" class="btn-unlock-tower" data-unlock-tower="${tower.id}" ${canAfford ? '' : 'disabled'}>🔓 KİLİDİ AÇ (🪙 ${tower.unlockCost})</button>`
          }
        </div>
      `;
    }).join('');
  }

  /* =========================================================
     CS:GO / CS2 TARZI DÖNEN ŞERİT KASA AÇILIM ANİMASYONU
     ========================================================= */
  let packAnimTimers = [];
  let rouletteRafId = null;

  function clearPackTimers() {
    packAnimTimers.forEach((id) => clearTimeout(id));
    packAnimTimers = [];
    if (rouletteRafId) {
      cancelAnimationFrame(rouletteRafId);
      rouletteRafId = null;
    }
  }

  function rollWeightedSkin(highOdds) {
    const r = Math.random();
    let targetRarity = 'common';
    if (highOdds) {
      if (r < 0.05) targetRarity = 'mythic';
      else if (r < 0.22) targetRarity = 'legendary';
      else if (r < 0.56) targetRarity = 'epic';
      else if (r < 0.88) targetRarity = 'rare';
      else targetRarity = 'common';
    } else {
      if (r < 0.015) targetRarity = 'mythic';
      else if (r < 0.07) targetRarity = 'legendary';
      else if (r < 0.24) targetRarity = 'epic';
      else if (r < 0.56) targetRarity = 'rare';
      else targetRarity = 'common';
    }
    const crateSkins = SKINS.filter((s) => !s.crateExcluded);
    const pool = crateSkins.filter((s) => s.rarity === targetRarity);
    if (pool.length > 0) return pool[Math.floor(Math.random() * pool.length)];
    return crateSkins[Math.floor(Math.random() * crateSkins.length)];
  }

  function openCrateInfoModal(packKey) {
    const pack = PACKS[packKey];
    const modal = document.getElementById('crate-info-modal');
    const titleEl = document.getElementById('crate-info-title');
    const oddsEl = document.getElementById('crate-info-odds');
    const gridEl = document.getElementById('crate-info-grid');
    if (!pack || !modal || !titleEl || !oddsEl || !gridEl) return;

    titleEl.textContent = `${pack.name.toUpperCase()} — İÇERİK & ŞANSLAR`;

    if (pack.kind === 'skins') {
      const crateSkins = SKINS.filter((s) => !s.crateExcluded);
      const oddsMap = pack.highOdds
        ? { common: 12, rare: 32, epic: 34, legendary: 17, mythic: 5 }
        : { common: 44, rare: 32, epic: 17, legendary: 5.5, mythic: 1.5 };
      const order = ['common', 'rare', 'epic', 'legendary', 'mythic'];
      const labels = {
        common: 'Sıradan',
        rare: 'Nadir',
        epic: 'Destansı',
        legendary: 'Efsanevi',
        mythic: 'Mistik'
      };

      oddsEl.innerHTML = order
        .map((rk) => `<span class="crate-odds-pill crate-odds-pill--${rk}">${labels[rk]}: %${oddsMap[rk]}</span>`)
        .join('');

      const counts = {};
      order.forEach((rk) => {
        counts[rk] = crateSkins.filter((s) => s.rarity === rk).length;
      });

      const sortedSkins = crateSkins.slice().sort((a, b) => order.indexOf(b.rarity) - order.indexOf(a.rarity));
      gridEl.innerHTML = sortedSkins
        .map((s) => {
          const perItem = counts[s.rarity] > 0 ? (oddsMap[s.rarity] / counts[s.rarity]).toFixed(2) : '0';
          return `
            <div class="crate-item-card crate-item-card--${s.rarity}">
              <img src="${encodeURI(s.image)}" alt="${s.name}">
              <span class="crate-item-name">${s.name}</span>
              <span class="crate-item-chance">${labels[s.rarity] || s.rarityLabel} • %${perItem}</span>
            </div>
          `;
        })
        .join('');
    } else {
      const perHero = (100 / Math.max(1, HEROES.length)).toFixed(2);
      oddsEl.innerHTML = `
        <span class="crate-odds-pill crate-odds-pill--rare">Her Komutan Kartı Eşit Şans: %${perHero}</span>
        <span class="crate-odds-pill crate-odds-pill--epic">Toplam Kart: ${pack.totalCards} Adet</span>
      `;
      gridEl.innerHTML = HEROES.map((h, idx) => {
        const rk = getHeroRarityForCard(idx);
        return `
          <div class="crate-item-card crate-item-card--${rk}">
            <img src="${encodeURI(h.image)}" alt="${h.name}">
            <span class="crate-item-name">${h.name}</span>
            <span class="crate-item-chance">Komutan Kartı • %${perHero}</span>
          </div>
        `;
      }).join('');
    }

    playAudio('ui_click');
    openModal(modal);
  }

  function getHeroRarityForCard(idx) {
    const map = ['common', 'rare', 'epic', 'legendary'];
    return map[idx % map.length];
  }

  function buyAndOpenPack(packKey, isFree = false) {
    const pack = PACKS[packKey];
    if (!pack) return;
    if (!isFree && account.gold < pack.cost) {
      showToast(`Yetersiz Altın! (${pack.cost} Altın gerekiyor)`, 'warn');
      return;
    }

    if (!isFree) {
      account.gold -= pack.cost;
    }
    playAudio('buy_sell');

    const laneCount = pack.lanes || 1;
    const laneResults = [];

    if (pack.kind === 'cards') {
      const counts = pack.cardCounts || [3];
      for (let l = 0; l < laneCount; l += 1) {
        const heroIdx = Math.floor(Math.random() * HEROES.length);
        const h = HEROES[heroIdx];
        const qty = counts[l] || 2;
        account.heroCards[h.id] = (account.heroCards[h.id] || 0) + qty;
        laneResults.push({
          kind: 'card',
          hero: h,
          count: qty,
          name: h.name,
          sub: `+${qty} KART`,
          image: getHeroDisplayImage(h),
          rarity: qty >= 3 ? 'epic' : 'rare',
          rarityLabel: `+${qty} KART`
        });
      }
    } else {
      if (!Array.isArray(account.unlockedSkins)) account.unlockedSkins = [];
      for (let l = 0; l < laneCount; l += 1) {
        const skin = rollWeightedSkin(Boolean(pack.highOdds));
        const isDuplicate = account.unlockedSkins.includes(skin.id);
        let refundGold = 0;
        if (isDuplicate) {
          refundGold = SKIN_REFUNDS[skin.rarity] || 25;
          account.gold += refundGold;
        } else {
          account.unlockedSkins.push(skin.id);
        }
        laneResults.push({
          kind: 'skin',
          skin,
          name: skin.name,
          sub: isDuplicate ? `ZATEN VAR (+${refundGold}🪙)` : skin.rarityLabel.toUpperCase(),
          image: skin.image,
          rarity: skin.rarity,
          rarityLabel: (SKIN_RARITY_META[skin.rarity] && SKIN_RARITY_META[skin.rarity].label) || skin.rarityLabel,
          isDuplicate,
          refundGold
        });
      }
    }

    saveAccount();
    renderAccountBar();

    // CS:GO / CS2 Tarzı Yatay Dönen Şerit Animasyonu
    clearPackTimers();
    dom.shopModal.hidden = true;
    if (dom.trophyRoadModal) dom.trophyRoadModal.hidden = true;
    dom.packFlashBurst.classList.remove('pack-flash-burst--active');
    dom.rouletteSummary.hidden = true;
    dom.rouletteEyebrow.textContent = 'KASA AÇILIYOR...';
    dom.packRevealTitle.textContent = pack.name.toUpperCase();
    dom.packOpeningOverlay.hidden = false;

    const ITEM_STEP = 120; // 112px kart + 8px gap
    const WIN_INDEX = 44;
    const TOTAL_ITEMS = 54;

    // 3 şeritli Destansı kasalarda durma sırası:
    // 1) En üst (index 0): 3.0 sn  2) En alt (index 2): 4.2 sn  3) Orta (index 1): 5.8 sn (en heyecanlı final!)
    const durationsMs = laneCount === 3 ? [3000, 5800, 4200] : [3800];

    const lanesHtml = laneResults
      .map((res, laneIdx) => {
        const itemsHtml = [];
        for (let i = 0; i < TOTAL_ITEMS; i += 1) {
          let item;
          if (i === WIN_INDEX) {
            item = res;
          } else if (pack.kind === 'skins') {
            const cratePool = SKINS.filter((s) => !s.crateExcluded);
            const rndSkin = cratePool[Math.floor(Math.random() * cratePool.length)];
            item = {
              name: rndSkin.name,
              sub: rndSkin.rarityLabel.toUpperCase(),
              image: rndSkin.image,
              rarity: rndSkin.rarity
            };
          } else {
            const hIdx = Math.floor(Math.random() * HEROES.length);
            const rndHero = HEROES[hIdx];
            item = {
              name: rndHero.name,
              sub: 'KART',
              image: getHeroDisplayImage(rndHero),
              rarity: getHeroRarityForCard(hIdx)
            };
          }
          itemsHtml.push(`
            <div class="roulette-item roulette-item--${item.rarity}">
              <img src="${encodeURI(item.image)}" alt="${item.name}">
              <span class="roulette-item-name">${item.name}</span>
              <span class="roulette-item-sub">${item.sub}</span>
            </div>
          `);
        }

        return `
          <div class="roulette-lane-wrap" id="roulette-lane-wrap-${laneIdx}">
            <div class="roulette-marker" aria-hidden="true"></div>
            <div class="roulette-track" id="roulette-track-${laneIdx}">
              ${itemsHtml.join('')}
            </div>
          </div>
        `;
      })
      .join('');

    dom.rouletteLanes.innerHTML = lanesHtml;
    playAudio('pack_shake');

    const laneStates = laneResults.map((res, idx) => {
      const wrapEl = document.getElementById(`roulette-lane-wrap-${idx}`);
      const trackEl = document.getElementById(`roulette-track-${idx}`);
      const containerW = (wrapEl && wrapEl.clientWidth) || 920;
      const jitter = (Math.random() - 0.5) * 44; // İbre kartın ortasına yakın doğal yerde dursun
      const targetX = WIN_INDEX * ITEM_STEP + 56 + 8 - containerW / 2 + jitter;
      return {
        wrapEl,
        trackEl,
        targetX: Math.max(0, targetX),
        duration: durationsMs[idx] || 3800,
        lastTickIdx: -1,
        stopped: false
      };
    });

    const startMs = performance.now();

    function stepRoulette(now) {
      let allDone = true;
      laneStates.forEach((ls) => {
        const elapsed = now - startMs;
        const p = Math.min(1, elapsed / ls.duration);
        const eased = 1 - Math.pow(1 - p, 4);
        const curX = ls.targetX * eased;
        if (ls.trackEl) {
          ls.trackEl.style.transform = `translate3d(${-curX.toFixed(1)}px, 0, 0)`;
        }

        const tickIdx = Math.floor(curX / ITEM_STEP);
        if (tickIdx !== ls.lastTickIdx && p < 0.995) {
          ls.lastTickIdx = tickIdx;
          playAudio('ui_hover');
        }

        if (p < 1) {
          allDone = false;
        } else if (!ls.stopped) {
          ls.stopped = true;
          if (ls.wrapEl) ls.wrapEl.classList.add('roulette-lane-wrap--stopped');
          playAudio('pack_open');
        }
      });

      if (!allDone) {
        rouletteRafId = requestAnimationFrame(stepRoulette);
      } else {
        rouletteRafId = null;
        dom.packFlashBurst.classList.add('pack-flash-burst--active');
        playAudio('upgrade');
        dom.rouletteEyebrow.textContent = '★ KASA AÇILDI! ÖDÜLLERİN ★';

        dom.packCardsReveal.innerHTML = laneResults
          .map(
            (r) => `
            <div class="roulette-reward-card roulette-reward-card--${r.rarity}">
              <span class="roulette-reward-badge">${r.rarityLabel}</span>
              <img src="${encodeURI(r.image)}" alt="${r.name}">
              <span class="roulette-reward-title">${r.name}</span>
              ${
                r.isDuplicate
                  ? `<span class="roulette-dup-tag">ZATEN VAR! +${r.refundGold} ALTIN İADE</span>`
                  : r.kind === 'skin'
                    ? `<span class="roulette-dup-tag" style="background:rgba(34,197,94,0.2);border-color:#22c55e;color:#86efac;">YENİ KOSTÜM AÇILDI!</span>`
                    : `<span class="roulette-dup-tag" style="background:rgba(56,189,248,0.2);border-color:#38bdf8;color:#bae6fd;">+${r.count} KART EKLENDİ</span>`
              }
            </div>
          `
          )
          .join('');

        dom.rouletteSummary.hidden = false;
        packAnimTimers.push(
          setTimeout(() => {
            dom.packFlashBurst.classList.remove('pack-flash-burst--active');
          }, 320)
        );
      }
    }

    rouletteRafId = requestAnimationFrame(stepRoulette);
  }

  /* =========================================================
     YÜKLEME EKRANI, MAÇ SONU ÖDÜLÜ & ESC PAUSE
     ========================================================= */
  const LOADING_TIPS = [
    "Bazrcan'ın yeteneği Dev Boss'u tek mermide indirir!",
    "Yiyen Samet'in Döner Dükkanı saniyede $50 kazandırır.",
    "İş Adamı Mencik 1. turda $50, sonraki her turda +$25 artarak ekstra para kazandırır!",
    "Komutan Şensel kendi menzilindeki tüm askerlere +%15 hasar ve +%10 menzil verir!",
    "Ağır Komutan Durukan varken Piyadeler %15 daha ucuza yükseltilir.",
    "Arhan Hoca sahadayken Pompalı askerler zombileri geri iter ve +%20 vurur!",
    "Pasta Mırık sahadayken Havan mermileri düştüğü yerde 2 sn zehirli pasta bırakır!",
    "Dükkan'dan sandık açıp kahraman kartı toplayarak kahramanlarını yükseltebilirsin!"
  ];

  let loadingRafId = null;

  function onMatchEnd(won, matchMeta = {}) {
    const isRanked = state.queueMode === 'ranked';
    const goldEarned = won ? 500 : 250;
    let betNote = '';
    if (activeOnlineMatch && activeOnlineMatch.betAmount > 0) {
      const pot = activeOnlineMatch.betAmount * 2;
      if (won) {
        account.gold = (account.gold || 0) + pot;
        betNote = ` • 🏆 +${pot} Altın Bahis Havuzu!`;
      } else {
        betNote = ` • -${activeOnlineMatch.betAmount} Altın Bahis`;
      }
    }
    account.gold = (account.gold || 0) + goldEarned;

    // Komutan Ustalık Puanı (Mastery XP) kazanımı
    let masteryNote = '';
    const playedHeroId = (matchMeta && matchMeta.heroId) || state.selectedHeroId;
    if (playedHeroId) {
      if (!account.heroMasteryXp || typeof account.heroMasteryXp !== 'object') {
        account.heroMasteryXp = {};
      }
      const dmgXp = Math.min(350, Math.floor((matchMeta.heroDamage || 0) / 25));
      const gainedXp = (won ? 200 : 120) + dmgXp;
      account.heroMasteryXp[playedHeroId] = (account.heroMasteryXp[playedHeroId] || 0) + gainedXp;
      masteryNote = ` • 🎖️ +${gainedXp} Ustalık XP`;
    }

    let trophyDeltaText = 'Derecesiz (Kupa değişmedi)';
    if (isRanked) {
      if (won) {
        account.trophies = (account.trophies || 0) + 30;
        trophyDeltaText = '+30 Kupa';
      } else {
        const before = account.trophies || 0;
        account.trophies = Math.max(0, before - 15);
        const lost = before - account.trophies;
        trophyDeltaText = lost > 0 ? `-${lost} Kupa` : '0 Kupa (Min)';
      }
    }

    if (won) {
      account.wins = (account.wins || 0) + 1;
      account.level = 1 + Math.floor(account.wins / 2);
      addQuestProgress('win_match', 1);
    } else {
      account.losses = (account.losses || 0) + 1;
    }

    // Maç Geçmişi (Son 10 Maç — Firebase + localStorage)
    const betAmt = activeOnlineMatch && activeOnlineMatch.betAmount ? activeOnlineMatch.betAmount : 0;
    const netGoldDelta = won ? goldEarned + betAmt : goldEarned - betAmt;
    const modeLabel = activeOnlineMatch
      ? `1v1 ${isRanked ? 'Dereceli' : 'Derecesiz'} vs ${activeOnlineMatch.opponentUsername || 'Rakip'}`
      : 'Tek Oyunculu (Bot)';
    const forfeitNote =
      matchMeta && matchMeta.reason === 'opponent_forfeit'
        ? 'opponent_forfeit'
        : matchMeta && matchMeta.reason === 'self_forfeit'
          ? 'self_forfeit'
          : '';
    if (!Array.isArray(account.matchHistory)) account.matchHistory = [];
    account.matchHistory.unshift({
      won: Boolean(won),
      forfeitNote,
      modeLabel,
      mapName: (matchMeta && matchMeta.mapName) || (getMapById(state.selectedMap)?.name) || 'Askeri Cephe',
      round: (matchMeta && matchMeta.round) || 1,
      goldDelta: netGoldDelta,
      mvpName: (matchMeta && matchMeta.mvpName) || 'Yok',
      mvpDamage: (matchMeta && matchMeta.mvpDamage) || 0,
      dateStr: new Date().toLocaleString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    });
    if (account.matchHistory.length > 10) {
      account.matchHistory = account.matchHistory.slice(0, 10);
    }

    saveAccount();
    renderAccountBar();
    return `+${goldEarned} Altın • ${trophyDeltaText}${betNote}${masteryNote}!`;
  }

  function openPauseModal() {
    if (dom.battleScreen.hidden || !window.BattleScene) return;
    syncAudioSliders();
    dom.pauseModal.hidden = false;
    window.BattleScene.setPaused(true);
    playAudio('ui_click');
  }

  function closePauseModal() {
    if (dom.pauseModal.hidden) return;
    dom.pauseModal.hidden = true;
    if (window.BattleScene) window.BattleScene.setPaused(false);
    playAudio('ui_click');
  }

  /* =========================================================
     MAÇ ÖNCESİ GÖRSELLİ HARİTA SEÇİMİ & 1v1 OYLAMA
     ========================================================= */
  let mapVoteIntervalId = null;
  let mapRouletteTimers = [];
  let votingContext = null;
  let selectedAmmo = 'fmj'; // 'fmj' (varsayılan) | 'ap' | 'hp'

  function renderAmmoSelector() {
    if (!dom.ammoGrid) return;
    dom.ammoGrid.querySelectorAll('[data-ammo]').forEach((btn) => {
      btn.classList.toggle('ammo-card--active', btn.dataset.ammo === selectedAmmo);
    });
  }

  function clearMapVotingTimers() {
    if (mapVoteIntervalId) {
      clearInterval(mapVoteIntervalId);
      mapVoteIntervalId = null;
    }
    mapRouletteTimers.forEach((id) => clearTimeout(id));
    mapRouletteTimers = [];
  }

  function renderMapVoteCards(votes = {}) {
    if (!dom.mapSelectGrid) return;
    const isOnline = Boolean(votingContext && votingContext.onlineMatch);
    const myRole = isOnline ? votingContext.onlineMatch.role : 'host';
    const oppRole = myRole === 'host' ? 'guest' : 'host';
    const myVote = votes[myRole] || null;
    const oppVote = votes[oppRole] || null;

    dom.mapSelectGrid.innerHTML = MAPS.map((m) => {
      const votedByMe = isOnline && myVote === m.id;
      const votedByOpp = isOnline && oppVote === m.id;
      return `
        <button
          type="button"
          class="map-visual-card ${votedByMe ? 'map-visual-card--voted' : ''}"
          data-pick-map="${m.id}"
        >
          <div class="map-visual-thumb">
            <img src="${encodeURI(m.image)}" alt="${m.name}">
            <div class="map-vote-badges">
              ${votedByMe ? '<span class="map-vote-chip map-vote-chip--me">SEN ✓</span>' : ''}
              ${votedByOpp ? '<span class="map-vote-chip map-vote-chip--opp">RAKİP</span>' : ''}
            </div>
          </div>
          <div class="map-visual-body">
            <div class="map-visual-name">${m.name}</div>
            <div class="map-visual-hint">${isOnline ? (votedByMe ? 'Oyun verildi' : 'Oy vermek için tıkla') : 'Seç ve savaşa başla'}</div>
          </div>
        </button>
      `;
    }).join('');
  }

  function renderBetPanel() {
    if (!dom.betPanel || !votingContext || !votingContext.onlineMatch) return;
    const om = votingContext.onlineMatch;
    const isRanked = (om.queueMode || state.queueMode) === 'ranked';
    const options = isRanked ? [0, 100, 200, 400] : [0, 50, 100, 200];
    const maxGold = Math.min(account.gold || 0, votingContext.opponentGold ?? (om.opponentGold || 0));
    const bet = votingContext.bet || { amount: 0, hostAgreed: false, guestAgreed: false };
    const myAgreed = om.role === 'host' ? Boolean(bet.hostAgreed) : Boolean(bet.guestAgreed);
    const oppAgreed = om.role === 'host' ? Boolean(bet.guestAgreed) : Boolean(bet.hostAgreed);

    dom.betModeLabel.textContent = isRanked
      ? '🪙 ORTAYA ALTIN KOY (DERECELİ • MAKS 400 ALTIN)'
      : '🪙 ORTAYA ALTIN KOY (DERECESİZ • MAKS 200 ALTIN)';
    dom.betPoolSummary.textContent =
      bet.amount > 0
        ? `Havuz: ${bet.amount * 2} Altın (Kazanan hepsini alır!) • İki taraf da onaylamalı`
        : 'Bahissiz Maç (0 Altın) • Devam etmek için iki taraf da onaylamalı';

    dom.betMyStatus.textContent = myAgreed ? 'SEN: ONAYLANDI ✓' : 'SEN: BEKLİYOR';
    dom.betMyStatus.classList.toggle('bet-status-chip--ok', myAgreed);
    dom.betOppStatus.textContent = oppAgreed ? 'RAKİP: ONAYLANDI ✓' : 'RAKİP: BEKLİYOR';
    dom.betOppStatus.classList.toggle('bet-status-chip--ok', oppAgreed);

    dom.betOptionsGroup.innerHTML = options
      .map((amt) => {
        const disabled = amt > maxGold;
        const active = bet.amount === amt;
        return `
          <button
            type="button"
            class="bet-opt-btn ${active ? 'bet-opt-btn--active' : ''}"
            data-bet-amt="${amt}"
            ${disabled ? 'disabled title="İki oyuncudan birinin altını yetersiz"' : ''}
          >
            ${amt === 0 ? 'Bahissiz (0)' : `🪙 ${amt}`}
          </button>
        `;
      })
      .join('');

    dom.betConfirmBtn.textContent = myAgreed ? 'ONAYLANDI ✓' : '✓ BAHİSİ ONAYLA';
    dom.betConfirmBtn.classList.toggle('btn-bet-confirm--agreed', myAgreed);
    dom.betConfirmBtn.disabled = myAgreed || bet.amount > maxGold;
  }

  function openMapSelectScreen(onlineMatch = null) {
    if (state.selectedTowerIds.length < MAX_LOADOUT) {
      showToast(`Savaşa başlamak için ${MAX_LOADOUT} asker seçmelisiniz!`, 'warn');
      renderLoadoutModal();
      openModal(dom.loadoutModal);
      return;
    }

    if (!onlineMatch && state.selectedMode === 'online') {
      openOnlineLobby();
      return;
    }

    clearMapVotingTimers();
    playAudio('ui_click');
    if (window.BattleScene) window.BattleScene.dispose();
    if (dom.onlineModal) dom.onlineModal.hidden = true;
    dom.pauseModal.hidden = true;
    dom.mainMenuScreen.hidden = true;
    dom.battleScreen.hidden = true;
    dom.loadingScreen.hidden = true;
    dom.mapSelectScreen.hidden = false;
    dom.mapTiebreakBanner.hidden = true;
    selectedAmmo = 'fmj';
    renderAmmoSelector();

    votingContext = {
      onlineMatch: onlineMatch || null,
      votes: {},
      bet: { amount: 0, hostAgreed: false, guestAgreed: false },
      opponentGold: onlineMatch ? (onlineMatch.opponentGold || 0) : 0,
      finalized: false
    };

    if (!onlineMatch) {
      if (dom.betPanel) dom.betPanel.hidden = true;
      dom.mapSelectEyebrow.textContent = "BOT'A KARŞI • HARİTA SEÇİMİ";
      dom.mapSelectTitle.textContent = 'SAVAŞ HARİTANI SEÇ';
      dom.mapVoteTimer.hidden = true;
      dom.mapSelectBackBtn.hidden = false;
      renderMapVoteCards({});
      return;
    }

    // Online 1v1 Oylama & Altın Bahis Modu
    if (dom.betPanel) dom.betPanel.hidden = false;
    const oppTitle = onlineMatch.opponentProfile && onlineMatch.opponentProfile.title
      ? ` [${onlineMatch.opponentProfile.title}]`
      : '';
    dom.mapSelectEyebrow.textContent = `1v1 HARİTA OYLAMASI & BAHİS • VS ${onlineMatch.opponentUsername}${oppTitle}`;
    dom.mapSelectTitle.textContent = 'BAHİSİ ONAYLA & HARİTA SEÇ!';
    dom.mapVoteTimer.hidden = false;
    dom.mapSelectBackBtn.hidden = false;
    renderBetPanel();
    renderMapVoteCards({});

    const voteEndsAt = onlineMatch.voteEndsAt || Date.now() + 15000;

    const tryHostFinalize = (forceMapTimer = false) => {
      if (!votingContext || votingContext.finalized) return;
      const bet = votingContext.bet || { amount: 0, hostAgreed: false, guestAgreed: false };
      // İki taraf da bahisi onaylamadan maç kesinlikle başlamaz!
      if (!bet.hostAgreed || !bet.guestAgreed) return;

      const votes = votingContext.votes || {};
      const hv = votes.host || null;
      const gv = votes.guest || null;
      const bothVoted = Boolean(hv && gv);
      if (!bothVoted && !forceMapTimer) return;

      const isHost = onlineMatch.role === 'host';
      if (!isHost && Date.now() < voteEndsAt + 1400) return;

      let chosenMapId = MAPS[0].id;
      let tieBreak = null;
      if (hv && gv) {
        if (hv === gv) {
          chosenMapId = hv;
        } else {
          chosenMapId = Math.random() < 0.5 ? hv : gv;
          tieBreak = [hv, gv];
        }
      } else if (hv || gv) {
        chosenMapId = hv || gv;
      } else {
        chosenMapId = MAPS[Math.floor(Math.random() * MAPS.length)].id;
      }

      if (window.OnlineRoom) {
        window.OnlineRoom.finalizeMapVote(chosenMapId, tieBreak, bet.amount || 0);
      }
    };

    if (window.OnlineRoom) {
      window.OnlineRoom.startVotingSync({
        onVotesUpdate: (votes) => {
          if (!votingContext || votingContext.finalized) return;
          votingContext.votes = votes || {};
          renderMapVoteCards(votingContext.votes);
          tryHostFinalize(Date.now() >= voteEndsAt);
        },
        onBetUpdate: (bet, golds) => {
          if (!votingContext || votingContext.finalized) return;
          votingContext.bet = bet || { amount: 0, hostAgreed: false, guestAgreed: false };
          if (golds) {
            votingContext.opponentGold = onlineMatch.role === 'host' ? golds.guestGold : golds.hostGold;
          }
          renderBetPanel();
          tryHostFinalize(Date.now() >= voteEndsAt);
        },
        onMapFinalized: ({ chosenMapId, tieBreak, betAmount }) => {
          if (!votingContext || votingContext.finalized) return;
          votingContext.finalized = true;
          clearMapVotingTimers();

          const chosenMap = getMapById(chosenMapId);
          onlineMatch.mapId = chosenMap.id;
          onlineMatch.betAmount = Math.max(0, Number(betAmount) || 0);

          // Bahis tutarını maç başlarken hesaptan düş ve Firebase'e yaz
          if (onlineMatch.betAmount > 0) {
            account.gold = Math.max(0, (account.gold || 0) - onlineMatch.betAmount);
            saveAccount();
            renderAccountBar();
            showToast(`🪙 ${onlineMatch.betAmount} Altın ortaya konuldu! (Havuz: ${onlineMatch.betAmount * 2} Altın)`);
          }

          const launchNow = () => {
            dom.mapSelectScreen.hidden = true;
            startMatchWithLoading(onlineMatch, chosenMap);
          };

          if (Array.isArray(tieBreak) && tieBreak.length === 2 && tieBreak[0] !== tieBreak[1]) {
            dom.mapTiebreakBanner.textContent = '🎲 FARKLI OYLAR! %50 / %50 ÇARK DÖNÜYOR...';
            dom.mapTiebreakBanner.hidden = false;
            const steps = 9;
            for (let i = 0; i < steps; i += 1) {
              const tId = setTimeout(() => {
                const pickId = i === steps - 1 ? chosenMap.id : tieBreak[i % 2];
                dom.mapSelectGrid.querySelectorAll('.map-visual-card').forEach((el) => {
                  el.classList.toggle('map-visual-card--roulette', el.dataset.pickMap === pickId);
                });
                playAudio(i === steps - 1 ? 'upgrade' : 'ui_hover');
                if (i === steps - 1) {
                  dom.mapTiebreakBanner.textContent = `✅ SEÇİLEN HARİTA: ${chosenMap.name.toUpperCase()}!`;
                }
              }, i * 140);
              mapRouletteTimers.push(tId);
            }
            mapRouletteTimers.push(setTimeout(launchNow, steps * 140 + 550));
          } else {
            dom.mapSelectGrid.querySelectorAll('.map-visual-card').forEach((el) => {
              el.classList.toggle('map-visual-card--roulette', el.dataset.pickMap === chosenMap.id);
            });
            dom.mapTiebreakBanner.textContent = `✅ HARİTA SEÇİLDİ: ${chosenMap.name.toUpperCase()}!`;
            dom.mapTiebreakBanner.hidden = false;
            playAudio('upgrade');
            mapRouletteTimers.push(setTimeout(launchNow, 550));
          }
        }
      });
    }

    const tickTimer = () => {
      const remMs = Math.max(0, voteEndsAt - Date.now());
      const sec = Math.ceil(remMs / 1000);
      const bet = votingContext && votingContext.bet;
      const betReady = Boolean(bet && bet.hostAgreed && bet.guestAgreed);
      dom.mapVoteTimer.textContent = remMs > 0 ? `⏱ ${sec}s` : (betReady ? 'BAŞLIYOR...' : 'BAHİS ONAYI BEKLENİYOR');
      if (remMs <= 0 && votingContext && !votingContext.finalized) {
        tryHostFinalize(true);
      }
    };
    tickTimer();
    mapVoteIntervalId = setInterval(tickTimer, 200);
  }

  function startMatchWithLoading(onlineMatch = null, explicitMap = null) {
    if (state.selectedTowerIds.length < MAX_LOADOUT) {
      showToast(`Savaşa başlamak için ${MAX_LOADOUT} asker seçmelisiniz!`, 'warn');
      renderLoadoutModal();
      openModal(dom.loadoutModal);
      return;
    }

    // Online 1v1 seçiliyse ve henüz odaya girilmediyse önce Online Lobisini aç
    if (!onlineMatch && state.selectedMode === 'online') {
      openOnlineLobby();
      return;
    }

    activeOnlineMatch = onlineMatch || null;
    if (onlineMatch && onlineMatch.queueMode) {
      state.queueMode = onlineMatch.queueMode;
    }

    if (loadingRafId) {
      cancelAnimationFrame(loadingRafId);
      loadingRafId = null;
    }

    playAudio('ui_click');
    if (window.GameAudio) {
      window.GameAudio.startMenuMusic();
      window.GameAudio.setMusicMode('battle');
    }

    const chosenMap =
      explicitMap ||
      (onlineMatch && onlineMatch.mapId ? getMapById(onlineMatch.mapId) : getMapById(state.selectedMap));
    if (chosenMap) {
      state.selectedMap = chosenMap.id;
      saveState();
    }

    const hero = getSelectedHero();
    if (hero) {
      dom.loadingHeroImg.src = encodeURI(getHeroDisplayImage(hero));
      dom.loadingHeroImg.alt = getHeroDisplayName(hero);
      dom.loadingHeroName.textContent = getHeroDisplayName(hero);
      const vsText = onlineMatch ? `VS ${onlineMatch.opponentUsername}` : "BOT'A KARŞI";
      dom.loadingHeroRole.textContent = `LV.${getHeroLevel(hero.id)} • ${vsText}${chosenMap ? ` • ${chosenMap.name}` : ''}`;
    }

    dom.loadingTipText.textContent = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
    dom.loadingProgressFill.style.width = '0%';
    dom.loadingPercent.textContent = '0%';
    dom.loadingStatusText.textContent = 'Savaş Alanı Yükleniyor...';

    if (window.BattleScene) window.BattleScene.dispose();
    if (dom.onlineModal) dom.onlineModal.hidden = true;
    if (dom.mapSelectScreen) dom.mapSelectScreen.hidden = true;
    dom.pauseModal.hidden = true;
    dom.mainMenuScreen.hidden = true;
    dom.battleScreen.hidden = true;
    dom.loadingScreen.hidden = false;

    const durationMs = onlineMatch ? 1800 : 2300;
    const startTime = performance.now();

    function stepLoading(now) {
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.floor((elapsed / durationMs) * 100));
      dom.loadingProgressFill.style.width = `${pct}%`;
      dom.loadingPercent.textContent = `${pct}%`;

      if (pct < 40) dom.loadingStatusText.textContent = 'Harita ve Savunma Hatları Hazırlanıyor...';
      else if (pct < 80) dom.loadingStatusText.textContent = 'Asker Birliği Cepheye Sevk Ediliyor...';
      else dom.loadingStatusText.textContent = 'Zombi Tünelleri Açılıyor...';

      if (elapsed < durationMs) {
        loadingRafId = requestAnimationFrame(stepLoading);
      } else {
        loadingRafId = null;
        dom.loadingScreen.hidden = true;
        dom.battleScreen.hidden = false;

        if (window.BattleScene && dom.battleCanvasContainer) {
          const selectedHero = getSelectedHero();
          const selectedSkin = selectedHero ? getEquippedSkin(selectedHero.id) : null;
          window.BattleScene.init(dom.battleCanvasContainer, {
            hero: selectedHero,
            heroSkin: selectedSkin,
            heroLevel: selectedHero ? getHeroLevel(selectedHero.id) : 1,
            towers: getSelectedTowers(),
            map: chosenMap,
            ammoType: selectedAmmo,
            playerTrophies: account.trophies || 0,
            onlineMatch: activeOnlineMatch,
            onToast: showToast,
            onMatchEnd,
            onQuestProgress: addQuestProgress,
            onRequestPause: openPauseModal,
            onRequestResume: closePauseModal
          });
        }
      }
    }

    loadingRafId = requestAnimationFrame(stepLoading);
  }

  function openOnlineLobby() {
    if (!dom.onlineModal) return;
    dom.onlineError.hidden = true;
    dom.waitingRoomBox.hidden = true;
    dom.joinRoomCodeInput.value = '';
    dom.createRoomBtn.disabled = false;
    openModal(dom.onlineModal);
  }

  function closeOnlineLobby() {
    if (window.OnlineRoom && !activeOnlineMatch) {
      window.OnlineRoom.leaveRoom();
    }
    closeModal(dom.onlineModal);
  }

  function showMainMenu(isForfeit = false) {
    playAudio('ui_click');
    clearMapVotingTimers();
    votingContext = null;
    if (loadingRafId) {
      cancelAnimationFrame(loadingRafId);
      loadingRafId = null;
    }
    const isActiveOnline = Boolean(
      activeOnlineMatch &&
      window.BattleScene &&
      typeof window.BattleScene.isMatchOngoing === 'function' &&
      window.BattleScene.isMatchOngoing()
    );
    if (isActiveOnline) {
      if (window.OnlineRoom) window.OnlineRoom.forfeitMatch();
      onMatchEnd(false, { heroId: state.selectedHeroId, heroDamage: 0, reason: 'self_forfeit' });
      showToast('🏳️ Maçtan ayrıldın — hükmen mağlup sayıldın!', 'warn');
    } else if (isForfeit && window.BattleScene && typeof window.BattleScene.isMatchOngoing === 'function' && window.BattleScene.isMatchOngoing()) {
      onMatchEnd(false, { heroId: state.selectedHeroId, heroDamage: 0, reason: 'self_forfeit' });
      showToast('🏳️ Teslim oldun!', 'warn');
    }
    if (window.BattleScene) window.BattleScene.dispose();
    if (window.OnlineRoom) window.OnlineRoom.leaveRoom();
    activeOnlineMatch = null;
    dom.pauseModal.hidden = true;
    if (dom.mapSelectScreen) dom.mapSelectScreen.hidden = true;
    dom.loadingScreen.hidden = true;
    dom.battleScreen.hidden = true;
    dom.mainMenuScreen.hidden = false;
    renderAccountBar();
    renderHeroShowcase();
    if (window.GameAudio) {
      window.GameAudio.setMusicMode('menu');
      if (window.GameAudio.isEnabled()) window.GameAudio.startMenuMusic();
    }
  }

  function openModal(modalEl) {
    playAudio('ui_click');
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    if (!modalEl || modalEl.hidden) return;
    playAudio('ui_click');
    modalEl.hidden = true;
  }

  /* =========================================================
     OLAY DİNLEYİCİLERİ
     ========================================================= */
  function bindEvents() {
    // Auth Ekranı Sekme Değişimi & Form Gönderimi
    const setAuthMode = (mode) => {
      authMode = mode;
      const isLogin = mode === 'login';
      dom.authTabLogin.classList.toggle('auth-tab--active', isLogin);
      dom.authTabLogin.setAttribute('aria-selected', String(isLogin));
      dom.authTabRegister.classList.toggle('auth-tab--active', !isLogin);
      dom.authTabRegister.setAttribute('aria-selected', String(!isLogin));
      dom.authSubmitLabel.textContent = isLogin ? 'GİRİŞ YAP' : 'KAYIT OL';
      dom.authError.hidden = true;
    };

    dom.authTabLogin.addEventListener('click', () => {
      playAudio('ui_click');
      setAuthMode('login');
    });
    dom.authTabRegister.addEventListener('click', () => {
      playAudio('ui_click');
      setAuthMode('register');
    });

    dom.authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.GameAuth) return;
      const uname = dom.authUsername.value;
      const pass = dom.authPassword.value;
      const submitBtn = document.getElementById('auth-submit-btn');

      // Giriş/Kayıt butonuna tıklandığı anda tarayıcıyı Tam Ekran moduna geçir
      tryEnterFullscreen();

      dom.authError.hidden = true;
      if (submitBtn) submitBtn.disabled = true;
      const prevLabel = dom.authSubmitLabel.textContent;
      dom.authSubmitLabel.textContent = 'BAĞLANIYOR...';

      const result = authMode === 'register'
        ? await window.GameAuth.register(uname, pass)
        : await window.GameAuth.login(uname, pass);

      if (submitBtn) submitBtn.disabled = false;
      dom.authSubmitLabel.textContent = prevLabel;

      if (!result.ok) {
        dom.authError.textContent = result.error;
        dom.authError.hidden = false;
        return;
      }

      account = result.user;
      sanitizeSelectedTowers();
      dom.authError.hidden = true;
      playAudio('ui_click');

      dom.authScreen.hidden = true;
      dom.mainMenuScreen.hidden = false;
      renderAccountBar();
      renderHeroShowcase();
      renderLoadoutStrip();
      renderQueueMode();
      renderMatchMode();
      if (window.GameAudio) {
        window.GameAudio.setMusicMode('menu');
        if (window.GameAudio.isEnabled()) window.GameAudio.startMenuMusic();
      }
      showToast(`Hoş geldin, ${account.username}!`);
    });

    if (dom.logoutBtn) {
      dom.logoutBtn.addEventListener('click', () => {
        playAudio('ui_click');
        if (window.GameAuth) window.GameAuth.logout();
        dom.mainMenuScreen.hidden = true;
        dom.authPassword.value = '';
        dom.authError.hidden = true;
        dom.authScreen.hidden = false;
      });
    }

    // Maç Öncesi Harita Seçimi & Oylama Kartları
    if (dom.mapSelectGrid) {
      dom.mapSelectGrid.addEventListener('click', (e) => {
        const card = e.target.closest('[data-pick-map]');
        if (!card || !votingContext || votingContext.finalized) return;
        const mapId = card.dataset.pickMap;
        playAudio('ui_click');

        if (!votingContext.onlineMatch) {
          votingContext.finalized = true;
          const chosenMap = getMapById(mapId);
          dom.mapSelectScreen.hidden = true;
          startMatchWithLoading(null, chosenMap);
          return;
        }

        if (window.OnlineRoom) {
          window.OnlineRoom.castMapVote(mapId);
        }
      });
    }

    if (dom.mapSelectBackBtn) {
      dom.mapSelectBackBtn.addEventListener('click', () => showMainMenu(false));
    }

    // Maç Öncesi Mermi Tipi Seçimi (FMJ / AP / HP)
    if (dom.ammoGrid) {
      dom.ammoGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-ammo]');
        if (!btn) return;
        selectedAmmo = btn.dataset.ammo || 'fmj';
        playAudio('ui_click');
        renderAmmoSelector();
      });
    }

    if (dom.surrenderBattleBtn) {
      dom.surrenderBattleBtn.addEventListener('click', () => showMainMenu(true));
    }

    // 1v1 Altın Bahis Seçimi & Onayı
    if (dom.betOptionsGroup) {
      dom.betOptionsGroup.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bet-amt]');
        if (!btn || btn.disabled || !votingContext || votingContext.finalized) return;
        const amt = Number(btn.dataset.betAmt) || 0;
        playAudio('ui_click');
        if (window.OnlineRoom) window.OnlineRoom.setBetAmount(amt);
      });
    }
    if (dom.betConfirmBtn) {
      dom.betConfirmBtn.addEventListener('click', () => {
        if (!votingContext || votingContext.finalized || dom.betConfirmBtn.disabled) return;
        playAudio('buy_sell');
        if (window.OnlineRoom) window.OnlineRoom.agreeBet(true);
      });
    }

    // Profilim Modalı Açma, Sekmeler & Seçimler (Çerçeve, Lakap, PP, Maç Geçmişi)
    const openProfile = () => {
      renderProfileModal();
      setProfileTab('customize');
      openModal(dom.profileModal);
    };
    if (dom.openProfileBtn) dom.openProfileBtn.addEventListener('click', openProfile);
    if (dom.openProfilePillBtn) dom.openProfilePillBtn.addEventListener('click', openProfile);
    if (dom.profileTabCustomize) {
      dom.profileTabCustomize.addEventListener('click', () => {
        playAudio('ui_click');
        setProfileTab('customize');
      });
    }
    if (dom.profileTabHistory) {
      dom.profileTabHistory.addEventListener('click', () => {
        playAudio('ui_click');
        setProfileTab('history');
      });
    }

    if (dom.profileFramesGrid) {
      dom.profileFramesGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pick-frame]');
        if (!btn) return;
        const f = getFrameById(btn.dataset.pickFrame);
        if ((account.trophies || 0) < f.minTrophies) {
          showToast(`${f.name} çerçevesi için ${f.minTrophies} Kupa gerekiyor!`, 'warn');
          return;
        }
        account.profileFrame = f.id;
        saveAccount();
        playAudio('ui_click');
        renderAccountBar();
        renderProfileModal();
        showToast(`${f.name} çerçevesi seçildi!`);
      });
    }

    if (dom.profileTitlesGrid) {
      dom.profileTitlesGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pick-title]');
        if (!btn) return;
        if (btn.dataset.titleUnlocked === '0') {
          showToast('Bu lakap ilgili komutanın Ustalık Lv.5 seviyesinde açılır!', 'warn');
          return;
        }
        account.profileTitle = btn.dataset.pickTitle || '';
        saveAccount();
        playAudio('ui_click');
        renderAccountBar();
        renderProfileModal();
        showToast(account.profileTitle ? `[${account.profileTitle}] lakabı takıldı!` : 'Lakap kaldırıldı.');
      });
    }

    if (dom.profileAvatarsGrid) {
      dom.profileAvatarsGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pick-avatar]');
        if (!btn) return;
        if (btn.dataset.avatarUnlocked === '0') {
          showToast('Bu profil fotoğrafı ilgili komutanın Ustalık Lv.10 seviyesinde açılır!', 'warn');
          return;
        }
        account.profileAvatar = btn.dataset.pickAvatar || '';
        saveAccount();
        playAudio('ui_click');
        renderAccountBar();
        renderProfileModal();
        showToast('Profil fotoğrafı güncellendi!');
      });
    }

    // Kupa Yolu (Trophy Road) Modalı
    if (dom.openTrophyRoadBtn) {
      dom.openTrophyRoadBtn.addEventListener('click', () => {
        renderTrophyRoadModal();
        openModal(dom.trophyRoadModal);
      });
    }

    if (dom.trophyRoadTrack) {
      dom.trophyRoadTrack.addEventListener('click', (e) => {
        const claimBtn = e.target.closest('[data-claim-tr]');
        if (!claimBtn || claimBtn.disabled) return;
        const mId = claimBtn.dataset.claimTr;
        const m = TROPHY_ROAD_MILESTONES.find((item) => item.id === mId);
        if (!m) return;
        if (!Array.isArray(account.claimedTrophyRewards)) account.claimedTrophyRewards = [];
        if (account.claimedTrophyRewards.includes(m.id)) return;
        if ((account.trophies || 0) < m.trophies) return;

        account.claimedTrophyRewards.push(m.id);
        if (m.type === 'gold') {
          account.gold = (account.gold || 0) + m.amount;
          saveAccount();
          playAudio('buy_sell');
          renderAccountBar();
          renderTrophyRoadModal();
          showToast(`Kupa Yolu ödülü alındı: +${m.amount} Altın!`);
        } else if (m.type === 'pack') {
          saveAccount();
          renderAccountBar();
          renderTrophyRoadModal();
          buyAndOpenPack(m.packKey, true);
        }
      });
    }

    // Günlük Görevler Modalı
    if (dom.openQuestsBtn) {
      dom.openQuestsBtn.addEventListener('click', () => {
        renderQuestsModal();
        openModal(dom.questsModal);
      });
    }

    if (dom.questsList) {
      dom.questsList.addEventListener('click', (e) => {
        const claimBtn = e.target.closest('[data-claim-quest]');
        if (!claimBtn || claimBtn.disabled) return;
        const qId = claimBtn.dataset.claimQuest;
        const def = DAILY_QUEST_DEFS.find((q) => q.id === qId);
        const dq = ensureDailyQuests();
        if (!def || dq.claimed[qId] || (dq.progress[qId] || 0) < def.target) return;

        dq.claimed[qId] = true;
        account.gold = (account.gold || 0) + def.reward;
        saveAccount();
        playAudio('buy_sell');
        renderAccountBar();
        renderQuestsModal();
        showToast(`Görev ödülü alındı: +${def.reward} Altın!`);
      });
    }

    // Bot'a Karşı / Online 1v1 Mod Seçimi
    if (dom.modeBotBtn) {
      dom.modeBotBtn.addEventListener('click', () => {
        state.selectedMode = 'bot';
        saveState();
        playAudio('ui_click');
        renderMatchMode();
      });
    }
    if (dom.modeOnlineBtn) {
      dom.modeOnlineBtn.addEventListener('click', () => {
        state.selectedMode = 'online';
        saveState();
        playAudio('ui_click');
        renderMatchMode();
        openOnlineLobby();
      });
    }

    // Online 1v1 Oda Lobisi
    if (dom.closeOnlineModalBtn) {
      dom.closeOnlineModalBtn.addEventListener('click', closeOnlineLobby);
    }

    if (dom.createRoomBtn) {
      dom.createRoomBtn.addEventListener('click', async () => {
        if (!window.OnlineRoom) return;
        playAudio('ui_click');
        dom.onlineError.hidden = true;
        dom.createRoomBtn.disabled = true;

        const res = await window.OnlineRoom.createRoom(
          {
            username: account.username,
            heroId: state.selectedHeroId,
            queueMode: state.queueMode,
            gold: account.gold || 0,
            profile: getMyProfilePayload()
          },
          (matchInfo) => {
            showToast(`${matchInfo.opponentUsername} odaya katıldı! Harita oylaması başlıyor!`);
            openMapSelectScreen(matchInfo);
          }
        );

        if (!res.ok) {
          dom.createRoomBtn.disabled = false;
          dom.onlineError.textContent = res.error;
          dom.onlineError.hidden = false;
          return;
        }

        dom.onlineRoomCode.textContent = res.code;
        dom.waitingRoomBox.hidden = false;
      });
    }

    if (dom.copyRoomCodeBtn) {
      dom.copyRoomCodeBtn.addEventListener('click', () => {
        const code = dom.onlineRoomCode.textContent;
        if (navigator.clipboard && code) {
          navigator.clipboard.writeText(code).catch(() => {});
        }
        playAudio('ui_click');
        showToast(`Oda kodu kopyalandı: ${code}`);
      });
    }

    if (dom.joinRoomBtn) {
      dom.joinRoomBtn.addEventListener('click', async () => {
        if (!window.OnlineRoom) return;
        playAudio('ui_click');
        dom.onlineError.hidden = true;
        dom.joinRoomBtn.disabled = true;

        const res = await window.OnlineRoom.joinRoom(dom.joinRoomCodeInput.value, {
          username: account.username,
          heroId: state.selectedHeroId,
          gold: account.gold || 0,
          profile: getMyProfilePayload()
        });

        dom.joinRoomBtn.disabled = false;
        if (!res.ok) {
          dom.onlineError.textContent = res.error;
          dom.onlineError.hidden = false;
          return;
        }

        showToast(`${res.match.opponentUsername} ile eşleşildi! Harita oylaması başlıyor!`);
        openMapSelectScreen(res.match);
      });
    }

    // Dereceli / Derecesiz Mod Seçici
    const selectQueue = (mode) => {
      state.queueMode = mode;
      saveState();
      playAudio('ui_click');
      renderQueueMode();
    };
    if (dom.queueRankedBtn) dom.queueRankedBtn.addEventListener('click', () => selectQueue('ranked'));
    if (dom.queueUnrankedBtn) dom.queueUnrankedBtn.addEventListener('click', () => selectQueue('unranked'));

    // Sıralama (Liderlik Tablosu) Modalı
    if (dom.openLeaderboardBtn) {
      dom.openLeaderboardBtn.addEventListener('click', () => {
        renderLeaderboardModal();
        openModal(dom.leaderboardModal);
      });
    }

    // Menü butonlarının üzerine gelince sadece ui_hover.mp3 çal
    document
      .querySelectorAll('.nav-tactical-btn, .btn-battle-primary, .tactical-icon-btn, .mini-action-btn, .ranked-pill')
      .forEach((btn) => {
        btn.addEventListener('mouseenter', () => playAudio('ui_hover'));
      });

    // Ses Aç/Kapat
    const toggleSound = () => {
      if (!window.GameAudio) return;
      const next = !window.GameAudio.isEnabled();
      window.GameAudio.setEnabled(next);
      renderSoundButton();
      if (next) playAudio('ui_click');
    };
    dom.soundToggleBtn.addEventListener('click', toggleSound);
    if (dom.battleSoundBtn) dom.battleSoundBtn.addEventListener('click', toggleSound);

    // Kahramanlar Modalı
    const handleOpenHeroes = () => {
      inspectedHeroId = state.selectedHeroId;
      renderHeroesModal();
      openModal(dom.heroesModal);
    };
    dom.openHeroesBtn.addEventListener('click', handleOpenHeroes);
    dom.quickChangeHeroBtn.addEventListener('click', handleOpenHeroes);

    // Loadout Modalı
    const handleOpenLoadout = () => {
      renderLoadoutModal();
      openModal(dom.loadoutModal);
    };
    dom.openLoadoutBtn.addEventListener('click', handleOpenLoadout);
    dom.menuLoadoutSlots.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-loadout]')) handleOpenLoadout();
    });

    // Dükkan / Paketler Modalı
    dom.openShopBtn.addEventListener('click', () => {
      renderAccountBar();
      openModal(dom.shopModal);
    });

    dom.shopModal.addEventListener('click', (e) => {
      const infoBtn = e.target.closest('[data-pack-info]');
      if (infoBtn) {
        openCrateInfoModal(infoBtn.dataset.packInfo);
        return;
      }
      const buyBtn = e.target.closest('[data-buy-pack]');
      if (!buyBtn || buyBtn.disabled) return;
      buyAndOpenPack(buyBtn.dataset.buyPack);
    });

    dom.packCollectBtn.addEventListener('click', () => {
      playAudio('ui_click');
      clearPackTimers();
      dom.packOpeningOverlay.hidden = true;
      renderAccountBar();
      renderHeroShowcase();
    });

    // Kahraman İnceleme, Seçim & Menüde Kahraman Yükseltme
    dom.heroesGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-hero-id]');
      if (!card) return;
      inspectedHeroId = card.dataset.heroId;
      playAudio('ui_click');
      renderHeroesModal();
    });

    dom.heroDetailPanel.addEventListener('click', (e) => {
      const skinBtn = e.target.closest('[data-equip-skin-hero]');
      if (skinBtn) {
        const heroId = skinBtn.dataset.equipSkinHero;
        const skinId = skinBtn.dataset.equipSkinId || '';
        if (skinId && !isSkinUnlocked(skinId)) {
          showToast('Bu kostüm kilitli! Dükkandan Kostüm Kasası açarak kazanabilirsin.', 'warn');
          return;
        }
        if (!account.equippedSkins || typeof account.equippedSkins !== 'object') {
          account.equippedSkins = {};
        }
        if (skinId) account.equippedSkins[heroId] = skinId;
        else delete account.equippedSkins[heroId];
        saveAccount();
        playAudio('ui_click');
        renderHeroShowcase();
        renderHeroesModal();
        const sObj = skinId ? SKINS.find((s) => s.id === skinId) : null;
        showToast(sObj ? `${sObj.name} kostümü giyildi!` : 'Varsayılan görünüm seçildi.');
        return;
      }

      const upBtn = e.target.closest('[data-upgrade-hero-id]');
      if (upBtn && !upBtn.disabled) {
        const heroId = upBtn.dataset.upgradeHeroId;
        const lvl = getHeroLevel(heroId);
        const cards = getHeroCards(heroId);
        const req = getHeroUpgradeReq(lvl);
        if (cards >= req.cardsNeeded && account.gold >= req.goldCost) {
          account.heroCards[heroId] -= req.cardsNeeded;
          account.gold -= req.goldCost;
          account.heroLevels[heroId] = lvl + 1;
          saveAccount();
          playAudio('upgrade');
          renderAccountBar();
          renderHeroShowcase();
          renderHeroesModal();
          const h = HEROES.find((item) => item.id === heroId);
          showToast(`${h ? h.name : 'Kahraman'} LV.${lvl + 1} oldu! (+%10 Hasar, -1s CD)`);
        }
        return;
      }

      const equipBtn = e.target.closest('[data-equip-hero-id]');
      if (!equipBtn || equipBtn.disabled) return;
      state.selectedHeroId = equipBtn.dataset.equipHeroId;
      saveState();
      playAudio('ui_click');
      renderHeroShowcase();
      renderHeroesModal();
      const hero = getSelectedHero();
      if (hero) showToast(`${hero.name} aktif kahraman olarak seçildi!`);
    });

    // Asker Birliği Seçimi & Altınla Kilit Açma
    dom.towersGrid.addEventListener('click', (e) => {
      const unlockBtn = e.target.closest('[data-unlock-tower]');
      if (unlockBtn) {
        e.stopPropagation();
        const towerId = unlockBtn.dataset.unlockTower;
        const tower = TOWERS.find((t) => t.id === towerId);
        if (!tower || isTowerUnlocked(towerId)) return;
        const cost = tower.unlockCost || 0;
        if ((account.gold || 0) < cost) {
          showToast(`Yetersiz Altın! (${cost} Altın gerekiyor)`, 'warn');
          return;
        }
        account.gold -= cost;
        if (!Array.isArray(account.unlockedTowers)) account.unlockedTowers = [];
        account.unlockedTowers.push(towerId);
        saveAccount();
        playAudio('buy_sell');
        renderAccountBar();
        renderLoadoutModal();
        showToast(`${tower.name} kilidi açıldı! Artık birliğine ekleyebilirsin!`);
        return;
      }

      const card = e.target.closest('[data-tower-id]');
      if (!card) return;
      const towerId = card.dataset.towerId;
      if (!isTowerUnlocked(towerId)) {
        const tower = TOWERS.find((t) => t.id === towerId);
        showToast(`${tower ? tower.name : 'Bu kule'} kilitli! Açmak için ${tower ? tower.unlockCost : 1500} Altın gerekiyor.`, 'warn');
        return;
      }

      const idx = state.selectedTowerIds.indexOf(towerId);
      if (idx !== -1) {
        state.selectedTowerIds.splice(idx, 1);
      } else {
        if (state.selectedTowerIds.length >= MAX_LOADOUT) {
          showToast(`En fazla ${MAX_LOADOUT} asker seçebilirsiniz. Önce birini çıkarın.`, 'warn');
          return;
        }
        state.selectedTowerIds.push(towerId);
      }
      playAudio('ui_click');
      saveState();
      renderLoadoutModal();
      renderLoadoutStrip();
    });

    dom.confirmLoadoutBtn.addEventListener('click', () => {
      if (state.selectedTowerIds.length < MAX_LOADOUT) {
        showToast(`Lütfen toplam ${MAX_LOADOUT} asker seçin (${state.selectedTowerIds.length}/${MAX_LOADOUT}).`, 'warn');
        return;
      }
      closeModal(dom.loadoutModal);
      showToast('Asker birliği güncellendi ve savaşa hazır!');
    });

    // Modal Kapatma
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(document.getElementById(btn.dataset.closeModal)));
    });

    [dom.heroesModal, dom.loadoutModal, dom.shopModal, dom.leaderboardModal, dom.questsModal, dom.trophyRoadModal, dom.profileModal].forEach((modal) => {
      if (!modal) return;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    // Oyun İçi Duraklatma, Tam Ekran & 3 Ses Kaydırıcısı
    if (dom.battleSettingsBtn) dom.battleSettingsBtn.addEventListener('click', openPauseModal);
    if (dom.resumeBattleBtn) dom.resumeBattleBtn.addEventListener('click', closePauseModal);
    if (dom.pauseCloseX) dom.pauseCloseX.addEventListener('click', closePauseModal);
    if (dom.pauseExitBtn) dom.pauseExitBtn.addEventListener('click', showMainMenu);
    if (dom.pauseFullscreenBtn) {
      dom.pauseFullscreenBtn.addEventListener('click', () => {
        playAudio('ui_click');
        toggleFullscreen();
      });
    }

    const bindSlider = (inputEl, valEl, key) => {
      inputEl.addEventListener('input', () => {
        const pct = Number(inputEl.value);
        valEl.textContent = `${pct}%`;
        if (window.GameAudio) {
          window.GameAudio.setVolume(key, pct / 100);
          renderSoundButton();
        }
      });
    };
    bindSlider(dom.sliderMaster, dom.valMaster, 'master');
    bindSlider(dom.sliderMusic, dom.valMusic, 'music');
    bindSlider(dom.sliderSfx, dom.valSfx, 'sfx');

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!dom.heroesModal.hidden) closeModal(dom.heroesModal);
      else if (!dom.loadoutModal.hidden) closeModal(dom.loadoutModal);
      else if (!dom.shopModal.hidden) closeModal(dom.shopModal);
      else if (dom.leaderboardModal && !dom.leaderboardModal.hidden) closeModal(dom.leaderboardModal);
      else if (dom.questsModal && !dom.questsModal.hidden) closeModal(dom.questsModal);
      else if (dom.trophyRoadModal && !dom.trophyRoadModal.hidden) closeModal(dom.trophyRoadModal);
      else if (dom.profileModal && !dom.profileModal.hidden) closeModal(dom.profileModal);
      else if (!dom.battleScreen.hidden && !dom.pauseModal.hidden) closePauseModal();
    });

    // Ekran Geçişleri
    dom.startBattleBtn.addEventListener('click', () => openMapSelectScreen(null));
    dom.backToMenuBtn.addEventListener('click', showMainMenu);
    if (dom.battleRematchBtn) {
      dom.battleRematchBtn.addEventListener('click', () => {
        if (activeOnlineMatch) showMainMenu();
        else openMapSelectScreen(null);
      });
    }
    if (dom.battleExitBtn) dom.battleExitBtn.addEventListener('click', showMainMenu);
  }

  function init() {
    renderAccountBar();
    renderSoundButton();
    syncAudioSliders();
    renderHeroShowcase();
    renderLoadoutStrip();
    renderQueueMode();
    renderMatchMode();
    bindEvents();

    // Oyun açıldığında önce askeri Giriş/Kayıt ekranı görünür; önceki kullanıcı adı kolaylık için doldurulur
    const savedName = window.GameAuth ? window.GameAuth.getSavedUsername() : '';
    if (savedName && dom.authUsername) {
      dom.authUsername.value = savedName;
    }
    dom.authScreen.hidden = false;
    dom.mainMenuScreen.hidden = true;

    // Ana menü görünürken body ve menü kapsayıcısına menu-active sınıfını otomatik senkronize et
    const syncMenuActiveClass = () => {
      const isMenuVisible = Boolean(dom.mainMenuScreen && !dom.mainMenuScreen.hidden);
      document.body.classList.toggle('menu-active', isMenuVisible);
      if (dom.mainMenuScreen) {
        dom.mainMenuScreen.classList.toggle('menu-active', isMenuVisible);
      }
    };
    syncMenuActiveClass();
    if (dom.mainMenuScreen && typeof MutationObserver !== 'undefined') {
      const menuObs = new MutationObserver(syncMenuActiveClass);
      menuObs.observe(dom.mainMenuScreen, { attributes: true, attributeFilter: ['hidden'] });
    }
  }

  init();
})();
