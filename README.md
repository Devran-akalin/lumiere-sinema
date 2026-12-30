# Lumière | Sinema bilet sistemi

ASP.NET Core MVC (.NET 10) ve Three.js ile geliştirilen Türkçe bir üniversite final projesi. Beş kurgusal film için seans seçebilir, 3B sinema salonunda koltukların perdeye gerçek bakış açısını ve görüş metriklerini deneyebilir, ardından QR kodlu örnek bilet üretebilirsiniz.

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
- **Fuayeye geç** ile film afişi, seans panosu ve ışıklı salon kapısı açılır. **Salona gir** düğmesine veya kapıya dokunun. Kamera sağdaki alt geçitten salona girer, ışıklı merdiven boyunca yükselir ve genel görünüme geçer. Sağdaki **Merdiven görünümü** düğmesiyle tekrar merdivenin başına dönün.
- **Fuaye** düğmesiyle kapıya, **Ana sayfa** ile film listesine dönebilirsiniz. Bir seansı değiştirmek için alt çubuktaki afişe tıklayın.
- **Önizle** önerilen koltuğa gider. Fare boş bir koltuğun üzerindeyken göz simgesi görünür. Fare uzaklaştığında yalnızca sepetinizdeki koltuklar sarı kalır ve onay işareti taşır. Herhangi bir boş koltuğa tıklayarak da o noktaya geçebilirsiniz.
- Salonu sürükleyerek döndürün. Sağdaki kamera düğmeleriyle koltukların ön ve arka görünümü arasında geçiş yapabilirsiniz. Tekerlekle veya iki parmakla yakınlaşabilirsiniz. Güneş veya ay simgesine dokunarak salon ışıklarını kademeli olarak kısabilir veya açabilirsiniz.
- Koltuğa oturunca seçtiğiniz filmin 18 saniyelik sessiz fragmanı döngüde oynar. Duraklatma düğmesiyle oynatmayı kontrol edin. Yan koltuğa geçince fragman kaldığı yerden devam eder. Cihazınızda hareket azaltma açıksa oynat düğmesine basarak başlatın. Koltukta sürükleyerek çevreye bakın. Yön tuşları ilk uygun komşuya gider. **Esc** salona döner. **Seç** koltuğu sepete ekler. En fazla altı koltuk seçebilirsiniz.
- **2B** planında **3B’de otur** açıkken boş bir koltuğa dokunun. Kamera o koltuğun göz hizasına iner. **2B plana dön** veya **Esc** ile sepeti değiştirmeden plana dönebilirsiniz. **Seç** koltuğu sepete ekler ve plana geri döner. **Hızlı seç** ile 2B plandan ayrılmadan koltuk ekleyip çıkarabilirsiniz. Klavyede Tab ve yön tuşlarıyla gezinip Enter veya Boşluk ile işlemi uygulayın. 3B yüklenemezse hızlı seçim açılır.
- **Devam et** ile özeti açın. İletişim alanlarında örnek olarak Deniz Örnek, deniz@example.com ve 05551234567 kullanabilirsiniz. **Örnek kartı doldur** düğmesine basın. Gerçek kart bilgisi girmeyin.
- Bileti PNG olarak indirin. Kodunuzu ve koltuklarınızı aynı tarayıcıda **Biletlerim** üzerinden tekrar görüntüleyebilirsiniz.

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
| wwwroot/marquee.js | Ana sayfadaki film manzaraları |
| wwwroot/entrance.js | Fuaye, seans panosu ve hareketli kapılar |
| wwwroot/upholstery.js | Kavisli koltuk geometrisi ve deri yansımaları |
| wwwroot/trailer.js | Three.js VideoTexture ile perdede oynatma, duraklatma ve kaynakların serbest bırakılması |
| wwwroot/trailers/ | Film kimliğine göre 0.webm ile 4.webm arasında beş özgün VP8 videosu |
| wwwroot/art.js | Prosedürel afişler, QR kodu ve PNG bilet |
| wwwroot/audience.js | Dolu koltuklara 4 gerçekçi 3B oturan izleyici (`InstancedMesh` + Mixamo oturma pozu) |
| wwwroot/models/ | Dolu koltuklarda kullanılan 4 adet ücretsiz Sketchfab oturan izleyici `.glb` modeli |
| wwwroot/sightline.js | Gerçek 3B geometriden görüş açısı ve konfor analizi |
| wwwroot/sound.js | Web Audio API ile harici dosya gerektirmeyen isteğe bağlı sinema ses efektleri |
| wwwroot/cinema.css | Duyarlı yerleşim, cam paneller, mikro-animasyonlar ve hareket tercihleri |

## Demo verileri

Her seansın başlangıç doluluğu, seans kimliğinden üretilir. Sunucu sipariş sırasında koltukların hâlâ boş olduğunu kontrol eder, fiyatları kendi listesinden hesaplar ve her bilet için 12 TL hizmet bedeli ekler. Aynı koltuğun ikinci kez alınması engellenir.

Uygulama ilk rezervasyonda `App_Data/bookings.json` dosyasını oluşturur. Dosya tek sunucu sürecinde kullanım için tasarlandı. Sunucu iletişim bilgilerini doğrular ve bunları kayıt dosyasına yazmaz. Kart alanları tarayıcıda kalır. Bilet geçmişi, 90 günlük ziyaretçi çereziyle eşleştirilir. Çerez silinirse o tarayıcı eski biletleri listeleyemez. Sunucu yeniden başlatıldığında açık formlar için sayfayı yenileyin.

Sunum özeti ve referansa göre yapılan sadeleştirmeler [SUNUM.md](SUNUM.md) dosyasındadır.
