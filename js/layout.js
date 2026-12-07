/* =====================================================================
   Ortak header (menü) ve footer - tüm sayfalarda aynı şekilde yüklenir.
   Firma ve tasarımcı bilgilerini yalnızca aşağıdaki CONFIG içinden değiştirin.
   ===================================================================== */
(function () {
    'use strict';

    var CONFIG = {
        brand: 'TedarikSofra',
        slogan: 'Restoranlar için güvenilir tedarikçi rehberi',
        address: 'Kocaeli Üniversitesi Umuttepe Yerleşkesi, 41001 İzmit / Kocaeli',
        phone: '+90 262 555 01 23',
        email: 'info@tedariksofra.example',
        crmEmail: 'musteri.iliskileri@tedariksofra.example',
        social: [
            { icon: 'fa-instagram', label: 'Instagram', url: 'https://www.instagram.com/' },
            { icon: 'fa-facebook-f', label: 'Facebook', url: 'https://www.facebook.com/' },
            { icon: 'fa-twitter', label: 'X (Twitter)', url: 'https://x.com/' },
            { icon: 'fa-linkedin-in', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
            { icon: 'fa-youtube', label: 'YouTube', url: 'https://www.youtube.com/' }
        ],
        designer: {
            name: 'Onur TOPBAŞ',              // <- kendi adınızı yazın
            no: '241307017',              // <- öğrenci numaranız
            course: 'KOÜ Teknoloji Fakültesi · Bilişim Sistemleri Müh. · TBL303 Web Tasarımı (2026-2027 Güz)'
        }
    };
    window.TS = window.TS || {};
    window.TS.CONFIG = CONFIG;

    var base = document.body.getAttribute('data-base') || '';
    var nav = document.body.getAttribute('data-nav') || '';

    var cats = (window.TS.CATEGORIES || []);

    function cls(key) { return nav === key ? ' active' : ''; }
    function grp(keys) { return keys.indexOf(nav) > -1 ? ' active' : ''; }

    var productItems = '<li><a class="dropdown-item" href="' + base + 'urunlerimiz.html">Tüm Ürünler</a></li>' +
        cats.map(function (c) {
            return '<li><a class="dropdown-item" href="' + base + 'urunlerimiz.html?k=' + c.slug + '"><i class="fa ' + c.icon + ' me-2 text-primary" aria-hidden="true"></i>' + c.name + '</a></li>';
        }).join('');

    var header =
        '<div class="container-fluid nav-bar bg-transparent">' +
        '<nav class="navbar navbar-expand-xl bg-white navbar-light py-0 px-4" aria-label="Ana menü">' +
        '<a href="' + base + 'index.html" class="navbar-brand d-flex align-items-center text-center" aria-label="' + CONFIG.brand + ' ana sayfa">' +
        '<span class="brand-mark me-2" aria-hidden="true"><i class="fa fa-utensils"></i></span>' +
        '<h1 class="m-0 text-primary">Tedarik<span>Sofra</span></h1></a>' +
        '<button type="button" class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#navbarCollapse" aria-controls="navbarCollapse" aria-expanded="false" aria-label="Menüyü aç / kapat"><span class="navbar-toggler-icon"></span></button>' +
        '<div class="collapse navbar-collapse" id="navbarCollapse"><div class="navbar-nav ms-auto">' +
        '<a href="' + base + 'index.html" class="nav-item nav-link' + cls('home') + '">Ana Sayfa</a>' +
        '<a href="' + base + 'hakkimizda.html" class="nav-item nav-link' + cls('about') + '">Hakkımızda</a>' +
        '<a href="' + base + 'misyon-vizyon.html" class="nav-item nav-link' + cls('mission') + '">Misyon-Vizyon</a>' +
        '<div class="nav-item dropdown"><a href="#" class="nav-link dropdown-toggle' + grp(['products', 'product']) + '" data-bs-toggle="dropdown" role="button" aria-expanded="false">Ürünlerimiz</a>' +
        '<ul class="dropdown-menu rounded-0 m-0">' + productItems + '</ul></div>' +
        '<div class="nav-item dropdown"><a href="#" class="nav-link dropdown-toggle' + grp(['units', 'suppliers', 'search', 'stats']) + '" data-bs-toggle="dropdown" role="button" aria-expanded="false">Birimlerimiz</a>' +
        '<ul class="dropdown-menu rounded-0 m-0">' +
        '<li><a class="dropdown-item" href="' + base + 'birimlerimiz.html">Birimlerimiz</a></li>' +
        '<li><a class="dropdown-item" href="' + base + 'tedarikciler.html"><i class="fa fa-store me-2 text-primary" aria-hidden="true"></i>Tedarikçi Rehberi</a></li>' +
        '<li><a class="dropdown-item" href="' + base + 'urun-ara.html"><i class="fa fa-search-dollar me-2 text-primary" aria-hidden="true"></i>Ürün Arama &amp; Karşılaştırma</a></li>' +
        '<li><a class="dropdown-item" href="' + base + 'rakamlarla.html"><i class="fa fa-chart-pie me-2 text-primary" aria-hidden="true"></i>Rakamlarla TedarikSofra</a></li>' +
        '</ul></div>' +
        '<a href="' + base + 'duyurular.html" class="nav-item nav-link' + cls('news') + '">Duyurular</a>' +
        '<a href="' + base + 'iletisim.html" class="nav-item nav-link' + cls('contact') + '">İletişim</a>' +
        '</div>' +
        '<a href="' + base + 'admin/login.html" class="btn btn-primary px-3 ms-xl-3 my-2 my-xl-0"><i class="fa fa-user-cog me-2" aria-hidden="true"></i>Yönetim</a>' +
        '</div></nav></div>';

    var social = CONFIG.social.map(function (s) {
        return '<a class="btn btn-outline-light btn-social" href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="' + s.label + '"><i class="fab ' + s.icon + '" aria-hidden="true"></i></a>';
    }).join('');

    var footer =
        '<footer class="container-fluid bg-dark footer pt-5 mt-5 wow fadeIn" data-wow-delay="0.1s">' +
        '<div class="container py-5"><div class="row g-5">' +
        '<div class="col-lg-3 col-md-6"><h2 class="h5 text-white mb-4">' + CONFIG.brand + '</h2>' +
        '<p>' + CONFIG.slogan + '. Restoran ve kafelerin aradığı ürünü doğru tedarikçiyle buluşturur; fiyat, teslimat ve kalite bilgilerini tek yerde toplar.</p>' +
        '<div class="d-flex pt-2">' + social + '</div></div>' +
        '<div class="col-lg-3 col-md-6"><h2 class="h5 text-white mb-4">İletişim</h2>' +
        '<p class="mb-2"><i class="fa fa-map-marker-alt me-3" aria-hidden="true"></i>' + CONFIG.address + '</p>' +
        '<p class="mb-2"><i class="fa fa-phone-alt me-3" aria-hidden="true"></i><a href="tel:+902625550123">' + CONFIG.phone + '</a></p>' +
        '<p class="mb-2"><i class="fa fa-envelope me-3" aria-hidden="true"></i><a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a></p></div>' +
        '<div class="col-lg-3 col-md-6"><h2 class="h5 text-white mb-4">Hızlı Bağlantılar</h2>' +
        '<a class="btn btn-link" href="' + base + 'hakkimizda.html">Hakkımızda</a>' +
        '<a class="btn btn-link" href="' + base + 'misyon-vizyon.html">Misyon-Vizyon</a>' +
        '<a class="btn btn-link" href="' + base + 'tedarikciler.html">Tedarikçi Rehberi</a>' +
        '<a class="btn btn-link" href="' + base + 'urun-ara.html">Ürün Arama</a>' +
        '<a class="btn btn-link" href="' + base + 'duyurular.html">Duyurular</a>' +
        '<a class="btn btn-link" href="' + base + 'iletisim.html">İletişim</a></div>' +
        '<div class="col-lg-3 col-md-6"><h2 class="h5 text-white mb-4">Web Sitesi Tasarımcısı</h2>' +
        '<p class="mb-1"><i class="fa fa-user me-2" aria-hidden="true"></i>' + CONFIG.designer.name + '</p>' +
        '<p class="mb-1"><i class="fa fa-id-badge me-2" aria-hidden="true"></i>' + CONFIG.designer.no + '</p>' +
        '<p class="small mb-0">' + CONFIG.designer.course + '</p></div>' +
        '</div></div>' +
        '<div class="container"><div class="copyright"><div class="row">' +
        '<div class="col-md-8 text-center text-md-start mb-3 mb-md-0">' +
        '&copy; <a class="border-bottom" href="' + base + 'index.html">' + CONFIG.brand + '</a>, tüm hakları saklıdır. Sitedeki firma ve fiyat bilgileri örnek (kurgusal) veridir.' +
        '<!--/*** This template is free as long as you keep the footer author’s credit link/attribution link/backlink. ***/-->' +
        '<br>Designed By <a class="border-bottom" href="https://htmlcodex.com">HTML Codex</a> &middot; Distributed By <a class="border-bottom" href="https://themewagon.com" target="_blank" rel="noopener noreferrer">ThemeWagon</a></div>' +
        '<div class="col-md-4 text-center text-md-end"><div class="footer-menu"><a href="' + base + 'index.html">Ana Sayfa</a><a href="' + base + 'iletisim.html">Yardım</a></div></div>' +
        '</div></div></div></footer>' +
        '<a href="#" class="btn btn-lg btn-primary btn-lg-square back-to-top" aria-label="Sayfa başına dön"><i class="bi bi-arrow-up" aria-hidden="true"></i></a>';

    var h = document.getElementById('site-header');
    var f = document.getElementById('site-footer');
    if (h) h.innerHTML = header;
    if (f) f.innerHTML = footer;
})();
