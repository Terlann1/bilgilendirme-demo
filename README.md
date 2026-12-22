# bilgilendirme-demo

Bilgilendirme Servisi'nin tıklanabilir prototipi. Ekranlar Figma'daki **dvx** dosyasından (Stepper ve Kanallar bölümleri, 21 kare) birebir üretildi.

## Akış

- **Anasayfa** → SMS kartındaki veya Son Gönderimler'deki "Kanala git" → **SMS Kanalı**
- **SMS Kanalı**: 4 sekme (Onay Öncesi, Onay, Gönderim, Son Bildirimler); her satırda **İşlem** menüsü
- **Yeni gönderim** (üst çubuk veya SMS Kanalı) → 4 adımlı sihirbaz
  1. Gönderim Türü: *Şablondan* (şablon listesi, Detay penceresi) veya *Sabit Metinli*
  2. İçerik: başlık, açıklama ve sabit metinde içerik yazılabilir; özet canlı güncellenir. Operatör, tarih ve saat seçilebilir
  3. Alıcılar: yükleme alanına tıkla veya dosya sürükle → kontrol ilerlemesi → alıcı listesi
  4. Test: aynı akış → **Kaydet** → SMS Kanalı
- Özet panelindeki **Düzenle** bağlantıları ve tamamlanan adımlar önceki adıma döner.

## Yapı

- `s/*.html`: Figma karelerinden üretilen ekranlar (auto-layout → flex, ölçüler, renkler, yazı stilleri, SVG ikonlar)
- `app.js`: yönlendirme ve etkileşimler
- `data.js`: İşlem menüleri ve şablon detay penceresi
- `fonts/`: Poppins, Inter, Roboto Flex (yerel)

Tasarım 1920 px genişliğinde. Daha dar ekranlarda sayfa orantılı küçülür.
