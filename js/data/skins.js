/**
 * DCTDS — Komutan Kostüm (Skin) Sistemi Verisi
 * 8 Özel Kostüm: Sıradan (Gri), Nadir (Mavi), Destansı (Mor), Efsanevi (Altın)
 * SADECE Efsanevi kostümlerin özel saldırı / mermi görselleri vardır.
 */
window.TDData = window.TDData || {};

window.TDData.skinRarityRefund = {
  common: 25,
  rare: 50,
  epic: 75,
  legendary: 100
};

window.TDData.skinRarityMeta = {
  common:    { label: 'SIRADAN',  color: '#94a3b8' },
  rare:      { label: 'NADİR',    color: '#38bdf8' },
  epic:      { label: 'DESTANSI', color: '#a855f7' },
  legendary: { label: 'EFSANEVİ', color: '#f59e0b' }
};

window.TDData.skins = [
  {
    id: 'skin-samet-sisman',
    heroId: 'hero-yiyen-samet',
    name: 'Şişman Yiyen Samet',
    rarity: 'common',
    rarityLabel: 'Sıradan',
    image: 'heroes/samet_sisman.png',
    hasCustomVfx: false,
    description: 'Dönerleri fazla kaçırmış Yiyen Samet kostümü.'
  },
  {
    id: 'skin-canikli-specops',
    heroId: 'hero-korucu-canikli',
    name: 'Spec Ops Canikli',
    rarity: 'rare',
    rarityLabel: 'Nadir',
    image: 'heroes/canikli_specops.png',
    hasCustomVfx: false,
    description: 'Gece operasyonları için donatılmış Spec Ops Korucu Canikli kostümü.'
  },
  {
    id: 'skin-dodi-profesor',
    heroId: 'hero-teknoloji-uzmani-dodi',
    name: 'Profesör Oyun Yapımcısı Dodi',
    rarity: 'rare',
    rarityLabel: 'Nadir',
    image: 'heroes/dodi_profesor.png',
    hasCustomVfx: false,
    description: 'Oyun motorunu bizzat yazan Profesör Dodi kostümü.'
  },
  {
    id: 'skin-mirik-doktor',
    heroId: 'hero-pasta-mirik',
    name: 'Doktor Mırık',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    image: 'heroes/mirik_doktor.png',
    hasCustomVfx: false,
    description: 'Reçeteli zehirli pasta uzmanı Doktor Mırık kostümü.'
  },
  {
    id: 'skin-arhan-kungfu',
    heroId: 'hero-arhan-hoca',
    name: 'Kung Fu Arhan Hoca',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    image: 'heroes/arhan_kungfu.png',
    hasCustomVfx: false,
    description: 'Doğu dövüş sanatları ustası Kung Fu Arhan Hoca kostümü.'
  },
  {
    id: 'skin-cekmen-kurpiyer',
    heroId: 'hero-kumarbaz-cekmen',
    name: 'Kurpiyer Çekmen',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    image: 'heroes/cekmen_kurpiyer.png',
    hasCustomVfx: false,
    description: 'VIP masaların efsane dağıtıcısı Kurpiyer Çekmen kostümü.'
  },
  {
    id: 'skin-mencik-ayyas',
    heroId: 'hero-is-adami-mencik',
    name: 'Ayyaş Mencik',
    rarity: 'legendary',
    rarityLabel: 'Efsanevi',
    image: 'heroes/mencik_ayyas.png',
    hasCustomVfx: true,
    vfxNote: 'Özel Efekt: Evrak çantası yerine dönen Bira Şişesi fırlatır ve köpük/cam sıçratır!',
    description: 'Efsanevi kostüm! Çanta yerine bira şişesi fırlatır ve çarpınca köpük/cam sıçratır.'
  },
  {
    id: 'skin-bazrcan-hitman',
    heroId: 'hero-bazrcan',
    name: 'Hitman Bazrcan',
    rarity: 'legendary',
    rarityLabel: 'Efsanevi',
    image: 'heroes/bazrcan_hitman.png',
    hasCustomVfx: true,
    vfxNote: 'Özel Efekt: Gümüş-altın susturucu mermisi + kalın altın-kırmızı suikast lazeri!',
    description: 'Efsanevi kostüm! Gümüş-altın izli mermi ve çift katmanlı altın-kırmızı suikast lazeri kullanır.'
  }
];
