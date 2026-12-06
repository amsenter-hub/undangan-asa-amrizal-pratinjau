# Website Undangan Asa & Amrizal (v3, Hijau Zaitun)

Website undangan statis: cover dengan nama tamu, lagu, kelopak berjatuhan, hitung mundur, profil mempelai, acara + Maps + kalender, cerita, cerita bergambar, galeri foto prewedding, amplop digital, RSVP dan buku ucapan (Google Sheets).

## Isi folder

| File | Fungsi |
| --- | --- |
| index.html | Struktur halaman |
| style.css | Tampilan (hijau zaitun, putih gading, emas muda) |
| script.js | Semua fitur |
| anim.js | Animasi (GSAP, Lenis, Sakura), ilustrasi bunga dari flora.js |
| data.js | **Semua data undangan. Ubah file ini saja.** |
| assets/img | Foto (sudah dikompres, data lokasi kamera dihapus) |
| assets/audio | Taruh lagu di sini dengan nama lagu.mp3 |
| vendor | Library: GSAP 3.13 (ScrollTrigger, SplitText, DrawSVG), MorphSVG), Lenis, Sakura.js, canvas-confetti, Swiper, GLightbox, Howler.js |
| apps-script/Code.gs | Backend RSVP untuk Google Sheets |

## Langkah 1. Lengkapi data

Buka data.js dengan Notepad atau VS Code. Ganti semua teks yang diawali `ISI:`, terutama tanggal, tempat, alamat, link Maps, nama orang tua, dan rekening.

## Langkah 2. Lagu

Salin file MP3 (di bawah 5 MB) ke assets/audio dan beri nama `lagu.mp3`. Tanpa file ini, tombol musik otomatis disembunyikan.

## Langkah 3. Coba di komputer

Klik dua kali index.html. Semua bagian tampil, hanya lagu dan RSVP yang butuh server.

## Langkah 4. Upload ke GitHub (tanpa Node.js, tanpa Git)

1. Login ke github.com, klik **New repository**.
2. Nama: `undangan-asa-amrizal`, pilih **Public**, klik **Create repository**.
3. Klik tautan **uploading an existing file**.
4. Buka folder `undangan-asa-amrizal` di File Explorer, pilih semua isinya (Ctrl+A), seret ke halaman GitHub.
5. Tunggu semua file selesai terunggah, lalu klik **Commit changes**.

Alternatif dengan Git (Command Prompt di folder ini):

```
git init
git add .
git commit -m "Undangan Asa & Amrizal"
git branch -M main
git remote add origin https://github.com/amazingdaywithasa/amazingdaywithasa.github.io.git
git push -u origin main
```

## Langkah 5. Aktifkan GitHub Pages

Repo > **Settings** > **Pages** > Source: **Deploy from a branch** > Branch: **main**, folder **/(root)** > **Save**.
Setelah 1–2 menit, undangan bisa dibuka di `https://amazingdaywithasa.github.io/`

## Langkah 6. RSVP dan ucapan ke Google Sheets

1. Buka sheets.new (Google Sheet baru), beri nama "RSVP Asa & Amrizal".
2. Menu **Ekstensi** > **Apps Script**. Hapus isi editor, tempel seluruh isi `apps-script/Code.gs`, klik Simpan.
3. **Deploy** > **Deployment baru** > ikon roda gigi > **Aplikasi web**.
   Jalankan sebagai: **Saya**. Yang memiliki akses: **Siapa saja**. Klik **Deploy** dan izinkan akses.
4. Salin **URL aplikasi web** (berakhiran `/exec`).
5. Tempel ke data.js: `RSVP_ENDPOINT: "https://script.google.com/macros/s/.../exec"`, lalu upload ulang data.js ke GitHub.

Bila belum sempat, isi `whatsappRSVP` di data.js, maka RSVP dikirim lewat WhatsApp.

## Langkah 7. Link per tamu

Tambahkan `?to=` dan nama tamu, spasi diganti `+`:

```
https://amazingdaywithasa.github.io/?to=Bapak+Budi+Santoso
```

## Mengubah foto

Ganti file di assets/img dengan nama yang sama (sampul.jpg, pembuka.jpg, asa.jpg, amrizal.jpg, penutup.jpg, cerita-1..6.jpg, galeri-01..12.jpg), atau ubah daftar `galeri` di data.js. Usahakan tiap foto di bawah 400 KB.

## Memperbarui undangan (anti-cache)

Setiap kali file diubah, naikkan angka versi di tiga tempat dengan angka yang sama:
1. `window.VERSI = "..."` di bagian atas index.html
2. isi file `versi.txt`
3. `?v=...` pada tautan style.css dan file .js di index.html

Browser yang masih menyimpan halaman lama akan otomatis memuat ulang sekali ke versi terbaru.
