# Kıyıda · Başvurdum, Kabul Edildim mi?

[Filmi izle ve iki akışı dene](https://maydalabs.github.io/kiyida/)

Moda sahilindeki temizlik için son bir yer kaldı. Gönüllü ve dernek aynı kararı iki farklı ekrandan takip ediyor.

[hangel İmece](https://hangel.org/imece) gönüllünün başvurusunu kuruluşun değerlendirdiğini anlatıyor. Bu bağımsız örnekteki yedek liste, iptal ve yeniden değerlendirme kuralları tasarım önerisidir. Gerçek bir hangel ekranı veya entegrasyonu değildir. Kişiler ve etkinlik kurgusaldır.

## Deneme

1. Deniz adına **Gönüllü ol** düğmesine bas. Başvuru alındığı hâlde son yer hâlâ açık.
2. Kıyı Ekibi tarafında **Ekin’i onayla**. Deniz yedekte, kontenjan dolu.
3. **EN** ile dili değiştir, ardından **TR** ile geri dön. Karar korunur.
4. Ekin satırında **Vazgeçti** düğmesine bas. Yer açılır ve Deniz yeniden incelemeye alınır.
5. **Deniz’i onayla**. Artık buluşma bilgileri görünür. **Geri al** ile önceki kararı değiştir veya **Baştan** ile başka bir yolu dene.

## İki onay, tek yer

[İki onayı karşılaştır](https://maydalabs.github.io/kiyida/#iki-onay) bölümünde koordinatörlerin isteklerinin geliş sırasını seç. İkisi de aynı listeyi (v1) gördü. İlk onay listeyi v2’ye taşır. Geç gelen istek v1’e ait olduğu için sonuç değişmez. Katılımcı vazgeçince yer açılır (v3). **Eski onayı tekrar dene** düğmesi bu kez boş yer olsa bile eski bir kararın neden uygulanmaması gerektiğini gösterir. Güncel listeyle verilen yeni onay v4’ü oluşturur. Bu ayrı senaryo ilk bölümdeki seçimleri korur.

25 saniyelik filmde özgün enstrümantal müzik ve Türkçe yazılar, Türkçe ve İngilizce altyazılar bulunur. Örnek akış isteğe bağlıdır. Klavyeyle Tab, Enter ve Escape kullanılabilir. Tasarım notlarında filmin özeti de vardır.

## Uygulama ve test

Next.js App Router, React ve TypeScript kullanıldı. İki kart aynı işlem geçmişinden beslenir. Her adımda kurallar mevcut duruma uygulanır. Dil seçimi işlem geçmişinden ayrı tutulur. Geçersiz veya tekrarlanan onaylar yeni kayıt oluşturmaz. Önceki adıma dönüp farklı bir işlem yapmak sonraki kararları değiştirir.

- `lib/flow.ts` tek yer için geçerli durum geçişlerini tanımlar.
- `lib/race.ts` iki olası onay sırasını, liste sürümlerini ve eski isteklerin reddini modeller.
- `lib/story.ts` geri alma, yineleme, örnek akış ve iki dilin metinlerini içerir.
- `test/` ulaşılabilen 11 durumu, 66 durum ve işlem eşleşmesini, kararları değiştirmeyi ve örnek akışı test eder.
- `app/` iki görünümü, kısayolları, film oynatıcısını ve tasarım notlarını içerir. Afiş yapay zekâ ile bu örnek için üretildi. Manrope lisansı public klasöründedir.

Node.js 24.22.1 ile denendi. Proje klasöründe çalıştırın.

```sh
npm ci --no-audit --no-fund
npm test
npm run typecheck
npm run build
```

Yerel deneme için `npm run dev` komutunu çalıştırıp `http://localhost:3000/kiyida/` adresini açın. Statik çıktı `out/` içine yazılır. GitHub Pages, main dalındaki `docs/` klasörünü kullanır. Derleme betiği yalnızca bu klasör yoksa ilk kopyayı ve `.nojekyll` dosyasını oluşturur. Yeni bir sürüm için derlenen `out/` içeriğini kontrol edip `docs/` kopyasını ayrıca güncelleyin. İsteğe bağlı `npm run offline` komutu çevrimdışı kullanım için bağımsız bir `Kiyida.html` oluşturur.

Bu çalışma tek bir sekmede çalışan bir benzetimdir. Yenilemek geçmişi temizler. Form göndermez, analitik çalıştırmaz, kalıcı veri yazmaz. Gerçek bir uygulamada yetki denetimi, eşzamanlı istekler için sunucu tarafında atomik kontenjan kontrolü, tekrarlanan isteklerin ayıklanması ve bildirimlerin işlem sonrasında gönderilmesi gerekir.
