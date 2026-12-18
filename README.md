# LabKu — Sistem Peminjaman Alat Lab Kampus

LabKu adalah aplikasi web untuk mengelola peminjaman alat
laboratorium kampus secara terpusat dan efisien.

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
- Saat pertama dibuka, pengguna langsung masuk halaman utama dan bisa
  melihat dashboard, kalender, katalog, serta riwayat sebagai tamu;
  login baru diminta saat mengajukan peminjaman atau membuka Panel Admin
- Halaman login di `login.html` dengan dua peran: mahasiswa dan admin
- Pendaftaran akun mahasiswa di `register.html` (nama, NIM, username,
  password); akun admin tidak bisa daftar bebas
- Informasi akun aktif tampil jelas di samping pencarian cepat;
  pengunjung yang belum masuk hanya melihat tombol **Masuk**
- Footer profesional dengan navigasi, layanan, akun, dan hak cipta
  tampil di setiap halaman
- Tampilan responsif untuk HP: topbar ringkas, statistik dua kolom,
  chip filter dan kalender bisa digeser, kartu alat satu kolom,
  navigasi bawah, serta form dan footer yang menyesuaikan layar kecil
- Setiap menu punya halaman sendiri: `index.html` (Dashboard),
  `kalender.html`, `alat.html`, `pinjam.html`, `riwayat.html`,
  dan `admin.html` (Panel Admin, khusus admin)
- Sidebar di laptop dan bottom navigation di HP, dengan menu aktif
  ditandai otomatis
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
- Database **MySQL** untuk data alat dan peminjaman, diakses frontend
  melalui API JSON **PHP** (`api.php`) dengan PDO prepared statement
- Mode demo `localStorage` otomatis hanya sebagai fallback di GitHub Pages
  atau saat API database belum tersedia
- Tampilan responsif untuk laptop dan HP
- Tombol reset untuk mengembalikan data demo

## Teknologi

- HTML5
- CSS3
- JavaScript
- PHP 8 dengan PDO
- MySQL / MariaDB
- `localStorage` hanya untuk fallback demo dan menyimpan tema

GitHub Pages hanya menjalankan file statis, jadi versi database penuh
harus dijalankan di XAMPP atau hosting yang mendukung PHP + MySQL.
Di GitHub Pages aplikasi tetap bisa dibuka sebagai demo lokal.

## Cara Menjalankan di Laptop

### Cara paling sederhana (mode demo)

1. Unduh atau clone repository ini.
2. Buka file `index.html` menggunakan browser.
3. Tanpa server PHP, aplikasi otomatis memakai data demo lokal.

### Menjalankan database PHP + MySQL di XAMPP

1. Nyalakan **Apache** dan **MySQL** di XAMPP.
2. Salin folder aplikasi ke `C:\xampp\htdocs\labku-train4best`.
3. Buka `http://localhost/phpmyadmin`, lalu impor file `database.sql`.
4. Buka `http://localhost/labku-train4best`. Halaman utama langsung
   tampil sebagai tamu; login diminta saat mengajukan peminjaman.

Konfigurasi bawaan `config.php` untuk XAMPP adalah host `127.0.0.1`,
database `labku`, user `root`, dan password kosong. Di hosting asli,
salin `config.local.example.php` menjadi `config.local.php` lalu isi
kredensial database hosting di file itu, atau atur environment variable
`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, dan `DB_PASS`.
`config.local.php` tidak ikut repository dan ZIP pembaruan, jadi update
folder berikutnya tidak menimpa kredensial hosting. Jangan menulis
password asli ke repo.

### Menggunakan VS Code Live Server

1. Buka folder aplikasi di Visual Studio Code.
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
├── login.html
├── register.html
├── admin.html
├── index.html
├── kalender.html
├── alat.html
├── pinjam.html
├── riwayat.html
├── api.php
├── config.php
├── database.sql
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

- `login.html` — login mahasiswa/admin saat mengajukan peminjaman atau
  membuka Panel Admin
- `register.html` — pendaftaran akun mahasiswa
- `admin.html` — panel admin untuk mengelola data alat
- `index.html` — halaman Dashboard
- `kalender.html` — halaman kalender peminjaman mingguan
- `alat.html` — halaman katalog alat
- `pinjam.html` — halaman formulir peminjaman
- `riwayat.html` — halaman riwayat dan ekspor CSV
- `api.php` — API JSON untuk membaca alat, membuat peminjaman,
  menandai kembali, dan menghapus peminjaman
- `config.php` — konfigurasi koneksi MySQL dari environment variable
- `database.sql` — skema tabel `tools` dan `loans` beserta data awal
- `assets/logo.svg` — logo utama LabKu
- `assets/favicon.svg` — ikon tab browser
- `css/style.css` — tampilan, warna, layout, dan responsivitas
- `js/app.js` — logika peminjaman, filter, validasi, koneksi API PHP,
  dan fallback demo `localStorage`
- `README.md` — dokumentasi aplikasi

## Cara Kerja Singkat

1. Data alat disimpan di tabel MySQL `tools`.
2. Data peminjaman disimpan di tabel MySQL `loans` dan terhubung ke
   alat melalui foreign key `tool_id`.
3. Frontend mengambil dan mengubah data melalui `api.php`.
4. Saat peminjaman dibuat, PHP memeriksa stok di dalam transaksi
   database agar dua peminjaman bersamaan tidak melewati stok.
5. Stok tersedia dihitung dari stok total dikurangi peminjaman yang
   `returned_at`-nya masih kosong.
6. Status terlambat ditentukan dengan membandingkan tanggal kembali
   dengan tanggal hari ini.
7. Jika API tidak tersedia, misalnya di GitHub Pages, frontend memakai
   data demo `localStorage` di browser masing-masing.

## Publikasi

### Hosting PHP + MySQL (versi database penuh)

1. Unggah seluruh file aplikasi ke hosting yang mendukung PHP dan MySQL.
2. Buat database dan user MySQL di panel hosting, lalu catat nama
   database, username, dan password yang dibuat panel.
3. Pilih database itu di phpMyAdmin, lalu impor `database-hosting.sql`.
   File hosting ini tidak membuat/memilih database sendiri karena nama
   database panel biasanya diberi prefix. Untuk XAMPP lokal tetap gunakan
   `database.sql`.
4. Salin `config.local.example.php` menjadi `config.local.php` di folder
   aplikasi hosting, lalu isi nama database, username, dan password dari
   panel. File ini jangan diunggah ke GitHub.
5. Buka `api.php?resource=tools` di domain aplikasi; respons
   `{"ok":true,...}` berarti database sudah terhubung.
6. Buka domain aplikasi dan pastikan halaman utama langsung tampil
   sebagai tamu, lalu coba login saat mengajukan peminjaman.
7. Segera ganti password admin bawaan setelah database terhubung.

### GitHub Pages (mode demo)

GitHub Pages tidak menjalankan PHP, jadi alamat Pages hanya menampilkan
mode demo lokal. Langkah mengaktifkannya:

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

- Manajemen akun dan reset password oleh admin
- Notifikasi pengingat pengembalian
- Laporan peminjaman dalam format PDF
- QR code untuk setiap alat

## Pembuat

**Rahmat Irfan**  
Mahasiswa STTI NIIT I-Tech


## Akun Login

| Peran | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Mahasiswa | `rahmat` | `user123` |

- Tamu bisa melihat halaman utama, kalender, katalog, dan riwayat
  tanpa login; NIM pada riwayat tamu ditampilkan tersamar. Mengajukan
  peminjaman tetap wajib login.
- Mahasiswa bisa daftar sendiri lewat `register.html`, lalu meminjam
  alat. Username/NIM yang sudah terdaftar ditolak.
- Admin punya Panel Admin untuk tambah/edit/hapus alat, serta bisa
  menandai pengembalian dan menghapus riwayat peminjaman.
- Di XAMPP, login diverifikasi ke tabel `users` di MySQL
  (password tersimpan sebagai hash bcrypt) dan sesi login dijaga
  session PHP. Database lama cukup impor `upgrade-auth.sql` sekali.
- Di GitHub Pages, akun demo yang sama dipakai secara lokal di browser.
- Ganti password bawaan ini sebelum dipakai beneran.
