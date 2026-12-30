# Lumière | Sinema bilet sistemi

ASP.NET Core MVC (.NET 10) ve Three.js ile geliştirilen Türkçe bir üniversite final projesi. Beş sinema filmi (*Avengers: Doomsday*, *Örümcek-Adam: Yepyeni Bir Gün*, *Yıldızlararası*, *Moana 2*, *Dune: Çöl Gezegeni Bölüm İki*) için seans seçebilir, 3B sinema salonunda koltukların perdeye gerçek bakış açısını, görüş metriklerini ve sesli fragman deneyimini test edebilir, ardından QR kodlu örnek bilet üretebilirsiniz.

## Canlı uygulama

- **Canlı bağlantı (tek tıkla açılır):** [https://lumiere-sinema.flyasp.net](https://lumiere-sinema.flyasp.net)
- **Kaynak kod deposu:** [https://github.com/Devran-akalin/lumiere-sinema](https://github.com/Devran-akalin/lumiere-sinema)
- Ek kurulum, dosya indirme veya kullanıcı hesabı gerektirmez. Ödeme adımında **Örnek kartı doldur** düğmesini kullanabilirsiniz.

## Yerel çalıştırma (isteğe bağlı)

1. ZIP dosyasını bir klasöre çıkarın. .NET 10 SDK ve güncel bir WebGL tarayıcısı kullanın.
2. Visual Studio'da `Lumiere.sln` dosyasını açın. **Lumiere** profilini seçip **Ctrl + F5** tuşlarına basın.
3. Alternatif olarak `Lumiere.csproj` ile aynı klasörde aşağıdaki komutu çalıştırın.

```powershell
dotnet run --project Lumiere.csproj
```

Tarayıcıda [localhost:5187](http://localhost:5187) adresine gidin. Three.js r160 ve eklentileri jsDelivr üzerinden, Inter ve Playfair Display Google Fonts üzerinden yüklenir. 3B modül veya WebGL kullanılamadığında sistem 2B plana geçer. Uygulama için Node.js veya ayrı bir veritabanı kurulumu gerekmez.

## Deneme akışı

- Ana sayfada beş filmin afişlerini inceleyin. Film kartını veya yön oklarını kullanıp **Seans seç** düğmesine basın. Dilerseniz aşağı kaydırıp **Seans takvimi** bölümünden bir tarih seçin. İlgili filmin saatine basınca seçtiğiniz gün ve saatle rezervasyon penceresi açılır. Saatler Türkiye saatine göredir.
- **Fuayeye geç** ile filmin afişi, seans panosu ve ışıklı salon kapısı açılır. **Salona gir** düğmesine veya kapıya dokunun. Kamera sağdaki alt geçitten salona girer, ışıklı merdiven boyunca yükselir, sahnedeki kadife perdeler iki yana açılır ve seçtiğiniz filmin 18 saniyelik sesli fragman kesiti döngüde kesintisiz oynamaya başlar.
- Sağdaki **Merdiven görünümü** düğmesine ilk basışta kamera merdivenin başına iner; ikinci basışta ışıklı basamaklardan animasyonlu biçimde yukarı tırmanarak genel görünüme çıkar. **Fuaye** düğmesiyle kapıya, **Ana sayfa** ile film listesine dönebilirsiniz. Seansı değiştirmek için alt çubuktaki afişe tıklayın.
- Dolu koltuklarda dört farklı gerçekçi 3B oturan izleyici yer alır. **Önizle** önerilen boş koltuğa gider; ayrıca fare boş bir koltuğun üzerindeyken göz simgesi görünür ve tıklayarak doğrudan o koltuğa oturabilirsiniz. Fare uzaklaştığında yalnızca sepetinizdeki koltuklar sarı kalır ve onay işareti taşır.
- Koltuğa oturulduğunda fragman sesi ortam düzeyinden sinema düzeyine yükselir ve alt çubukta **Görüş Analizi** kartı açılır; gerçek 3B koordinatlardan hesaplanan perdeye mesafe (`m`), dikey bakış açısı (`°`), yatay perde görüş açısı (`°`), tahmini konfor puanı (`%`, yanındaki **?** düğmesiyle hesaplama açıklaması) ve akustik odak bölgesi seçime göre anlık güncellenir. Ön sıralarda (A–C) isteğe bağlı **Perdeyi sığdır / Gerçek açı** geçişi kullanılabilir.
- Salonu sürükleyerek döndürün, sağdaki kamera düğmeleriyle ön/arka görünüm arasında geçiş yapın, tekerlekle veya iki parmakla yakınlaşın. Üst çubuktaki güneş/ay simgesiyle salon ışıklarını kısabilir, hoparlör simgesiyle (veya koltuk içi ses düğmesiyle) fragman ve sinema seslerini tek tıkla açıp kapatabilirsiniz.
- Fragmanı duraklatma düğmesiyle kontrol edebilirsiniz; genel görünüme dönüldüğünde veya yan koltuğa geçildiğinde fragman kesintisiz devam eder. Cihazınızda hareket azaltma açıksa oynat düğmesine basarak başlatın. Koltukta sürükleyerek çevreye bakın, yön tuşlarıyla komşu boş koltuklara geçin, **Esc** ile salona dönün. **Seç** koltuğu sepete ekler (en fazla 6 koltuk seçilebilir; 7. koltuk denemesinde uyarı gösterilir ve mevcut seçimle devam edilebilir).
- **2B** planında **3B’de otur** açıkken boş bir koltuğa dokununca kamera doğrudan o koltuğun göz hizasına iner. **2B plana dön** veya **Esc** ile sepeti değiştirmeden plana dönebilirsiniz. **Hızlı seç** ile 2B plandan ayrılmadan koltuk ekleyip çıkarabilirsiniz. 3B/WebGL yüklenemezse sistem otomatik olarak 2B hızlı seçime geçer.
- **Devam et** ile özeti açın. İletişim alanlarında örnek olarak `Deniz Örnek`, `deniz@example.com` ve `05551234567` kullanabilirsiniz. **Örnek kartı doldur** düğmesine basın (gerçek kart bilgisi girmeyin).
- QR kodlu bileti PNG olarak indirin. Kodunuzu ve koltuklarınızı aynı tarayıcıda **Biletlerim** üzerinden tekrar görüntüleyebilirsiniz.

## İki farklı senaryo karşılaştırması (örnek test)

Özgün işlevin farklı seçimlere göre nasıl değiştiğini doğrulamak için aynı seansta ön yan ve orta merkezden iki boş koltuğu karşılaştırabilirsiniz:

| Özellik | A2 (Ön yan koltuk) | F6 (Orta merkez koltuk) |
|---|---|---|
| Perdeye mesafe | 9,3 m | 15,2 m |
| Dikey bakış açısı | +21° | +5° |
| Yatay perde görüşü | 75° | 50° |
| Tahmini konfor puanı | %48 | %90 |
| Görüş etiketi / Akustik | Ön Yan Açı · Ön Sahne | Sinematik Odak · Atmos Odak |
| Bilet fiyatı (hizmet bedeli hariç) | 180 TL (Standart) | 240 TL (Premium) |

> **Not:** Konfor puanı (`wwwroot/sightline.js`), salonun gerçek 3B geometrisinden hesaplanan yatay görüş açısı (ideal ~42°), dikey bakış açısı ve merkezden sapma açısına göre 48–99 aralığında üretilen proje içi bir tahmini değerlendirme modelidir.

## Yapay Zekâ Kullanımı

Projenin geliştirilme sürecinde yapay zekâ araçlarından aşağıdaki alanlarda destek alınmıştır:

- 3B sinema salonu sahnesine animasyonların (perde açılışı, merdiven tırmanışı, projektör ışık hüzmesi, koltuk geçişleri) ve isteğe bağlı Web Audio ses efektlerinin eklenmesi,
- `wwwroot/sightline.js` dosyasında 3B koordinatlara dayalı görüş açısı ve tahmini konfor metriği hesaplamasının geliştirilmesi,
- Dolu koltuklara ücretsiz Sketchfab CC lisanslı 4 oturan 3B izleyici modelinin (`wwwroot/models/woman1.glb`, `woman2.glb`, `man1.glb`, `man2.glb` — `InstancedMesh`) entegrasyonu ve koltuk hizalamasının düzeltilmesi,
- **İçerik ve medya optimizasyonu:** Eğitim amaçlı ticari olmayan bu final projesinde 5 filmin resmi afişleri (`wwwroot/posters/`), 16:9 kapak görselleri (`wwwroot/backdrops/`) ve H.264 + AAC ile optimize edilmiş 18 saniyelik sesli fragman kesitleri (`wwwroot/trailers/0.mp4`–`4.mp4`, toplam ~13 MB) entegre edilmiştir.
- Mobil ekran (dikey `390×844`, `320×568` ve yatay `844×390`) düzeni, mobil giriş animasyonu hizalaması ve MonsterASP.NET IIS yayın yapılandırması (`Program.cs`, `web.config`).

**Kontrol ve doğrulama süreci:** Üretilen tüm kodlar incelenmiş, proje .NET 10 SDK ile 0 hata ve 0 uyarı ile derlenmiştir. Yerel ve canlı ortamda A2–F6 koltuk karşılaştırması, 7 koltuk sınır ve eksik form hata bildirimleri, mobil görünüm taşma kontrolleri, örnek ödeme ile PNG bilet üretimi ve arkadaş kullanıcı denemesi bizzat çalıştırılarak doğrulanmıştır.

## Kod yapısı

| Dosya | Görevi |
|---|---|
| Program.cs | MVC, servisler ve istek doğrulama |
| Controllers/CinemaController.cs | Ana görünüm, doluluk, bilet geçmişi ve rezervasyon istekleri |
| Models/Cinema.cs | Seans üretimi, fiyatlandırma, model doğrulama ve kayıt |
| Views/Cinema/Index.cshtml | Razor görünümü, başlangıç verileri ve import map |
| wwwroot/hall.js | 3B salon, koltuklar, aydınlatma, kamera ve perde |
| wwwroot/auditorium.js | Tavan, kumaş kıvrımları, sahne çerçevesi, hoparlörler ve perde ışığı |
| wwwroot/app.js | Arayüz durumu, sepet, 2B plan ve deneme ödemesi |
| wwwroot/marquee.js | Ana sayfadaki 16:9 film kapak görselleri (`wwwroot/backdrops/`) |
| wwwroot/entrance.js | Fuaye, seans panosu ve hareketli kapılar |
| wwwroot/upholstery.js | Kavisli koltuk geometrisi ve deri yansımaları |
| wwwroot/trailer.js | Three.js VideoTexture ile perdede sesli MP4 fragman oynatma, mekânsal ses düzeyi, duraklatma ve yedek perde |
| wwwroot/trailers/ | Film kimliğine göre `0.mp4`–`4.mp4` arasında beş adet 18 saniyelik sesli cinemascope (`1280×520`) fragman kesiti |
| wwwroot/posters/ & backdrops/ | Beş film için optimize edilmiş HD afiş ve 16:9 sahne kapak görselleri |
| wwwroot/art.js | Film afiş yolları, QR kodu ve PNG bilet üretimi |
| wwwroot/audience.js | Dolu koltuklara 4 gerçekçi 3B oturan izleyici (`InstancedMesh` + Mixamo oturma pozu) |
| wwwroot/models/ | Dolu koltuklarda kullanılan 4 adet ücretsiz Sketchfab oturan izleyici `.glb` modeli |
| wwwroot/sightline.js | Gerçek 3B geometriden görüş açısı ve konfor analizi |
| wwwroot/sound.js | Web Audio API ile harici dosya gerektirmeyen isteğe bağlı sinema ses efektleri |
| wwwroot/cinema.css | Duyarlı yerleşim, cam paneller, mikro-animasyonlar ve hareket tercihleri |

## Demo verileri

Her seansın başlangıç doluluğu, seans kimliğinden üretilir. Sunucu sipariş sırasında koltukların hâlâ boş olduğunu kontrol eder, fiyatları kendi listesinden hesaplar ve her bilet için 12 TL hizmet bedeli ekler. Aynı koltuğun ikinci kez alınması engellenir.

Uygulama ilk rezervasyonda `App_Data/bookings.json` dosyasını oluşturur. Dosya tek sunucu sürecinde kullanım için tasarlandı. Sunucu iletişim bilgilerini doğrular ve bunları kayıt dosyasına yazmaz. Kart alanları tarayıcıda kalır. Bilet geçmişi, 90 günlük ziyaretçi çereziyle eşleştirilir. Çerez silinirse o tarayıcı eski biletleri listeleyemez. Sunucu yeniden başlatıldığında açık formlar için sayfayı yenileyin.

Sunum özeti ve referansa göre yapılan sadeleştirmeler [SUNUM.md](SUNUM.md) dosyasındadır.
