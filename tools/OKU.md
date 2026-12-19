# Uniquenot web uygulaması

Bu dal `faf34df2f1b66889ca9c6f000812edc9b0b6d0e4` tabanlıdır. Yayınlanabilir web dosyaları kök dizindedir. Üretilmiş bir örnek HTML dosyasını sitenin yerine koymaya gerek yoktur. React bileşenlerinin orijinal kaynakları bu depoda yer almadığı için tasarım bağlantıları mevcut derlenmiş istemciye uygulanır.

## Çalışma biçimi

- Git deposunda `node tools/build.cjs --check` komutuyla üretilen çıktıları karşılaştır. `node tools/build.cjs` sabit taban commit'inden app.js, app.css, index.html ve manifest.webmanifest dosyalarını tekrar oluşturur. Geçmişi olmayan bir ZIP kopyası bu tekrar derlemeyi yapamaz. Hazır web çıktısını çalıştırmak için tekrar derleme gerekmez.
- Kaynak değişikliklerini tools altındaki üretim kodunda ve kökteki paper, agenda, studio, solve, nook ve ink modüllerinde yap. Üretilen dosyaları elle değiştirirsen yeniden derleme o düzenlemeleri ezer. Taban commit güncellenirse geçişi ayrı incele.
- Kök config.js dosyası istemcinin bağlanacağı Supabase projesini belirler. Sunucudaki ortam değişkenlerini değiştirmek tek başına bu dosyayı değiştirmez.
- Sunucu api/claude.js üzerinden çalışır. ANTHROPIC_API_KEY ile SUPABASE_URL ve SUPABASE_ANON_KEY ortam değerlerini doğru Vercel ortamına ekle. İsteğe bağlı MODEL ayarı desteklenir. Sunucu tam Supabase ayarı veya tek başına erişim kodu olmadan ücretli isteği başlatmaz. Supabase ayarlarından yalnızca biri varsa da durur.
- not-app-dosyalari ayrı tablet kabuğu, site-guncellemesi eski ayrı istemci kopyasıdır. Bu değişiklikler kökteki web sürümünü hedefler.

## Not üretimi

Ders notu `notegen.js` ile üretilir ve `tools/notegen.cjs` ile derlenmiş istemciye bağlanır:

1. **Plan** güçlü modelle (QUALITY_MODEL) çıkarılır. Her bölüm için "anahtar" bilgiler belirlenir; bir bilgi yalnızca bir bölüme verilir.
2. **Bölümler** hızlı modelle (MODEL) yazılır. Her bölüm tam planı görür. Kaynak metin istem önbelleğine alınır: ilk bölüm önbelleği hazırlar, diğerleri onun yanıtı başlayınca gönderilir.
3. Yanıtlar **JSON şemasıyla** zorunlu tutulur (yapılandırılmış çıktı). Bloklar şablonlardan gelir (box, callout, table, multi, flow, figure); tablo sütun genişlikleri, uzun akışların bölünmesi ve kısa kutuların yan yana dizilmesi kodla yapılır.
4. **Tekrarlar** kodla ayıklanır.
5. **Son okuma** güçlü modelle yapılır. Model notu yeniden yazmaz, yalnızca düzeltme listesi döner. Yeni sayı içeren ya da çok uzayan düzeltmeler kabul edilmez.

Yeni notlar **akan düzende** çizilir (`data.layout = "akis"`): bölüm şeridi yerine sade renkli başlık, kutusuz metin; tablo, akış şeması ve karşılaştırma yalnızca içerik gerektirince gelir. Eski notlar önceki düzende kalır. Üretimde `layout: "bolumlu"` seçeneği eski düzeni verir.

Claude Haiku 5.5 `temperature` ayarını kabul etmez; tutarlılık şema, `effort` ve istemle sağlanır. Sunucu şema ya da effort reddedilirse isteği bir kez düz olarak tekrarlar.

Sunucu ortam değerleri: `MODEL` (varsayılan claude-haiku-5-5), `QUALITY_MODEL` (varsayılan claude-sonnet-5-5, `off` ile kapatılır), `AI_DAILY_LIMIT` (kullanıcı başına günlük birim; hızlı istek 1, güçlü istek 5). Günlük sınırı açmadan önce `tools/ai-kota.sql` dosyasını Supabase'de çalıştır. Bir ders notu yaklaşık 15–20 birim tutar.

## Test

Kök dizinde Node.js 20+, Chrome ve geliştirme makinesinde Playwright ile aşağıdaki komutları çalıştır. Uygulama için yeni bir npm bağımlılığı eklenmedi.

```sh
node tools/build.cjs --check
node tools/test.cjs
node tools/api-test.mjs
node tools/sw-test.cjs
node tools/notegen-test.mjs
```

Tarayıcı testleri oturumu ve veritabanı yanıtlarını taklit eder. Harici ağ isteklerini engeller. API testi yalnızca yerel sahte yanıtlar kullanır. Önbellek testi hizmet çalışanını tarayıcı dışında denetler.

## Yayın öncesi

1. Üretim dalını kontrol et. Değişiklikleri ayrı bir önizleme dalında dene. Bu dalda config.js için ayrı test projesinin istemciye açık değerlerini kullan. Sunucunun test ayarlarını da aynı projeyle eşleştir. Gerçek kullanıcı içeriği kullanma.
2. user_state, user_scenes, dosya erişim kuralları ve delete_my_account işlemini iki ayrı test kullanıcısıyla dene. E-posta doğrulaması ve şifre sıfırlama bağlantılarının test adresine döndüğünü kontrol et.
3. PDF yükle, AI notu oluştur, üzerine kalemle yaz, kayıt tamamlanınca başka cihazdan aç ve dışa aktar. Hızlı kapatma, bağlantı kaybı, iki cihazda eşzamanlı düzenleme ve fiziksel kalem davranışını ayrıca test et.
4. Güncel yedekten geri dönmeyi dene. API harcamasına sınır koy ve kota davranışını gözle. Geçici sunucu içi hız sınırı maliyet kotası sağlamaz.
5. Birleştirmeden önce üretim config.js değerlerinin korunduğunu ve sunucu ayarlarıyla eşleştiğini doğrula. Geçişte not açıkken kullanıcıyı yenilemeye zorlama. Önceki başarılı dağıtımı geri dönüş için sakla.

Bu dal çevrimdışı eşitleme, otomatik yedekleme veya cihazlar arasında çakışma çözümü sağlamaz. Web uygulamasının dosyalarını geri almak veritabanını geri yüklemez.
