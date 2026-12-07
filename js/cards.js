/* Ortak kart bileşenleri (ürün, tedarikçi, duyuru) ve duyuru modalı */
(function () {
    'use strict';
    var U = TS.Util, S = TS.Store;

    function trunc(s, n) { s = s || ''; return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }

    var Cards = {
        product: function (p, base) {
            base = base || '';
            var sup = S.find('suppliers', p.supplierId);
            var cat = U.cat(p.category);
            var href = base + 'urun.html?id=' + encodeURIComponent(p.id);
            return '<div class="col-lg-4 col-md-6"><article class="item-card wow fadeInUp" data-wow-delay="0.1s">' +
                '<a href="' + href + '" class="item-img d-block" tabindex="-1" aria-hidden="true"><img src="' + base + U.esc(p.image) + '" alt="" loading="lazy">' +
                '<span class="tag">' + U.esc(cat.name) + '</span><span class="price-tag">' + U.money(p.price) + ' / ' + U.esc(p.unit) + '</span></a>' +
                '<div class="item-body"><h3 class="h5 mb-2"><a href="' + href + '" class="text-dark text-decoration-none stretched-link-off">' + U.esc(p.name) + '</a></h3>' +
                '<p class="small text-muted mb-2"><i class="fa fa-store text-primary me-1" aria-hidden="true"></i>' + (sup ? U.esc(sup.name) : '-') + '</p>' +
                '<p class="mb-0 small">' + U.esc(trunc(p.description, 95)) + '</p></div>' +
                '<div class="item-foot d-flex"><div class="flex-fill text-center py-2 small"><i class="fa fa-truck text-primary me-1" aria-hidden="true"></i>' + p.deliveryDays + ' gün</div>' +
                '<div class="flex-fill text-center py-2 small"><i class="fa fa-box text-primary me-1" aria-hidden="true"></i>' + U.esc(p.minOrder) + '</div>' +
                '<div class="flex-fill text-center py-2 small"><i class="fa fa-map-marker-alt text-primary me-1" aria-hidden="true"></i>' + U.esc(p.origin) + '</div></div>' +
                '</article></div>';
        },
        supplier: function (s, base) {
            base = base || '';
            var n = S.all('products').filter(function (p) { return p.supplierId === s.id; }).length;
            var cats = s.categories.map(function (c) { return '<span class="badge bg-secondary me-1">' + U.esc(U.cat(c).name) + '</span>'; }).join('');
            return '<div class="col-lg-6"><article class="item-card wow fadeInUp" data-wow-delay="0.1s"><div class="item-body">' +
                '<div class="d-flex align-items-center mb-3"><div class="supplier-logo me-3" aria-hidden="true">' + U.esc(U.initials(s.name)) + '</div>' +
                '<div><h3 class="h5 mb-1"><a href="' + base + 'tedarikci.html?id=' + encodeURIComponent(s.id) + '" class="text-dark text-decoration-none">' + U.esc(s.name) + '</a></h3>' +
                '<div class="small text-muted"><i class="fa fa-map-marker-alt text-primary me-1" aria-hidden="true"></i>' + U.esc(s.district) + ', ' + U.esc(s.city) + '</div>' + U.stars(s.rating) + '</div></div>' +
                '<p class="small mb-3">' + U.esc(trunc(s.desc, 130)) + '</p><div class="mb-2">' + cats + '</div></div>' +
                '<div class="item-foot d-flex"><div class="flex-fill text-center py-2 small"><i class="fa fa-box-open text-primary me-1" aria-hidden="true"></i>' + n + ' ürün</div>' +
                '<div class="flex-fill text-center py-2 small"><i class="fa fa-truck text-primary me-1" aria-hidden="true"></i>' + U.esc(s.delivery) + '</div>' +
                '<div class="flex-fill text-center py-2"><a class="small fw-semibold" href="' + base + 'tedarikci.html?id=' + encodeURIComponent(s.id) + '">Profil <span class="visually-hidden">: ' + U.esc(s.name) + '</span></a></div></div>' +
                '</article></div>';
        }
    };

    /* ---------- Duyurular ---------- */
    var News = {
        typeClass: function (t) { return t === 'Kampanya' ? 'kampanya' : (t === 'Fırsat' ? 'firsat' : 'duyuru'); },
        card: function (a, col) {
            return '<div class="' + (col || 'col-md-6 col-lg-4') + ' wow fadeInUp" data-wow-delay="0.1s">' +
                '<button type="button" class="news-card ' + News.typeClass(a.type) + ' p-4 d-block" data-news="' + U.esc(a.id) + '" aria-haspopup="dialog">' +
                '<span class="badge bg-primary mb-2">' + U.esc(a.type) + '</span>' +
                '<span class="date d-block mb-2"><i class="far fa-calendar-alt me-1" aria-hidden="true"></i>' + U.date(a.date) + '</span>' +
                '<span class="h5 d-block mb-2 text-dark" style="font-family:Inter,sans-serif">' + U.esc(a.title) + '</span>' +
                '<span class="d-block small text-muted mb-3">' + U.esc(a.summary || trunc(a.content, 110)) + '</span>' +
                '<span class="small fw-semibold text-primary">Ayrıntıları gör <i class="fa fa-arrow-right ms-1" aria-hidden="true"></i>' +
                (a.attachments && a.attachments.length ? ' <i class="fa fa-paperclip ms-2" aria-hidden="true"></i> ' + a.attachments.length : '') + '</span>' +
                '</button></div>';
        },
        ensureModal: function () {
            if (document.getElementById('newsModal')) return;
            var d = document.createElement('div');
            d.innerHTML = '<div class="modal fade" id="newsModal" tabindex="-1" aria-labelledby="newsModalTitle" aria-hidden="true">' +
                '<div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable"><div class="modal-content">' +
                '<div class="modal-header"><div><span class="badge bg-primary mb-1" id="newsModalType"></span><h2 class="modal-title h4" id="newsModalTitle"></h2>' +
                '<small class="text-muted" id="newsModalDate"></small></div><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Kapat"></button></div>' +
                '<div class="modal-body"><div id="newsModalBody"></div><div id="newsModalFiles" class="mt-4"></div></div>' +
                '<div class="modal-footer"><button type="button" class="btn btn-outline-primary" data-bs-dismiss="modal">Kapat</button></div></div></div></div>';
            document.body.appendChild(d.firstChild);
        },
        fileUrl: function (u) {
            if (!u || /^(data:|https?:|\/)/.test(u)) return u;
            return (document.body.getAttribute('data-base') || '') + u;
        },
        open: function (id) {
            var a = S.find('announcements', id);
            if (!a) return;
            News.ensureModal();
            document.getElementById('newsModalTitle').textContent = a.title;
            document.getElementById('newsModalType').textContent = a.type;
            document.getElementById('newsModalDate').textContent = U.date(a.date);
            document.getElementById('newsModalBody').innerHTML = String(a.content || '').split(/\n+/).map(function (p) { return '<p>' + U.esc(p) + '</p>'; }).join('');
            var files = (a.attachments || []).map(function (f) {
                var icon = '<i class="fa ' + U.fileIcon(f.kind) + '" aria-hidden="true"></i>';
                if (f.kind === 'image' && f.url) {
                    return '<div class="mb-3"><img src="' + U.esc(News.fileUrl(f.url)) + '" alt="' + U.esc(f.name) + '" class="img-fluid rounded" style="max-height:320px"></div>';
                }
                if (f.url) {
                    return '<a class="attach-chip" href="' + U.esc(News.fileUrl(f.url)) + '" download="' + U.esc(f.name) + '">' + icon + ' ' + U.esc(f.name) + '</a>';
                }
                return '<span class="attach-chip" title="Dosya içeriği bu demoda saklanmadı">' + icon + ' ' + U.esc(f.name) + '</span>';
            }).join('');
            document.getElementById('newsModalFiles').innerHTML = files ? '<h3 class="h6 text-uppercase text-muted mb-3">Ekler</h3>' + files : '';
            var mEl = document.getElementById('newsModal'); (bootstrap.Modal.getInstance(mEl) || new bootstrap.Modal(mEl)).show();
        },
        bind: function (root) {
            (root || document).addEventListener('click', function (e) {
                var b = e.target.closest('[data-news]');
                if (b) News.open(b.getAttribute('data-news'));
            });
        }
    };

    TS.Cards = Cards;
    TS.News = News;
})();
