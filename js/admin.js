/* =====================================================================
   Yönetim paneli (admin) - SUNUCU KODU YOKTUR.
   Tüm kayıtlar tarayıcının localStorage alanına yazılır ve ön yüz sayfaları
   aynı verileri okur. Gerçek bir sistemde Store.* çağrıları bir CMS/REST API
   ile değiştirilir; formlar ve ekranlar aynı kalır.
   Demo giriş: kullanıcı adı "admin", parola "admin123" (güvenlik amaçlı değildir).
   ===================================================================== */
(function ($) {
    'use strict';
    var U = TS.Util, S = TS.Store;
    var page = document.body.getAttribute('data-admin');
    var MAX_INLINE = 300 * 1024; // 300 KB: daha büyük dosyalarda yalnızca dosya adı saklanır

    // Oturum bilgisi: sessionStorage çalışmazsa (bazı tarayıcılarda dosyadan açıldığında) window.name'e düşer
    function ls(k, v) {
        try { if (v === undefined) { var r = sessionStorage.getItem(k); if (r !== null) return r; } else { sessionStorage.setItem(k, v); } } catch (e) {}
        if (v === undefined) return window.name === 'ts_' + k + '=1' ? '1' : null;
        window.name = v === '1' ? 'ts_' + k + '=1' : '';
        return null;
    }

    /* ---------- Oturum ---------- */
    if (page === 'login') {
        document.getElementById('loginForm').addEventListener('submit', function (e) {
            e.preventDefault();
            var u = this.user.value.trim().toLowerCase(), p = this.pass.value.trim();
            if (u === 'admin' && p === 'admin123') { ls('ts_admin', '1'); location.href = 'index.html'; }
            else { var er = document.getElementById('loginErr'); er.classList.remove('d-none'); er.focus(); }
        });
        return;
    }
    if (ls('ts_admin') !== '1') { location.replace('login.html'); return; }

    /* ---------- Kenar çubuğu ---------- */
    var links = [
        ['dashboard', 'index.html', 'fa-tachometer-alt', 'Genel Bakış'],
        ['announcements', 'duyurular.html', 'fa-bullhorn', 'Duyurular'],
        ['products', 'urunler.html', 'fa-box-open', 'Ürünler'],
        ['suppliers', 'tedarikciler.html', 'fa-store', 'Tedarikçiler'],
        ['messages', 'mesajlar.html', 'fa-inbox', 'Mesajlar']
    ];
    var unread = S.all('messages').filter(function (m) { return !m.read; }).length;
    document.getElementById('adminSide').innerHTML =
        '<a href="index.html" class="d-flex align-items-center text-white text-decoration-none mb-4"><span class="brand-mark me-2" style="width:38px;height:38px;border-radius:10px;background:var(--primary);display:inline-flex;align-items:center;justify-content:center"><i class="fa fa-utensils" aria-hidden="true"></i></span><span class="h5 mb-0 text-white">Yönetim</span></a>' +
        '<nav aria-label="Yönetim menüsü" class="nav flex-column">' + links.map(function (l) {
            return '<a class="nav-link' + (page === l[0] ? ' active' : '') + '" href="' + l[1] + '"' + (page === l[0] ? ' aria-current="page"' : '') + '><i class="fa ' + l[2] + ' me-2" aria-hidden="true"></i>' + l[3] +
                (l[0] === 'messages' && unread ? ' <span class="badge bg-light text-dark ms-1">' + unread + '</span>' : '') + '</a>';
        }).join('') + '</nav><hr class="border-secondary">' +
        '<a class="nav-link" href="../index.html"><i class="fa fa-external-link-alt me-2" aria-hidden="true"></i>Siteyi Görüntüle</a>' +
        '<button type="button" class="nav-link btn btn-link text-start w-100" id="resetData"><i class="fa fa-undo me-2" aria-hidden="true"></i>Örnek verilere dön</button>' +
        '<button type="button" class="nav-link btn btn-link text-start w-100" id="logout"><i class="fa fa-sign-out-alt me-2" aria-hidden="true"></i>Çıkış</button>';
    $('#logout').on('click', function () { ls('ts_admin', '0'); location.href = 'login.html'; });
    $('#resetData').on('click', function () { if (confirm('Tüm değişiklikler silinip örnek veriler geri yüklenecek. Devam edilsin mi?')) { S.reset(); location.reload(); } });

    function toast(msg, ok) {
        var t = document.getElementById('adminToast');
        t.className = 'alert alert-' + (ok === false ? 'danger' : 'success') + ' position-fixed bottom-0 end-0 m-4 shadow';
        t.textContent = msg; t.style.zIndex = 2000;
        clearTimeout(toast.h); toast.h = setTimeout(function () { t.className = 'd-none'; }, 3200);
    }
    function modal(id) { var el = document.getElementById(id); return bootstrap.Modal.getInstance(el) || new bootstrap.Modal(el); }
    function readFile(file) {
        return new Promise(function (res) {
            if (!file) return res(null);
            if (file.size > MAX_INLINE) return res({ name: file.name, url: null, big: true });
            var r = new FileReader();
            r.onload = function () { res({ name: file.name, url: r.result }); };
            r.onerror = function () { res({ name: file.name, url: null }); };
            r.readAsDataURL(file);
        });
    }
    function catOptions(sel, val) {
        sel.innerHTML = TS.CATEGORIES.map(function (c) { return '<option value="' + c.slug + '"' + (c.slug === val ? ' selected' : '') + '>' + c.name + '</option>'; }).join('');
    }

    /* ================= GENEL BAKIŞ ================= */
    if (page === 'dashboard') {
        var sup = S.all('suppliers'), prod = S.all('products'), news = S.all('announcements'), msgs = S.all('messages');
        $('#kSup').text(sup.length); $('#kProd').text(prod.length); $('#kNews').text(news.length); $('#kMsg').text(msgs.filter(function (m) { return !m.read; }).length);
        var labels = TS.CATEGORIES.map(function (c) { return c.name; });
        new Chart(document.getElementById('dCat'), { type: 'doughnut', data: { labels: labels, datasets: [{ data: TS.CATEGORIES.map(function (c) { return prod.filter(function (p) { return p.category === c.slug; }).length; }), backgroundColor: ['#00B98E', '#FF6922', '#C47F00', '#0E2E50'] }] }, options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } } });
        new Chart(document.getElementById('dAvg'), { type: 'bar', data: { labels: labels, datasets: [{ label: 'Ortalama birim fiyat (₺)', data: TS.CATEGORIES.map(function (c) { var l = prod.filter(function (p) { return p.category === c.slug; }); return l.length ? +(l.reduce(function (a, p) { return a + p.price; }, 0) / l.length).toFixed(2) : 0; }), backgroundColor: '#FF6922', borderRadius: 6 }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } } });
        $('#dMsgs').html(msgs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 4).map(function (m) {
            return '<li class="list-group-item d-flex justify-content-between align-items-start"><div><strong>' + U.esc(m.subject) + '</strong> ' + (m.read ? '' : '<span class="badge bg-primary">Yeni</span>') + '<div class="small text-muted">' + U.esc(m.name) + ' · ' + U.esc(m.type) + ' · ' + U.dateTime(m.date) + '</div></div></li>';
        }).join('') || '<li class="list-group-item">Mesaj yok.</li>');
    }

    /* ================= TEDARİKÇİLER ================= */
    if (page === 'suppliers') {
        var form = document.getElementById('supForm');
        var tbody = document.getElementById('supBody');
        var drawS = function () {
            var list = S.all('suppliers');
            tbody.innerHTML = list.map(function (s) {
                return '<tr><td><strong>' + U.esc(s.name) + '</strong><div class="small text-muted">' + U.esc(s.email) + '</div></td><td>' + U.esc(s.district) + ', ' + U.esc(s.city) + '</td><td>' +
                    s.categories.map(function (c) { return '<span class="badge bg-secondary me-1">' + U.esc(U.cat(c).name) + '</span>'; }).join('') + '</td><td>' + s.rating.toFixed(1) + '</td>' +
                    '<td class="text-end text-nowrap"><button class="btn btn-sm btn-outline-primary me-1" data-edit="' + s.id + '"><i class="fa fa-edit" aria-hidden="true"></i><span class="visually-hidden">' + U.esc(s.name) + ' düzenle</span></button>' +
                    '<button class="btn btn-sm btn-outline-danger" data-del="' + s.id + '"><i class="fa fa-trash" aria-hidden="true"></i><span class="visually-hidden">' + U.esc(s.name) + ' sil</span></button></td></tr>';
            }).join('') || '<tr><td colspan="5" class="text-center text-muted">Kayıt yok.</td></tr>';
        };
        document.getElementById("catBox").innerHTML = TS.CATEGORIES.map(function (c) { return '<div class="form-check form-check-inline"><input class="form-check-input" type="checkbox" name="cats" value="' + c.slug + '" id="c_' + c.slug + '"><label class="form-check-label" for="c_' + c.slug + '">' + c.name + '</label></div>'; }).join('');
        var openS = function (s) {
            s = s || { id: '', name: '', city: '', district: '', categories: [], phone: '', email: '', rating: 4, since: new Date().getFullYear(), certs: '', delivery: '', desc: '' };
            form.reset(); form.classList.remove('was-validated');
            form.sId.value = s.id; form.sName.value = s.name; form.sCity.value = s.city; form.sDistrict.value = s.district; form.sPhone.value = s.phone; form.sEmail.value = s.email;
            form.sRating.value = s.rating; form.sSince.value = s.since; form.sCerts.value = s.certs; form.sDelivery.value = s.delivery; form.sDesc.value = s.desc;
            $(form).find('[name=cats]').each(function () { this.checked = s.categories.indexOf(this.value) > -1; });
            document.getElementById('supModalTitle').textContent = s.id ? 'Tedarikçiyi düzenle' : 'Yeni tedarikçi';
            modal('supModal').show();
        };
        $('#addSup').on('click', function () { openS(); });
        $(tbody).on('click', '[data-edit]', function () { openS(S.find('suppliers', $(this).data('edit'))); });
        $(tbody).on('click', '[data-del]', function () { if (confirm('Bu tedarikçi silinsin mi? Ürünleri listede kalır.')) { S.remove('suppliers', $(this).data('del')); drawS(); toast('Tedarikçi silindi.'); } });
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var cats = $(form).find('[name=cats]:checked').map(function () { return this.value; }).get();
            if (!form.checkValidity() || !cats.length) { form.classList.add('was-validated'); document.getElementById('catErr').classList.toggle('d-block', !cats.length); return; }
            S.upsert('suppliers', { id: form.sId.value || S.nextId('s'), name: form.sName.value.trim(), city: form.sCity.value.trim(), district: form.sDistrict.value.trim(), categories: cats, phone: form.sPhone.value.trim(), email: form.sEmail.value.trim(), rating: parseFloat(form.sRating.value), since: parseInt(form.sSince.value, 10), certs: form.sCerts.value.trim(), delivery: form.sDelivery.value.trim(), desc: form.sDesc.value.trim() });
            modal('supModal').hide(); drawS(); toast('Tedarikçi kaydedildi.');
        });
        drawS();
    }

    /* ================= ÜRÜNLER ================= */
    if (page === 'products') {
        var pf = document.getElementById('prodForm'), pb = document.getElementById('prodBody'), uploaded = null;
        var drawP = function () {
            pb.innerHTML = S.all('products').map(function (p) {
                var s = S.find('suppliers', p.supplierId);
                return '<tr><td><div class="d-flex align-items-center"><img src="' + U.esc(p.image.indexOf('data:') === 0 ? p.image : '../' + p.image) + '" alt="" width="52" height="40" class="rounded me-2" style="object-fit:cover"><strong>' + U.esc(p.name) + '</strong></div></td><td>' + U.esc(U.cat(p.category).name) + '</td><td>' + (s ? U.esc(s.name) : '-') + '</td><td class="text-nowrap">' + U.money(p.price) + ' / ' + U.esc(p.unit) + '</td><td>' + (p.featured ? '<span class="badge bg-primary">Slider</span>' : '') + '</td>' +
                    '<td class="text-end text-nowrap"><button class="btn btn-sm btn-outline-primary me-1" data-edit="' + p.id + '"><i class="fa fa-edit" aria-hidden="true"></i><span class="visually-hidden">' + U.esc(p.name) + ' düzenle</span></button><button class="btn btn-sm btn-outline-danger" data-del="' + p.id + '"><i class="fa fa-trash" aria-hidden="true"></i><span class="visually-hidden">' + U.esc(p.name) + ' sil</span></button></td></tr>';
            }).join('');
        };
        pf.pImg.innerHTML = TS.PRESET_IMAGES.map(function (i) { return '<option value="' + i + '">' + i.replace('img/products/', '').replace('.jpg', '') + '</option>'; }).join('');
        pf.pCat.innerHTML = TS.CATEGORIES.map(function (c) { return '<option value="' + c.slug + '">' + c.name + '</option>'; }).join('');
        pf.pSup.innerHTML = S.all('suppliers').map(function (s) { return '<option value="' + s.id + '">' + U.esc(s.name) + '</option>'; }).join('');
        var openP = function (p) {
            p = p || { id: '', name: '', category: TS.CATEGORIES[0].slug, supplierId: S.all('suppliers')[0] ? S.all('suppliers')[0].id : '', price: '', unit: 'kg', minOrder: '', deliveryDays: 1, origin: '', featured: false, image: TS.PRESET_IMAGES[0], description: '', features: [] };
            pf.reset(); pf.classList.remove('was-validated'); uploaded = null;
            pf.pId.value = p.id; pf.pName.value = p.name; pf.pCat.value = p.category; pf.pSup.value = p.supplierId; pf.pPrice.value = p.price; pf.pUnit.value = p.unit; pf.pMin.value = p.minOrder;
            pf.pDays.value = p.deliveryDays; pf.pOrigin.value = p.origin; pf.pFeat.checked = !!p.featured; pf.pDesc.value = p.description; pf.pFeatures.value = (p.features || []).join('\n');
            if (TS.PRESET_IMAGES.indexOf(p.image) === -1) { var o = document.createElement('option'); o.value = p.image; o.textContent = 'Mevcut görsel'; pf.pImg.appendChild(o); }
            pf.pImg.value = p.image;
            document.getElementById('prodModalTitle').textContent = p.id ? 'Ürünü düzenle' : 'Yeni ürün';
            modal('prodModal').show();
        };
        $('#addProd').on('click', function () { openP(); });
        $(pb).on('click', '[data-edit]', function () { openP(S.find('products', $(this).data('edit'))); });
        $(pb).on('click', '[data-del]', function () { if (confirm('Bu ürün silinsin mi?')) { S.remove('products', $(this).data('del')); drawP(); toast('Ürün silindi.'); } });
        pf.pFile.addEventListener('change', function () {
            var f = this.files[0]; if (!f) { uploaded = null; return; }
            if (U.fileKind(f) !== 'image') { toast('Yalnızca resim dosyası seçin.', false); this.value = ''; return; }
            readFile(f).then(function (r) { if (r && r.big) { toast('Dosya 300 KB üzerinde: demo depolamada saklanamaz, hazır görselleri kullanın.', false); pf.pFile.value = ''; uploaded = null; } else uploaded = r; });
        });
        pf.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!pf.checkValidity()) { pf.classList.add('was-validated'); return; }
            S.upsert('products', {
                id: pf.pId.value || S.nextId('p'), name: pf.pName.value.trim(), category: pf.pCat.value, supplierId: pf.pSup.value, price: parseFloat(pf.pPrice.value), unit: pf.pUnit.value.trim(),
                minOrder: pf.pMin.value.trim(), deliveryDays: parseInt(pf.pDays.value, 10), origin: pf.pOrigin.value.trim(), featured: pf.pFeat.checked,
                image: uploaded && uploaded.url ? uploaded.url : pf.pImg.value, description: pf.pDesc.value.trim(),
                features: pf.pFeatures.value.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean)
            });
            modal('prodModal').hide(); drawP(); toast('Ürün kaydedildi.');
        });
        drawP();
    }

    /* ================= DUYURULAR ================= */
    if (page === 'announcements') {
        var nf = document.getElementById('newsForm'), nb = document.getElementById('newsBody'), keep = [];
        var drawN = function () {
            nb.innerHTML = U.sortNewest(S.all('announcements')).map(function (a) {
                return '<tr><td class="text-nowrap">' + U.date(a.date) + '</td><td><strong>' + U.esc(a.title) + '</strong></td><td><span class="badge bg-primary">' + U.esc(a.type) + '</span></td><td>' +
                    (a.attachments || []).map(function (f) { return '<i class="fa ' + U.fileIcon(f.kind) + ' me-1" title="' + U.esc(f.name) + '" aria-label="' + U.esc(f.name) + '"></i>'; }).join('') + '</td>' +
                    '<td class="text-end text-nowrap"><button class="btn btn-sm btn-outline-secondary me-1" data-view="' + a.id + '"><i class="fa fa-eye" aria-hidden="true"></i><span class="visually-hidden">' + U.esc(a.title) + ' önizle</span></button>' +
                    '<button class="btn btn-sm btn-outline-primary me-1" data-edit="' + a.id + '"><i class="fa fa-edit" aria-hidden="true"></i><span class="visually-hidden">' + U.esc(a.title) + ' düzenle</span></button>' +
                    '<button class="btn btn-sm btn-outline-danger" data-del="' + a.id + '"><i class="fa fa-trash" aria-hidden="true"></i><span class="visually-hidden">' + U.esc(a.title) + ' sil</span></button></td></tr>';
            }).join('') || '<tr><td colspan="5" class="text-center text-muted">Duyuru yok.</td></tr>';
        };
        var drawKeep = function () {
            document.getElementById('keepFiles').innerHTML = keep.map(function (f, i) {
                return '<span class="attach-chip"><i class="fa ' + U.fileIcon(f.kind) + '" aria-hidden="true"></i> ' + U.esc(f.name) + ' <button type="button" class="btn btn-sm btn-link p-0 ms-1 text-danger" data-rm="' + i + '" aria-label="' + U.esc(f.name) + ' ekini kaldır"><i class="fa fa-times" aria-hidden="true"></i></button></span>';
            }).join('');
        };
        var openN = function (a) {
            a = a || { id: '', date: new Date().toISOString().slice(0, 10), type: 'Duyuru', title: '', summary: '', content: '', attachments: [] };
            nf.reset(); nf.classList.remove('was-validated');
            nf.nId.value = a.id; nf.nDate.value = a.date; nf.nType.value = a.type; nf.nTitle.value = a.title; nf.nSummary.value = a.summary || ''; nf.nContent.value = a.content;
            keep = (a.attachments || []).slice(); drawKeep();
            document.getElementById('newsModalTitleAdmin').textContent = a.id ? 'Duyuruyu düzenle' : 'Yeni duyuru';
            modal('newsEditModal').show();
        };
        $('#addNews').on('click', function () { openN(); });
        $(nb).on('click', '[data-edit]', function () { openN(S.find('announcements', $(this).data('edit'))); });
        $(nb).on('click', '[data-view]', function () { TS.News.open($(this).data('view')); });
        $(nb).on('click', '[data-del]', function () { if (confirm('Bu duyuru silinsin mi?')) { S.remove('announcements', $(this).data('del')); drawN(); toast('Duyuru silindi.'); } });
        $('#keepFiles').on('click', '[data-rm]', function () { keep.splice($(this).data('rm'), 1); drawKeep(); });
        [['nImage', 'image'], ['nPdf', 'pdf'], ['nWord', 'word']].forEach(function (p) {
            nf[p[0]].addEventListener('change', function () {
                var f = this.files[0]; if (f && U.fileKind(f) !== p[1]) { toast('Geçersiz dosya türü: ' + f.name, false); this.value = ''; }
            });
        });
        nf.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!nf.checkValidity()) { nf.classList.add('was-validated'); return; }
            var picks = [['nImage', 'image'], ['nPdf', 'pdf'], ['nWord', 'word']].map(function (p) {
                var f = nf[p[0]].files[0];
                return f ? readFile(f).then(function (r) { r.kind = p[1]; return r; }) : Promise.resolve(null);
            });
            Promise.all(picks).then(function (res) {
                var added = res.filter(Boolean), big = added.some(function (r) { return r.big; });
                var atts = keep.concat(added.map(function (r) { return { kind: r.kind, name: r.name, url: r.url || '' }; }));
                S.upsert('announcements', { id: nf.nId.value || S.nextId('a'), date: nf.nDate.value, type: nf.nType.value, title: nf.nTitle.value.trim(), summary: nf.nSummary.value.trim(), content: nf.nContent.value.trim(), attachments: atts });
                modal('newsEditModal').hide(); drawN();
                toast(big ? 'Kaydedildi. 300 KB üzeri dosyalar demo depolamada yalnızca ad olarak saklandı.' : 'Duyuru kaydedildi.');
            });
        });
        TS.News.ensureModal(); drawN();
    }

    /* ================= MESAJLAR ================= */
    if (page === 'messages') {
        var mb = document.getElementById('msgBody');
        var drawM = function () {
            var list = S.all('messages').sort(function (a, b) { return a.date < b.date ? 1 : -1; });
            mb.innerHTML = list.map(function (m) {
                return '<tr class="' + (m.read ? '' : 'table-warning') + '"><td class="text-nowrap">' + U.dateTime(m.date) + '</td><td><strong>' + U.esc(m.name) + '</strong><div class="small text-muted">' + U.esc(m.email) + '</div></td><td><span class="badge bg-secondary">' + U.esc(m.type) + '</span></td><td>' + U.esc(m.subject) + '</td>' +
                    '<td class="text-end text-nowrap"><button class="btn btn-sm btn-outline-primary me-1" data-open="' + m.id + '">Oku</button><button class="btn btn-sm btn-outline-danger" data-del="' + m.id + '"><i class="fa fa-trash" aria-hidden="true"></i><span class="visually-hidden">Sil</span></button></td></tr>';
            }).join('') || '<tr><td colspan="5" class="text-center text-muted">Mesaj yok.</td></tr>';
        };
        $(mb).on('click', '[data-open]', function () {
            var m = S.find('messages', $(this).data('open')); if (!m) return;
            m.read = true; S.upsert('messages', m);
            document.getElementById('msgTitle').textContent = m.subject;
            document.getElementById('msgMeta').textContent = m.type + ' · ' + m.name + ' · ' + U.dateTime(m.date);
            document.getElementById('msgText').textContent = m.body;
            document.getElementById('msgReply').href = 'mailto:' + m.email + '?subject=' + encodeURIComponent('Re: ' + m.subject);
            modal('msgModal').show(); drawM();
        });
        $(mb).on('click', '[data-del]', function () { if (confirm('Mesaj silinsin mi?')) { S.remove('messages', $(this).data('del')); drawM(); } });
        drawM();
    }
})(jQuery);
