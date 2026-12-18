# LabKu — Sistem Peminjaman Alat Lab Kampus

LabKu adalah aplikasi web sederhana untuk mengelola peminjaman alat
laboratorium kampus. Projek ini dibuat untuk pelatihan pemrograman web
di **Train4best**.

Mahasiswa dapat melihat stok alat, mencari alat, mengajukan peminjaman,
dan memantau status pengembalian. Sistem juga mendeteksi peminjaman
yang terlambat secara otomatis.

## Fitur

- Dashboard total alat, stok tersedia, alat dipinjam, dan keterlambatan
- Katalog alat laboratorium
- Pencarian alat berdasarkan nama
- Filter kategori dan ketersediaan
- Form peminjaman dengan validasi nama, NIM, alat, tanggal, dan keperluan
- Stok tersedia berkurang otomatis saat alat dipinjam
- Riwayat peminjaman dengan status **Sedang Dipinjam**, **Terlambat**,
  dan **Sudah Kembali**
- Tombol tandai kembali dan hapus data
- Filter riwayat berdasarkan status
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
├── css/
│   └── style.css
├── js/
│   └── app.js
├── README.md
└── .gitignore
```

Penjelasan file:

- `index.html` — struktur dan isi halaman web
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
