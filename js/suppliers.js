/* Tedarikçi rehberi (liste + filtre) ve tedarikçi detay sayfası */
(function () {
    'use strict';
    var U = TS.Util, S = TS.Store;

    // ---- Liste sayfası ----
    var grid = document.getElementById('supplierGrid');
    if (grid) {
        var q = document.getElementById('supQ'), city = document.getElementById('supCity'), cat = document.getElementById('supCat'), sort = document.getElementById('supSort'), info = document.getElementById('supInfo');
        var cities = {}; S.all('suppliers').forEach(function (s) { cities[s.city] = 1; });
        city.innerHTML = '<option value="">Tüm şehirler</option>' + Object.keys(cities).sort(function (a, b) { return a.localeCompare(b, 'tr'); }).map(function (c) { return '<option>' + U.esc(c) + '</option>'; }).join('');
        cat.innerHTML = '<option value="">Tüm kategoriler</option>' + TS.CATEGORIES.map(function (c) { return '<option value="' + c.slug + '">' + c.name + '</option>'; }).join('');
        if (U.param('c')) cat.value = U.param('c');
        var render = function () {
            var t = q.value.trim().toLocaleLowerCase('tr');
            var list = S.all('suppliers').filter(function (s) {
                return (!t || s.name.toLocaleLowerCase('tr').indexOf(t) > -1) && (!city.value || s.city === city.value) && (!cat.value || s.categories.indexOf(cat.value) > -1);
            });
            list.sort(function (a, b) {
                if (sort.value === 'name') return a.name.localeCompare(b.name, 'tr');
                if (sort.value === 'since') return a.since - b.since;
                return b.rating - a.rating;
            });
            info.textContent = list.length + ' tedarikçi listeleniyor';
            grid.innerHTML = list.length ? list.map(function (s) { return TS.Cards.supplier(s); }).join('') : '<div class="col-12"><div class="alert alert-warning">Filtrelere uygun tedarikçi bulunamadı.</div></div>';
        };
        [q, city, cat, sort].forEach(function (el) { el.addEventListener(el === q ? 'input' : 'change', render); });
        render();
    }

    // ---- Detay sayfası ----
    var root = document.getElementById('supplierDetail');
    if (root) {
        var s = S.find('suppliers', U.param('id'));
        if (!s) { root.innerHTML = '<div class="alert alert-warning">Tedarikçi bulunamadı. <a href="tedarikciler.html">Listeye dön</a></div>'; return; }
        document.title = s.name + ' | TedarikSofra';
        var h = document.getElementById('phTitle'); if (h) h.textContent = s.name;
        var bc = document.getElementById('bcName'); if (bc) bc.textContent = s.name;
        var prods = S.all('products').filter(function (p) { return p.supplierId === s.id; });
        var avg = prods.length ? prods.reduce(function (a, p) { return a + p.deliveryDays; }, 0) / prods.length : 0;
        root.innerHTML = '<div class="row g-5"><div class="col-lg-4"><div class="contact-card">' +
            '<div class="d-flex align-items-center mb-3"><div class="supplier-logo me-3" aria-hidden="true">' + U.esc(U.initials(s.name)) + '</div><div><h2 class="h4 mb-1">' + U.esc(s.name) + '</h2>' + U.stars(s.rating) + '</div></div>' +
            '<ul class="list-unstyled mb-3">' +
            '<li class="mb-2"><i class="fa fa-map-marker-alt text-primary me-2" aria-hidden="true"></i>' + U.esc(s.district) + ', ' + U.esc(s.city) + '</li>' +
            '<li class="mb-2"><i class="fa fa-phone-alt text-primary me-2" aria-hidden="true"></i><a href="tel:' + U.esc(s.phone.replace(/\s/g, '')) + '">' + U.esc(s.phone) + '</a></li>' +
            '<li class="mb-2"><i class="fa fa-envelope text-primary me-2" aria-hidden="true"></i><a href="mailto:' + U.esc(s.email) + '">' + U.esc(s.email) + '</a></li>' +
            '<li class="mb-2"><i class="fa fa-calendar-check text-primary me-2" aria-hidden="true"></i>' + s.since + ' yılından beri faaliyette</li>' +
            '<li class="mb-2"><i class="fa fa-certificate text-primary me-2" aria-hidden="true"></i>' + U.esc(s.certs) + '</li>' +
            '<li><i class="fa fa-truck text-primary me-2" aria-hidden="true"></i>Teslimat: ' + U.esc(s.delivery) + '</li></ul>' +
            '<div class="mb-3">' + s.categories.map(function (c) { return '<span class="badge bg-secondary me-1">' + U.esc(U.cat(c).name) + '</span>'; }).join('') + '</div>' +
            '<a class="btn btn-primary w-100" href="mailto:' + U.esc(s.email) + '?subject=' + encodeURIComponent('Teklif talebi - TedarikSofra') + '"><i class="fa fa-paper-plane me-2" aria-hidden="true"></i>E-posta ile teklif iste</a></div></div>' +
            '<div class="col-lg-8"><h3 class="h4 mb-3">Hakkında</h3><p class="mb-4">' + U.esc(s.desc) + '</p>' +
            '<div class="row g-3 mb-4"><div class="col-sm-4"><div class="contact-card py-3 text-center"><div class="price-big">' + prods.length + '</div><div class="small text-muted">Listelenen ürün</div></div></div>' +
            '<div class="col-sm-4"><div class="contact-card py-3 text-center"><div class="price-big">' + (avg ? avg.toFixed(1) : '-') + '</div><div class="small text-muted">Ort. teslim (gün)</div></div></div>' +
            '<div class="col-sm-4"><div class="contact-card py-3 text-center"><div class="price-big">' + s.rating.toFixed(1) + '</div><div class="small text-muted">Puan / 5</div></div></div></div>' +
            '<h3 class="h4 mb-3">Ürünleri</h3><div class="row g-4">' + (prods.length ? prods.map(function (p) { return TS.Cards.product(p).replace('col-lg-4', 'col-lg-6'); }).join('') : '<div class="col-12"><div class="alert alert-info">Bu tedarikçiye ait ürün henüz eklenmedi.</div></div>') + '</div></div></div>';
    }
})();
