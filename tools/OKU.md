# Uniquenot web uygulaması

Bu dal `faf34df2f1b66889ca9c6f000812edc9b0b6d0e4` tabanlıdır. Yayınlanabilir web dosyaları kök dizindedir. Üretilmiş bir örnek HTML dosyasını sitenin yerine koymaya gerek yoktur. React bileşenlerinin orijinal kaynakları bu depoda yer almadığı için tasarım bağlantıları mevcut derlenmiş istemciye uygulanır.

## Çalışma biçimi

- Git deposunda `node tools/build.cjs --check` komutuyla üretilen çıktıları karşılaştır. `node tools/build.cjs` sabit taban commit'inden app.js, app.css, index.html ve manifest.webmanifest dosyalarını tekrar oluşturur. Geçmişi olmayan bir ZIP kopyası bu tekrar derlemeyi yapamaz. Hazır web çıktısını çalıştırmak için tekrar derleme gerekmez.
- Kaynak değişikliklerini tools altındaki üretim kodunda ve kökteki paper, agenda, studio, solve, nook ve ink modüllerinde yap. Üretilen dosyaları elle değiştirirsen yeniden derleme o düzenlemeleri ezer. Taban commit güncellenirse geçişi ayrı incele.
- Kök config.js dosyası istemcinin bağlanacağı Supabase projesini belirler. Sunucudaki ortam değişkenlerini değiştirmek tek başına bu dosyayı değiştirmez.
- Sunucu api/claude.js üzerinden çalışır. ANTHROPIC_API_KEY ile SUPABASE_URL ve SUPABASE_ANON_KEY ortam değerlerini doğru Vercel ortamına ekle. İsteğe bağlı MODEL ayarı desteklenir. Sunucu tam Supabase ayarı veya tek başına erişim kodu olmadan ücretli isteği başlatmaz. Supabase ayarlarından yalnızca biri varsa da durur.
- not-app-dosyalari ayrı tablet kabuğu, site-guncellemesi eski ayrı istemci kopyasıdır. Bu değişiklikler kökteki web sürümünü hedefler.

## Test

Kök dizinde Node.js 20+, Chrome ve geliştirme makinesinde Playwright ile aşağıdaki komutları çalıştır. Uygulama için yeni bir npm bağımlılığı eklenmedi.

```sh
node tools/build.cjs --check
node tools/test.cjs
node tools/api-test.mjs
node tools/sw-test.cjs
```

Tarayıcı testleri oturumu ve veritabanı yanıtlarını taklit eder. Harici ağ isteklerini engeller. API testi yalnızca yerel sahte yanıtlar kullanır. Önbellek testi hizmet çalışanını tarayıcı dışında denetler.

## Yayın öncesi

1. Üretim dalını kontrol et. Değişiklikleri ayrı bir önizleme dalında dene. Bu dalda config.js için ayrı test projesinin istemciye açık değerlerini kullan. Sunucunun test ayarlarını da aynı projeyle eşleştir. Gerçek kullanıcı içeriği kullanma.
2. user_state, user_scenes, dosya erişim kuralları ve delete_my_account işlemini iki ayrı test kullanıcısıyla dene. E-posta doğrulaması ve şifre sıfırlama bağlantılarının test adresine döndüğünü kontrol et.
3. PDF yükle, AI notu oluştur, üzerine kalemle yaz, kayıt tamamlanınca başka cihazdan aç ve dışa aktar. Hızlı kapatma, bağlantı kaybı, iki cihazda eşzamanlı düzenleme ve fiziksel kalem davranışını ayrıca test et.
4. Güncel yedekten geri dönmeyi dene. API harcamasına sınır koy ve kota davranışını gözle. Geçici sunucu içi hız sınırı maliyet kotası sağlamaz.
5. Birleştirmeden önce üretim config.js değerlerinin korunduğunu ve sunucu ayarlarıyla eşleştiğini doğrula. Geçişte not açıkken kullanıcıyı yenilemeye zorlama. Önceki başarılı dağıtımı geri dönüş için sakla.

Bu dal çevrimdışı eşitleme, otomatik yedekleme veya cihazlar arasında çakışma çözümü sağlamaz. Web uygulamasının dosyalarını geri almak veritabanını geri yüklemez.

## Defterlerim → Notları taşı

- Yeni hesapta “Eski notlarını taşı” seçeneği görünür. Dışa aktarım yolunu gösteren uygulama adı bir rehberdir. Üçüncü taraf hesabına giriş yapılmaz. Goodnotes ve Notability gibi uygulamalar için PDF veya PDF içeren ZIP kullan. Sesler ve uygulamaya özel yedekler aktarılmaz.
- ZIP içindeki ilk klasör defter, sonraki klasörler konu adını oluşturur. Klasörsüz dosyalar için varsayılan defter “Aktarılan notlar” olur. Konu yoksa dosya adı önerilir. Önizlemede seçimleri ve adları denetle. Var olan defter de seçilebilir.
- Dosya başına 80 MB, seçim başına 250 MB ve açılmış içerik toplamında 500 MB sınırı uygulanır. Standart ZIP içinde sıkıştırılmamış veya Deflate kullanılan üyeler desteklenir. PDF üst sınırı 2.000 sayfadır. Uzun belgeler en çok onar sayfalık parçalara ayrılır. Düz metin, HTML ve Markdown UTF-8 metin olarak alınır. Excalidraw biçiminde yalnız temel çizimler, yazı ve kalem izleri desteklenir. Karmaşık çizimler için PDF veya PNG kullan.
- Varsayılan PDF kaydı sayfanın görsel kopyası ve okunabilen metin satırlarıdır. Düzenlenebilir çizgi seçeneği deneysel olarak yalnızca desteklenen Ink açıklamalarını içeren sayfalarda çalışır. Gömülü yazı sabit kalır. Orijinal dosyaları sakla. Dışa aktarılmış PDF ile içe alınmış sayfaları karşılaştır.
- Aktarımda yapay zekâ çağrılmaz. Yalnızca bir kaynak seçip AI işlemi başlattığında ilgili metin veya görüntüler işlenir. Konu içindeki birden fazla aktarılmış metin katmanı en fazla 60.000 karaktere kadar birlikte seçilebilir. El yazısı içeren belgeler için tek belge seç. OCR sonucu hatalı olabilir.
- Kaydetme sırasında önce sahne, sonra defter dizini sunucuya yazılır. Bunlar iki ayrı işlemdir. Dizinin kaydı başarısız olursa sekmeyi kapatmadan yeniden dene. Ani kapanma, dizine bağlanmamış sahne bırakabilir. Aynı konudaki aynı dosyanın aynı sayfa aralığı tekrar yüklenmez. Test sırasında diğer cihazlarda aynı hesabı düzenleme.
- ZIP okuma ve toplam hesabı archive.js, sayfa dönüştürme transfer-pages.js, arayüz ve kayıt transfer.js içindedir. HTTPS veya localhost gerekir. Yeni sunucu anahtarı, servis veya tablo gerekmez. Yeni tarayıcı testleri tools/transfer-test.cjs içindedir ve varsayılan test dizisine dahildir.
