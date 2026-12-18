# LabKu — Sistem Peminjaman Alat Lab Kampus

LabKu adalah aplikasi web sederhana untuk mengelola peminjaman alat
laboratorium kampus. Projek ini dibuat untuk pelatihan pemrograman web
di **Train4best**.

Mahasiswa dapat melihat stok alat, mencari alat, mengajukan peminjaman,
dan memantau status pengembalian. Sistem juga mendeteksi peminjaman
yang terlambat secara otomatis.

## Fitur

- Dashboard total alat, stok tersedia, alat dipinjam, dan keterlambatan
- Grafik stok tersedia per kategori dan alat paling sering dipinjam
- Katalog alat laboratorium dengan ikon visual untuk setiap alat
- Tombol **Pinjam Alat Ini** pada kartu alat yang langsung memilih alat
  di formulir
- Pencarian alat dari hero dan katalog
- Filter kategori, ketersediaan, dan status berbentuk chip
- Form peminjaman tiga langkah: data mahasiswa, pilih alat, lalu
  tanggal dan konfirmasi
- Error validasi ditampilkan di bawah field yang salah
- Ringkasan peminjaman sebelum data disimpan
- Stok tersedia berkurang otomatis saat alat dipinjam
- Status peminjaman yang rinci, termasuk **Kembali Besok (H-1)** dan
  **Terlambat sekian hari**
- Riwayat berbentuk tabel di laptop dan kartu di HP
- Tombol tandai kembali, hapus data, dan urungkan penghapusan
- Animasi angka dashboard, hover kartu, dan empty state berilustrasi
- Tema **Midnight Lab** hitam navy dan cyan sebagai tampilan utama,
  dengan mode terang yang tetap bisa dipilih dan tersimpan di browser
- Logo utama LabKu berbentuk monitor komputer dengan jalur sirkuit huruf L,
  tersedia sebagai `assets/logo.svg` dan favicon
- Seluruh ikon antarmuka memakai SVG garis yang konsisten, tanpa emoji
- Sidebar di laptop dan bottom navigation di HP
- Tipografi Plus Jakarta Sans untuk judul dan Inter untuk isi
- Kartu alat bergradasi per kategori, progress bar stok, dan peringatan
  stok tipis
- Detail alat dalam dialog berisi spesifikasi dan riwayat alat
- Dashboard bento: kembali hari ini, peringatan terlambat, aktivitas
  terbaru, dan alat terpopuler
- Kalender peminjaman mingguan
- Panel notifikasi untuk H-1, keterlambatan, dan stok habis
- Pencarian cepat dengan **Ctrl+K**
- Tombol melayang **Pinjam** di HP dan ekspor laporan CSV
- Tombol dan area sentuh minimal 44px, fokus keyboard terlihat, dan
  status memakai ikon plus teks
- Data tersimpan di browser menggunakan `localStorage`
- Tampilan responsif untuk laptop dan HP
- Tombol reset untuk mengembalikan data demo

## Teknologi

- HTML5
- CSS3
- JavaScript
- `localStorage` untuk penyimpanan data di browser

Projek ini tidak membutuhkan server atau database, sehingga dapat
dipublikasikan secara gratis menggunakan GitHub Pages.

## Cara Menjalankan di Laptop

### Cara paling sederhana

1. Unduh atau clone repository ini.
2. Buka file `index.html` menggunakan browser.

### Menggunakan VS Code Live Server

1. Buka folder projek di Visual Studio Code.
2. Pasang extension **Live Server**.
3. Klik kanan `index.html`.
4. Pilih **Open with Live Server**.

### Clone dari GitHub

```bash
git clone https://github.com/rahmattirfann-alt/labku-train4best.git
cd labku-train4best
```

Setelah itu buka `index.html` di browser.

## Struktur Folder

```text
labku-train4best/
├── index.html
├── assets/
│   ├── logo.svg
│   └── favicon.svg
├── css/
│   └── style.css
├── js/
│   └── app.js
├── README.md
└── .gitignore
```

Penjelasan file:

- `index.html` — struktur, isi halaman, dan sprite ikon SVG
- `assets/logo.svg` — logo utama LabKu
- `assets/favicon.svg` — ikon tab browser
- `css/style.css` — tampilan, warna, layout, dan responsivitas
- `js/app.js` — data alat, logika peminjaman, filter, validasi, dan
  penyimpanan `localStorage`
- `README.md` — dokumentasi projek

## Cara Kerja Singkat

1. Data alat disimpan dalam array `tools` di `js/app.js`.
2. Data peminjaman disimpan dalam array `loans`.
3. Stok tersedia dihitung dari stok total dikurangi peminjaman aktif.
4. Status terlambat ditentukan dengan membandingkan tanggal kembali
   dengan tanggal hari ini.
5. Setiap perubahan data disimpan ke `localStorage`, sehingga data
   tetap ada setelah halaman dimuat ulang di browser yang sama.

## Publikasi dengan GitHub Pages

1. Buka repository di GitHub.
2. Masuk ke **Settings**.
3. Pilih menu **Pages**.
4. Pada bagian **Build and deployment**, pilih
   **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`.
6. Klik **Save**.
7. Tunggu beberapa saat sampai GitHub menampilkan alamat website.

Alamat website biasanya berbentuk:

```text
https://rahmattirfann-alt.github.io/labku-train4best/
```

## Pengembangan Selanjutnya

- Login mahasiswa dan admin laboratorium
- Database MySQL
- Backend PHP atau Node.js
- CRUD data alat oleh admin
- Notifikasi pengingat pengembalian
- Laporan peminjaman dalam format PDF
- QR code untuk setiap alat

## Pembuat

**Rahmat Irfan**  
Mahasiswa STTI NIIT I-Tech  
Projek pelatihan pemrograman web Train4best
