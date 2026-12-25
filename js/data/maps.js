/**
 * DCTDS — 3 Özel Savaş Haritası Verisi (Askeri Cephe, Karlı Kış Cephesi, Şehir Otoyolu)
 * Her haritanın kendi tünel-üs yol koordinatları (waypoints), bot noktaları ve zemin kuralları.
 */
window.TDData = window.TDData || {};

(function () {
  function mirror(pts) {
    return pts.map((p) => ({ u: 1 - p.u, v: p.v }));
  }

  // 1. ASKERİ CEPHE (maps/mapsbattle_map.jpeg)
  const MILITARY_LEFT = [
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

  // 2. KARLI KIŞ CEPHESİ (maps/snow_map.jpeg)
  const SNOW_LEFT = [
    { u: 0.112, v: 0.145 },
    { u: 0.165, v: 0.242 },
    { u: 0.342, v: 0.242 },
    { u: 0.388, v: 0.275 },
    { u: 0.402, v: 0.330 },
    { u: 0.388, v: 0.385 },
    { u: 0.342, v: 0.418 },
    { u: 0.148, v: 0.418 },
    { u: 0.100, v: 0.450 },
    { u: 0.086, v: 0.508 },
    { u: 0.100, v: 0.568 },
    { u: 0.148, v: 0.600 },
    { u: 0.342, v: 0.600 },
    { u: 0.388, v: 0.635 },
    { u: 0.402, v: 0.695 },
    { u: 0.388, v: 0.755 },
    { u: 0.342, v: 0.788 },
    { u: 0.180, v: 0.788 },
    { u: 0.130, v: 0.835 },
    { u: 0.104, v: 0.895 }
  ];

  // 3. ŞEHİR OTOYOLU (maps/city_map.jpg) — 5 kıvrımlı otoyol
  const CITY_LEFT = [
    { u: 0.236, v: 0.085 },
    { u: 0.236, v: 0.188 },
    { u: 0.268, v: 0.228 },
    { u: 0.362, v: 0.228 },
    { u: 0.404, v: 0.258 },
    { u: 0.412, v: 0.294 },
    { u: 0.396, v: 0.332 },
    { u: 0.354, v: 0.344 },
    { u: 0.128, v: 0.344 },
    { u: 0.086, v: 0.372 },
    { u: 0.080, v: 0.404 },
    { u: 0.096, v: 0.438 },
    { u: 0.134, v: 0.454 },
    { u: 0.354, v: 0.454 },
    { u: 0.396, v: 0.476 },
    { u: 0.404, v: 0.508 },
    { u: 0.390, v: 0.538 },
    { u: 0.354, v: 0.554 },
    { u: 0.128, v: 0.554 },
    { u: 0.086, v: 0.584 },
    { u: 0.080, v: 0.616 },
    { u: 0.096, v: 0.650 },
    { u: 0.134, v: 0.666 },
    { u: 0.362, v: 0.666 },
    { u: 0.404, v: 0.694 },
    { u: 0.412, v: 0.734 },
    { u: 0.394, v: 0.768 },
    { u: 0.354, v: 0.782 },
    { u: 0.274, v: 0.782 },
    { u: 0.240, v: 0.816 },
    { u: 0.236, v: 0.888 }
  ];

  window.TDData.maps = [
    {
      id: 'military',
      name: 'Askeri Cephe',
      image: 'maps/mapsbattle_map.jpeg',
      roadClearance: 0.036,
      bounds: { minU: 0.018, maxU: 0.452, minV: 0.045, maxV: 0.955 },
      leftWaypoints: MILITARY_LEFT,
      rightWaypoints: mirror(MILITARY_LEFT),
      // Bina / sığınak çatı bölgeleri: SADECE Havan, Keskin Nişancı ve Korucu Canikli koyulabilir
      highGroundZones: [
        { minU: 0.430, maxU: 0.482, minV: 0.14, maxV: 0.34 },
        { minU: 0.430, maxU: 0.482, minV: 0.62, maxV: 0.84 },
        { minU: 0.015, maxU: 0.080, minV: 0.24, maxV: 0.38 }
      ],
      botSpots: [
        { u: 0.72, v: 0.31 }, { u: 0.66, v: 0.51 }, { u: 0.72, v: 0.71 },
        { u: 0.79, v: 0.31 }, { u: 0.74, v: 0.51 }, { u: 0.79, v: 0.71 },
        { u: 0.82, v: 0.51 }, { u: 0.65, v: 0.31 }, { u: 0.65, v: 0.71 },
        { u: 0.73, v: 0.14 }, { u: 0.68, v: 0.88 }, { u: 0.78, v: 0.88 }
      ],
      isTerrainValid: (r, g, b) => g > r + 4 && g > b + 16 && g > 65
    },
    {
      id: 'snow',
      name: 'Karlı Kış Cephesi',
      image: 'maps/snow_map.jpeg',
      roadClearance: 0.037,
      bounds: { minU: 0.020, maxU: 0.450, minV: 0.055, maxV: 0.94 },
      leftWaypoints: SNOW_LEFT,
      rightWaypoints: mirror(SNOW_LEFT),
      // Kış karakolu bina/kule çatıları
      highGroundZones: [
        { minU: 0.430, maxU: 0.482, minV: 0.16, maxV: 0.36 },
        { minU: 0.430, maxU: 0.482, minV: 0.60, maxV: 0.82 },
        { minU: 0.018, maxU: 0.085, minV: 0.25, maxV: 0.39 }
      ],
      botSpots: [
        { u: 0.73, v: 0.33 }, { u: 0.68, v: 0.51 }, { u: 0.73, v: 0.69 },
        { u: 0.80, v: 0.33 }, { u: 0.76, v: 0.51 }, { u: 0.80, v: 0.69 },
        { u: 0.83, v: 0.51 }, { u: 0.66, v: 0.33 }, { u: 0.66, v: 0.69 },
        { u: 0.72, v: 0.15 }, { u: 0.69, v: 0.87 }, { u: 0.78, v: 0.87 }
      ],
      // Beyaz kar ve açık buz alanları (koyu gri asfalt yol & beton duvar elenir)
      isTerrainValid: (r, g, b) => r > 165 && g > 180 && b > 190
    },
    {
      id: 'city',
      name: 'Şehir Otoyolu',
      image: 'maps/city_map.jpg',
      roadClearance: 0.030,
      bounds: { minU: 0.030, maxU: 0.455, minV: 0.09, maxV: 0.89 },
      leftWaypoints: CITY_LEFT,
      rightWaypoints: mirror(CITY_LEFT),
      // Şehir haritasındaki gökdelen / bina çatıları (sol kenar ve üst/alt bloklar)
      highGroundZones: [
        { minU: 0.012, maxU: 0.095, minV: 0.10, maxV: 0.31 },
        { minU: 0.012, maxU: 0.095, minV: 0.68, maxV: 0.88 },
        { minU: 0.432, maxU: 0.485, minV: 0.15, maxV: 0.40 },
        { minU: 0.432, maxU: 0.485, minV: 0.58, maxV: 0.83 }
      ],
      botSpots: [
        { u: 0.70, v: 0.28 }, { u: 0.76, v: 0.40 }, { u: 0.70, v: 0.50 },
        { u: 0.76, v: 0.61 }, { u: 0.70, v: 0.72 }, { u: 0.86, v: 0.22 },
        { u: 0.86, v: 0.78 }, { u: 0.65, v: 0.17 }, { u: 0.65, v: 0.82 },
        { u: 0.82, v: 0.40 }, { u: 0.82, v: 0.61 }, { u: 0.66, v: 0.28 }
      ],
      // Açık gri beton kaldırım/refüj (koyu otoyol asfaltı elenir)
      isTerrainValid: (r, g, b) => r > 112 && g > 112 && b > 100
    }
  ];
})();
