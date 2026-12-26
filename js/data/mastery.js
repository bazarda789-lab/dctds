/**
 * DCTDS — Komutan Ustalık Yolu (15 Seviye), Lakaplar & 8 Rütbe Çerçevesi Verisi
 */
window.TDData = window.TDData || {};

window.TDData.masteryMaxLevel = 15;
window.TDData.masteryXpPerLevel = 200;

window.TDData.masteryTitles = {
  'hero-is-adami-mencik':       'Ayyaş',
  'hero-korucu-canikli':        'Hayalet Keskin Nişancı',
  'hero-arhan-hoca':            'Üstat Yumruk',
  'hero-kumarbaz-cekmen':       'Kumarbaz',
  'hero-pasta-mirik':           'Doktor',
  'hero-yiyen-samet':           'Obur',
  'hero-mekanik-akif':          'Deli Fişek',
  'hero-agir-komutan-durukan':  'Zırhlı Tank',
  'hero-teknoloji-uzmani-dodi': 'Oyun Yapımcısı',
  'hero-bazrcan':               'Tetikçi',
  'hero-komutan-sensel':        'Cephe Mareşali',
  'hero-ustun-yasam-formu':     'Altın Revolver',
  'hero-ayibogan-firat':        '9x39 Manyağı'
};

window.TDData.rankFrames = [
  { id: 'bronze',    name: 'Bronz',    minTrophies: 0,    color: '#d97706', badge: '★',        image: 'ui/frames/bronze.png' },
  { id: 'silver',    name: 'Gümüş',    minTrophies: 150,  color: '#cbd5e1', badge: '★★',       image: 'ui/frames/silver.png' },
  { id: 'gold',      name: 'Altın',    minTrophies: 350,  color: '#fbbf24', badge: '★★★',      image: 'ui/frames/gold.png' },
  { id: 'platinum',  name: 'Platin',   minTrophies: 600,  color: '#38bdf8', badge: '★★★★',     image: 'ui/frames/platinum.png' },
  { id: 'diamond',   name: 'Elmas',    minTrophies: 950,  color: '#60a5fa', badge: '♦',        image: 'ui/frames/diamond.png' },
  { id: 'champion',  name: 'Şampiyon', minTrophies: 1350, color: '#a855f7', badge: '♛',        image: 'ui/frames/champion.png' },
  { id: 'legendary', name: 'Efsanevi', minTrophies: 1800, color: '#ef4444', badge: '🔥',       image: 'ui/frames/legendary.png' },
  { id: 'apex',      name: 'Zirve',    minTrophies: 2400, color: '#f472b6', badge: '👑',       image: 'ui/frames/apex.png' }
];

window.TDData.getMasteryProgress = function (xp) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const perLvl = window.TDData.masteryXpPerLevel || 200;
  const maxLvl = window.TDData.masteryMaxLevel || 15;
  const level = Math.min(maxLvl, 1 + Math.floor(safeXp / perLvl));
  const currentInLvl = level >= maxLvl ? perLvl : safeXp % perLvl;
  const pct = level >= maxLvl ? 100 : Math.min(100, Math.round((currentInLvl / perLvl) * 100));
  return { level, xp: safeXp, currentInLvl, needed: perLvl, pct, isMax: level >= maxLvl };
};
