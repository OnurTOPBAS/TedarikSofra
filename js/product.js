/* Ürün detay sayfası: özellikler, açıklama, ücret, görseller, diğer tedarikçiler, teklif talebi */
(function () {
    'use strict';
    var U = TS.Util, S = TS.Store;
    var root = document.getElementById('productDetail');
    var p = S.find('products', U.param('id'));

    if (!p) {
        root.innerHTML = '<div class="alert alert-warning">Ürün bulunamadı. <a href="urunlerimiz.html">Tüm ürünlere dön</a></div>';
        return;
    }
    document.title = p.name + ' | TedarikSofra';
    var sup = S.find('suppliers', p.supplierId) || { name: '-', id: '', rating: 0, city: '', district: '', phone: '', email: '' };
    var cat = U.cat(p.category);
    var gallery = [p.image].concat((TS.CATEGORY_GALLERY[p.category] || []).filter(function (g) { return g !== p.image; })).slice(0, 4);
    var bc = document.getElementById('bcName'); if (bc) bc.textContent = p.name;
    var bcCat = document.getElementById('bcCat'); if (bcCat) { bcCat.textContent = cat.name; bcCat.href = 'urunlerimiz.html?k=' + p.category; }
    var h1 = document.getElementById('phTitle'); if (h1) h1.textContent = p.name;

    var others = S.all('products').filter(function (x) { return x.name === p.name; }).sort(function (a, b) { return a.price - b.price; });
    var cheapest = others[0] && others[0].id;

    var rows = others.map(function (o) {
        var s = S.find('suppliers', o.supplierId) || { name: '-', rating: 0, id: '' };
        return '<tr class="' + (o.id === cheapest ? 'best' : '') + '"><th scope="row"><a href="tedarikci.html?id=' + o.supplierId + '">' + U.esc(s.name) + '</a>' +
            (o.id === p.id ? ' <span class="badge bg-secondary">Bu ilan</span>' : '') + (o.id === cheapest ? ' <span class="badge bg-success">En uygun</span>' : '') + '</th>' +
            '<td>' + U.money(o.price) + ' / ' + U.esc(o.unit) + '</td><td>' + U.esc(o.minOrder) + '</td><td>' + o.deliveryDays + ' gün</td><td>' + U.stars(s.rating) + '</td>' +
            '<td><a class="btn btn-sm btn-outline-primary" href="urun.html?id=' + o.id + '">İncele</a></td></tr>';
    }).join('');

    var related = S.all('products').filter(function (x) { return x.category === p.category && x.name !== p.name; });
    var seen = {}; related = related.filter(function (x) { if (seen[x.name]) return false; seen[x.name] = 1; return true; }).slice(0, 3);

    root.innerHTML =
        '<div class="row g-5">' +
        '<div class="col-lg-6"><div class="gallery-main mb-3"><img id="mainImg" src="' + U.esc(gallery[0]) + '" alt="' + U.esc(p.name) + ' ana görsel"></div>' +
        '<div class="row g-2 gallery-thumbs">' + gallery.map(function (g, i) {
            return '<div class="col-3"><button type="button" class="w-100' + (i === 0 ? ' active' : '') + '" data-img="' + U.esc(g) + '" aria-label="Görsel ' + (i + 1) + '"><img src="' + U.esc(g) + '" alt=""></button></div>';
        }).join('') + '</div></div>' +
        '<div class="col-lg-6"><span class="badge bg-primary mb-2">' + U.esc(cat.name) + '</span>' +
        '<h2 class="display-6 mb-2">' + U.esc(p.name) + '</h2>' +
        '<p class="mb-3"><i class="fa fa-store text-primary me-2" aria-hidden="true"></i><a href="tedarikci.html?id=' + sup.id + '">' + U.esc(sup.name) + '</a> &middot; ' + U.stars(sup.rating) + '</p>' +
        '<div class="price-big mb-1">' + U.money(p.price) + ' <small class="fs-6 text-muted">/ ' + U.esc(p.unit) + '</small></div>' +
        '<p class="small text-muted mb-4">Fiyatlar KDV hariç, güncel liste fiyatıdır; miktara göre değişebilir.</p>' +
        '<div class="row g-3 mb-4">' +
        '<div class="col-6"><div class="contact-card py-3"><i class="fa fa-truck text-primary me-2" aria-hidden="true"></i><strong>' + p.deliveryDays + ' gün</strong><div class="small text-muted">Teslim süresi</div></div></div>' +
        '<div class="col-6"><div class="contact-card py-3"><i class="fa fa-box text-primary me-2" aria-hidden="true"></i><strong>' + U.esc(p.minOrder) + '</strong><div class="small text-muted">Asgari sipariş</div></div></div>' +
        '<div class="col-6"><div class="contact-card py-3"><i class="fa fa-map-marker-alt text-primary me-2" aria-hidden="true"></i><strong>' + U.esc(p.origin) + '</strong><div class="small text-muted">Menşei</div></div></div>' +
        '<div class="col-6"><div class="contact-card py-3"><i class="fa fa-city text-primary me-2" aria-hidden="true"></i><strong>' + U.esc(sup.city) + '</strong><div class="small text-muted">Tedarikçi şehri</div></div></div></div>' +
        '<button type="button" class="btn btn-primary py-3 px-5 me-2 mb-2" data-bs-toggle="modal" data-bs-target="#quoteModal"><i class="fa fa-paper-plane me-2" aria-hidden="true"></i>Teklif İste</button>' +
        '<a class="btn btn-outline-primary py-3 px-4 mb-2" href="urun-ara.html?q=' + encodeURIComponent(p.name) + '"><i class="fa fa-balance-scale me-2" aria-hidden="true"></i>Karşılaştır</a></div></div>' +

        '<div class="row mt-5"><div class="col-12">' +
        '<ul class="nav nav-tabs" role="tablist"><li class="nav-item" role="presentation"><button class="nav-link active" data-bs-toggle="tab" data-bs-target="#tabDesc" type="button" role="tab" aria-selected="true">Açıklama</button></li>' +
        '<li class="nav-item" role="presentation"><button class="nav-link" data-bs-toggle="tab" data-bs-target="#tabFeat" type="button" role="tab" aria-selected="false">Özellikler</button></li>' +
        '<li class="nav-item" role="presentation"><button class="nav-link" data-bs-toggle="tab" data-bs-target="#tabSup" type="button" role="tab" aria-selected="false">Tedarikçi</button></li></ul>' +
        '<div class="tab-content border border-top-0 p-4">' +
        '<div class="tab-pane fade show active" id="tabDesc" role="tabpanel"><p class="mb-0">' + U.esc(p.description) + '</p></div>' +
        '<div class="tab-pane fade" id="tabFeat" role="tabpanel"><ul class="list-unstyled mb-0">' + (p.features || []).map(function (f) { return '<li class="mb-2"><i class="fa fa-check-circle text-secondary me-2" aria-hidden="true"></i>' + U.esc(f) + '</li>'; }).join('') +
        '<li class="mb-2"><i class="fa fa-check-circle text-secondary me-2" aria-hidden="true"></i>Menşei: ' + U.esc(p.origin) + '</li></ul></div>' +
        '<div class="tab-pane fade" id="tabSup" role="tabpanel"><p><strong>' + U.esc(sup.name) + '</strong> &middot; ' + U.esc(sup.district) + ', ' + U.esc(sup.city) + '</p>' +
        '<p class="mb-1"><i class="fa fa-phone-alt text-primary me-2" aria-hidden="true"></i>' + U.esc(sup.phone) + '</p><p><i class="fa fa-envelope text-primary me-2" aria-hidden="true"></i>' + U.esc(sup.email) + '</p>' +
        '<a href="tedarikci.html?id=' + sup.id + '" class="btn btn-sm btn-outline-primary">Tedarikçi profili</a></div>' +
        '</div></div></div>' +

        '<div class="mt-5"><h3 class="h4 mb-3">Bu ürünü sunan tedarikçiler</h3><div class="table-responsive"><table class="table compare-table align-middle">' +
        '<caption class="visually-hidden">' + U.esc(p.name) + ' için tedarikçi karşılaştırması</caption>' +
        '<thead><tr><th scope="col">Tedarikçi</th><th scope="col">Fiyat</th><th scope="col">Min. sipariş</th><th scope="col">Teslim</th><th scope="col">Puan</th><th scope="col"><span class="visually-hidden">İşlem</span></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
        (related.length ? '<div class="mt-5"><h3 class="h4 mb-4">Aynı kategoriden diğer ürünler</h3><div class="row g-4">' + related.map(function (r) { return TS.Cards.product(r); }).join('') + '</div></div>' : '');

    root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-img]'); if (!b) return;
        document.getElementById('mainImg').src = b.getAttribute('data-img');
        root.querySelectorAll('.gallery-thumbs button').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
    });

    // Teklif talebi: sunucu yok; talep yönetim paneli "Mesajlar" bölümüne düşer
    var form = document.getElementById('quoteForm');
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
        S.upsert('messages', {
            id: S.nextId('m'), date: new Date().toISOString(), name: form.qName.value.trim(), email: form.qEmail.value.trim(),
            type: 'Teklif Talebi', subject: p.name + ' - ' + sup.name,
            body: 'Miktar: ' + form.qQty.value.trim() + '\n' + form.qNote.value.trim(), read: false
        });
        form.reset(); form.classList.remove('was-validated');
        bootstrap.Modal.getInstance(document.getElementById('quoteModal')).hide();
        var ok = document.getElementById('quoteOk'); ok.classList.remove('d-none'); ok.focus();
    });
})();
