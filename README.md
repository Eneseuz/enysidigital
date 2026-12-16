# ENYSI DIGITAL — Digital Universe

Next.js + React Three Fiber ile geliştirilmiş, interaktif 3D dünya deneyimi sunan iki dilli (TR/EN) ajans sitesi.

## Çalıştırma

```bash
npm install
npm run dev
```

Ardından tarayıcıda http://localhost:3000 adresini aç (`/tr` sayfasına yönlendirir, İngilizce sürüm `/en` adresinde).

İlk `npm run dev` komutu, Natural Earth verisinden kıta noktalarını üretip `public/data/land.bin` dosyasına yazar. Dosya bir kez oluştuktan sonra tekrar üretilmez. Yeniden üretmek için: `node scripts/build-land-points.mjs --force`

Yayına alma: `npm run build` ve `npm start`. Vercel'e doğrudan bağlanabilir.

## Düzenlenecek yerler

| Ne | Nerede |
|---|---|
| WhatsApp numarası, e-posta, sosyal medya linkleri, alan adı | `src/config/site.ts` |
| Tüm metinler (TR / EN) | `src/i18n/dictionaries/tr.ts`, `en.ts` |
| Hizmet bağlantı noktaları (şehir, kablo yönü) | `src/data/services.ts` |
| Renkler, fontlar, boşluklar | `src/styles/tokens.css` |

E-posta ve sosyal medya alanları boş bırakıldığında sitede gösterilmez.

## Mimari

```
src/
  app/[locale]/        sayfa, layout, metadata, JSON-LD
  components/scene/    3D: Globe, LandDots, DataArcs, ServiceCable, Stage (kamera), Effects
  components/ui/       Nav, Hero, ServicesSection, ServicePanel, Projects, About, Contact, Footer
  shaders/             GLSL: kıta noktaları, atmosfer, kablo ışık akışı, veri yayları, parçacıklar
  store/               Zustand: hover / aktif hizmet / kalite seviyesi
  lib/rig.ts           scroll ↔ 3D sahne arasında kare başına paylaşılan değerler
scripts/build-land-points.mjs   kara maskesi → nokta matrisi
```

- Metin içeriği sunucuda HTML olarak üretilir (SEO). 3D sahne yalnızca tarayıcıda, sonradan yüklenir.
- Kalite seviyeleri: mobil ve zayıf cihazlarda bloom kapalı, daha düşük çözünürlük ve daha az geometri kullanılır. FPS düşerse kalite otomatik olarak iner.
- `prefers-reduced-motion` açıksa yumuşak kaydırma kapanır, dönüş yavaşlar.
- WebGL desteklenmeyen tarayıcılarda statik bir görsel ve hizmet listesi gösterilir.
