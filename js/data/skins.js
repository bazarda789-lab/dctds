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
  legendary: 100,
  mythic: 150
};

window.TDData.skinRarityMeta = {
  common:    { label: 'SIRADAN',  color: '#94a3b8' },
  rare:      { label: 'NADİR',    color: '#38bdf8' },
  epic:      { label: 'DESTANSI', color: '#a855f7' },
  legendary: { label: 'EFSANEVİ', color: '#f59e0b' },
  mythic:    { label: 'MİSTİK',   color: '#e11d48' }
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
  },
  {
    id: 'skin-mirik-gece-vardiyasi',
    heroId: 'hero-pasta-mirik',
    name: 'Gece Vardiyası Mırık',
    rarity: 'common',
    rarityLabel: 'Sıradan',
    image: 'skins/mirik_gece_vardiyasi.png',
    hasCustomVfx: false,
    description: 'Gece mesaisine kalan yorgun ama tehlikeli Pasta Mırık kostümü.'
  },
  {
    id: 'skin-samet-tatil-modu',
    heroId: 'hero-yiyen-samet',
    name: 'Tatil Modu Samet',
    rarity: 'common',
    rarityLabel: 'Sıradan',
    image: 'skins/samet_tatil_modu.png',
    hasCustomVfx: false,
    description: 'Güneş gözlüğü ve tatil havasıyla cepheye inen Yiyen Samet kostümü.'
  },
  {
    id: 'skin-canikli-orman-gozcusu',
    heroId: 'hero-korucu-canikli',
    name: 'Orman Gözcüsü Canikli',
    rarity: 'rare',
    rarityLabel: 'Nadir',
    image: 'skins/canikli_orman_gozcusu.png',
    hasCustomVfx: false,
    description: 'Orman kamuflajlı keskin nişancı Korucu Canikli kostümü.'
  },
  {
    id: 'skin-dodi-saha-testcisi',
    heroId: 'hero-teknoloji-uzmani-dodi',
    name: 'Saha Testçisi Dodi',
    rarity: 'rare',
    rarityLabel: 'Nadir',
    image: 'skins/dodi_saha_testcisi.png',
    hasCustomVfx: false,
    description: 'Yeni prototipleri bizzat cephede deneyen Saha Testçisi Dodi kostümü.'
  },
  {
    id: 'skin-arhan-kis-cephesi',
    heroId: 'hero-arhan-hoca',
    name: 'Kış Cephesi Arhan Hoca',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    image: 'skins/arhan_kis_cephesi.png',
    hasCustomVfx: false,
    description: 'Dondurucu kış cephesi teçhizatlı Arhan Hoca kostümü.'
  },
  {
    id: 'skin-cekmen-kasa-arkasi',
    heroId: 'hero-kumarbaz-cekmen',
    name: 'Kasa Arkası Çekmen',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    image: 'skins/cekmen_kasa_arkasi.png',
    propImage: 'props/casino_chips.png',
    hasCustomVfx: true,
    vfxNote: 'Özel Efekt: Aktif yetenek ve kart serisinde kumarhane fişleri (casino_chips) saçar!',
    description: 'VIP kasa arkası müdürü Çekmen kostümü — özel kumarhane fişi rozet/efektiyle.'
  },
  {
    id: 'skin-mencik-don-vekili',
    heroId: 'hero-is-adami-mencik',
    name: 'Don\'un Vekili Mencik',
    rarity: 'legendary',
    rarityLabel: 'Efsanevi',
    image: 'skins/mencik_don_vekili.png',
    propImage: 'props/wine_glass.png',
    hasCustomVfx: true,
    vfxNote: 'Özel Efekt: Düz vuruşta dönen şarap kadehi (wine_glass) fırlatır ve bordo sıçrama efekti yapar!',
    description: 'Efsanevi kostüm! Evrak çantası yerine şarap kadehi fırlatır.'
  },
  {
    id: 'skin-bazrcan-kirmizi-hali',
    heroId: 'hero-bazrcan',
    name: 'Kırmızı Halı Bazrcan',
    rarity: 'legendary',
    rarityLabel: 'Efsanevi',
    image: 'skins/bazrcan_kirmizi_hali.png',
    hasCustomVfx: true,
    vfxNote: 'Özel Efekt: Kırmızı-altın gala ışığı mermisi ve elit kırmızı halı nişancı lazeri!',
    description: 'Efsanevi kostüm! Gala şıklığıyla harita dışından elit lazer desteği çağırır.'
  },
  {
    id: 'skin-ustun-bunker-prototipi',
    heroId: 'hero-ustun-yasam-formu',
    name: 'Bunker Prototipi',
    rarity: 'mythic',
    rarityLabel: 'Mistik',
    image: 'skins/ustun_yasam_bunker_prototipi.png',
    textureBg: 'textures/bunker_armor_hazard.jpeg',
    hasCustomVfx: true,
    vfxNote: 'Mistik Efekt: Sığınak zırh dokulu kart & Elektrik Tuzağı altı zırhlı tehlike kaplaması!',
    description: 'Mistik kostüm! Zırhlı tehlike dokulu sığınak prototipi ve güçlendirilmiş tuzak kaplaması.'
  },
  {
    id: 'skin-firat-orman-izcisi',
    heroId: 'hero-ayibogan-firat',
    name: 'Orman İzcisi Fırat',
    rarity: 'rare',
    rarityLabel: 'Nadir',
    image: 'skins/firat_orman_izcisi.png',
    hasCustomVfx: false,
    description: 'Orman kamuflajlı izci donanımıyla 9x39 manyağı Ayıboğan Fırat kostümü.'
  },
  {
    id: 'skin-firat-kis-vurgunu',
    heroId: 'hero-ayibogan-firat',
    name: 'Kış Vurgunu Fırat',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    image: 'skins/firat_kis_vurgunu.png',
    hasCustomVfx: false,
    description: 'Kar cephesi teçhizatlı, dondurucu operasyonlara hazır Ayıboğan Fırat kostümü.'
  },
  {
    id: 'skin-firat-ayi-postlu',
    heroId: 'hero-ayibogan-firat',
    name: 'Ayı Postlu Fırat',
    rarity: 'legendary',
    rarityLabel: 'Efsanevi',
    image: 'skins/firat_ayi_postlu.png',
    hasCustomVfx: true,
    vfxNote: 'Özel Efekt: Efsanevi altın-amber 9x39 izli mermiler ve altın Mermi Yağmuru!',
    description: 'Efsanevi kostüm! Ayı postu omuzluğu ve altın-amber 9x39 mermi izleriyle cepheyi titretir.'
  },
  {
    id: 'skin-durukan-vokal-chan',
    heroId: 'hero-agir-komutan-durukan',
    name: 'Vokal Duruk-chan',
    rarity: 'epic',
    rarityLabel: 'Destansı',
    image: 'skins/durukan_vokal_chan.png',
    hasCustomVfx: false,
    description: 'Sahne ışıkları ve yüksek desibel vokal gücüyle cepheye inen Ağır Komutan Durukan kostümü.'
  },
  // 15. SEVİYE USTALIK ALTIN KOSTÜMLERİ (KASALARDAN ÇIKMAZ — crateExcluded: true)
  {
    id: 'skin-durukan-altin',
    heroId: 'hero-agir-komutan-durukan',
    name: 'Altın Komutan Durukan',
    rarity: 'legendary',
    rarityLabel: '15 Ustalık Altın',
    image: 'skins/durukan_altin.png',
    crateExcluded: true,
    masteryLevelReq: 15,
    hasCustomVfx: true,
    vfxNote: '15. Seviye Ustalık Altın Ödülü — Kasalardan çıkmaz!',
    description: 'Ağır Komutan Durukan 15. Seviye Ustalık Altın Kostümü (kasalardan çıkmaz).'
  },
  {
    id: 'skin-akif-altin',
    heroId: 'hero-mekanik-akif',
    name: 'Altın Usta Mekanikçi',
    rarity: 'legendary',
    rarityLabel: '15 Ustalık Altın',
    image: 'skins/akif_altin.png',
    crateExcluded: true,
    masteryLevelReq: 15,
    hasCustomVfx: true,
    vfxNote: '15. Seviye Ustalık Altın Ödülü — Kasalardan çıkmaz!',
    description: 'Mekanik Akif 15. Seviye Ustalık Altın Kostümü (kasalardan çıkmaz).'
  },
  {
    id: 'skin-sensel-altin',
    heroId: 'hero-komutan-sensel',
    name: 'Altın Başkomutan Mareşal',
    rarity: 'legendary',
    rarityLabel: '15 Ustalık Altın',
    image: 'skins/sensel_altin.png',
    crateExcluded: true,
    masteryLevelReq: 15,
    hasCustomVfx: true,
    vfxNote: '15. Seviye Ustalık Altın Ödülü — Kasalardan çıkmaz!',
    description: 'Komutan Şensel 15. Seviye Ustalık Altın Kostümü (kasalardan çıkmaz).'
  }
];
