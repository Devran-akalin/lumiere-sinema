# Lumière | Sunum notu

**Projenin amacı** izleyicinin bilet almadan önce seçtiği koltuktan perdenin nasıl görüneceğini deneyebilmesi.

## Tasarım

Ana sayfadaki film seçimine göre geniş 16:9 sahne kapağı, tür, süre ve yaş bilgisi değişir. Fuayede aynı filmin resmi afişiyle seans panosu, ışıklı kapının iki yanında yer alır. İçeri girince salon ekranın tamamını kaplar. Kömür tonlu akustik paneller, çift yönlü aplikler ve ışıklı basamaklar bakışı perdeye taşır. Koyu kırmızı koltukların arasında altın rengi, önizlenen veya seçilen yeri gösterir. Tavandaki gömme ışıklar, yan duvarlardaki hoparlörler ve perdenin iki yanındaki pileli bordo kumaşlar salonu tamamlar. Gösterim sırasında seçilen filme özgü renk tonları koltuklara ve sahneye yansır. Deri dikiş dokusu ve yedek perde görüntüsü kodla üretilir.

## Etkileşim

Ana sayfayı aşağı kaydırıp **Seans takvimi** bölümünde tarihi değiştirin. Filmlerin saatlerini karşılaştırıp bir seans seçin. Fuayede **Salona gir** düğmesine basın. Çift kapı açılınca kamera sağdaki alt geçitten içeri girer ve ışıklı merdiven boyunca yükselir. **Merdiven görünümü** düğmesiyle sıraları aşağıdan gösterin. Sıralar arasında 40 cm yükseklik farkı var. Genel görünüme dönüp F6 koltuğunu önizleyin. Kamera yaklaşık 1,5 saniyede göz hizasına iner. Fragmanı duraklatın, yan koltuğa geçin ve aynı kareyi yeni açıdan gösterin. Aşağı doğru bakarak ön sıradaki kavisli sırtlıkları ve deri üzerindeki dikişleri gösterin. Yön tuşlarıyla bir yan koltuğa geçin ve perde açısını karşılaştırın. **Seç** ile sepete ekleyin. **2B** planına geçerek seçimin korunduğunu gösterin. **3B’de otur** açıkken ön sırada boş bir koltuğa dokunun. Kamera doğrudan o koltuğa gider. **2B plana dön** ile sepete eklemeden önceki seçiminize dönün. Hareketi azaltma tercihi açıkken geçişler kısa kararmalarla yapılır.

## İşlevsellik

Ana sayfadan beş film (*Avengers: Doomsday*, *Örümcek-Adam: Yepyeni Bir Gün*, *Yıldızlararası*, *Moana 2*, *Dune: Çöl Gezegeni Bölüm İki*) arasında yumuşak kapak geçişleri (crossfade + Ken Burns) ve sıralı metin animasyonlarıyla seçim yapılır. Tarih ve saat seçimi dolu koltukları belirler. Fuayeden salona girildiğinde kamera merdivenlerden yükselerek perdeye dönük genel görünüme geçer, sahnedeki kadife perdeler ortadan iki yana açılır ve seçilen filmin 18 saniyelik sesli cinemascope (`1280×520`) fragman kesiti döngüde kesintisiz oynar. **Merdiven görünümü** düğmesine ilk basışta kamera merdivenin başına iner, ikinci basışta ışıklı basamaklardan animasyonlu biçimde yukarı tırmanarak genel görünüme çıkar. Dolu koltuklarda dört farklı gerçekçi 3B oturan izleyici yer alır; bilet satın alındığında yeni dolu koltuklarda da izleyiciler belirir. Herhangi bir boş koltuğa oturulduğunda fragman sesi ortam düzeyinden sinema düzeyine yükselir, gerçek 3B koordinatlardan hesaplanan **Görüş Analizi kartı** (perdeye mesafe, boyun/bakış açısı, yatay perde görüş açısı, **?** hesaplama açıklaması ve Dolby Atmos odak bölgesi) anlık güncellenir ve arka projektörden filmin renginde ışık hüzmesi ile süzülen toz zerrecikleri belirir. Ön sıralarda isteğe bağlı **Perdeyi sığdır / Gerçek açı** geçişi, üst çubuk ve koltuk içinde tek tıkla ses aç/kapat düğmesi bulunur. Standart, Premium ve VIP fiyatları sırasıyla 180, 240 ve 320 TL'dir (+12 TL/bilet hizmet bedeli seçimden önce de gösterilir). Örneğin iki Premium bilet ve iki hizmet bedeli toplam 504 TL tutar. Sunucu, rezervasyonu kaydetmeden hemen önce koltukları ve fiyatı yeniden kontrol eder. Onay ekranında yazıcıdan çıkıyormuş gibi açılan, 3B eğimli ve parıltılı QR kodlu bilet PNG olarak indirilebilir.

## Kullanıcı Denemesi ve Tasarım Kararı

Teslim öncesinde canlı uygulama bağlantısı bir arkadaşıma telefondan ve bilgisayardan denetildi.

- **Gözlemlenen güçlük ve geri bildirim:** Karanlık 3B sinema salonunda (özellikle ışıklar kısıldığında) sadece koyu renk farkıyla ayrılan dolu koltuklar boş koltuklardan ilk bakışta yeterince seçilemiyordu; ayrıca arkadaşım dolu koltuklarda gerçekçi oturan izleyiciler olmasının doluluğu anında göstereceğini ve salonu daha canlı kılacağını belirtti.
- **Yapılan iyileştirme:** Dolu koltuklara 2 kadın ve 2 erkek olmak üzere dört farklı gerçekçi oturan 3B izleyici modeli (`wwwroot/audience.js`, `InstancedMesh` ile tek seferde dondurulmuş Mixamo oturma pozları) eklendi; modellerin sırtlık, minder ve zemin hizalaması koltuk ölçülerine göre ayarlandı. Ayrıca arkadaşımın gerçek film ve sesli fragman önerisi üzerine beş gerçek film afişi, 16:9 sahne kapakları ve H.264 + AAC ile optimize edilmiş 18 saniyelik sesli cinemascope fragman kesitleri entegre edildi (toplam medya boyutu da 34 MB'tan 13 MB'a düşürüldü). Dikey (`390×844`, `320×568`) ve yatay (`844×390`) telefon ekranlarındaki taşma/çakışma ile mobil salona giriş dönüş açısı da giderildi.
- **Önce / Sonra görsel kanıt:**

| Önce (sadece renk farkıyla dolu koltuklar) | Sonra (gerçekçi oturan 3B izleyiciler) |
|---|---|
| ![Önce: dolu koltuklar](docs/once-dolu-koltuklar.png) | ![Sonra: 3B oturan izleyiciler](docs/sonra-3b-izleyiciler.png) |

## İki Farklı Senaryo Karşılaştırması (Özgün İşlevin Doğruluğu)

Canlı uygulamada aynı film ve seansta farklı konumlardaki iki boş koltuk seçildiğinde hem 3B kamera konumu hem de gerçek 3B geometriden hesaplanan görüş metrikleri belirgin biçimde değişir:

| Özellik | A2 (Ön yan koltuk) | F6 (Orta merkez koltuk) |
|---|---|---|
| Perdeye mesafe | 9,3 m | 15,2 m |
| Dikey bakış açısı | +21° (yukarı bakış) | +5° (rahat göz hizası) |
| Yatay perde görüşü | 75° (çok geniş/yakın) | 50° (dengeli sinematik alan) |
| Tahmini konfor puanı | %48 | %90 |
| Görüş değerlendirmesi | Ön Yan Açı · Ön Sahne | Sinematik Odak · Atmos Odak |
| Bilet fiyatı | 180 TL (Standart) | 240 TL (Premium) |

> **Konfor puanı nasıl hesaplanır? (`wwwroot/sightline.js`)**
> Salonun gerçek 3B koordinatlarından (sıra yüksekliği 0,40 m, koltuk göz yüksekliği 1,295 m, perde genişliği 14 m) yatay görüş açısı (ideal ~42°), dikey bakış açısı ve merkez ekseninden sapma açısı hesaplanır; bu üç açıdaki sapmalara göre 48–99 aralığında **projeye özgü tahmini bir görüş konfor puanı** üretilir (tıbbi/bilimsel sertifikalı bir ölçüm değil, kullanıcıya karşılaştırma kolaylığı sunan geometrik bir tahmin modelidir).

## Kod Hâkimiyeti: Bir Koltuk Tıklaması Kodda Nasıl İşlenir?

Sunumda *"Kullanıcı bir koltuğa tıkladığında ve bilet aldığında arka planda ne oluyor?"* sorusunun adım adım akışı:

1. **`wwwroot/app.js` (Uygulama durumu ve akış):** Seçilen koltuğu (`state.preview` / `state.selected`) günceller, en fazla 6 koltuk sınırını ve form alanlarını kontrol eder, alt bilgi çubuğunu ve 2B/3B görünüm geçişlerini senkronize eder.
2. **`wwwroot/hall.js` (3B sahne ve kamera):** Three.js raycasting ile tıklanan koltuğu bulur, kamerayı yaklaşık 1,5 saniyede o koltuğun göz hizasına taşır ve perdeye odaklar.
3. **`wwwroot/sightline.js` (Görüş analizi):** Seçilen koltuğun 3B göz koordinatı ile perdenin gerçek konumundan mesafe, dikey açı, yatay perde görüşü, tahmini konfor puanı ve akustik bölgeyi hesaplar; `app.js` sonucu **Görüş Analizi** kartına yazar.
4. **`Controllers/CinemaController.cs` (Sunucu uç noktaları):** `/Cinema/Availability` ile seansın güncel dolu koltuklarını döner; ödeme gönderildiğinde `/Cinema/Book` isteğini anti-forgery doğrulamasıyla karşılar.
5. **`Models/Cinema.cs` (İş mantığı, fiyat ve eşzamanlılık):** Tek sunucu sürecinde `lock (gate)` kilidi içinde seçilen koltukların hâlâ boş olduğunu kontrol eder (doluysa `409 Conflict` döner), fiyatları tarayıcıya güvenmeden sunucudaki kendi tarifesinden hesaplar, 12 TL/bilet hizmet bedelini ekler ve `App_Data/bookings.json` dosyasına kaydeder.

**Diğer olası teknik sorular:**
- **WebGL veya 3B sahne çalışmazsa ne olur?** `app.js` otomatik olarak 2B hızlı koltuk seçimi görünümüne geçer; kullanıcı rezervasyonu ve bilet oluşturmayı kesintisiz tamamlayabilir.
- **Geçersiz işlemde ne olur?** 7. koltuk seçilmeye çalışıldığında *"En fazla 6 koltuk seçebilirsiniz."* uyarısı gösterilir; eksik/hatalı iletişim veya kart bilgilerinde alan bazlı uyarı verilir ve kullanıcı mevcut seçimi kaybetmeden devam eder.

## Önerilen Canlı Sunum Akışı (4–5 Dakika)

1. **0:00 – 0:30 · Problem ve amaç:** Klasik 2B sinema planında koltuktan perdenin nasıl görüneceğini bilememe sorununu ve Lumière'in çözümünü kısaca tanıtın.
2. **0:30 – 1:15 · Film, seans ve fuaye girişi:** Ana sayfadan seans seçip fuayeye geçin; **Salona gir** ile merdiven çıkışı, kadife perde açılışı ve kesintisiz fragmanı gösterin.
3. **1:15 – 2:30 · Özgün etkileşim (A2 vs F6):** Önce ön yan sıradan **A2** koltuğuna oturup kamerayı ve Görüş Analizi kartını (`9,3 m · +21° · %48`) gösterin; ardından **F6** koltuğuna geçip farkı (`15,2 m · +5° · %90`) karşılaştırın.
4. **2:30 – 3:30 · Hata yönetimi, 2B plan ve bilet:** 2B planda seçim senkronizasyonunu ve 7. koltuk uyarısını gösterin; **Örnek kartı doldur** ile QR kodlu PNG bileti oluşturun.
5. **3:30 – 5:00 · Kod akışı ve arkadaş denemesi:** `app.js → hall.js → sightline.js → CinemaController.cs → Cinema.cs` sorumluluk ayrımını ve arkadaş denemesi sonrası eklenen 3B oturan izleyicileri (Önce/Sonra) anlatın.

## Yapay Zekâ Kullanımı

Projenin geliştirilmesi sırasında yapay zekâ araçlarından 3B sahne animasyonları (perde açılışı, merdiven tırmanışı, projektör ışığı, Web Audio ses efektleri), `sightline.js` görüş açısı hesaplamaları, ücretsiz Sketchfab CC lisanslı 4 oturan 3B izleyici modelinin `InstancedMesh` entegrasyonu ve koltuk hizalaması, mobil üst çubuk taşma düzeltmesi ve MonsterASP.NET IIS yayın yapılandırması aşamalarında destek alınmıştır.

Üretilen tüm kodlar incelenmiş, `.NET 10` ile 0 hata / 0 uyarı ile derlenmiş; A2–F6 koltuk senaryoları, 7 koltuk sınır/form hata bildirimleri, mobil ekran ölçüleri (`390×844` ve `360×740`) ve canlı bağlantı üzerinden arkadaş denemesi bizzat çalıştırılarak doğrulanmıştır.

## Referansla farklar ve kapsam

- Videodaki genel açıya ulaşmadan önce projeye özel fuaye geçişi ekledim. Sağdaki döndürme düğmesiyle arka sıradan perdeye bakılabilir.
- Eğitim amaçlı ticari olmayan bu final projesinde beş film için resmi afişler, 16:9 sahne kapakları ve H.264 + AAC ile optimize edilmiş 18 saniyelik sesli cinemascope (`1280×520`) fragman kesitleri hazırlandı. Three.js, seçilen filme ait MP4 videosunu üç boyutlu perdeye yansıtır; koltuğa oturulduğunda ses seviyesi yükselir. Video yüklenemezse film adını taşıyan yedek gökyüzü animasyonu gösterilir.
- Beş salon aynı 108 koltuklu modeli kullanıyor. Aplik ışığını dokularla, koltuk gölgelerini 2048 × 2048 gölge haritasıyla oluşturdum. Hedef 60 FPS, gerçek hız cihaza bağlı.
- Bilet başına 12 TL hizmet bedeli örnek olarak belirlendi. Ödeme simülasyondur. Banka, e-posta gönderimi, kullanıcı hesabı ve turnike bağlantısı yoktur. QR kodu rezervasyon numarasını içerir.
- Son teknoloji tercihi doğrultusunda proje ASP.NET Core MVC olarak yapılandırıldı. Razor görünümü, JavaScript modülleri ve CSS ayrı dosyalarda tutulur.
