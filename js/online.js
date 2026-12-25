/**
 * DCTDS — Oda Kodlu Gerçek Zamanlı 1v1 Online Modu (Firebase Realtime Database)
 * 4 haneli oda kodu kurma/katılma, zombi gönderme, karşı-harita yetenekleri,
 * canlı üs canı, rakip kule yerleşimleri ve BM replik baloncukları senkronizasyonu.
 */
(function () {
  'use strict';

  let currentCode = null;
  let currentRole = null; // 'host' | 'guest'
  let activeListeners = [];

  function getDb() {
    return window.FirebaseDB && window.FirebaseDB.db ? window.FirebaseDB.db : null;
  }

  function detachListeners() {
    activeListeners.forEach(({ ref, eventType, cb }) => {
      try {
        ref.off(eventType, cb);
      } catch {}
    });
    activeListeners = [];
  }

  function listen(ref, eventType, cb) {
    ref.on(eventType, cb);
    activeListeners.push({ ref, eventType, cb });
  }

  async function createRoom({ username, heroId, mapId, queueMode, gold, profile }, onOpponentJoined) {
    const db = getDb();
    if (!db) return { ok: false, error: 'Firebase bağlantısı yok.' };

    leaveRoom();

    // 4 haneli benzersiz oda kodu üret (1000-9999)
    let code = '';
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidate = String(Math.floor(1000 + Math.random() * 9000));
      const snap = await db.ref(`rooms/${candidate}`).once('value');
      const existing = snap.val();
      if (!existing || Date.now() - (existing.createdAt || 0) > 2 * 60 * 60 * 1000) {
        code = candidate;
        break;
      }
    }
    if (!code) code = String(Math.floor(1000 + Math.random() * 9000));

    const roomRef = db.ref(`rooms/${code}`);
    const payload = {
      code,
      status: 'waiting',
      mapId: mapId || 'military',
      queueMode: queueMode || 'ranked',
      createdAt: Date.now(),
      host: { username, heroId, gold: Number(gold) || 0, profile: profile || {} },
      bet: { amount: 0, hostAgreed: false, guestAgreed: false },
      state: {
        host: { hp: 150, units: [] },
        guest: { hp: 150, units: [] }
      }
    };

    try {
      await roomRef.set(payload);
      try {
        roomRef.onDisconnect().remove();
      } catch {}

      currentCode = code;
      currentRole = 'host';

      listen(roomRef, 'value', (snap) => {
        const val = snap.val();
        if (!val) return;
        if ((val.status === 'voting' || val.status === 'playing') && val.guest && val.guest.username) {
          detachListeners();
          try {
            roomRef.onDisconnect().cancel();
          } catch {}
          if (onOpponentJoined) {
            onOpponentJoined({
              code,
              role: 'host',
              mapId: val.mapId,
              queueMode: val.queueMode,
              opponentUsername: val.guest.username,
              opponentGold: Number(val.guest.gold) || 0,
              opponentProfile: val.guest.profile || {},
              voteEndsAt: val.voteEndsAt || Date.now() + 15000
            });
          }
        }
      });

      return { ok: true, code };
    } catch (err) {
      console.error('Oda kurma hatası:', err);
      return { ok: false, error: 'Oda oluşturulamadı.' };
    }
  }

  async function joinRoom(rawCode, { username, heroId, gold, profile }) {
    const db = getDb();
    if (!db) return { ok: false, error: 'Firebase bağlantısı yok.' };

    const code = String(rawCode || '').trim();
    if (!/^\d{4}$/.test(code)) {
      return { ok: false, error: 'Lütfen 4 haneli geçerli bir oda kodu gir.' };
    }

    leaveRoom();

    try {
      const roomRef = db.ref(`rooms/${code}`);
      const snap = await roomRef.once('value');
      if (!snap.exists()) {
        return { ok: false, error: 'Bu oda kodu bulunamadı.' };
      }

      const val = snap.val();
      if (val.status !== 'waiting') {
        return { ok: false, error: 'Bu oda dolu veya maç zaten başlamış.' };
      }

      const voteEndsAt = Date.now() + 15000;
      await roomRef.update({
        guest: { username, heroId, gold: Number(gold) || 0, profile: profile || {} },
        status: 'voting',
        voteEndsAt,
        votes: { host: null, guest: null },
        bet: { amount: 0, hostAgreed: false, guestAgreed: false }
      });

      currentCode = code;
      currentRole = 'guest';

      return {
        ok: true,
        match: {
          code,
          role: 'guest',
          mapId: val.mapId || 'military',
          queueMode: val.queueMode || 'ranked',
          opponentUsername: (val.host && val.host.username) || 'Rakip',
          opponentGold: Number(val.host && val.host.gold) || 0,
          opponentProfile: (val.host && val.host.profile) || {},
          voteEndsAt
        }
      };
    } catch (err) {
      console.error('Odaya katılma hatası:', err);
      return { ok: false, error: 'Odaya bağlanılamadı.' };
    }
  }

  function startVotingSync({ onVotesUpdate, onBetUpdate, onMapFinalized }) {
    const db = getDb();
    if (!db || !currentCode || !currentRole) return;
    detachListeners();

    const roomRef = db.ref(`rooms/${currentCode}`);
    listen(roomRef, 'value', (snap) => {
      const val = snap.val();
      if (!val) return;
      if (onVotesUpdate) {
        onVotesUpdate(val.votes || {}, currentRole);
      }
      if (onBetUpdate) {
        onBetUpdate(
          val.bet || { amount: 0, hostAgreed: false, guestAgreed: false },
          {
            hostGold: Number(val.host && val.host.gold) || 0,
            guestGold: Number(val.guest && val.guest.gold) || 0
          }
        );
      }
      if (val.status === 'playing' && val.chosenMapId && onMapFinalized) {
        detachListeners();
        onMapFinalized({
          chosenMapId: val.chosenMapId,
          tieBreak: val.tieBreak || null,
          betAmount: Number(val.finalBetAmount) || 0
        });
      }
    });
  }

  function setBetAmount(amount) {
    const db = getDb();
    if (!db || !currentCode || !currentRole) return;
    try {
      db.ref(`rooms/${currentCode}/bet`).set({
        amount: Math.max(0, Number(amount) || 0),
        hostAgreed: false,
        guestAgreed: false
      });
    } catch {}
  }

  function agreeBet(agreed = true) {
    const db = getDb();
    if (!db || !currentCode || !currentRole) return;
    const field = currentRole === 'host' ? 'hostAgreed' : 'guestAgreed';
    try {
      db.ref(`rooms/${currentCode}/bet/${field}`).set(Boolean(agreed));
    } catch {}
  }

  function castMapVote(mapId) {
    const db = getDb();
    if (!db || !currentCode || !currentRole) return;
    try {
      db.ref(`rooms/${currentCode}/votes/${currentRole}`).set(mapId);
    } catch {}
  }

  function finalizeMapVote(chosenMapId, tieBreak = null, finalBetAmount = 0) {
    const db = getDb();
    if (!db || !currentCode) return;
    try {
      db.ref(`rooms/${currentCode}`).update({
        status: 'playing',
        chosenMapId,
        tieBreak,
        finalBetAmount: Math.max(0, Number(finalBetAmount) || 0),
        startedAt: Date.now()
      });
    } catch {}
  }

  function startMatchSync({ onOpponentEvent, onOpponentState, onOpponentForfeit }) {
    const db = getDb();
    if (!db || !currentCode || !currentRole) return;
    detachListeners();

    const opponentRole = currentRole === 'host' ? 'guest' : 'host';
    const myEventsRef = db.ref(`rooms/${currentCode}/events/${currentRole}`);
    const oppStateRef = db.ref(`rooms/${currentCode}/state/${opponentRole}`);
    const myPresenceRef = db.ref(`rooms/${currentCode}/presence/${currentRole}`);
    const oppPresenceRef = db.ref(`rooms/${currentCode}/presence/${opponentRole}`);

    // Kendi varlığımızı 'online' yap ve sekme kapanır/bağlantı koparsa otomatik 'disconnected' yaz
    try {
      myPresenceRef.set('online');
      myPresenceRef.onDisconnect().set('disconnected');
    } catch {}

    let forfeitTriggered = false;
    const triggerForfeit = (reason) => {
      if (forfeitTriggered) return;
      forfeitTriggered = true;
      if (onOpponentForfeit) onOpponentForfeit(reason);
    };

    listen(myEventsRef, 'child_added', (snap) => {
      const ev = snap.val();
      if (!ev) return;
      if (ev.type === 'forfeit') {
        triggerForfeit('forfeit');
        return;
      }
      if (onOpponentEvent) onOpponentEvent(ev);
    });

    listen(oppStateRef, 'value', (snap) => {
      const st = snap.val();
      if (st && onOpponentState) onOpponentState(st);
    });

    listen(oppPresenceRef, 'value', (snap) => {
      const val = snap.val();
      if (val === 'disconnected' || val === 'forfeit') {
        triggerForfeit(val);
      }
    });
  }

  function forfeitMatch() {
    const db = getDb();
    if (!db || !currentCode || !currentRole) return;
    try {
      const myPresenceRef = db.ref(`rooms/${currentCode}/presence/${currentRole}`);
      myPresenceRef.onDisconnect().cancel();
      myPresenceRef.set('forfeit');
      sendEvent({ type: 'forfeit' });
    } catch {}
  }

  function sendEvent(eventObj) {
    const db = getDb();
    if (!db || !currentCode || !currentRole) return;
    const opponentRole = currentRole === 'host' ? 'guest' : 'host';
    try {
      db.ref(`rooms/${currentCode}/events/${opponentRole}`).push({
        ...eventObj,
        ts: Date.now()
      });
    } catch {}
  }

  function syncMyState(hp, units) {
    const db = getDb();
    if (!db || !currentCode || !currentRole) return;
    try {
      db.ref(`rooms/${currentCode}/state/${currentRole}`).set({
        hp: Math.max(0, Math.ceil(hp)),
        units: units || []
      });
    } catch {}
  }

  function leaveRoom() {
    const db = getDb();
    const oldCode = currentCode;
    const oldRole = currentRole;
    detachListeners();
    currentCode = null;
    currentRole = null;

    if (db && oldCode && oldRole === 'host') {
      db.ref(`rooms/${oldCode}/status`)
        .once('value')
        .then((s) => {
          if (s.val() === 'waiting') db.ref(`rooms/${oldCode}`).remove().catch(() => {});
        })
        .catch(() => {});
    }
  }

  window.OnlineRoom = {
    createRoom,
    joinRoom,
    startVotingSync,
    setBetAmount,
    agreeBet,
    castMapVote,
    finalizeMapVote,
    startMatchSync,
    forfeitMatch,
    sendEvent,
    syncMyState,
    leaveRoom,
    isActive: () => Boolean(currentCode && currentRole)
  };
})();
