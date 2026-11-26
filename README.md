# Tools

Tarayıcıda çalışan küçük metin araçları:

- **Metin karşılaştırma:** İki metindeki satır ve karakter farklarını gösterir; değişiklikler arasında gezinmeyi destekler.
- **JSON beautify:** JSON verisini doğrular ve seçilen girintiyle biçimlendirir.
- **Tek satıra indir:** Satır sonlarını ve ardışık boşlukları tek boşluğa dönüştürür.

Metinler sunucuya gönderilmez; araçlar işlemleri tarayıcıda yapar.

## Geliştirme

Node.js ve npm kurulu olmalıdır.

```bash
npm install
npm run dev
```

## Kontroller

```bash
npm run lint
npm run build
npm run preview
```

## Proje yapısı

```text
src/
  components/              # Araç seçimi ve paylaşılan arayüz bileşenleri
  features/
    json-formatter/        # JSON biçimlendirici
    single-line/           # Çok satırdan tek satıra dönüştürücü
    text-compare/          # Metin karşılaştırma arayüzü ve diff algoritması
  styles/                  # Araçlar arasında paylaşılan stiller
```
