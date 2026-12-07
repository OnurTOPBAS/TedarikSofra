/* Ürünlerimiz (kategori filtreli ürün listesi) */
(function () {
    'use strict';
    var U = TS.Util, S = TS.Store;
    var state = { k: U.param('k') || 'tum', sup: '', sort: 'name', q: '' };

    var pills = document.getElementById('catPills');
    var supSel = document.getElementById('supFilter');
    var sortSel = document.getElementById('sortSel');
    var qIn = document.getElementById('qFilter');
    var grid = document.getElementById('productGrid');
    var info = document.getElementById('resultInfo');

    function renderPills() {
        var all = [{ slug: 'tum', name: 'Tümü' }].concat(TS.CATEGORIES);
        pills.innerHTML = all.map(function (c) {
            return '<li class="nav-item me-2 mb-2"><button type="button" class="btn btn-outline-primary' + (state.k === c.slug ? ' active' : '') + '" data-k="' + c.slug + '" aria-pressed="' + (state.k === c.slug) + '">' + c.name + '</button></li>';
        }).join('');
    }

    function render() {
        var list = S.all('products').filter(function (p) {
            return (state.k === 'tum' || p.category === state.k) &&
                (!state.sup || p.supplierId === state.sup) &&
                (!state.q || p.name.toLocaleLowerCase('tr').indexOf(state.q.toLocaleLowerCase('tr')) > -1);
        });
        list.sort(function (a, b) {
            if (state.sort === 'price-asc') return a.price - b.price;
            if (state.sort === 'price-desc') return b.price - a.price;
            if (state.sort === 'delivery') return a.deliveryDays - b.deliveryDays;
            return a.name.localeCompare(b.name, 'tr');
        });
        info.textContent = list.length + ' ürün listeleniyor';
        grid.innerHTML = list.length ? list.map(function (p) { return TS.Cards.product(p); }).join('') :
            '<div class="col-12"><div class="alert alert-warning">Bu filtrelere uygun ürün bulunamadı.</div></div>';
        var cat = U.cat(state.k);
        var title = document.getElementById('catTitle');
        if (title) title.textContent = state.k === 'tum' ? 'Tüm Ürünler' : cat.name;
        var txt = document.getElementById('catText');
        if (txt) txt.textContent = state.k === 'tum' ? 'Restoran mutfağınız için doğrulanmış tedarikçilerin sunduğu tüm ürünler.' : (cat.text || '');
    }

    supSel.innerHTML = '<option value="">Tüm tedarikçiler</option>' + S.all('suppliers').map(function (s) { return '<option value="' + s.id + '">' + U.esc(s.name) + '</option>'; }).join('');

    pills.addEventListener('click', function (e) {
        var b = e.target.closest('[data-k]'); if (!b) return;
        state.k = b.getAttribute('data-k'); renderPills(); render();
        history.replaceState(null, '', state.k === 'tum' ? 'urunlerimiz.html' : 'urunlerimiz.html?k=' + state.k);
    });
    supSel.addEventListener('change', function () { state.sup = supSel.value; render(); });
    sortSel.addEventListener('change', function () { state.sort = sortSel.value; render(); });
    qIn.addEventListener('input', function () { state.q = qIn.value.trim(); render(); });

    renderPills(); render();
})();
