/* =====================================================================
   TedarikSofra - Veri katmanı
   Sunucu tarafı kod YOKTUR. Örnek veriler (seed) burada tanımlıdır;
   yönetim paneli değişiklikleri tarayıcının localStorage alanına yazılır.
   Gerçek bir projede bu katman bir CMS / REST API ile değiştirilebilir:
   yalnızca Store.all / Store.save fonksiyonlarının içi değişir.
   ===================================================================== */
(function (w) {
    'use strict';

    var DATA_VERSION = '3';

    var CATEGORIES = [
        { slug: 'sebze-meyve',  name: 'Sebze & Meyve',       icon: 'fa-carrot',        img: 'img/products/veg-market.jpg', text: 'Günlük hal fiyatlarıyla taze sebze, meyve ve yeşillik.' },
        { slug: 'et-sarkuteri', name: 'Et & Şarküteri',      icon: 'fa-drumstick-bite', img: 'img/products/meat-board.jpg', text: 'Kırmızı et, kuşbaşı, sucuk ve pastırma çeşitleri.' },
        { slug: 'sut-peynir',   name: 'Süt & Peynir',        icon: 'fa-cheese',        img: 'img/products/cheese.jpg',     text: 'Çiğ süt, beyaz peynir, kaşar ve süt ürünleri.' },
        { slug: 'kuru-gida',    name: 'Kuru Gıda & Baharat', icon: 'fa-seedling',      img: 'img/products/spices.jpg',     text: 'Bakliyat, pirinç, un ve baharat karışımları.' }
    ];

    var CATEGORY_GALLERY = {
        'sebze-meyve': ['img/products/veg-market.jpg', 'img/products/veg-shelf.jpg', 'img/products/salad-bowl.jpg'],
        'et-sarkuteri': ['img/products/meat-board.jpg', 'img/products/steak.jpg', 'img/products/ribs.jpg'],
        'sut-peynir': ['img/products/milk.jpg', 'img/products/cheese.jpg'],
        'kuru-gida': ['img/products/spices.jpg', 'img/products/rice.jpg', 'img/products/chickpea.jpg']
    };

    var PRESET_IMAGES = [
        'img/products/tomato.jpg', 'img/products/potato.jpg', 'img/products/apple.jpg', 'img/products/veg-salad.jpg',
        'img/products/steak.jpg', 'img/products/meat-board.jpg', 'img/products/ribs.jpg',
        'img/products/cheese.jpg', 'img/products/milk.jpg',
        'img/products/rice.jpg', 'img/products/chickpea.jpg', 'img/products/spices.jpg', 'img/products/bread.jpg'
    ];

    /* Not: Firma adları ve rakamlar örnek (kurgusal) verilerdir. */
    var SUPPLIERS = [
        { id: 's1', name: 'Marmara Taze Hal',        city: 'Kocaeli',  district: 'İzmit',   categories: ['sebze-meyve'],                phone: '+90 262 555 01 01', email: 'siparis@marmarataze.example',  rating: 4.8, since: 2009, certs: 'ISO 22000, HACCP', delivery: 'Aynı gün / ertesi gün', desc: 'Kocaeli hal bölgesinde her sabah taze sebze ve meyve toplayıp restoranlara soğuk zincirle teslim eden köklü bir toptancıdır.' },
        { id: 's2', name: 'Bereket Sebze Meyve',     city: 'Bursa',    district: 'Nilüfer', categories: ['sebze-meyve'],                phone: '+90 224 555 02 02', email: 'bilgi@bereketsm.example',      rating: 4.5, since: 2014, certs: 'HACCP',            delivery: '2 gün içinde',          desc: 'Bursa ve çevresindeki üreticilerden doğrudan alım yapar; yüksek hacimli siparişlerde rekabetçi fiyat sunar.' },
        { id: 's3', name: 'Anadolu Et Entegre',      city: 'Kocaeli',  district: 'Gebze',   categories: ['et-sarkuteri'],               phone: '+90 262 555 03 03', email: 'satis@anadoluet.example',      rating: 4.6, since: 2005, certs: 'ISO 22000, Helal Sertifikası', delivery: 'Ertesi gün',  desc: 'Kendi kesimhane ve parçalama tesisiyle dana ve kuzu ürünlerini restoran ihtiyaçlarına göre porsiyonlayarak sunar.' },
        { id: 's4', name: 'Karadeniz Şarküteri',     city: 'İstanbul', district: 'Ümraniye', categories: ['et-sarkuteri', 'sut-peynir'], phone: '+90 216 555 04 04', email: 'info@karadenizsarkuteri.example', rating: 4.4, since: 2011, certs: 'HACCP',          delivery: 'Ertesi gün',            desc: 'Sucuk, pastırma, kaşar ve zeytin gibi şarküteri ürünlerinde geniş stok ve esnek paketleme seçenekleri sunar.' },
        { id: 's5', name: 'Çayır Süt Ürünleri',      city: 'Sakarya',  district: 'Adapazarı', categories: ['sut-peynir'],               phone: '+90 264 555 05 05', email: 'satis@cayirsut.example',       rating: 4.9, since: 2001, certs: 'ISO 22000, TSE',   delivery: 'Aynı gün',              desc: 'Kendi çiftliklerinden topladığı sütle üretim yapan, restoran ve kafelere günlük taze teslimat yapan süt ürünleri üreticisidir.' },
        { id: 's6', name: 'Gürsoy Bakliyat & Kuruyemiş', city: 'İstanbul', district: 'Eminönü', categories: ['kuru-gida'],             phone: '+90 212 555 06 06', email: 'siparis@gursoybakliyat.example', rating: 4.5, since: 1996, certs: 'TSE, HACCP',     delivery: '2-3 gün',               desc: 'Bakliyat, pirinç ve kuruyemişte 25 yılı aşkın deneyim; çuval ve kasa bazlı toptan satış yapar.' },
        { id: 's7', name: 'Baharat Yolu Gıda',       city: 'Gaziantep', district: 'Şahinbey', categories: ['kuru-gida'],               phone: '+90 342 555 07 07', email: 'info@baharatyolu.example',     rating: 4.7, since: 2016, certs: 'ISO 22000',        delivery: '2 gün içinde',          desc: 'Güneydoğu menşeli pul biber, isot ve özel baharat karışımlarını şefler için ölçülü paketlerde sunar.' },
        { id: 's8', name: 'Ege Sofra Gıda',          city: 'İzmir',    district: 'Bornova', categories: ['kuru-gida', 'sut-peynir'],    phone: '+90 232 555 08 08', email: 'satis@egesofra.example',       rating: 4.3, since: 2012, certs: 'HACCP',            delivery: '3-4 gün',               desc: 'Ege bölgesi ürünlerini; un, bakliyat ve peynir gibi temel kalemleri uygun fiyatla toplu olarak tedarik eder.' }
    ];

    /* Ürün tanımları (adına göre ortak): aynı ürünü birden fazla tedarikçi sunabilir */
    var PRODUCT_BASE = {
        'Salkım Domates':          { cat: 'sebze-meyve', img: 'img/products/tomato.jpg',     desc: 'Sapında olgunlaşmış, sulu ve aromatik salkım domates. Salata, sos ve ızgara servisleri için idealdir.', features: ['1. sınıf, boy ayıklanmış', 'Soğuk zincirle sevkiyat', 'Kasa içinde 6-8 kg'] },
        'Yemeklik Patates':        { cat: 'sebze-meyve', img: 'img/products/potato.jpg',     desc: 'Kızartma, püre ve fırın için uygun, nişasta oranı dengeli patates. Yıkanmış ve boy ayıklanmıştır.', features: ['Çuval: 25 kg', 'Boy: 50-70 mm', 'Kızartmaya uygun çeşit'] },
        'Starking Elma':           { cat: 'sebze-meyve', img: 'img/products/apple.jpg',      desc: 'Isparta bahçelerinden, sert ve gevrek, tatlı-ekşi dengeli elma. Tatlı ve salata servislerinde öne çıkar.', features: ['Parlak kırmızı kabuk', 'Kasa: 10 kg', 'Mum cilası uygulanmamıştır'] },
        'Karışık Yeşillik Kasası': { cat: 'sebze-meyve', img: 'img/products/veg-salad.jpg',  desc: 'Marul, roka, dereotu, maydanoz ve nane içeren günlük hasat yeşillik kasası. Salata barları için hazırdır.', features: ['Günlük hasat', 'Yıkanıp ayıklanmış', 'Kasa: 5 kg'] },
        'Dana Antrikot':           { cat: 'et-sarkuteri', img: 'img/products/steak.jpg',     desc: 'Yaşlandırılmış, mermerleşme oranı yüksek dana antrikot. Izgara ve tava servisleri için porsiyonlanabilir.', features: ['Vakumlu paket', 'Porsiyonlama hizmeti', 'Soğuk zincir: 0-4 °C'] },
        'Dana Kuşbaşı':            { cat: 'et-sarkuteri', img: 'img/products/meat-board.jpg', desc: 'Sinirsiz ve yağsız kısımlardan hazırlanan kuşbaşı doğranmış dana eti. Güveç ve kebap için uygundur.', features: ['Sinirsiz', 'Kutu: 5 kg', 'Taze, dondurulmamış'] },
        'Dana Kaburga':            { cat: 'et-sarkuteri', img: 'img/products/ribs.jpg',      desc: 'Uzun pişirme ve ızgara için ideal, etli dana kaburga. Barbekü ve fırın menüleri için tercih edilir.', features: ['Ortalama 2 kg parça', 'Vakumlu', 'Helal sertifikalı'] },
        'Şarküteri Seçkisi':       { cat: 'et-sarkuteri', img: 'img/products/meat-board.jpg', desc: 'Dana sucuk, pastırma ve füme et çeşitlerinden oluşan kahvaltı ve meze servisi için şarküteri seçkisi.', features: ['Dilimlenmiş seçenek', 'Vakumlu paket', 'Raf ömrü: 45 gün'] },
        'Tam Yağlı Beyaz Peynir':  { cat: 'sut-peynir', img: 'img/products/cheese.jpg',      desc: 'İnek sütünden, tuz oranı dengeli, tam yağlı beyaz peynir. Kahvaltı ve börek-meze mutfağı için uygundur.', features: ['Teneke: 15 kg', 'Tam yağlı', 'Soğuk zincir'] },
        'Pastörize Süt (10 L)':    { cat: 'sut-peynir', img: 'img/products/milk.jpg',        desc: 'Günlük toplanan çiğ sütten pastörize edilmiş, kafe ve pastaneler için 10 litrelik bidonlarda süt.', features: ['Bidon: 10 L', 'Günlük teslim', 'Raf ömrü: 5 gün'] },
        'Taze Kaşar Peyniri':      { cat: 'sut-peynir', img: 'img/products/cheese.jpg',      desc: 'Pizza, tost ve sıcak mutfak için eriyebilirliği yüksek taze kaşar peyniri.', features: ['Blok: 2.5 kg', 'Tam yağlı', 'Rendelenmiş seçenek'] },
        'Basmati Pirinç':          { cat: 'kuru-gida', img: 'img/products/rice.jpg',         desc: 'Uzun taneli, pişince kabarıp tane tane kalan aromatik basmati pirinç. Pilav ve garnitürler için idealdir.', features: ['Çuval: 25 kg', 'Uzun tane', 'Yıllandırılmış'] },
        'Kaplama Nohut':           { cat: 'kuru-gida', img: 'img/products/chickpea.jpg',     desc: 'Haşlanınca yumuşak kıvamda pişen 9 mm kaplama nohut. Humus, pilav üstü ve yemeklik kullanım için.', features: ['Boy: 9 mm', 'Çuval: 25 kg', 'Taş ayıklanmış'] },
        'Karışık Baharat Seti':    { cat: 'kuru-gida', img: 'img/products/spices.jpg',       desc: 'Şefler için hazırlanmış kimyon, kekik, sumak, karabiber ve 8 farklı baharattan oluşan 2 kg profesyonel set.', features: ['10 çeşit baharat', 'Hava almaz kavanoz', 'Öğütülmüş & taze'] },
        'Maraş Pul Biber':         { cat: 'kuru-gida', img: 'img/products/spices.jpg',       desc: 'Orta acılıkta, yağlı ve parlak kırmızı Maraş pul biber. Kebap, çorba ve soslar için.', features: ['Orta acılık', 'Kutu: 1 kg', 'Koruyucu içermez'] },
        'Kuru Fasulye (Dermason)': { cat: 'kuru-gida', img: 'img/products/chickpea.jpg',     desc: 'İri taneli, hızlı pişen ve kabuğu bütün kalan Dermason kuru fasulye. Geleneksel lokanta yemekleri için.', features: ['Çuval: 25 kg', 'İri tane', 'Yeni mahsul'] },
        'Tam Buğday Unu':          { cat: 'kuru-gida', img: 'img/products/bread.jpg',        desc: 'Ekmek, börek ve hamur işleri için yüksek proteinli tam buğday unu. Fırın ve pastane kullanımına uygundur.', features: ['Tip 650', 'Çuval: 25 kg', 'Taş değirmen'] }
    };

    /* [id, ürün adı, tedarikçi, fiyat (₺), birim, min. sipariş, teslim günü, menşei, öne çıkan, puan] */
    var OFFERS = [
        ['p1',  'Salkım Domates',          's1', 42.00,  'kg',       '20 kg',  1, 'Antalya',   true],
        ['p2',  'Salkım Domates',          's2', 39.50,  'kg',       '50 kg',  2, 'Bursa',     false],
        ['p3',  'Yemeklik Patates',        's1', 22.00,  'kg',       '50 kg',  1, 'Niğde',     false],
        ['p4',  'Yemeklik Patates',        's2', 20.50,  'kg',       '100 kg', 2, 'Niğde',     false],
        ['p5',  'Starking Elma',           's2', 36.00,  'kg',       '20 kg',  2, 'Isparta',   false],
        ['p6',  'Karışık Yeşillik Kasası', 's1', 280.00, 'kasa',     '2 kasa', 1, 'Kocaeli',   false],
        ['p7',  'Dana Antrikot',           's3', 685.00, 'kg',       '10 kg',  1, 'Trakya',    true],
        ['p8',  'Dana Antrikot',           's4', 720.00, 'kg',       '5 kg',   1, 'Trakya',    false],
        ['p9',  'Dana Kuşbaşı',            's3', 590.00, 'kg',       '10 kg',  1, 'Trakya',    false],
        ['p10', 'Dana Kaburga',            's3', 540.00, 'kg',       '10 kg',  1, 'Trakya',    false],
        ['p11', 'Şarküteri Seçkisi',       's4', 460.00, 'kg',       '5 kg',   2, 'Kayseri',   false],
        ['p12', 'Tam Yağlı Beyaz Peynir',  's5', 285.00, 'kg',       '15 kg',  1, 'Sakarya',   true],
        ['p13', 'Tam Yağlı Beyaz Peynir',  's4', 310.00, 'kg',       '10 kg',  2, 'Edirne',    false],
        ['p14', 'Tam Yağlı Beyaz Peynir',  's8', 268.00, 'kg',       '20 kg',  3, 'Ege',       false],
        ['p15', 'Pastörize Süt (10 L)',    's5', 190.00, 'bidon',    '5 bidon', 1, 'Sakarya',  false],
        ['p16', 'Taze Kaşar Peyniri',      's5', 360.00, 'kg',       '10 kg',  1, 'Sakarya',   false],
        ['p17', 'Basmati Pirinç',          's6', 118.00, 'kg',       '25 kg',  3, 'Hindistan', false],
        ['p18', 'Basmati Pirinç',          's8', 112.00, 'kg',       '50 kg',  4, 'Hindistan', false],
        ['p19', 'Kaplama Nohut',           's6', 78.00,  'kg',       '25 kg',  2, 'Çorum',     false],
        ['p20', 'Kaplama Nohut',           's8', 74.00,  'kg',       '50 kg',  3, 'Çorum',     false],
        ['p21', 'Karışık Baharat Seti',    's7', 640.00, 'set (2 kg)', '1 set', 2, 'Gaziantep', true],
        ['p22', 'Maraş Pul Biber',         's7', 210.00, 'kg',       '5 kg',   2, 'Kahramanmaraş', false],
        ['p23', 'Kuru Fasulye (Dermason)', 's6', 96.00,  'kg',       '25 kg',  2, 'Tokat',     false],
        ['p24', 'Tam Buğday Unu',          's8', 34.00,  'kg',       '50 kg',  3, 'Konya',     false]
    ];

    function buildProducts() {
        return OFFERS.map(function (o) {
            var b = PRODUCT_BASE[o[1]];
            return {
                id: o[0], name: o[1], category: b.cat, supplierId: o[2],
                price: o[3], unit: o[4], minOrder: o[5], deliveryDays: o[6], origin: o[7],
                featured: o[8], image: b.img, description: b.desc, features: b.features.slice()
            };
        });
    }

    var ANNOUNCEMENTS = [
        { id: 'a1', date: '2026-12-02', type: 'Kampanya', title: 'Kış sebzelerinde toplu alıma %15 indirim',
          summary: 'Marmara Taze Hal ve Bereket Sebze Meyve, aralık ayı boyunca 100 kg üzeri siparişlerde indirim uyguluyor.',
          content: 'Aralık ayı boyunca platformumuzdaki sebze-meyve tedarikçileri, 100 kg ve üzeri toplu siparişlerde %15 indirim uyguluyor. Kampanya; domates, patates, havuç ve yeşillik grubunu kapsar. İndirimden yararlanmak için teklif talebi formunda "KIS15" kodunu belirtmeniz yeterlidir. Ekteki fiyat listesinde güncel birim fiyatlar yer almaktadır.',
          attachments: [ { kind: 'pdf', name: 'aralik-fiyat-listesi.pdf', url: 'files/aralik-fiyat-listesi.pdf' }, { kind: 'image', name: 'kis-sebzeleri.jpg', url: 'img/products/veg-shelf.jpg' } ] },
        { id: 'a2', date: '2026-11-28', type: 'Duyuru', title: 'Yeni tedarikçi: Baharat Yolu Gıda aramıza katıldı',
          summary: 'Gaziantep menşeli baharat ve karışım tedarikçisi artık platformda listeleniyor.',
          content: 'Baharat Yolu Gıda, doğrulama sürecini başarıyla tamamlayarak platformumuza katıldı. Pul biber, isot, kimyon ve şeflere özel baharat setlerini 1 kg ve 5 kg paketlerde sunuyor. Tedarikçi profilinden ürünleri inceleyebilir ve doğrudan teklif isteyebilirsiniz.',
          attachments: [ { kind: 'image', name: 'baharat-secimi.jpg', url: 'img/products/spices.jpg' } ] },
        { id: 'a3', date: '2026-11-20', type: 'Fırsat', title: 'Süt ve peynir ürünlerinde haftalık fırsat',
          summary: 'Çayır Süt Ürünleri, beyaz peynir ve kaşarda bu haftaya özel sabit fiyat veriyor.',
          content: 'Çayır Süt Ürünleri, 20-27 Kasım tarihleri arasında tam yağlı beyaz peynir ve taze kaşar peynirinde sabit fiyat garantisi veriyor. Aynı gün teslimat avantajı Sakarya, Kocaeli ve İstanbul Anadolu Yakası için geçerlidir.',
          attachments: [ { kind: 'image', name: 'peynir.jpg', url: 'img/products/cheese.jpg' } ] },
        { id: 'a4', date: '2026-11-12', type: 'Duyuru', title: 'Tedarikçi başvuru formu güncellendi',
          summary: 'Yeni başvuru formunda sertifika ve teslimat bölgesi bilgileri zorunlu hale geldi.',
          content: 'Kalite doğrulama sürecini hızlandırmak amacıyla tedarikçi başvuru formumuzu güncelledik. Artık gıda güvenliği sertifikaları (ISO 22000, HACCP vb.) ve hizmet verilen şehirler başvuruda istenmektedir. Güncel form ekte yer almaktadır.',
          attachments: [ { kind: 'word', name: 'tedarikci-basvuru-formu.docx', url: 'files/tedarikci-basvuru-formu.docx' } ] },
        { id: 'a5', date: '2026-11-05', type: 'Kampanya', title: 'Et ürünlerinde yeni sezon fiyat listesi yayında',
          summary: 'Anadolu Et Entegre, dana ürünlerinde güncel fiyat listesini ve porsiyonlama seçeneklerini paylaştı.',
          content: 'Anadolu Et Entegre; antrikot, kuşbaşı ve kaburga için yeni sezon fiyat listesini yayımladı. Restoranlara özel porsiyonlama (150 g, 200 g, 250 g) hizmeti ek ücret olmadan sunulmaktadır. Liste ekte yer almaktadır.',
          attachments: [ { kind: 'pdf', name: 'et-fiyat-listesi.pdf', url: 'files/aralik-fiyat-listesi.pdf' }, { kind: 'image', name: 'antrikot.jpg', url: 'img/products/steak.jpg' } ] },
        { id: 'a6', date: '2026-10-27', type: 'Duyuru', title: 'Fiyat karşılaştırma aracı yayında',
          summary: 'Aynı ürünü sunan tedarikçileri fiyat, teslim süresi ve puana göre karşılaştırın.',
          content: 'Ürün Arama sayfamızdaki yeni karşılaştırma aracı sayesinde, aradığınız ürünü sunan tüm tedarikçileri tek tabloda görebilir; fiyata, teslim süresine veya tedarikçi puanına göre sıralayabilirsiniz. En uygun teklif otomatik olarak işaretlenir.',
          attachments: [] },
        { id: 'a7', date: '2026-10-15', type: 'Fırsat', title: 'Kuru gıdada kasım ayı sabit fiyat garantisi',
          summary: 'Gürsoy Bakliyat ve Ege Sofra, pirinç ve nohutta kasım boyunca fiyat artışı uygulamayacak.',
          content: 'Gürsoy Bakliyat & Kuruyemiş ile Ege Sofra Gıda, kasım ayı boyunca basmati pirinç ve kaplama nohutta fiyat artışı uygulamayacağını duyurdu. Aylık düzenli alım yapan restoranlar için 3 aylık sabit fiyat sözleşmesi de talep edilebilir.',
          attachments: [ { kind: 'image', name: 'pirinc.jpg', url: 'img/products/rice.jpg' } ] }
    ];

    var MESSAGES = [
        { id: 'm1', date: '2026-12-03T10:24:00', name: 'Elif Yıldız', email: 'elif@lezzetduragi.example', type: 'Öneri', subject: 'Teslimat saati filtresi', body: 'Tedarikçi listesinde sabah erken teslimat yapanları filtreleyebileceğimiz bir seçenek olursa çok iyi olur.', read: false },
        { id: 'm2', date: '2026-11-29T16:05:00', name: 'Mehmet Kaya', email: 'mehmet@kayacafe.example', type: 'Şikayet', subject: 'Teklif talebine geç dönüş', body: 'Salı günü gönderdiğim teklif talebine iki gündür dönüş alamadım. İlgilenirseniz sevinirim.', read: true }
    ];

    /* ---------- Depolama ---------- */
    var SEEDS = {
        suppliers: function () { return SUPPLIERS; },
        products: buildProducts,
        announcements: function () { return ANNOUNCEMENTS; },
        messages: function () { return MESSAGES; }
    };

    function clone(x) { return JSON.parse(JSON.stringify(x)); }
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

    (function ensureVersion() {
        if (lsGet('ts_version') !== DATA_VERSION) {
            Object.keys(SEEDS).forEach(function (k) { try { localStorage.removeItem('ts_' + k); } catch (e) {} });
            lsSet('ts_version', DATA_VERSION);
        }
    })();

    var memory = {};
    var Store = {
        all: function (name) {
            var raw = lsGet('ts_' + name);
            if (raw) { try { return JSON.parse(raw); } catch (e) {} }
            if (memory[name]) return clone(memory[name]);
            var seed = clone(SEEDS[name]());
            Store.save(name, seed);
            return seed;
        },
        save: function (name, arr) {
            memory[name] = clone(arr);
            return lsSet('ts_' + name, JSON.stringify(arr));
        },
        find: function (name, id) {
            return Store.all(name).filter(function (x) { return x.id === id; })[0] || null;
        },
        upsert: function (name, item) {
            var list = Store.all(name), i;
            for (i = 0; i < list.length; i++) { if (list[i].id === item.id) { list[i] = item; return Store.save(name, list); } }
            list.push(item);
            return Store.save(name, list);
        },
        remove: function (name, id) {
            return Store.save(name, Store.all(name).filter(function (x) { return x.id !== id; }));
        },
        nextId: function (prefix) { return prefix + Date.now().toString(36) + Math.floor(Math.random() * 99); },
        reset: function () {
            Object.keys(SEEDS).forEach(function (k) { try { localStorage.removeItem('ts_' + k); } catch (e) {} });
            memory = {};
        }
    };

    /* ---------- Yardımcılar ---------- */
    var Util = {
        esc: function (s) {
            return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
                return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
            });
        },
        money: function (n) {
            return '₺' + Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        },
        date: function (iso) {
            return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
        },
        dateTime: function (iso) {
            return new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        },
        param: function (name) { return new URLSearchParams(location.search).get(name); },
        stars: function (r) {
            var full = Math.floor(r), half = r - full >= .5, s = '', i;
            for (i = 0; i < full; i++) s += '<i class="fa fa-star" aria-hidden="true"></i>';
            if (half) s += '<i class="fa fa-star-half-alt" aria-hidden="true"></i>';
            return '<span class="stars" role="img" aria-label="5 üzerinden ' + r + ' puan">' + s + '</span> <small class="text-muted">' + r.toFixed(1) + '</small>';
        },
        cat: function (slug) { return CATEGORIES.filter(function (c) { return c.slug === slug; })[0] || { slug: slug, name: slug, icon: 'fa-box' }; },
        supplier: function (id) { return Store.find('suppliers', id); },
        initials: function (name) { return name.split(' ').slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase(); },
        sortNewest: function (arr) { return arr.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }); },
        fileIcon: function (kind) { return { pdf: 'fa-file-pdf', word: 'fa-file-word', image: 'fa-file-image' }[kind] || 'fa-file'; },
        fileKind: function (file) {
            var n = (file.name || '').toLowerCase();
            if (/\.pdf$/.test(n) || file.type === 'application/pdf') return 'pdf';
            if (/\.docx?$/.test(n)) return 'word';
            if (/\.(png|jpe?g|gif|webp)$/.test(n) || (file.type || '').indexOf('image/') === 0) return 'image';
            return null;
        }
    };

    w.TS = { CATEGORIES: CATEGORIES, CATEGORY_GALLERY: CATEGORY_GALLERY, PRESET_IMAGES: PRESET_IMAGES, Store: Store, Util: Util };
})(window);
