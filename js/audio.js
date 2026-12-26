/**
 * DCTDS — Sıfır Gecikmeli Web Audio API (AudioBuffer) Ses & Müzik Motoru
 * Tüm audio/*.mp3 dosyalarını belleğe ön yükler, ses dengesi (gain),
 * 50-60ms spam engelleme (throttle) ve en fazla 8 eşzamanlı kanal sınırı uygular.
 */
(function () {
  'use strict';

  const SETTINGS_KEY = 'dctds_audio_settings_v1';
  const MAX_CONCURRENT_SFX = 28;

  // Her ses için dengeli varsayılan kazanç (gain) ve düşük throttleMs (atış sesleri asla düşmez)
  const SFX_CONFIG = {
    ui_hover:      { file: 'audio/ui_hover.mp3',      gain: 0.26, throttleMs: 45 },
    ui_click:      { file: 'audio/ui_click.mp3',      gain: 0.35, throttleMs: 30 },
    buy_sell:      { file: 'audio/buy_sell.mp3',      gain: 0.36, throttleMs: 45 },
    upgrade:       { file: 'audio/upgrade.mp3',       gain: 0.42, throttleMs: 60 },
    pack_shake:    { file: 'audio/pack_shake.mp3',    gain: 0.40, throttleMs: 100 },
    pack_open:     { file: 'audio/pack_open.mp3',     gain: 0.45, throttleMs: 100 },
    card_flip:     { file: 'audio/card_flip.mp3',     gain: 0.35, throttleMs: 35 },
    place_tower:   { file: 'audio/place_tower.mp3',   gain: 0.35, throttleMs: 40 },
    shoot_piyade:  { file: 'audio/shoot_piyade.mp3',  gain: 0.24, throttleMs: 14 },
    shoot_pompali: { file: 'audio/shoot_pompali.mp3', gain: 0.32, throttleMs: 16 },
    shoot_sniper:      { file: 'audio/shoot_sniper.mp3',      gain: 0.34, throttleMs: 16 },
    heavy_sniper_shot: { file: 'audio/heavy_sniper_shot.mp3', gain: 0.46, throttleMs: 20 },
    shoot_havan:   { file: 'audio/shoot_havan.mp3',   gain: 0.34, throttleMs: 20 },
    shoot_vss:     { file: 'audio/shoot_vss.mp3',     gain: 0.30, throttleMs: 14, autoSlice: true },
    shoot_flamethrower: { file: 'audio/shoot_flamethrower.mp3', gain: 0.30, throttleMs: 520 },
    explosion:     { file: 'audio/explosion.mp3',     gain: 0.44, throttleMs: 30 },
    zombie_hit:    { file: 'audio/zombie_hit.mp3',    gain: 0.20, throttleMs: 55 },
    zombie_die:    { file: 'audio/zombie_die.mp3',    gain: 0.26, throttleMs: 45 },
    durukan_shout: { file: 'audio/durukan_shout.mp3', gain: 0.45, throttleMs: 150 },
    bazrcan_snipe: { file: 'audio/bazrcan_snipe.mp3', gain: 0.45, throttleMs: 150 },
    arhan_protein: { file: 'audio/arhan_protein.mp3', gain: 0.45, throttleMs: 150 },
    ability_buff:  { file: 'audio/ability_buff.mp3',  gain: 0.42, throttleMs: 150 },
    samet_shop:    { file: 'audio/samet_shop.mp3',    gain: 0.45, throttleMs: 150 },
    helicopter:    { file: 'audio/helicopter.mp3',    gain: 0.35, throttleMs: 200 }
  };

  const MENU_MUSIC_PATH = 'audio/menu_music.mp3';

  // Kalıcı ses ayarları (0..1)
  const settings = loadSettings();
  let musicMode = 'menu'; // 'menu' (tam) | 'battle' (%50 kısık)

  let audioCtx = null;
  let masterGainNode = null;
  let sfxGainNode = null;
  const buffers = new Map();
  const slicedBuffers = new Map();
  const lastPlayedAt = {};
  let activeSfxCount = 0;
  let preloadStarted = false;

  let menuMusic = null;
  let menuMusicWanted = false;
  let menuMusicFailed = false;

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { master: 0.85, music: 0.50, sfx: 0.80, muted: false };
      const p = JSON.parse(raw);
      return {
        master: typeof p.master === 'number' ? clamp01(p.master) : 0.85,
        music: typeof p.music === 'number' ? clamp01(p.music) : 0.50,
        sfx: typeof p.sfx === 'number' ? clamp01(p.sfx) : 0.80,
        muted: Boolean(p.muted)
      };
    } catch {
      return { master: 0.85, music: 0.50, sfx: 0.80, muted: false };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Depolama erişilemezse sessiz geç
    }
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
      masterGainNode = audioCtx.createGain();
      sfxGainNode = audioCtx.createGain();
      sfxGainNode.connect(masterGainNode);
      masterGainNode.connect(audioCtx.destination);
      applyVolumes();
      return audioCtx;
    } catch {
      return null;
    }
  }

  function applyVolumes() {
    const m = settings.muted ? 0 : settings.master;
    if (masterGainNode) masterGainNode.gain.value = m;
    if (sfxGainNode) sfxGainNode.gain.value = settings.sfx;

    if (menuMusic) {
      // Menüde seçili müzik seviyesi (%50 varsayılan), maç içinde yarısı (%25)
      const modeScale = musicMode === 'battle' ? 0.5 : 1.0;
      menuMusic.volume = clamp01(m * settings.music * modeScale);
    }
  }

  /**
   * AudioBuffer içindeki sessiz kısımları otomatik tarayıp kırparak
   * aktif ses parçalarının (offset, duration) listesini çıkarır (shoot_vss.mp3 için).
   */
  function extractActiveSlices(buffer) {
    const data = buffer.getChannelData(0);
    const sr = buffer.sampleRate;
    const winSize = Math.max(1, Math.floor(sr * 0.01)); // 10ms pencere
    const numWins = Math.floor(data.length / winSize);
    const threshold = 0.015;
    const maxGapWins = 18; // 180ms'den kısa boşlukları tek atış olarak birleştir
    const minSliceWins = 3; // 30ms'den kısa gürültüleri ele

    const active = new Uint8Array(numWins);
    for (let w = 0; w < numWins; w += 1) {
      let sumSq = 0;
      const start = w * winSize;
      for (let i = 0; i < winSize; i += 1) {
        const s = data[start + i];
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / winSize);
      if (rms > threshold) active[w] = 1;
    }

    const slices = [];
    let inSeg = false;
    let segStart = 0;
    let lastActive = 0;

    for (let w = 0; w < numWins; w += 1) {
      if (active[w]) {
        if (!inSeg) {
          inSeg = true;
          segStart = w;
        }
        lastActive = w;
      } else if (inSeg && w - lastActive > maxGapWins) {
        if (lastActive - segStart + 1 >= minSliceWins) {
          const offset = Math.max(0, (segStart * winSize) / sr - 0.004);
          const end = Math.min(buffer.duration, ((lastActive + 1) * winSize) / sr + 0.025);
          slices.push({ offset, duration: Math.max(0.03, end - offset) });
        }
        inSeg = false;
      }
    }

    if (inSeg && lastActive - segStart + 1 >= minSliceWins) {
      const offset = Math.max(0, (segStart * winSize) / sr - 0.004);
      const end = Math.min(buffer.duration, ((lastActive + 1) * winSize) / sr + 0.025);
      slices.push({ offset, duration: Math.max(0.03, end - offset) });
    }

    return slices.length > 0 ? slices : [{ offset: 0, duration: buffer.duration }];
  }

  function preloadAll() {
    if (preloadStarted) return;
    preloadStarted = true;
    const ctx = ensureContext();
    if (!ctx) return;

    Object.entries(SFX_CONFIG).forEach(([key, cfg]) => {
      fetch(encodeURI(cfg.file))
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
        .then((buf) => {
          if (!buf) return;
          buffers.set(key, buf);
          if (cfg.autoSlice) {
            slicedBuffers.set(key, extractActiveSlices(buf));
          }
        })
        .catch(() => {
          // Dosya henüz yoksa sessizce atla
        });
    });
  }

  function play(key) {
    if (settings.muted || settings.master <= 0 || settings.sfx <= 0) return;
    const cfg = SFX_CONFIG[key];
    if (!cfg) return;

    const nowMs = performance.now();
    if (lastPlayedAt[key] && nowMs - lastPlayedAt[key] < cfg.throttleMs) return;
    if (activeSfxCount >= MAX_CONCURRENT_SFX) return;

    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const buffer = buffers.get(key);
    if (!buffer) {
      // Buffer henüz çözülmediyse clone/pool HTML5 Audio fallback ile atış sesini kaçırma
      try {
        lastPlayedAt[key] = nowMs;
        const a = new Audio(encodeURI(cfg.file));
        a.volume = clamp01(settings.master * settings.sfx * cfg.gain);
        a.play().catch(() => {});
      } catch {
        // Sessiz geç
      }
      return;
    }

    try {
      lastPlayedAt[key] = nowMs;
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const gainNode = ctx.createGain();
      gainNode.gain.value = cfg.gain;

      source.connect(gainNode);
      gainNode.connect(sfxGainNode);

      activeSfxCount += 1;
      source.onended = () => {
        activeSfxCount = Math.max(0, activeSfxCount - 1);
      };

      const slices = cfg.autoSlice ? slicedBuffers.get(key) : null;
      if (slices && slices.length > 0) {
        const pick = slices[Math.floor(Math.random() * slices.length)];
        source.start(0, pick.offset, pick.duration);
      } else {
        source.start(0);
      }
    } catch {
      // Sessizce geç
    }
  }

  function ensureMenuMusic() {
    if (menuMusic || menuMusicFailed) return menuMusic;
    try {
      menuMusic = new Audio(encodeURI(MENU_MUSIC_PATH));
      menuMusic.loop = true;
      applyVolumes();
      menuMusic.addEventListener('error', () => {
        menuMusicFailed = true;
        menuMusic = null;
      });
    } catch {
      menuMusicFailed = true;
      menuMusic = null;
    }
    return menuMusic;
  }

  function startMenuMusic() {
    menuMusicWanted = true;
    if (settings.muted || menuMusicFailed) return;
    const m = ensureMenuMusic();
    if (!m) return;
    applyVolumes();
    if (m.paused) {
      m.play().catch(() => {});
    }
  }

  function setMusicMode(mode) {
    musicMode = mode === 'battle' ? 'battle' : 'menu';
    applyVolumes();
    if (!settings.muted && menuMusicWanted) {
      startMenuMusic();
    }
  }

  function setEnabled(isOn) {
    settings.muted = !isOn;
    saveSettings();
    applyVolumes();
    if (settings.muted) {
      if (menuMusic) menuMusic.pause();
    } else if (menuMusicWanted) {
      startMenuMusic();
    }
  }

  function isEnabled() {
    return !settings.muted;
  }

  function getSettings() {
    return { ...settings };
  }

  function setVolume(kind, value01) {
    const v = clamp01(value01);
    if (kind === 'master') settings.master = v;
    else if (kind === 'music') settings.music = v;
    else if (kind === 'sfx') settings.sfx = v;
    if (v > 0 && settings.muted) settings.muted = false;
    saveSettings();
    applyVolumes();
    if (!settings.muted && menuMusicWanted) startMenuMusic();
  }

  function unlockAudio() {
    const ctx = ensureContext();
    preloadAll();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!settings.muted && menuMusicWanted && !menuMusicFailed) {
      startMenuMusic();
    }
  }

  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });
  window.addEventListener('DOMContentLoaded', preloadAll, { once: true });

  let activeHeliLoop = null;

  function startHelicopterLoop() {
    if (settings.muted || settings.master <= 0 || settings.sfx <= 0) return;
    stopHelicopterLoop(0.1);
    const ctx = ensureContext();
    if (!ctx) return;
    const buf = buffers.get('helicopter');
    if (!buf) return;
    try {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const gainNode = ctx.createGain();
      const now = ctx.currentTime;
      const targetGain = (SFX_CONFIG.helicopter && SFX_CONFIG.helicopter.gain) || 0.35;
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(targetGain, now + 0.45);

      src.connect(gainNode);
      gainNode.connect(sfxGainNode);
      src.start(0);
      activeHeliLoop = { src, gainNode, ctx };
    } catch {}
  }

  function stopHelicopterLoop(fadeSec = 0.7) {
    if (!activeHeliLoop) return;
    const { src, gainNode, ctx } = activeHeliLoop;
    activeHeliLoop = null;
    try {
      const now = ctx.currentTime;
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(Math.max(0.001, gainNode.gain.value), now);
      gainNode.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      src.stop(now + fadeSec + 0.06);
    } catch {
      try {
        src.stop();
      } catch {}
    }
  }

  window.GameAudio = {
    play,
    startHelicopterLoop,
    stopHelicopterLoop,
    startMenuMusic,
    setMusicMode,
    setEnabled,
    isEnabled,
    getSettings,
    setVolume,
    preloadAll
  };
})();
