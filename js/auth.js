/**
 * DCTDS — Firebase Realtime Database Ortak Hesap & Liderlik Tablosu Modülü
 * Tüm kullanıcı verileri bulutta `users/{usernameKey}` düğümünde saklanır.
 */
(function () {
  'use strict';

  const SESSION_KEY = 'dctds_active_user_v1';

  function getDb() {
    return window.FirebaseDB && window.FirebaseDB.db ? window.FirebaseDB.db : null;
  }

  function getRankInfo(trophies) {
    const t = Math.max(0, Number(trophies) || 0);
    if (t >= 2000) return { name: 'Mareşal', badge: '★★★★★', color: '#f59e0b' };
    if (t >= 1000) return { name: 'Yüzbaşı', badge: '★★★★', color: '#a855f7' };
    if (t >= 500)  return { name: 'Çavuş',   badge: '★★★',  color: '#38bdf8' };
    if (t >= 200)  return { name: 'Onbaşı',  badge: '★★',   color: '#22c55e' };
    return { name: 'Er', badge: '★', color: '#94a3b8' };
  }

  function createFreshHeroProgress() {
    const heroes = (window.TDData && window.TDData.heroes) || [];
    const heroLevels = {};
    const heroCards = {};
    heroes.forEach((h) => {
      heroLevels[h.id] = 1;
      heroCards[h.id] = 0;
    });
    return { heroLevels, heroCards };
  }

  // Firebase RTDB anahtarları . # $ [ ] / içeremez
  function toSafeKey(username) {
    return String(username || '')
      .trim()
      .toLowerCase()
      .replace(/[.#$\[\]\/]/g, '_');
  }

  function ensureUserShape(user) {
    const fresh = createFreshHeroProgress();
    user.heroLevels = { ...fresh.heroLevels, ...(user.heroLevels || {}) };
    user.heroCards = { ...fresh.heroCards, ...(user.heroCards || {}) };
    if (!Array.isArray(user.unlockedTowers)) user.unlockedTowers = [];
    if (!Array.isArray(user.claimedTrophyRewards)) user.claimedTrophyRewards = [];
    if (!Array.isArray(user.unlockedSkins)) user.unlockedSkins = [];
    if (!user.equippedSkins || typeof user.equippedSkins !== 'object') user.equippedSkins = {};
    if (typeof user.level !== 'number') user.level = 1;
    if (typeof user.trophies !== 'number') user.trophies = 0;
    if (typeof user.gold !== 'number') user.gold = 500;
    if (typeof user.wins !== 'number') user.wins = 0;
    if (typeof user.losses !== 'number') user.losses = 0;
    return user;
  }

  async function register(username, password) {
    const cleanName = String(username || '').trim();
    const cleanPass = String(password || '');

    if (cleanName.length < 3 || cleanName.length > 18) {
      return { ok: false, error: 'Kullanıcı adı 3 ile 18 karakter arasında olmalıdır.' };
    }
    if (cleanPass.length < 3) {
      return { ok: false, error: 'Şifre en az 3 karakter olmalıdır.' };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: 'Firebase bağlantısı kurulamadı. İnternetini kontrol et.' };
    }

    const key = toSafeKey(cleanName);
    try {
      const ref = db.ref(`users/${key}`);
      const snap = await ref.once('value');
      if (snap.exists()) {
        return { ok: false, error: 'Bu kullanıcı adı zaten kayıtlı. Giriş yapmayı dene!' };
      }

      const { heroLevels, heroCards } = createFreshHeroProgress();
      const newUser = {
        username: cleanName,
        password: cleanPass,
        level: 1,
        trophies: 0,
        gold: 500,
        wins: 0,
        losses: 0,
        heroLevels,
        heroCards,
        createdAt: Date.now()
      };

      await ref.set(newUser);
      try {
        localStorage.setItem(SESSION_KEY, cleanName);
      } catch {}

      return { ok: true, user: newUser };
    } catch (err) {
      console.error('Firebase register hatası:', err);
      return { ok: false, error: 'Sunucuya bağlanılamadı. Lütfen tekrar dene.' };
    }
  }

  async function login(username, password) {
    const cleanName = String(username || '').trim();
    const cleanPass = String(password || '');

    if (!cleanName || !cleanPass) {
      return { ok: false, error: 'Kullanıcı adı ve şifre boş bırakılamaz.' };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: 'Firebase bağlantısı kurulamadı. İnternetini kontrol et.' };
    }

    const key = toSafeKey(cleanName);
    try {
      const snap = await db.ref(`users/${key}`).once('value');
      if (!snap.exists()) {
        return { ok: false, error: 'Kullanıcı bulunamadı. Önce Kayıt Ol sekmesinden hesap oluştur.' };
      }

      const found = snap.val();
      if (found.password !== cleanPass) {
        return { ok: false, error: 'Şifre hatalı! Lütfen tekrar dene.' };
      }

      const shaped = ensureUserShape(found);
      try {
        localStorage.setItem(SESSION_KEY, shaped.username);
      } catch {}

      return { ok: true, user: shaped };
    } catch (err) {
      console.error('Firebase login hatası:', err);
      return { ok: false, error: 'Giriş sırasında sunucu hatası oluştu.' };
    }
  }

  function getSavedUsername() {
    try {
      return localStorage.getItem(SESSION_KEY) || '';
    } catch {
      return '';
    }
  }

  async function saveCurrentUser(updatedUser) {
    if (!updatedUser || !updatedUser.username) return;
    const db = getDb();
    if (!db) return;
    const key = toSafeKey(updatedUser.username);
    try {
      await db.ref(`users/${key}`).set(ensureUserShape({ ...updatedUser }));
    } catch (err) {
      console.warn('Kullanıcı buluta kaydedilemedi:', err);
    }
  }

  function logout() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {}
  }

  async function getLeaderboard() {
    const db = getDb();
    if (!db) return [];
    try {
      const snap = await db.ref('users').once('value');
      const val = snap.val();
      if (!val) return [];
      const list = Object.values(val)
        .filter((u) => u && u.username)
        .map((u) => ({
          username: u.username,
          trophies: Number(u.trophies) || 0,
          level: Number(u.level) || 1
        }));
      list.sort((a, b) => b.trophies - a.trophies || b.level - a.level);
      return list;
    } catch (err) {
      console.warn('Liderlik tablosu çekilemedi:', err);
      return [];
    }
  }

  window.GameAuth = {
    register,
    login,
    logout,
    getSavedUsername,
    saveCurrentUser,
    getRankInfo,
    getLeaderboard
  };
})();
