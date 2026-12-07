/* Ürün arama ve tedarikçi fiyat karşılaştırma */
(function () {
    'use strict';
    var U = TS.Util, S = TS.Store;

    var qIn = document.getElementById('sQ'), cIn = document.getElementById('sCat'), sortIn = document.getElementById('sSort');
    var out = document.getElementById('searchResults'), info = document.getElementById('searchInfo');

    // Arama önerileri
    var names = {};
    S.all('products').forEach(function (p) { names[p.name] = 1; });
    document.getElementById('productNames').innerHTML = Object.keys(names).sort().map(function (n) { return '<option value="' + U.esc(n) + '">'; }).join('');
    cIn.innerHTML = '<option value="">Tüm kategoriler</option>' + TS.CATEGORIES.map(function (c) { return '<option value="' + c.slug + '">' + c.name + '</option>'; }).join('');
    qIn.value = U.param('q') || '';
    cIn.value = U.param('c') || '';

    function groups() {
        var q = qIn.value.trim().toLocaleLowerCase('tr'), c = cIn.value, map = {};
        S.all('products').forEach(function (p) {
            if (c && p.category !== c) return;
            if (q && p.name.toLocaleLowerCase('tr').indexOf(q) === -1) return;
            (map[p.name] = map[p.name] || []).push(p);
        });
        return map;
    }
    function sorter(key) {
        return function (a, b) {
            if (key === 'delivery') return a.deliveryDays - b.deliveryDays || a.price - b.price;
            if (key === 'rating') return (S.find('suppliers', b.supplierId) || { rating: 0 }).rating - (S.find('suppliers', a.supplierId) || { rating: 0 }).rating;
            return a.price - b.price;
        };
    }

    function render() {
        var map = groups(), keys = Object.keys(map).sort(function (a, b) { return a.localeCompare(b, 'tr'); });
        var offerCount = 0; keys.forEach(function (k) { offerCount += map[k].length; });
        info.textContent = keys.length ? keys.length + ' ürün, ' + offerCount + ' teklif bulundu.' : 'Sonuç bulunamadı.';
        if (!keys.length) { out.innerHTML = '<div class="alert alert-warning">Aramanızla eşleşen ürün yok. Farklı bir kelime veya kategori deneyin.</div>'; return; }

        out.innerHTML = keys.map(function (k) {
            var offers = map[k].slice().sort(sorter(sortIn.value));
            var minPrice = Math.min.apply(null, offers.map(function (o) { return o.price; }));
            var minDel = Math.min.apply(null, offers.map(function (o) { return o.deliveryDays; }));
            var first = offers[0], cat = U.cat(first.category);
            var rows = offers.map(function (o) {
                var s = S.find('suppliers', o.supplierId) || { name: '-', rating: 0 };
                var badges = (o.price === minPrice ? ' <span class="badge bg-success">En ucuz</span>' : '') + (o.deliveryDays === minDel ? ' <span class="badge bg-info text-dark">En hızlı</span>' : '');
                return '<tr class="' + (o.price === minPrice ? 'best' : '') + '"><th scope="row"><a href="tedarikci.html?id=' + o.supplierId + '">' + U.esc(s.name) + '</a>' + badges + '<div class="small text-muted">' + U.esc(s.city || '') + '</div></th>' +
                    '<td class="text-nowrap">' + U.money(o.price) + ' / ' + U.esc(o.unit) + '</td><td>' + U.esc(o.minOrder) + '</td><td>' + o.deliveryDays + ' gün</td><td>' + U.stars(s.rating) + '</td>' +
                    '<td class="text-end"><a class="btn btn-sm btn-outline-primary" href="urun.html?id=' + o.id + '">Detay</a></td></tr>';
            }).join('');
            return '<section class="chart-card mb-4 wow fadeInUp" data-wow-delay="0.05s"><div class="d-flex flex-wrap align-items-center justify-content-between mb-3">' +
                '<div class="d-flex align-items-center"><img src="' + U.esc(first.image) + '" alt="" width="72" height="54" class="rounded me-3" style="object-fit:cover">' +
                '<div><h3 class="h5 mb-0">' + U.esc(k) + '</h3><span class="badge bg-primary">' + U.esc(cat.name) + '</span> <span class="small text-muted">' + offers.length + ' tedarikçi</span></div></div>' +
                '</div>' +
                '<div class="table-responsive"><table class="table compare-table align-middle mb-0"><caption class="visually-hidden">' + U.esc(k) + ' tedarikçi karşılaştırması</caption>' +
                '<thead><tr><th scope="col">Tedarikçi</th><th scope="col">Fiyat</th><th scope="col">Min. sipariş</th><th scope="col">Teslim</th><th scope="col">Puan</th><th scope="col"><span class="visually-hidden">İşlem</span></th></tr></thead><tbody>' + rows + '</tbody></table></div></section>';
        }).join('');
    }

    document.getElementById('searchForm').addEventListener('submit', function (e) { e.preventDefault(); render(); });
    [cIn, sortIn].forEach(function (el) { el.addEventListener('change', render); });
    qIn.addEventListener('input', render);
    render();
})();
