/* Ana sayfa */
(function ($) {
    'use strict';
    var U = TS.Util, S = TS.Store;

    // 1) Otomatik değişen, tıklanabilir ürün slider'ı (öne çıkan ürünlerden)
    var featured = S.all('products').filter(function (p) { return p.featured; });
    if (featured.length < 3) { featured = S.all('products').slice(0, 4); }
    var slides = featured.slice(0, 6).map(function (p, i) {
        var sup = S.find('suppliers', p.supplierId);
        return '<div class="owl-carousel-item"><a class="hero-slide" href="urun.html?id=' + encodeURIComponent(p.id) + '" aria-label="' + U.esc(p.name) + ' ürün detayına git">' +
            '<img src="' + U.esc(p.image) + '" alt=""' + (i ? ' loading="lazy"' : '') + '>' +
            '<div class="hero-caption">' +
            '<span class="price-pill">' + U.money(p.price) + ' / ' + U.esc(p.unit) + '</span>' +
            '<h2 class="mb-3">' + U.esc(p.name) + '</h2>' +
                        '<p class="small mb-0"><i class="fa fa-store me-2" aria-hidden="true"></i>' + (sup ? U.esc(sup.name) : '') + ' &middot; ' + U.esc(U.cat(p.category).name) + '</p>' +
            '</div></a></div>';
    }).join('');
    var $hero = $('#heroSlider').html(slides);
    $hero.owlCarousel({
        items: 1, loop: true, autoplay: true, autoplayTimeout: 4500, autoplayHoverPause: true,
        smartSpeed: 1200, dots: true, nav: true,
        navText: ['<i class="bi bi-chevron-left" aria-label="Önceki ürün"></i>', '<i class="bi bi-chevron-right" aria-label="Sonraki ürün"></i>']
    });

    // 2) Hızlı arama
    var dl = document.getElementById('productNames');
    if (dl) {
        var names = {};
        S.all('products').forEach(function (p) { names[p.name] = 1; });
        dl.innerHTML = Object.keys(names).map(function (n) { return '<option value="' + U.esc(n) + '">'; }).join('');
    }
    var qs = document.getElementById('quickSearch');
    if (qs) {
        var sel = document.getElementById('quickCat');
        sel.innerHTML = '<option value="">Tüm kategoriler</option>' + TS.CATEGORIES.map(function (c) { return '<option value="' + c.slug + '">' + c.name + '</option>'; }).join('');
        qs.addEventListener('submit', function (e) {
            e.preventDefault();
            var q = document.getElementById('quickQ').value.trim();
            var c = sel.value;
            location.href = 'urun-ara.html?q=' + encodeURIComponent(q) + (c ? '&c=' + encodeURIComponent(c) : '');
        });
    }

    // 3) Kategoriler
    var counts = {};
    S.all('products').forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    $('#catGrid').html(TS.CATEGORIES.map(function (c, i) {
        return '<div class="col-lg-3 col-sm-6 wow fadeInUp" data-wow-delay="' + (0.1 + i * 0.1) + 's">' +
            '<a class="cat-item d-block bg-light text-center rounded p-3 text-decoration-none" href="urunlerimiz.html?k=' + c.slug + '">' +
            '<div class="rounded p-4"><div class="icon mb-3"><i class="fa ' + c.icon + '" aria-hidden="true"></i></div>' +
            '<h3 class="h5 text-dark">' + c.name + '</h3><span class="text-muted">' + (counts[c.slug] || 0) + ' ürün</span></div></a></div>';
    }).join(''));

    // 4) Duyurular (en az 5) + Daha Fazla
    var news = U.sortNewest(S.all('announcements')).slice(0, 5);
    $('#newsGrid').html(news.map(function (a) { return TS.News.card(a, 'col-md-6 col-lg-4'); }).join('') +
        '<div class="col-md-6 col-lg-4"><a href="duyurular.html" class="news-card d-flex flex-column align-items-center justify-content-center text-center p-4 text-decoration-none" style="border-left-color:var(--dark);min-height:200px">' +
        '<i class="fa fa-newspaper fa-2x text-primary mb-3" aria-hidden="true"></i><span class="h5 text-dark" style="font-family:Inter,sans-serif">Tüm duyurular</span><span class="small text-muted">En yeniden en eskiye</span></a></div>');
    TS.News.bind(document.getElementById('newsGrid'));

    // 5) Öne çıkan tedarikçiler
    var top = S.all('suppliers').sort(function (a, b) { return b.rating - a.rating; }).slice(0, 4);
    $('#topSuppliers').html(top.map(function (s) { return TS.Cards.supplier(s); }).join('')
        .replace(/col-lg-6/g, 'col-lg-6'));

    // 6) Sayaçlar
    var sups = S.all('suppliers'), prods = S.all('products');
    var cities = {};
    sups.forEach(function (s) { cities[s.city] = 1; });
    $('#cntSup').attr('data-count', sups.length);
    $('#cntProd').attr('data-count', prods.length);
    $('#cntCity').attr('data-count', Object.keys(cities).length);
    var seen = false;
    function onScroll() {
        var el = document.getElementById('counterBand');
        if (!seen && el && el.getBoundingClientRect().top < window.innerHeight - 80) { seen = true; TS.runCounters(el); }
    }
    $(window).on('scroll', onScroll); onScroll();
})(jQuery);
