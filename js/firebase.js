/**
 * DCTDS — Firebase Realtime Database Bağlantısı
 */
(function () {
  'use strict';

  const firebaseConfig = {
    apiKey: 'AIzaSyBrUfuNNpKyLqHBIFcdhxs-VEIdA4RguUs',
    authDomain: 'dctds-6c3b3.firebaseapp.com',
    databaseURL: 'https://dctds-6c3b3-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'dctds-6c3b3',
    storageBucket: 'dctds-6c3b3.firebasestorage.app',
    messagingSenderId: '8575357753',
    appId: '1:8575357753:web:7e13c0d7fe0543732c7228',
    measurementId: 'G-YVR82JE4X0'
  };

  let db = null;
  try {
    if (typeof window.firebase !== 'undefined') {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(firebaseConfig);
      }
      db = window.firebase.database();
    }
  } catch (err) {
    console.warn('Firebase başlatılamadı:', err);
  }

  window.FirebaseDB = {
    db,
    isReady: () => Boolean(db)
  };
})();
