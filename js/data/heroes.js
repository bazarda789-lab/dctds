/**
 * DCTDS — Kahraman (Hero) Veri Dosyası
 * 10 kahramanın maliyet, düz vuruş, aktif/pasif yetenek ve pasif Kimya (Sinerji) bonusları.
 */
window.TDData = window.TDData || {};

window.TDData.heroes = [
  {
    id: 'hero-agir-komutan-durukan',
    name: 'Ağır Komutan Durukan',
    codename: 'TITAN-01',
    role: 'Ağır Komutan',
    roleTag: 'Alan Bağırış & Hız Buff/Debuff',
    cost: 750,
    accentColor: '#ef4444',
    image: 'heroes/Ağır komutan Durukan.png',
    bio: 'Yakın mesafedeki zombileri gür sesiyle sarsar, savaş narasıyla dostlarını coşturup rakibi baskılar.',
    chemistry: {
      title: 'Piyade Disiplini',
      description: 'Haritadaki Piyadeler %15 daha ucuza yükseltilir ve zırhlı zombilere +%20 ekstra hasar verir.'
    },
    basicAttack: {
      type: 'melee_aoe',
      name: 'Yakın Alan Bağırış',
      damage: 18,
      damageText: '18 (Alan)',
      attackSpeed: 1.4,
      rangeLabel: 'Yakın (Alan)',
      aoeRadius: 3.4,
      audioPath: 'audio/durukan_shout.mp3',
      description: 'Yakın çevresindeki tüm zombilere alan hasarı veren güçlü bir bağırış yapar (18 hasar, 1.4s hız).'
    },
    ability: {
      kind: 'active',
      name: 'Savaş Narası',
      cooldown: 60,
      duration: 8,
      allyAttackSpeedBonus: 0.25,
      enemyAttackSpeedPenalty: 0.25,
      description: '8 sn boyunca dost askerlere +%25 saldırı hızı kazandırır, rakip askerlerin saldırı hızını -%25 düşürür.'
    },
    stats: { damage: 72, speed: 62, utility: 92 }
  },
  {
    id: 'hero-arhan-hoca',
    name: 'Arhan Hoca',
    codename: 'MENTOR-02',
    role: 'Yakın Dövüş',
    roleTag: 'Ağır Yumruk & % Can Azaltma',
    cost: 700,
    accentColor: '#38bdf8',
    image: 'heroes/Arhan hoca.png',
    bio: 'Yakın mesafede yüksek hasarlı yumruklarla savaşır, protein tozu kutusuyla dev bossları bile eritir.',
    chemistry: {
      title: 'Ağır İtki Eğitimi',
      description: 'Haritadaki Pompalı askerler zombileri ekstra geri iter ve +%20 ekstra hasar vurur.'
    },
    basicAttack: {
      type: 'melee',
      name: 'Yakın Yumruk',
      damage: 32,
      damageText: '32',
      attackSpeed: 0.85,
      rangeLabel: 'Yakın',
      description: 'Yakın mesafedeki zombilere hızlı ve sert yumruklarla 32 hasar vurur (0.85s hız).'
    },
    ability: {
      kind: 'active',
      name: 'Protein Tozu Kutusu',
      cooldown: 20,
      currentHpPercentDamage: 0.30,
      description: 'Haritaya protein tozu kutusu atar; haritadaki tüm zombilerin mevcut canının %30\'unu anında azaltır.'
    },
    stats: { damage: 90, speed: 84, utility: 85 }
  },
  {
    id: 'hero-bazrcan',
    name: 'Bazrcan',
    codename: 'BLITZ-03',
    role: 'Keskin Tabanca',
    roleTag: 'Uzun Menzil & Tek Atış İnfaz',
    cost: 800,
    accentColor: '#f97316',
    image: 'heroes/bazrcan.png',
    bio: 'M1911 tabancasıyla uzun menzilden seri atışlar yapar, telsizle harita dışından keskin nişancı desteği çağırır.',
    chemistry: {
      title: 'Nişancı Ekibi',
      description: 'Haritadaki Keskin Nişancılar %20 daha hızlı ateş eder ve %20 ihtimalle 2× kritik vurur.'
    },
    extraPassive: {
      title: 'Kalabalık Paniği (Ek Pasif)',
      description: 'Haritadaki her aktif zombi başına kendi tarafındaki tüm kulelere +%2 saldırı hızı kazandırır (maksimum +%60).'
    },
    basicAttack: {
      type: 'ranged_single',
      name: 'M1911 Tabanca',
      damage: 22,
      damageText: '22',
      attackSpeed: 0.75,
      rangeLabel: 'Uzun Menzil',
      description: 'Uzun menzilden seri M1911 atışlarıyla hedefe 22 hasar verir (0.75s hız).'
    },
    ability: {
      kind: 'active',
      name: 'Harita Dışı Nişancı Desteği',
      cooldown: 40,
      targetType: 'single_zombie',
      instantKill: true,
      description: 'Telsizle harita dışından destek çağırır: seçilen zombiye köşe dışından kırmızı lazer kilitlenir ve tek kalın lazer ışınıyla anında yok eder.'
    },
    stats: { damage: 86, speed: 90, utility: 80 }
  },
  {
    id: 'hero-is-adami-mencik',
    name: 'İş Adamı Mencik',
    codename: 'TYCOON-04',
    role: 'Ekonomi Baronu',
    roleTag: 'Tur Sonu Yatırım Geliri',
    cost: 900,
    accentColor: '#eab308',
    image: 'heroes/iş adamı mencik.png',
    bio: 'Evrak çantasıyla kendini savunurken, her tur sonunda katlanarak büyüyen sermayesiyle rakipleri ezer.',
    chemistry: {
      title: 'Borsa Ağı',
      description: 'Haritadaki her Radar kulesi tur sonunda +$75 ekstra para kazandırır.'
    },
    basicAttack: {
      type: 'ranged_projectile',
      name: 'Evrak Çantası',
      damage: 16,
      damageText: '16',
      attackSpeed: 1.2,
      rangeLabel: 'Orta Menzil',
      description: 'Zombilere ağır evrak çantası fırlatarak 16 hasar verir (1.2s hız).'
    },
    ability: {
      kind: 'passive',
      name: 'Katlanan Sermaye',
      cooldown: 0,
      baseBonus: 50,
      stepPerRound: 25,
      formula: '50 + (tur - 1) * 25',
      description: 'Her tur sonunda sabit artan gelir sağlar: 1. Tur $50, sonraki her tur +$25 artar (50, 75, 100, 125...).'
    },
    stats: { damage: 52, speed: 66, utility: 99 }
  },
  {
    id: 'hero-komutan-sensel',
    name: 'Komutan Şensel',
    codename: 'ALPHA-05',
    role: 'Cephe Komutanı',
    roleTag: 'Asker Çağırma (Summoner)',
    cost: 750,
    accentColor: '#f59e0b',
    image: 'heroes/Komutan Şensel.png',
    bio: 'Kendi elini kirletmez; zombi yoluna ters yönde ilerleyen silahlı asker mangaları sevk eder.',
    chemistry: {
      title: 'Karargah Aurası',
      description: 'Kendi menzilindeki tüm dost askerlere +%15 hasar ve +%10 menzil kazandırır.'
    },
    basicAttack: {
      type: 'none',
      name: 'Düz Vuruş Yok',
      damage: 0,
      damageText: 'Yok',
      attackSpeed: 0,
      rangeLabel: 'Yok',
      description: 'Doğrudan düz vuruş yapmaz; gücünü düzenli olarak çağırdığı silahlı askerlerden alır.'
    },
    ability: {
      kind: 'passive',
      name: 'Ters Yürüyüş Mangası',
      cooldown: 20,
      summonCount: 2,
      summonDamage: 12,
      summonAttackSpeed: 0.5,
      summonLifetime: 8,
      diesOnContact: true,
      description: 'Her 20 sn\'de bir zombi yoluna ters yürüyen 2 silahlı asker yollar (12 hasar, 0.5s hız); zombiye çarpınca veya 8 sn sonra ölürler.'
    },
    stats: { damage: 78, speed: 88, utility: 86 }
  },
  {
    id: 'hero-kumarbaz-cekmen',
    name: 'Kumarbaz Çekmen',
    codename: 'JOKER-06',
    role: 'Kart Ustası',
    roleTag: 'Yelpaze Atış & Eco Sabotajı',
    cost: 800,
    accentColor: '#a855f7',
    image: 'heroes/kumarbaz çekmen.png',
    bio: 'Keskin kartlarıyla grupları tararken, acımasız blöfüyle rakibin ekonomisini yarı yarıya çökertir.',
    chemistry: {
      title: 'Jackpot Şansı',
      description: 'Piyade ve Pompalı atışlarında %15 ihtimalle 2.5× Jackpot hasar vurur ve +$5 para kazandırır.'
    },
    basicAttack: {
      type: 'ranged_spread',
      name: "3'lü Yelpaze Kart Atışı",
      damage: 9,
      projectiles: 3,
      damageText: '3×9',
      attackSpeed: 0.9,
      rangeLabel: 'Orta Menzil',
      description: 'Yelpaze şeklinde 3 keskin kart fırlatır; her kart 9 hasar verir (3×9 hasar, 0.9s hız).'
    },
    ability: {
      kind: 'active',
      name: 'Eco Sabotajı',
      cooldown: 90,
      duration: 25,
      enemyEcoReduction: 0.50,
      description: 'Rakibin Eco gelirini 25 sn boyunca %50 düşürür.'
    },
    stats: { damage: 82, speed: 80, utility: 90 }
  },
  {
    id: 'hero-mekanik-akif',
    name: 'Mekanik Akif',
    codename: 'MECH-07',
    role: 'Saha Mühendisi',
    roleTag: 'Otomatik Taret Kurulumu',
    cost: 750,
    accentColor: '#fb923c',
    image: 'heroes/Mekanik Akif.png',
    bio: 'İngiliz anahtarıyla zombileri döverken, yanına kurduğu seri ateşli otomatik taretlerle ateş hattı örer.',
    chemistry: {
      title: 'Ağır Mühimmat Modu',
      description: 'Haritadaki Havan Toplarının patlama alanı +%25 büyür.'
    },
    basicAttack: {
      type: 'ranged_projectile',
      name: 'İngiliz Anahtarı',
      damage: 20,
      damageText: '20',
      attackSpeed: 1.0,
      rangeLabel: 'Orta Menzil',
      description: 'Zombilere ağır ingiliz anahtarı fırlatarak 20 hasar verir (1.0s hız).'
    },
    ability: {
      kind: 'passive',
      name: 'Otomatik Taret',
      cooldown: 15,
      turretDuration: 30,
      turretDamage: 10,
      turretAttackSpeed: 0.45,
      description: 'Her 15 sn\'de bir yanına 30 sn duran otomatik taret diker (10 hasar, 0.45s hız).'
    },
    stats: { damage: 84, speed: 82, utility: 84 }
  },
  {
    id: 'hero-pasta-mirik',
    name: 'Pasta Mırık',
    codename: 'CHEF-08',
    role: 'Saha Şefi',
    roleTag: 'Yavaşlatma + % Zehir & Can Kontrolü',
    cost: 750,
    accentColor: '#ec4899',
    image: 'heroes/Pasta mırık.png',
    bio: 'Yola attığı ağır kremalı pastalarla zombileri hem yavaşlatır hem zehirler; kritik anlarda üs canını dengeler.',
    chemistry: {
      title: 'Zehirli Kremalı Havan',
      description: 'Havan Topu mermileri düştüğü yerde 2 sn süren zehirli pasta alanı bırakır.'
    },
    basicAttack: {
      type: 'ranged_ground_dot',
      name: 'Zehirli Pasta',
      damage: 8,
      damageText: '8 + %4/sn Zehir',
      attackSpeed: 1.6,
      rangeLabel: 'Orta Menzil',
      slowPercent: 35,
      poisonMaxHpPerSec: 0.04,
      poisonDuration: 4,
      description: 'Yola pasta atar: 8 hasar, %35 yavaşlatma ve 4 sn boyunca saniyede %4 maks can zehir (1.6s hız).'
    },
    ability: {
      kind: 'active',
      name: 'İkram veya Zehir',
      cooldown: 50,
      choice: true,
      healSelf: 5,
      damageEnemy: 5,
      enemyMinHpPercentForDamage: 0.50,
      description: 'Seçmeli olarak kendine +5 can VEYA rakibe -5 can verir (rakibin canı %50\'nin altındaysa rakibe kullanılamaz).'
    },
    stats: { damage: 70, speed: 55, utility: 95 }
  },
  {
    id: 'hero-teknoloji-uzmani-dodi',
    name: 'Teknoloji Uzmanı Dodi',
    codename: 'CYBER-09',
    role: 'Siber Kontrol',
    roleTag: 'Tutkal Yavaşlatma & 3.5× Hız/Yavaşlatma',
    cost: 800,
    accentColor: '#22c55e',
    image: 'heroes/teknoloji uzmanıdodi.png',
    bio: 'Beyaz tutkalıyla zombileri yere yapıştırır; aşırı yükleme modülüyle tek bir askeri canavara çevirir veya rakibi kilitler.',
    chemistry: {
      title: 'Sinyal Güçlendirici',
      description: 'Haritadaki Radar kulelerinin menzili +%30 artar.'
    },
    extraPassive: {
      title: 'Overclock (Hızlanma Pasifi)',
      description: 'Zombilere arka arkaya vurdukça kendi saldırı hızı kademeli olarak maksimum 3.0× seviyesine çıkar; ateş etmeyi bıraktığında birkaç saniyede normale döner.'
    },
    basicAttack: {
      type: 'ranged_slow',
      name: 'Beyaz Tutkal',
      damage: 12,
      damageText: '12 (%40 Yavaş)',
      attackSpeed: 1.1,
      rangeLabel: 'Orta Menzil',
      slowPercent: 40,
      slowDuration: 2,
      description: 'Beyaz tutkal fırlatarak 12 hasar verir ve hedefi 2 sn boyunca %40 yavaşlatır (1.1s hız).'
    },
    ability: {
      kind: 'active',
      name: 'Aşırı Yükleme / Kilit',
      cooldown: 60,
      choice: true,
      allyAttackSpeedMultiplier: 3.5,
      allyDuration: 10,
      enemySlowMultiplier: 3.5,
      enemyDuration: 8,
      description: 'Seçmeli olarak 1 dost askere 10 sn boyunca 3.5× (+%250) saldırı hızı VEYA 1 rakip askere 8 sn boyunca 3.5× saldırı hızı yavaşlatması uygular.'
    },
    stats: { damage: 62, speed: 70, utility: 98 }
  },
  {
    id: 'hero-yiyen-samet',
    name: 'Yiyen Samet',
    codename: 'JUGGER-10',
    role: 'Döner Kralı',
    roleTag: 'Yüksek Hasar & Döner Dükkanı Ekonomisi',
    cost: 850,
    accentColor: '#84cc16',
    image: 'heroes/Yiyen samet.png',
    bio: 'Sıcak dönerlerle zombileri devirirken, haritaya kurduğu Döner Dükkanı ile saniyede +50 altın basar.',
    chemistry: {
      title: 'Sıcak Döner Morali',
      description: 'Döner Dükkanı aktifken haritadaki tüm askerler +%20 saldırı hızı kazanır.'
    },
    basicAttack: {
      type: 'ranged_projectile',
      name: 'Döner Fırlatma',
      damage: 24,
      damageText: '24',
      attackSpeed: 1.05,
      rangeLabel: 'Orta Menzil',
      description: 'Zombilere sıcak döner fırlatarak 24 hasar verir (1.05s hız).'
    },
    ability: {
      kind: 'active',
      name: 'Döner Dükkanı',
      cooldown: 270,
      duration: 90,
      incomePerSecond: 50,
      targetType: 'map_point',
      description: 'Haritanın tıklanan yerine 90 sn duran Döner Dükkanı kurar, saniyede +50 para kazandırır.'
    },
    stats: { damage: 80, speed: 74, utility: 96 }
  },
  {
    id: 'hero-korucu-canikli',
    name: 'Korucu Canikli',
    codename: 'RANGER-11',
    role: 'Keskin Nişancı & Hava Desteği',
    roleTag: 'Zırh Delici Nişancı & Helikopter',
    cost: 850,
    accentColor: '#10b981',
    image: 'heroes/canikli.png',
    bio: 'Uzun menzilli zırh delici tüfeğiyle kamuflajlı ve kalkanlı zombileri avlar, kritik anlarda saldırı helikopteri çağırır.',
    chemistry: {
      title: 'Hava Gözcüsü',
      description: 'Saldırı Helikopteri havadayken haritadaki tüm dost askerler +%15 ekstra hasar kazanır.'
    },
    extraPassive: {
      title: 'Doğuştan Avcı',
      description: 'Korucu Canikli ve çağırdığı Saldırı Helikopteri doğuştan Kamuflaj Görür ve Zırh Delicidir (Kalkan kırar).'
    },
    basicAttack: {
      type: 'ranged_sniper',
      name: 'Korucu Keskin Tüfeği',
      damage: 54,
      damageText: '54 (Zırh Delici)',
      attackSpeed: 1.25,
      rangeLabel: 'Uzun Menzil',
      camoDetect: true,
      armorPierce: true,
      description: 'Uzun menzilden sarı/kırmızı izli mermiyle 54 zırh delici hasar vurur; Kamuflaj görür ve Kalkan kırar (1.25s hız).'
    },
    ability: {
      kind: 'active',
      name: 'Helikopter Desteği',
      cooldown: 120,
      duration: 10,
      description: '10 saniye boyunca cepheye saldırı helikopteri çağırır! Minigun ile zombileri seri şekilde tarar ve kalkanları parçalar.'
    },
    stats: { damage: 94, speed: 72, utility: 95 }
  },
  {
    id: 'hero-ustun-yasam-formu',
    name: 'Üstün Yaşam Formu',
    codename: 'APEX-12',
    role: 'Altın Revolver & Tuzakçı',
    roleTag: '8 Atış / +$120 & Elektrik Tuzağı',
    cost: 900,
    accentColor: '#eab308',
    image: 'heroes/ustun_yasam_formu.png',
    bio: 'Altın revolveriyle 8 hızlı atış yaptıktan sonra 2 saniye şarjör yeniler ve her döngüde +$120 kazandırır.',
    chemistry: {
      title: 'Altın Şarjör',
      description: 'Sahadayken tüm dost askerler +%8 saldırı hızı kazanır.'
    },
    extraPassive: {
      title: 'Altın Döngü (8 Atış → +$120)',
      description: '8 atış yaptıktan sonra 2 sn yeniden doldurma yapar ve döngü tamamlandığında oyuncuya +$120 maç parası verir.'
    },
    basicAttack: {
      type: 'ranged_revolver',
      name: 'Altın Revolver',
      damage: 26,
      damageText: '26 (8 Atış)',
      attackSpeed: 0.68,
      magSize: 8,
      reloadDuration: 2.0,
      reloadGoldBonus: 120,
      rangeLabel: 'Orta-Uzun Menzil',
      description: 'Altın revolverle 8 atış yapar, 2 sn yeniden doldurma sonunda +$120 kazandırır.'
    },
    ability: {
      kind: 'active',
      name: 'Elektrik Tuzağı',
      cooldown: 60,
      duration: 8,
      targetType: 'any_point',
      description: 'Haritada seçilen noktaya 8 sn aktif kalan Elektrik Tuzağı kurar; temas eden normal/özel zombileri anında yok eder, Bosslara ağır şok hasarı ve kısa sersemletme verir.'
    },
    stats: { damage: 88, speed: 84, utility: 98 }
  },
  {
    id: 'hero-ayibogan-firat',
    name: 'Ayıboğan Fırat',
    codename: 'VAL-13',
    role: '9x39 Yakın Baskın & Susturuculu AS Val',
    roleTag: 'Yakın Mesafe Çarpanı & Mermi Yağmuru',
    cost: 850,
    accentColor: '#10b981',
    image: 'heroes/ayibogan_firat.png',
    bio: 'Yakın mesafe baskınında durmayan 9x39 manyağı; entegre susturuculu AS Val ile menzile girenleri biçer.',
    chemistry: {
      title: '9x39 Delici Mühendislik',
      description: 'Sahadayken VSS ve Özel Harekat (VSD) kuleleri +%12 saldırı hızı kazanır.'
    },
    extraPassive: {
      title: 'Yakın Mesafe Çarpanı',
      description: 'Zombiler Ayıboğan Fırat\'a ne kadar yakınsa o kadar fazla hasar alır (uzak menzilde 1.0x, dibinde 2.5x hasar!).'
    },
    basicAttack: {
      type: 'ranged_asval',
      name: 'Entegre Susturuculu AS Val (9x39)',
      damage: 16,
      damageText: '16–40 (Mesafeye Göre)',
      attackSpeed: 0.34,
      rangeLabel: 'Orta Menzil (Yakında Dev Hasar)',
      description: '9x39 subsonic zırh delici mermilerle seri ateş eder; hedef yaklaştıkça hasar 2.5 katına kadar çıkar.'
    },
    ability: {
      kind: 'active',
      name: 'Mermi Yağmuru',
      cooldown: 100,
      duration: 6,
      totalMaxHpPercent: 0.70,
      description: 'Tepeden 6 saniye boyunca yoğun 9x39 mermi yağmuru başlatır ve haritadaki TÜM zombilere 6 saniye sonunda toplam %70 zırh delici hasar verir.'
    },
    stats: { damage: 92, speed: 94, utility: 88 }
  }
];
