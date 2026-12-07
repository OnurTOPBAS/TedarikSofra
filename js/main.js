/* Ortak etkileşimler (şablonun main.js dosyasından uyarlanmıştır) */
(function ($) {
    "use strict";

    // Yükleniyor göstergesi
    setTimeout(function () { $('#spinner').removeClass('show'); }, 1);

    // Kaydırmalı animasyonlar (hareket azaltma tercihine saygılı)
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && window.WOW) { new WOW().init(); }

    // Sabit (sticky) menü
    $(window).on('scroll', function () {
        $('.nav-bar').toggleClass('sticky-top', $(this).scrollTop() > 45);
        if ($(this).scrollTop() > 300) { $('.back-to-top').fadeIn('slow'); } else { $('.back-to-top').fadeOut('slow'); }
    });

    // Yukarı çık
    $(document).on('click', '.back-to-top', function () {
        $('html, body').animate({ scrollTop: 0 }, reduce ? 0 : 900, 'easeInOutExpo');
        return false;
    });

    // Referans (yorum) kaydırıcısı
    $(".testimonial-carousel").owlCarousel({
        autoplay: true, autoplayHoverPause: true, smartSpeed: 1000, margin: 24, dots: false, loop: true, nav: true,
        navText: ['<i class="bi bi-arrow-left" aria-label="Önceki"></i>', '<i class="bi bi-arrow-right" aria-label="Sonraki"></i>'],
        responsive: { 0: { items: 1 }, 992: { items: 2 } }
    });

    // Sayaç animasyonu: <span data-count="1200">0</span>
    function runCounters(root) {
        $(root).find('[data-count]').each(function () {
            var el = $(this), target = parseFloat(el.attr('data-count')), dec = parseInt(el.attr('data-dec') || '0', 10);
            if (reduce) { el.text(target.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec })); return; }
            $({ n: 0 }).animate({ n: target }, {
                duration: 1600, easing: 'swing',
                step: function (now) { el.text(now.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec })); },
                complete: function () { el.text(target.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec })); }
            });
        });
    }
    window.TS = window.TS || {};
    window.TS.runCounters = runCounters;

})(jQuery);
