# Lumière | Sunum notu

**Projenin amacı** izleyicinin bilet almadan önce seçtiği koltuktan perdenin nasıl görüneceğini deneyebilmesi.

## Tasarım

Ana sayfadaki film seçimine göre geniş kapak görseli, tür, süre ve yaş bilgisi değişir. Fuayede aynı filmin afişiyle seans panosu, ışıklı kapının iki yanında yer alır. İçeri girince salon ekranın tamamını kaplar. Kömür tonlu akustik paneller, çift yönlü aplikler ve ışıklı basamaklar bakışı perdeye taşır. Koyu kırmızı koltukların arasında altın rengi, önizlenen veya seçilen yeri gösterir. Tavandaki gömme ışıklar, yan duvarlardaki hoparlörler ve perdenin iki yanındaki pileli bordo kumaşlar salonu tamamlar. Gösterim sırasında film için seçilen renkler koltuklara ve sahneye yansır. Film afişleri, deri dokusu ve perde görüntüsü kodla üretilir.

## Etkileşim

Ana sayfayı aşağı kaydırıp **Seans takvimi** bölümünde tarihi değiştirin. Filmlerin saatlerini karşılaştırıp bir seans seçin. Fuayede **Salona gir** düğmesine basın. Çift kapı açılınca kamera sağdaki alt geçitten içeri girer ve ışıklı merdiven boyunca yükselir. **Merdiven görünümü** düğmesiyle sıraları aşağıdan gösterin. Sıralar arasında 40 cm yükseklik farkı var. Genel görünüme dönüp F6 koltuğunu önizleyin. Kamera yaklaşık 1,5 saniyede göz hizasına iner. Fragmanı duraklatın, yan koltuğa geçin ve aynı kareyi yeni açıdan gösterin. Aşağı doğru bakarak ön sıradaki kavisli sırtlıkları ve deri üzerindeki dikişleri gösterin. Yön tuşlarıyla bir yan koltuğa geçin ve perde açısını karşılaştırın. **Seç** ile sepete ekleyin. **2B** planına geçerek seçimin korunduğunu gösterin. **3B’de otur** açıkken ön sırada boş bir koltuğa dokunun. Kamera doğrudan o koltuğa gider. **2B plana dön** ile sepete eklemeden önceki seçiminize dönün. Hareketi azaltma tercihi açıkken geçişler kısa kararmalarla yapılır.

## İşlevsellik

Ana sayfadan beş film arasında yumuşak kapak geçişleri (crossfade + Ken Burns) ve sıralı metin animasyonlarıyla seçim yapılır. Tarih ve saat seçimi dolu koltukları belirler. Fuayeden salona girildiğinde kamera merdivenlerden yükselerek perdeye dönük genel görünüme geçer, sahnedeki kadife perdeler ortadan iki yana açılır ve seçilen filmin fragmanı döngüde kesintisiz oynar. **Merdiven görünümü** düğmesine ilk basışta kamera merdivenin başına iner, ikinci basışta ışıklı basamaklardan animasyonlu biçimde yukarı tırmanarak genel görünüme çıkar. Dolu koltuklarda dört farklı gerçekçi 3B oturan izleyici yer alır; bilet satın alındığında yeni dolu koltuklarda da izleyiciler belirir. Herhangi bir boş koltuğa oturulduğunda gerçek 3B koordinatlardan hesaplanan **Görüş Analizi kartı** (perdeye mesafe, boyun/bakış açısı, yatay perde görüş açısı ve Dolby Atmos odak bölgesi) anlık güncellenir ve arka projektörden filmin renginde ışık hüzmesi ile süzülen toz zerrecikleri belirir. İsteğe bağlı sinema ses efektleri üst çubuktan açılıp kapatılabilir. Standart, Premium ve VIP fiyatları sırasıyla 180, 240 ve 320 TL'dir. Örneğin iki Premium bilet ve iki hizmet bedeli toplam 504 TL tutar. Sunucu, rezervasyonu kaydetmeden hemen önce koltukları ve fiyatı yeniden kontrol eder. Onay ekranında yazıcıdan çıkıyormuş gibi açılan, 3B eğimli ve parıltılı QR kodlu bilet PNG olarak indirilebilir.

## Kullanıcı Denemesi ve Tasarım Kararı

Teslim öncesinde canlı uygulama bağlantısı bir arkadaşıma telefondan ve bilgisayardan denetildi.

- **Gözlemlenen güçlük ve geri bildirim:** Karanlık 3B sinema salonunda (özellikle ışıklar kısıldığında) sadece koyu renk farkıyla ayrılan dolu koltuklar boş koltuklardan ilk bakışta yeterince seçilemiyordu; ayrıca arkadaşım dolu koltuklarda gerçekçi oturan izleyiciler olmasının doluluğu anında göstereceğini ve salonu daha canlı kılacağını belirtti.
- **Yapılan iyileştirme:** Dolu koltuklara 2 kadın ve 2 erkek olmak üzere dört farklı gerçekçi oturan 3B izleyici modeli (`wwwroot/audience.js`, `InstancedMesh` ile tek seferde dondurulmuş Mixamo oturma pozları) eklendi; modellerin sırtlık, minder ve zemin hizalaması koltuk ölçülerine göre ayarlandı. Ayrıca telefon ekranlarında (`≤ 480px`) yeni eklenen ses düğmesiyle üst çubukta oluşan taşma, salon içi logo sadeleştirmesiyle giderildi ve her ekranın telefonda taşmadan çalışması doğrulandı.

## Referansla farklar ve kapsam

- Videodaki genel açıya ulaşmadan önce projeye özel fuaye geçişi ekledim. Sağdaki döndürme düğmesiyle arka sıradan perdeye bakılabilir.
- Beş kurgusal film için özgün animasyonlarla 18 saniyelik sessiz fragmanlar hazırlandı. Three.js, seçilen filme ait WebM videosunu üç boyutlu perdeye yansıtır. VP8 desteği yoksa veya video yüklenemezse film adını taşıyan bir gökyüzü animasyonu gösterilir.
- Beş salon aynı 108 koltuklu modeli kullanıyor. Aplik ışığını dokularla, koltuk gölgelerini 2048 × 2048 gölge haritasıyla oluşturdum. Hedef 60 FPS, gerçek hız cihaza bağlı.
- Bilet başına 12 TL hizmet bedeli örnek olarak belirlendi. Ödeme simülasyondur. Banka, e-posta gönderimi, kullanıcı hesabı ve turnike bağlantısı yoktur. QR kodu rezervasyon numarasını içerir.
- Son teknoloji tercihi doğrultusunda proje ASP.NET Core MVC olarak yapılandırıldı. Razor görünümü, JavaScript modülleri ve CSS ayrı dosyalarda tutulur.
