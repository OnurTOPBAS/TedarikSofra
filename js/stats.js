/* Rakamlarla TedarikSofra: Chart.js grafikleri (kategori, şehir, fiyat trendi, teslim süresi, puan) */
(function () {
    'use strict';
    var U = TS.Util, S = TS.Store;
    var suppliers = S.all('suppliers'), products = S.all('products');

    var C = { primary: '#00B98E', green: '#FF6922', gold: '#C47F00', brown: '#0E2E50', olive: '#5B8DEF', ink: '#0E2E50', grid: 'rgba(0,0,0,.08)' };
    var PALETTE = [C.primary, C.green, C.gold, C.brown, C.olive, '#9B5DE5'];
    Chart.defaults.font.family = "Inter, system-ui, sans-serif";
    Chart.defaults.color = '#3a4656';

    // KPI sayaçları
    var cities = {}; suppliers.forEach(function (s) { cities[s.city] = 1; });
    var uniqueNames = {}; products.forEach(function (p) { uniqueNames[p.name] = 1; });
    var avgRating = suppliers.reduce(function (a, s) { return a + s.rating; }, 0) / (suppliers.length || 1);
    var kpis = { kSup: suppliers.length, kProd: Object.keys(uniqueNames).length, kCity: Object.keys(cities).length, kRate: avgRating };
    Object.keys(kpis).forEach(function (id) { var el = document.getElementById(id); if (el) el.setAttribute('data-count', kpis[id].toFixed(id === 'kRate' ? 1 : 0)); });

    function mk(id, cfg) { var el = document.getElementById(id); if (el) return new Chart(el, cfg); }
    function table(id, labels, values, fmt) {   // grafik için erişilebilir veri tablosu
        var el = document.getElementById(id); if (!el) return;
        el.innerHTML = '<thead><tr><th scope="col">Etiket</th><th scope="col">Değer</th></tr></thead><tbody>' + labels.map(function (l, i) { return '<tr><th scope="row">' + U.esc(l) + '</th><td>' + (fmt ? fmt(values[i]) : values[i]) + '</td></tr>'; }).join('') + '</tbody>';
    }

    // 1) Kategori dağılımı (halka)
    var catCount = TS.CATEGORIES.map(function (c) { return products.filter(function (p) { return p.category === c.slug; }).length; });
    var catLabels = TS.CATEGORIES.map(function (c) { return c.name; });
    mk('chCategory', { type: 'doughnut', data: { labels: catLabels, datasets: [{ data: catCount, backgroundColor: PALETTE, borderWidth: 2 }] },
        options: { maintainAspectRatio: false, cutout: '58%', plugins: { legend: { position: 'bottom' } } } });
    table('tbCategory', catLabels, catCount);

    // 2) Şehre göre tedarikçi sayısı (çubuk)
    var cityMap = {}; suppliers.forEach(function (s) { cityMap[s.city] = (cityMap[s.city] || 0) + 1; });
    var cityLabels = Object.keys(cityMap).sort(function (a, b) { return cityMap[b] - cityMap[a]; });
    var cityVals = cityLabels.map(function (k) { return cityMap[k]; });
    mk('chCity', { type: 'bar', data: { labels: cityLabels, datasets: [{ label: 'Tedarikçi sayısı', data: cityVals, backgroundColor: C.green, borderRadius: 6 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: C.grid } }, x: { grid: { display: false } } } } });
    table('tbCity', cityLabels, cityVals);

    // 3) Aylık fiyat endeksi (çizgi) - örnek seri, Ocak 2026 = 100
    var months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    var series = {
        'Sebze & Meyve': [100, 104, 99, 92, 88, 84, 82, 85, 91, 98, 106, 112],
        'Et & Şarküteri': [100, 102, 105, 107, 109, 111, 114, 116, 118, 121, 124, 127],
        'Süt & Peynir': [100, 101, 103, 104, 106, 107, 109, 110, 112, 113, 115, 117],
        'Kuru Gıda & Baharat': [100, 101, 101, 103, 104, 106, 107, 108, 110, 111, 112, 113]
    };
    mk('chTrend', { type: 'line', data: { labels: months, datasets: Object.keys(series).map(function (k, i) {
            return { label: k, data: series[k], borderColor: PALETTE[i], backgroundColor: PALETTE[i], tension: .35, pointRadius: 3, borderWidth: 3 };
        }) }, options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'bottom' } }, scales: { y: { grid: { color: C.grid }, title: { display: true, text: 'Fiyat endeksi (Ocak = 100)' } }, x: { grid: { display: false } } } } });
    var tr = document.getElementById('tbTrend');
    if (tr) tr.innerHTML = '<thead><tr><th scope="col">Kategori</th>' + months.map(function (m) { return '<th scope="col">' + m + '</th>'; }).join('') + '</tr></thead><tbody>' +
        Object.keys(series).map(function (k) { return '<tr><th scope="row">' + k + '</th>' + series[k].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';

    // 4) Kategoriye göre ortalama teslim süresi (yatay çubuk)
    var del = TS.CATEGORIES.map(function (c) {
        var l = products.filter(function (p) { return p.category === c.slug; });
        return l.length ? +(l.reduce(function (a, p) { return a + p.deliveryDays; }, 0) / l.length).toFixed(1) : 0;
    });
    mk('chDelivery', { type: 'bar', data: { labels: catLabels, datasets: [{ label: 'Ortalama teslim süresi (gün)', data: del, backgroundColor: [C.primary, C.green, C.gold, C.brown], borderRadius: 6 }] },
        options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, grid: { color: C.grid } }, y: { grid: { display: false } } } } });
    table('tbDelivery', catLabels, del, function (v) { return v + ' gün'; });

    // 5) Tedarikçi puan dağılımı (pasta)
    var bands = { '4.8 – 5.0': 0, '4.5 – 4.7': 0, '4.0 – 4.4': 0, '4.0 altı': 0 };
    suppliers.forEach(function (s) {
        if (s.rating >= 4.8) bands['4.8 – 5.0']++; else if (s.rating >= 4.5) bands['4.5 – 4.7']++; else if (s.rating >= 4.0) bands['4.0 – 4.4']++; else bands['4.0 altı']++;
    });
    mk('chRating', { type: 'pie', data: { labels: Object.keys(bands), datasets: [{ data: Object.keys(bands).map(function (k) { return bands[k]; }), backgroundColor: [C.green, C.olive, C.gold, C.primary], borderWidth: 2 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } } });
    table('tbRating', Object.keys(bands), Object.keys(bands).map(function (k) { return bands[k]; }));

    // 6) Aylık teklif talebi sayısı (alan grafiği) - örnek seri
    var req = [120, 135, 150, 148, 170, 190, 210, 205, 230, 260, 295, 340];
    mk('chRequests', { type: 'line', data: { labels: months, datasets: [{ label: 'Teklif talebi', data: req, fill: true, borderColor: C.primary, backgroundColor: 'rgba(0,185,142,.15)', tension: .35, pointRadius: 3, borderWidth: 3 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: C.grid } }, x: { grid: { display: false } } } } });
    table('tbRequests', months, req);

    // Sayaçları göster
    var band = document.getElementById('statsHero'); var done = false;
    function check() { if (!done && band && band.getBoundingClientRect().top < window.innerHeight) { done = true; TS.runCounters(band); } }
    window.addEventListener('scroll', check); check();
})();
