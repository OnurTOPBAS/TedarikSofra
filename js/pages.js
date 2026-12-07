/* Duyurular sayfası, iletişim formu, birimler */
(function () {
    'use strict';
    var U = TS.Util, S = TS.Store;

    // ---- Tüm duyurular: en yeniden en eskiye ----
    var all = document.getElementById('allNews');
    if (all) {
        var typeSel = document.getElementById('newsType'), q = document.getElementById('newsQ'), info = document.getElementById('newsInfo');
        var render = function () {
            var t = q.value.trim().toLocaleLowerCase('tr');
            var list = U.sortNewest(S.all('announcements')).filter(function (a) {
                return (!typeSel.value || a.type === typeSel.value) &&
                    (!t || (a.title + ' ' + a.content).toLocaleLowerCase('tr').indexOf(t) > -1);
            });
            info.textContent = list.length + ' duyuru (en yeniden en eskiye)';
            all.innerHTML = list.length ? list.map(function (a) { return TS.News.card(a, 'col-md-6 col-lg-4'); }).join('') : '<div class="col-12"><div class="alert alert-warning">Duyuru bulunamadı.</div></div>';
        };
        typeSel.addEventListener('change', render); q.addEventListener('input', render);
        TS.News.bind(all); render();
    }

    // ---- İletişim: Şikayet ve Öneri Formu ----
    // Sunucu kodu yazılmaz. Form gönderildiğinde:
    //  1) mesaj yönetim panelindeki "Mesajlar" kutusuna kaydedilir (localStorage),
    //  2) müşteri ilişkileri temsilcisinin e-posta adresine gidecek içerik hazırlanır (mailto),
    //  Gerçek yayında form action'ı bir form servisine (Formspree, EmailJS vb.) bağlanarak
    //  aynı veri doğrudan CRM e-postasına iletilir.
    var form = document.getElementById('feedbackForm');
    if (form) {
        var crm = (TS.CONFIG && TS.CONFIG.crmEmail) || 'musteri.iliskileri@tedariksofra.example';
        document.querySelectorAll('[data-crm]').forEach(function (el) { el.textContent = crm; });
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!form.checkValidity()) { form.classList.add('was-validated'); var bad = form.querySelector(':invalid'); if (bad) bad.focus(); return; }
            var msg = { id: S.nextId('m'), date: new Date().toISOString(), name: form.fName.value.trim(), email: form.fEmail.value.trim(), type: form.fType.value, subject: form.fSubject.value.trim(), body: form.fBody.value.trim(), read: false };
            S.upsert('messages', msg);
            var mail = 'mailto:' + crm + '?subject=' + encodeURIComponent('[' + msg.type + '] ' + msg.subject) +
                '&body=' + encodeURIComponent(msg.body + '\n\n— ' + msg.name + ' (' + msg.email + ')');
            document.getElementById('mailtoLink').setAttribute('href', mail);
            var ok = document.getElementById('feedbackOk'); ok.classList.remove('d-none'); ok.focus();
            form.reset(); form.classList.remove('was-validated');
        });
    }
})();
