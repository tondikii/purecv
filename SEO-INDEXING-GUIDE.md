# Panduan Pendaftaran Prosume ke Google Search Console & Search Engine Lain

> Tujuan: membuat halaman utama Prosume (`https://prosume-ai.web.app/`) terindeks oleh Google, Bing (sekaligus DuckDuckGo), dan — opsional — Yandex/Baidu.
>
> Hanya `/` (landing) yang boleh diindeks. `/builder` sengaja `noindex` (meta robots + `robots.txt` + header `X-Robots-Tag` di `firebase.json` — sudah diatur di task T-56).

---

## 0. Prasyarat

Pastikan semuanya benar **sebelum** mendaftar:

1. 🚀 Situs sudah di-deploy dan bisa diakses: `https://prosume-ai.web.app/`
2. Meta tag SEO sudah terpasang di `<head>` (sudah dikerjakan di T-56). Cek dengan:

   ```powershell
   curl.exe -s https://prosume-ai.web.app/ | Select-Object -First 30
   ```

   Seharusnya ada: `<title>`, `meta name="description"`, `link rel="canonical"` (mengarah ke `https://prosume-ai.web.app/`), Open Graph, Twitter card, dan JSON-LD.

3. `robots.txt` dan `sitemap.xml` bisa diakses (HTTP **200**):

   ```powershell
   curl.exe -s -o NUL -w "%{http_code}\n" https://prosume-ai.web.app/robots.txt
   curl.exe -s -o NUL -w "%{http_code}\n" https://prosume-ai.web.app/sitemap.xml
   curl.exe -s https://prosume-ai.web.app/sitemap.xml
   ```

   Isi `sitemap.xml` harus persis satu URL: `https://prosume-ai.web.app/`.

> ⚠️ **JANGAN pasang Google Analytics, pixel, atau beacon apa pun.** Aturan produk Prosume (`AGENTS.md:0`) membolehkan NOL request jaringan selain aset statis. Verifikasi Google Search Console **tidak butuh analytics** — cukup _verification file_ HTML atau meta tag.

---

## 1. Google Search Console (GSC)

### Langkah 1 — Tambah properti

1. Buka https://search.google.com/search-console → login dengan akun Google → **Add property**.
2. Karena domain `prosume-ai.web.app` di-hosting oleh Firebase (`*.web.app`), DNS-nya dikelola Google sehingga kamu **tidak bisa** memakai tipe **Domain** (butuh TXT record DNS sendiri). Gunakan tipe **URL prefix**:
   - **Property type:** URL prefix
   - **URL:** `https://prosume-ai.web.app/`
   - Klik **Continue**

### Langkah 2 — Verifikasi kepemilikan (pilih salah satu)

**Opsi A — Verification file / HTML file (disarankan, paling bersih):**

1. GSC akan memberi file bernama mis. `google1234abcd.html` dengan isi `google-site-verification: google1234abcd.html`.
2. Simpan file itu di repo ini: `public/google1234abcd.html` (Vite akan otomatis menyalinnya ke `dist/`).
3. Build & deploy ulang:

   ```powershell
   npm.cmd run build
   firebase deploy --only hosting
   ```

4. Pastikan file bisa diakses (harus `200`):

   ```powershell
   curl.exe -s -o NUL -w "%{http_code}\n" https://prosume-ai.web.app/google1234abcd.html
   ```

5. Kembali ke GSC → klik **Verify**.

**Opsi B — Meta tag:**

1. GSC memberi snippet: `<meta name="google-site-verification" content="...">`.
2. Tempel di `<head>` `index.html` (dekat meta tag yang lain), lalu build & deploy ulang.
3. Klik **Verify**.

### Langkah 3 — Submit sitemap

1. Sidebar kiri GSC → menu **Sitemaps**.
2. Isi field dengan: `sitemap.xml` (jangan tulis URL penuh).
3. Klik **Submit**.

Butuh beberapa menit sampai beberapa jam sampai statusnya berubah dari _Couldn't fetch_ → _Success_. Jangan khawatir jika awalnya _Couldn't fetch_ — itu normal untuk properti baru.

### Langkah 4 — Minta indexing halaman utama

1. Sidebar kiri → **URL Inspection**.
2. Tempel `https://prosume-ai.web.app/` → Enter.
3. Jika Google sudah merayapi, muncul tombol **Request indexing** → klik. Untuk situs yang amat baru, tombol ini muncul setelah crawl pertama; jika belum ada, cukup tunggu beberapa hari lalu cek lagi.

> Hanya halaman utama yang di-submit. `/builder` sengaja `noindex` — tidak perlu dan tidak boleh di-submit.

### Langkah 5 — Verifikasi hasil via "live"/rendered page

Di **URL Inspection** untuk `https://prosume-ai.web.app/`:

- Pastikan status: **Indexed** (atau minimal _Crawled_), bukan _Crawled – currently not indexed_.
- **View rendered page / Live test**: pastikan Google melihat isi halaman (hero, H1, H2), karena Prosume adalah SPA yang me-render konten via JavaScript. Jika snapshot kosong, biasanya hanya antrean render — cek lagi beberapa hari kemudian.

### Langkah 6 — Cek kehadiran di hasil pencarian

Setelah beberapa hari:

```powershell
# buka https://www.google.com lalu ketik:  site:prosume-ai.web.app
```

Satu hasil yang muncul (halaman utama) = sukses.

---

## 2. Bing Webmaster Tools (mencakup Bing + DuckDuckGo)

> DuckDuckGo mengambil hasil dari indeks Bing, jadi mendaftar di Bing otomatis mencakup DuckDuckGo.

### Opsi 1 — Impor dari Google Search Console (paling cepat)

1. Buka https://www.bing.com/webmasters → login (bisa pakai akun Microsoft).
2. **Import from Google Search Console** → ikuti dialog → pilih properti `https://prosume-ai.web.app/`.
3. Verifikasi ikut terimpor; tunggu beberapa menit sampai properti aktif.

### Opsi 2 — Daftar manual

1. **Add site** → masukkan `https://prosume-ai.web.app/`.
2. Verifikasi via **meta tag**: Bing memberi `<meta name="msvalidate.01" content="...">` → tempel di `<head>` `index.html`, build & deploy ulang, lalu klik verify.
   (Alternatif: file HTML `BingSiteAuth.xml` di `public/`, build & deploy.)
3. Setelah aktif → menu **Sitemaps** → `sitemap.xml` → submit.

---

## 3. Search Engine Lain (opsional, sesuai target audiens)

| Mesin pencari                   | URL pendaftaran             | Metode verifikasi                             |
| ------------------------------- | --------------------------- | --------------------------------------------- |
| **Yandex** (Rusia & sekitarnya) | https://webmaster.yandex.ru | Meta tag `yandex-verification` atau file HTML |
| **Baidu** (China)               | https://zhanzhang.baidu.com | File HTML (`BaiduSiteAuth`)                   |

Polanya sama untuk keduanya: daftar → verifikasi (file/meta tag) → submit `sitemap.xml`. Langkah ini hanya relevan jika ada target pasar di wilayah tersebut.

---

## 4.5 Daftar Target Keyword SEO (sumber: `src/lib/seo.ts` & `AGENTS.md`)

Gunakan bagian ini untuk tes satu per satu. Setiap keyword harus muncul di hasil pencarian (`site:prosume-ai.web.app`) atau setidaknya di snapshot/index halaman utama.

| No  | Keyword / Frasa                   | Sumber (`seo.ts`)                                         | Lokasi tag / elemen                      |
| --- | --------------------------------- | --------------------------------------------------------- | ---------------------------------------- |
| 1   | `Prosume`                         | `title`, `jsonLd.name`, `og.title`, `twitter.title`       | `<title>`, JSON-LD, OG, Twitter          |
| 2   | `free resume builder`             | `title`, `description`, `jsonLd.featureList`, `AGENTS.md` | `<title>`, `<meta description>`, JSON-LD |
| 3   | `CV maker`                        | `title`, `description`, `jsonLd.featureList`              | `<title>`, `<meta description>`, JSON-LD |
| 4   | `CV builder`                      | `description`, `jsonLd.featureList`                       | `<meta description>`, JSON-LD            |
| 5   | `resume maker`                    | `jsonLd.featureList`, `AGENTS.md`                         | JSON-LD                                  |
| 6   | `offline resume builder`          | `title`, `jsonLd.featureList`, `AGENTS.md`                | `<title>`, JSON-LD                       |
| 7   | `ATS-ready templates`             | `jsonLd.featureList`, `AGENTS.md`                         | JSON-LD                                  |
| 8   | `no account` / `needs no account` | `description`, `jsonLd.featureList`                       | `<meta description>`, JSON-LD            |
| 9   | `privacy-first`                   | `jsonLd.featureList`, `AGENTS.md`                         | JSON-LD                                  |
| 10  | `ATS-friendly resume maker`       | `description`                                             | `<meta description>`                     |
| 11  | `resume builder no account`       | `AGENTS.md` §9                                            | Target pencarian                         |
| 12  | `privacy resume builder`          | `AGENTS.md` §9                                            | Target pencarian                         |

> **Catatan tes:** Buka `https://prosume-ai.web.app/`, lalu di Google Search Console → URL Inspection → ketik URL utama, kemudian periksa snapshot rendered. Keyword di atas harus terlihat di teks halaman (judul, deskripsi, atau FAQ). Untuk tes manual di Google: ketik `"free resume builder" "prosume"` atau `site:prosume-ai.web.app`.

---

## 4. Aturan kunci yang sudah terpasang di repo (jangan diubah sembarangan)

- ✅ Landing `/` → `index, follow` (meta robots + canonical `https://prosume-ai.web.app/`)
- ✅ Builder `/builder` → `noindex, nofollow` (meta robots + `robots.txt` + header `X-Robots-Tag` di `firebase.json`)
- ✅ `sitemap.xml` hanya 1 URL: `https://prosume-ai.web.app/`
- ✅ `robots.txt` mengarahkan sitemap ke domain live
- 🔒 Privasi: tanpa Google Analytics / pixel / beacon apa pun. Kalau suatu saat GSC meminta "tag Google", **abaikan** — verifikasi cukup dengan file/meta tag.

---

## 5. Checklist penyelesaian

- [x] `https://prosume-ai.web.app/` terbuka (HTTP 200)
- [ ] Verifikasi GSC sukses (URL prefix)
- [ ] Sitemap ter-submit dan berstatus _Success_ di GSC
- [ ] URL Inspection: `/` berstatus **Indexed** (minimal _Crawled_)
- [ ] Render snapshot Google menampilkan konten (H1/H2) — bukan halaman kosong
- [ ] Bing Webmaster Tools aktif (impor GSC atau manual)
- [ ] (Opsional) Yandex / Baidu
- [ ] `site:prosume-ai.web.app` memunculkan halaman utama di Google

---

## 6. FAQ & Troubleshooting

**Berapa lama sampai muncul di Google?**
Situs baru umumnya butuh beberapa hari sampai beberapa minggu untuk dirayapi dan dirangkai. **Request indexing** via URL Inspection mempercepat langkah awal, tapi peringkat halaman 1 untuk keyword seperti _resume builder_ adalah soal otoritas domain, backlink, dan umur situs — realistis butuh waktu berminggu-minggu hingga berbulan-bulan.

**Kenapa sitemap "Couldn't fetch" di GSC?**
Biasanya normal di awal (beberapa menit–jam). Kalau lebih dari sehari: pastikan `curl` ke sitemap mengembalikan 200 dan `robots.txt` tidak memblokir. Selesai, klik **Resubmit**.

**Kenapa `/builder` tidak di-submit?**
Karena sengaja `noindex`. Halaman kerja internal tidak punya nilai SEO dan justru memboroskan crawl budget.

**Kenapa Google menampilkan "Crawled – currently not indexed"?**
Umum terjadi pada situs baru dengan sedikit konten. Solusinya: perkuat konten landing, tambah backlink, lalu gunakan URL Inspection untuk _Request indexing_ ulang. Jangan buat banyak halaman duplikat.

**Kalau nanti ganti domain ke `prosume.app`?**
Lakukan 301 redirect dari `prosume-ai.web.app` → `prosume.app`, ubah satu-satunya sumber URL (`src/lib/seo.ts`, `index.html`, `public/robots.txt`, `public/sitemap.xml`), lalu di GSC gunakan **Change of address**. Pastikan DNS `prosume.app` benar-benar milikmu dan aktif.

**Verifikasi file/meta tag gagal?**

- Pastikan file ada di `public/` dan sudah di-deploy (cek status `curl`).
- Pastikan isi file persis seperti yang GSC berikan (jangan diedit).
- Meta tag harus persis di dalam `<head>` (bukan `<body>`), lalu deploy ulang dan klik Verify kembali.
