# REST API CatatanKeuanganKu

**Backend Pengelolaan Keuangan Pribadi Berbasis REST API**

![Node.js](https://img.shields.io/badge/Runtime-Node.js-339933)
![Express.js](https://img.shields.io/badge/Framework-Express.js-black)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1)
![JWT](https://img.shields.io/badge/Authentication-JWT-orange)
![REST API](https://img.shields.io/badge/API-REST-blue)
![CRUDS](https://img.shields.io/badge/CRUDS-5%20Modules-success)
![Postman](https://img.shields.io/badge/Testing-Postman-FF6C37)

## 1. Informasi Project

| Keterangan | Informasi |
|---|---|
| Nama | Wulandhika Kurnaliawati |
| NIM | 20240140064 |
| Kelas | B |
| Mata Kuliah | Pengembangan Aplikasi Mobile (PAM) |
| Tahun | 2026 |
| Project | REST API CatatanKeuanganKu |
| Runtime | Node.js |
| Framework | Express.js |
| Database | PostgreSQL |
| Authentication | JSON Web Token (JWT) |
| Role | User |
| Jumlah Modul CRUDS | 5 |
| Jumlah Tabel Database | 6 |
| Client | Android Application |
| API Testing | Postman dan Automated Testing |

## 2. Deskripsi Project

REST API CatatanKeuanganKu merupakan backend yang dikembangkan untuk mendukung aplikasi Android CatatanKeuanganKu dalam mengelola data keuangan pribadi secara terstruktur, praktis, dan aman.

Backend menyediakan layanan autentikasi pengguna, pengelolaan kategori pribadi, transaksi keuangan, target tabungan, anggaran bulanan, tagihan, dashboard, dan profil pengguna.

REST API menggunakan Node.js dan Express.js dengan PostgreSQL sebagai database. Keamanan akses data menggunakan JSON Web Token (JWT) dan validasi kepemilikan data berdasarkan akun pengguna.

Backend terintegrasi dengan aplikasi Android yang dikembangkan menggunakan Kotlin, Jetpack Compose, dan arsitektur Model-View-ViewModel (MVVM).

### Tujuan Pengembangan Backend

- Menyediakan REST API untuk aplikasi Android CatatanKeuanganKu.
- Mengelola autentikasi dan sesi pengguna.
- Menyediakan penyimpanan data keuangan menggunakan PostgreSQL.
- Mengimplementasikan lima modul CRUDS.
- Menyediakan ringkasan dan perhitungan keuangan pengguna.
- Menjaga pemisahan data antar akun pengguna.
- Mengimplementasikan validasi input dan aturan bisnis aplikasi.
- Mendukung integrasi aplikasi Android melalui jaringan lokal.

## 3. Fitur Backend

### A. Authentication

- Registrasi pengguna.
- Login pengguna.
- Access token dan refresh token.
- Refresh token rotation.
- Verifikasi sesi pengguna.
- Logout.
- Validasi input autentikasi.
- Validasi email duplikat.
- Hashing password pengguna.
- Rate limiting pada endpoint autentikasi.

### B. Category CRUDS

| Operasi | Keterangan |
|---|---|
| Create | Menambahkan kategori pribadi |
| Read | Menampilkan daftar dan detail kategori |
| Update | Mengubah informasi kategori |
| Delete | Menghapus kategori |
| Search | Mencari dan memfilter kategori |

Fitur tambahan:

- Kategori pemasukan dan pengeluaran.
- Validasi nama kategori duplikat.
- Validasi kepemilikan kategori.
- Perlindungan penghapusan kategori yang sedang digunakan.
- Pemisahan kategori berdasarkan akun pengguna.

### C. Transaction CRUDS

| Operasi | Keterangan |
|---|---|
| Create | Menambahkan transaksi keuangan |
| Read | Menampilkan daftar dan detail transaksi |
| Update | Mengubah informasi transaksi |
| Delete | Menghapus transaksi |
| Search | Mencari dan memfilter transaksi |

Fitur tambahan:

- Transaksi pemasukan dan pengeluaran.
- Validasi nominal transaksi.
- Validasi tanggal transaksi.
- Validasi kategori transaksi.
- Validasi kepemilikan data.
- Filter berdasarkan jenis transaksi.
- Pengelolaan data transaksi berdasarkan akun pengguna.

### D. Savings Goal CRUDS

| Operasi | Keterangan |
|---|---|
| Create | Menambahkan target tabungan |
| Read | Menampilkan daftar dan detail target tabungan |
| Update | Mengubah informasi dan progres tabungan |
| Delete | Menghapus target tabungan |
| Search | Mencari target tabungan |

Fitur tambahan:

- Pengelolaan nominal target tabungan.
- Pengelolaan nominal tabungan terkumpul.
- Pembaruan progres tabungan secara manual.
- Perhitungan progres pencapaian target.
- Validasi kepemilikan target tabungan.

### E. Monthly Budget CRUDS

| Operasi | Keterangan |
|---|---|
| Create | Menambahkan anggaran bulanan |
| Read | Menampilkan daftar dan detail anggaran |
| Update | Mengubah informasi anggaran |
| Delete | Menghapus anggaran |
| Search | Mencari atau memfilter anggaran |

Fitur tambahan:

- Validasi kategori pengeluaran.
- Validasi periode anggaran.
- Validasi duplikasi anggaran.
- Perhitungan penggunaan anggaran.
- Perhitungan sisa anggaran.
- Perhitungan persentase penggunaan anggaran.
- Pemisahan anggaran berdasarkan akun pengguna.

### F. Bill CRUDS

| Operasi | Keterangan |
|---|---|
| Create | Menambahkan tagihan |
| Read | Menampilkan daftar dan detail tagihan |
| Update | Mengubah informasi dan status tagihan |
| Delete | Menghapus tagihan |
| Search | Mencari dan memfilter tagihan |

Fitur tambahan:

- Pengelolaan tanggal jatuh tempo.
- Pengelolaan nominal tagihan.
- Pengelolaan status Lunas dan Belum Lunas.
- Pembaruan status pembayaran secara manual.
- Validasi kepemilikan tagihan.
- Pelunasan tagihan tanpa membuat transaksi otomatis.

### G. Dashboard

- Ringkasan pemasukan.
- Ringkasan pengeluaran.
- Perhitungan saldo.
- Ringkasan penggunaan anggaran.
- Perhitungan sisa anggaran.
- Ringkasan keuangan berdasarkan periode pengguna.
- Penyediaan data statistik untuk visualisasi pada aplikasi Android.

### H. User Profile

- Menampilkan informasi pengguna.
- Mengubah nama dan email pengguna.
- Validasi keunikan email.
- Perlindungan akses profil menggunakan JWT.

### I. Multi-User Data Isolation

- Pemisahan data berdasarkan akun pengguna.
- Validasi kepemilikan data pada endpoint yang dilindungi.
- Pembatasan akses terhadap data milik pengguna lain.
- Penyimpanan data keuangan secara terpisah.
- Data pengguna tetap tersimpan setelah logout.

## 4. Progress Mingguan (Weekly Progress)

### Minggu 5 — 10–16 Desember 2026

**Pengembangan Backend dan REST API**

#### 14 Desember 2026 — Inisialisasi Backend dan Autentikasi

- **Inisialisasi Backend** (`a2b95a3`)
  - Membuat struktur awal project backend.
  - Menginstal dependencies yang dibutuhkan.

- **Environment Configuration** (`716cef4`)
  - Membuat template konfigurasi environment PostgreSQL dan JWT.

- **Database Schema** (`32daaf2`)
  - Membuat struktur database PostgreSQL yang terdiri dari enam tabel utama.

- **Database Connection** (`48d77c6`)
  - Mengimplementasikan PostgreSQL connection pool dan pemeriksaan koneksi database.

- **Express Application** (`8400215`)
  - Mengatur aplikasi Express, security middleware, dan endpoint health check.

- **Server Configuration** (`fd0cc68`)
  - Mengimplementasikan proses startup server dan graceful shutdown.

- **JWT Configuration** (`4109984`)
  - Mengatur konfigurasi autentikasi JWT dan keamanan password.

- **JWT Utilities** (`50d7106`)
  - Mengimplementasikan pembuatan dan verifikasi token serta hashing refresh token.

- **Authentication Validation** (`4d5a997`)
  - Mengimplementasikan validasi input autentikasi dan profil pengguna.

- **Validation Middleware** (`d80a45b`)
  - Membuat middleware validasi yang dapat digunakan kembali.

- **Authentication Middleware** (`46f1888`)
  - Mengimplementasikan verifikasi JWT dan pemeriksaan sesi aktif.

- **Authentication Service** (`1492e6a`)
  - Mengimplementasikan registrasi, login, refresh token rotation, dan logout.

- **Authentication Controller** (`e9b9013`)
  - Mengimplementasikan controller autentikasi dengan format respons API terstandarisasi.

#### 15 Desember 2026 — Penyesuaian SRS dan CRUDS Kategori

- **Penyesuaian Database dengan SRS** (`d0fc23d`)
  - Menyesuaikan struktur database PostgreSQL dengan kebutuhan akhir SRS.

- **Penyempurnaan JWT Utilities** (`db099b5`)
  - Menyesuaikan pengelolaan token dengan identifier BIGINT dan penyimpanan sesi.

- **Penyempurnaan Validasi Autentikasi** (`3ea753c`)
  - Menyesuaikan validasi autentikasi dan profil dengan kebutuhan SRS.

- **Penyempurnaan Authentication Service** (`b3fc963`)
  - Menyesuaikan autentikasi dan penyimpanan refresh token.

- **Penyempurnaan Authentication Middleware** (`a9205ab`)
  - Menyesuaikan verifikasi sesi dan kepemilikan data.

- **Penyempurnaan Authentication Controller** (`b57eb41`)
  - Menyesuaikan alur verifikasi sesi dan logout.

- **Authentication Routes** (`e526f4a`)
  - Mengimplementasikan endpoint autentikasi dengan validasi dan rate limiting.

- **Category Validation** (`f512d6a`)
  - Mengimplementasikan validasi input CRUDS kategori.

- **Category Service** (`68978bc`)
  - Mengimplementasikan logika pengelolaan kategori, kepemilikan, dan integritas data.

- **Category Controller** (`17a9f62`)
  - Mengimplementasikan controller kategori dengan format respons terstandarisasi.

- **Category Routes** (`8290e41`)
  - Mengimplementasikan endpoint CRUDS kategori yang dilindungi autentikasi.

- **Integrasi Category Routes** (`cdf7267`)
  - Mengintegrasikan endpoint kategori ke dalam aplikasi Express.

#### 16 Desember 2026 — Penyelesaian REST API Seluruh Modul

- **Transaction Validation** (`f625d00`)
  - Mengimplementasikan validasi input transaksi sesuai kebutuhan SRS.

- **Transaction Service** (`b28b6de`)
  - Mengimplementasikan logika CRUDS transaksi dan validasi kepemilikan kategori.

- **Transaction Controller** (`57ffa95`)
  - Mengimplementasikan controller transaksi dengan format respons terstandarisasi.

- **Transaction Routes** (`a95a7fb`)
  - Mengimplementasikan endpoint CRUDS transaksi yang dilindungi autentikasi.

- **Savings Goal Validation** (`8312989`)
  - Mengimplementasikan validasi input target tabungan.

- **Savings Goal Service** (`e9c8547`)
  - Mengimplementasikan logika target tabungan, perhitungan progres, dan kepemilikan data.

- **Savings Goal Controller** (`e3e0405`)
  - Mengimplementasikan controller target tabungan.

- **Savings Goal Routes** (`0748d12`)
  - Mengimplementasikan endpoint CRUDS target tabungan.

- **Budget Validation** (`0782eb5`)
  - Mengimplementasikan validasi anggaran bulanan.

- **Budget Service** (`d35aa3e`)
  - Mengimplementasikan perhitungan pengeluaran dan penggunaan anggaran secara otomatis.

- **Budget Controller** (`b7995d7`)
  - Mengimplementasikan controller anggaran bulanan.

- **Budget Routes** (`d9ea88c`)
  - Mengimplementasikan endpoint CRUDS anggaran bulanan.

- **Integrasi Budget Routes** (`400e942`)
  - Mengintegrasikan endpoint anggaran ke aplikasi Express.

- **Bill Validation** (`42340f0`)
  - Mengimplementasikan validasi input tagihan.

- **Bill Service** (`5373acd`)
  - Mengimplementasikan logika CRUDS tagihan, kepemilikan data, dan status pembayaran.

- **Bill Controller** (`1d3d896`)
  - Mengimplementasikan controller tagihan.

- **Bill Routes** (`27216d0`)
  - Mengimplementasikan endpoint CRUDS tagihan yang dilindungi autentikasi.

- **Integrasi Bill Routes** (`441db02`)
  - Mengintegrasikan endpoint tagihan ke aplikasi Express.

- **Dashboard Validation** (`fff65a4`)
  - Mengimplementasikan validasi periode dashboard.

- **Dashboard Service** (`41f1adb`)
  - Mengimplementasikan ringkasan keuangan dengan pemisahan data antar akun.

- **Dashboard Controller** (`9733941`)
  - Mengimplementasikan controller ringkasan keuangan.

- **Dashboard Routes** (`e4143d2`)
  - Mengimplementasikan endpoint dashboard yang dilindungi autentikasi.

- **Integrasi Dashboard Routes** (`fc6f7ee`)
  - Mengintegrasikan endpoint dashboard ke aplikasi Express.

- **User Profile Service** (`e067e68`)
  - Mengimplementasikan pengelolaan profil dengan validasi keunikan email.

- **User Profile Controller** (`4bf094b`)
  - Mengimplementasikan controller profil dengan respons terstandarisasi.

- **User Profile Routes** (`ef99e58`)
  - Mengimplementasikan endpoint profil yang dilindungi autentikasi.

- **Integrasi Final REST API** (`d590b68`)
  - Menyelesaikan integrasi endpoint profil dan seluruh modul utama REST API.

### Minggu 6 — 17–23 Desember 2026

**Penyempurnaan Backend dan Automated Testing**

#### 23 Desember 2026

- **Centralized Financial Validation** (`f7ed018`)
  - Mengembangkan validasi nominal keuangan terpusat.
  - Menyeragamkan validasi transaksi, target tabungan, anggaran, dan tagihan.

- **Local Network Access** (`c4d91cd`)
  - Menyesuaikan konfigurasi server agar REST API dapat diakses oleh perangkat Android fisik melalui jaringan lokal.

- **Isolated API Testing Environment** (`ff39a36`)
  - Membuat lingkungan REST API khusus pengujian.
  - Menggunakan tabel sementara PostgreSQL.
  - Membuat JWT secret pengujian secara acak.

- **REST API Integration Testing** (`914d0fb`)
  - Menambahkan automated testing untuk autentikasi dan lima modul CRUDS.
  - Menguji validasi nominal, tanggal, dan kepemilikan data.
  - Menguji pemisahan data antar pengguna.
  - Menguji progres tabungan manual dan pelunasan tagihan tanpa transaksi otomatis.

- **Financial Validation Unit Testing** (`8b306a1`)
  - Menambahkan unit test untuk validasi nominal keuangan.

- **Automated Testing Configuration** (`d1c1562`)
  - Mengatur konfigurasi npm test menggunakan Node.js Test Runner.

### Minggu 7 — 24–26 Desember 2026

**Pengujian Integrasi dan Finalisasi Dokumentasi Backend**

- **Integrasi REST API dengan Android**
  - Menggunakan REST API sebagai sumber data aplikasi Android.
  - Menghubungkan aplikasi Android dengan PostgreSQL melalui backend.
  - Menggunakan autentikasi JWT untuk mengakses fitur pribadi pengguna.

- **Pengujian Menggunakan Postman**
  - Menyiapkan collection REST API CatatanKeuanganKu.
  - Melakukan pengujian autentikasi pengguna.
  - Menyiapkan request registrasi, login, refresh token, dan logout.
  - Menyiapkan request pengujian kategori pribadi.
  - Menggunakan Bearer Token untuk mengakses endpoint yang dilindungi.

- **Pengujian Integrasi pada Perangkat Android Fisik**
  - Melakukan pengujian autentikasi.
  - Melakukan pengujian lima modul CRUDS.
  - Melakukan pengujian dashboard dan statistik keuangan.
  - Melakukan pengujian laporan keuangan.
  - Melakukan pengujian profil dan logout.
  - Melakukan pengujian pemisahan data antar akun melalui aplikasi Android.

- **Finalisasi Dokumentasi Backend**
  - Mendokumentasikan penggunaan Postman.
  - Menyusun ringkasan cakupan automated testing.
  - Memperbarui dokumentasi fitur dan arsitektur backend.
  - Menghubungkan dokumentasi backend dengan repository Android.
  - Menyelesaikan README backend untuk kebutuhan Project Akhir PAM 2026.

## 5. Teknologi yang Digunakan

| Teknologi | Keterangan |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Framework REST API |
| PostgreSQL | Relational database |
| JSON Web Token | Autentikasi dan otorisasi |
| dotenv | Environment configuration |
| Node.js Test Runner | Automated testing |
| Postman | REST API testing |
| Visual Studio Code | Backend development editor |
| Git | Version control |
| GitHub | Repository project |
| Kotlin | Bahasa pemrograman Android client |
| Jetpack Compose | Antarmuka Android client |
| Retrofit | Komunikasi Android dengan REST API |

## 6. Arsitektur Backend

Backend menggunakan pemisahan tanggung jawab berdasarkan komponen aplikasi untuk mempermudah pengembangan, pemeliharaan, dan pengujian sistem.

```text
       Android Application
                |
                v
             REST API
                |
                v
              Routes
                |
                v
            Middleware
                |
                v
            Controller
                |
                v
              Service
                |
                v
            PostgreSQL
```

### Penjelasan Arsitektur

- **Android Application:** Client yang mengirimkan request dan menerima response dari REST API.
- **Routes:** Mengatur endpoint REST API.
- **Middleware:** Menangani autentikasi dan validasi request.
- **Controller:** Mengelola request dan response.
- **Service:** Mengelola logika bisnis aplikasi.
- **Database:** Menyimpan data pengguna dan data keuangan.

### Alur Autentikasi

```text
        Register / Login
                |
                v
        Authentication API
                |
                v
       Validasi Data Pengguna
                |
                v
            PostgreSQL
                |
                v
    Access Token + Refresh Token
                |
                v
       Android Session Storage
                |
                v
         Protected REST API
```

Pengguna menggunakan access token untuk mengakses endpoint yang dilindungi. Refresh token digunakan untuk memperbarui sesi sesuai mekanisme autentikasi aplikasi.

## 7. Struktur Project

```text
0064_API_CatatanKeuanganKu/
|
|-- database/
|
|-- scripts/
|   |-- isolatedApi.js
|
|-- src/
|   |-- config/
|   |-- controllers/
|   |-- middlewares/
|   |-- routes/
|   |-- screenshots/
|   |   |-- 01_backend_postman_testing.png
|   |-- services/
|   |-- utils/
|   |-- validations/
|   |-- app.js
|   |-- index.js
|
|-- test/
|   |-- api.test.js
|   |-- money.test.js
|
|-- package.json
|-- package-lock.json
|-- README.md
```

### Penjelasan Struktur Project

| Direktori | Fungsi |
|---|---|
| database | Menyimpan database schema |
| scripts | Menyimpan script pendukung pengujian |
| src/config | Konfigurasi backend dan database |
| src/controllers | Pengelolaan request dan response |
| src/middlewares | Autentikasi dan validasi request |
| src/routes | Definisi endpoint REST API |
| src/services | Logika bisnis aplikasi |
| src/utils | Fungsi pendukung aplikasi |
| src/validations | Validasi input request |
| src/screenshots | Dokumentasi penggunaan Postman |
| test | Automated testing |

File environment lokal tidak disertakan dalam repository publik.

## 8. Database

Database PostgreSQL terdiri dari enam tabel utama.

| No. | Tabel | Deskripsi |
|---|---|---|
| 1 | users | Informasi akun dan sesi pengguna |
| 2 | categories | Kategori pemasukan dan pengeluaran |
| 3 | transactions | Data transaksi keuangan |
| 4 | savings_goals | Data target dan progres tabungan |
| 5 | budgets | Data anggaran bulanan |
| 6 | bills | Data tagihan dan status pembayaran |

### Hubungan Data

```text
users
  |
  |-- categories
  |
  |-- transactions
  |
  |-- savings_goals
  |
  |-- budgets
  |
  |-- bills
```

Setiap data keuangan pribadi dihubungkan dengan akun pengguna untuk menjaga pemisahan dan keamanan data.

Kategori digunakan sebagai referensi pada transaksi dan anggaran sesuai jenis kategori yang diperbolehkan.

### Aturan Bisnis Database dan Backend

- Sistem memiliki satu role, yaitu User.
- Data keuangan dikelola berdasarkan kepemilikan akun.
- Kategori pribadi hanya dapat dikelola oleh pemiliknya.
- Transaksi menggunakan kategori sesuai jenis pemasukan atau pengeluaran.
- Nominal utama transaksi, target tabungan, anggaran, dan tagihan minimal Rp1.000.
- Anggaran hanya menggunakan kategori pengeluaran.
- Penggunaan anggaran dihitung berdasarkan transaksi pada kategori dan periode terkait.
- Sisa anggaran dapat bernilai negatif apabila pengeluaran melebihi anggaran.
- Progres target tabungan diperbarui secara manual.
- Pelunasan tagihan tidak otomatis membuat transaksi pengeluaran.
- Status pembayaran tagihan dapat dikoreksi secara manual.
- Saldo dihitung berdasarkan total pemasukan dikurangi total pengeluaran.
- Data keuangan tetap tersimpan setelah pengguna melakukan logout.

## 9. REST API Endpoints

### Base URL

```text
http://localhost:3000
```

### A. Authentication

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | /api/auth/register | Registrasi pengguna |
| POST | /api/auth/login | Login pengguna |
| POST | /api/auth/refresh | Memperbarui access token |
| POST | /api/auth/logout | Mengakhiri sesi pengguna |

### B. Categories

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /api/categories | Menampilkan daftar kategori |
| GET | /api/categories/:id | Menampilkan detail kategori |
| POST | /api/categories | Menambahkan kategori |
| PATCH | /api/categories/:id | Mengubah kategori |
| DELETE | /api/categories/:id | Menghapus kategori |

### C. Transactions

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /api/transactions | Menampilkan daftar transaksi |
| GET | /api/transactions/:id | Menampilkan detail transaksi |
| POST | /api/transactions | Menambahkan transaksi |
| PATCH | /api/transactions/:id | Mengubah transaksi |
| DELETE | /api/transactions/:id | Menghapus transaksi |

### D. Savings Goals

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /api/savings-goals | Menampilkan daftar target tabungan |
| GET | /api/savings-goals/:id | Menampilkan detail target tabungan |
| POST | /api/savings-goals | Menambahkan target tabungan |
| PATCH | /api/savings-goals/:id | Mengubah target tabungan |
| DELETE | /api/savings-goals/:id | Menghapus target tabungan |

### E. Monthly Budgets

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /api/budgets | Menampilkan daftar anggaran |
| GET | /api/budgets/:id | Menampilkan detail anggaran |
| POST | /api/budgets | Menambahkan anggaran |
| PATCH | /api/budgets/:id | Mengubah anggaran |
| DELETE | /api/budgets/:id | Menghapus anggaran |

### F. Bills

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /api/bills | Menampilkan daftar tagihan |
| GET | /api/bills/:id | Menampilkan detail tagihan |
| POST | /api/bills | Menambahkan tagihan |
| PATCH | /api/bills/:id | Mengubah tagihan |
| DELETE | /api/bills/:id | Menghapus tagihan |

### G. Dashboard dan Profil

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /api/dashboard | Menampilkan ringkasan keuangan |
| GET | /api/me | Menampilkan profil pengguna |

### H. Health Check

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /api/health | Pemeriksaan kondisi REST API |

### Authorization

Endpoint yang membutuhkan autentikasi menggunakan header:

```http
Authorization: Bearer <access_token>
```

Request yang membutuhkan JSON menggunakan header:

```http
Content-Type: application/json
```

## 10. Keamanan Sistem

REST API CatatanKeuanganKu menerapkan mekanisme keamanan untuk mendukung perlindungan akun dan data keuangan pengguna.

- Autentikasi menggunakan JWT.
- Password pengguna disimpan menggunakan mekanisme hashing.
- Verifikasi sesi pengguna.
- Access token dan refresh token.
- Refresh token rotation.
- Validasi input request.
- Validasi kepemilikan data.
- Pemisahan data antar akun pengguna.
- Rate limiting pada endpoint autentikasi.
- Konfigurasi kredensial menggunakan environment variable.
- File .env tidak diunggah ke repository GitHub.
- Kredensial pengujian dibuat secara acak.
- Pembatasan akses terhadap endpoint yang dilindungi.
- Penanganan kesalahan API secara terpusat.

### Perlindungan Data Antar Akun

Setiap request terhadap data pribadi pengguna memerlukan autentikasi yang valid.

Backend menggunakan identitas pengguna untuk menentukan data yang dapat diakses, sehingga pengguna hanya diberikan akses terhadap data keuangan miliknya sendiri.

### Pengelolaan Environment

Kredensial database, JWT secret, dan konfigurasi sensitif lainnya disimpan melalui environment variable.

Konfigurasi HTTP lokal digunakan untuk kebutuhan pengembangan dan pengujian. Pada lingkungan produksi, koneksi REST API sebaiknya menggunakan HTTPS.

## 11. Cara Menjalankan Backend

### A. Clone Repository

```bash
git clone https://github.com/Wulandhika/0064_API_CatatanKeuanganKu.git
```

### B. Masuk ke Direktori Project

```bash
cd 0064_API_CatatanKeuanganKu
```

### C. Instal Dependencies

```bash
npm install
```

### D. Konfigurasi Database

1. Pastikan PostgreSQL telah terinstal.
2. Pastikan PostgreSQL service sedang berjalan.
3. Buat database sesuai konfigurasi project.
4. Jalankan database schema yang tersedia pada repository.
5. Buat file .env berdasarkan template environment.
6. Sesuaikan konfigurasi PostgreSQL dan JWT dengan lingkungan lokal.

Jangan mengunggah file .env atau kredensial asli ke repository.

### E. Jalankan Server

Development mode:

```bash
npm run dev
```

Normal mode:

```bash
npm start
```

Backend menggunakan port 3000 pada konfigurasi lokal yang digunakan dalam pengembangan.

### F. Pemeriksaan Server

Setelah server berjalan, lakukan pemeriksaan REST API menggunakan Postman atau browser melalui endpoint health check.

```text
http://localhost:3000/api/health
```

### G. Koneksi dengan Emulator Android

Gunakan alamat berikut pada konfigurasi REST API Android:

```text
http://10.0.2.2:3000/
```

### H. Koneksi dengan Perangkat Android Fisik

1. Pastikan laptop dan perangkat Android berada pada jaringan yang dapat saling terhubung.
2. Pastikan PostgreSQL dan backend sedang berjalan.
3. Pastikan backend dapat menerima koneksi melalui jaringan lokal.
4. Gunakan alamat IP laptop pada konfigurasi REST API Android.
5. Sesuaikan konfigurasi keamanan jaringan debug.
6. Pastikan firewall mengizinkan koneksi pada port backend.
7. Jalankan aplikasi Android.

Alamat IP laptop dapat berubah mengikuti jaringan yang digunakan.

## 12. Automated Testing

Backend menyediakan automated testing menggunakan Node.js Test Runner untuk mendukung pemeriksaan fungsional REST API dan aturan bisnis aplikasi.

### A. File Pengujian

| File | Keterangan |
|---|---|
| test/api.test.js | Pengujian integrasi REST API |
| test/money.test.js | Pengujian validasi nominal keuangan |
| scripts/isolatedApi.js | Lingkungan REST API khusus pengujian |

### B. Cara Menjalankan Automated Testing

Pastikan PostgreSQL sedang berjalan dan konfigurasi environment telah sesuai.

Jalankan perintah:

```bash
npm test
```

### C. Cakupan Automated Testing

| No. | Modul | Cakupan Pengujian |
|---|---|---|
| 1 | Authentication | Registrasi, login, refresh token, dan logout |
| 2 | Category | CRUDS kategori dan validasi kepemilikan |
| 3 | Transaction | CRUDS transaksi, nominal, tanggal, dan kategori |
| 4 | Savings Goal | CRUDS target tabungan dan progres manual |
| 5 | Monthly Budget | CRUDS anggaran dan validasi periode |
| 6 | Bill | CRUDS tagihan dan status pembayaran |
| 7 | Dashboard | Perhitungan saldo dan ringkasan keuangan |
| 8 | Financial Validation | Validasi nominal keuangan |
| 9 | Date Validation | Validasi tanggal dan tahun kabisat |
| 10 | Authorization | Penolakan akses tanpa autentikasi |
| 11 | Data Isolation | Pemisahan data antar akun |
| 12 | Session Management | Penolakan token yang telah dicabut |
| 13 | Business Rules | Pengujian aturan bisnis aplikasi |

### D. Isolated Testing Environment

Pengujian integrasi menggunakan lingkungan pengujian terisolasi dengan tabel sementara PostgreSQL.

Mekanisme pengujian meliputi:

- Menggunakan tabel sementara PostgreSQL.
- Menggunakan akun pengujian yang dibuat secara acak.
- Menggunakan JWT secret khusus pengujian.
- Menjalankan skenario pengujian secara terpisah dari penggunaan aplikasi sehari-hari.
- Memeriksa respons REST API.
- Memeriksa validasi kepemilikan data.
- Memeriksa aturan bisnis aplikasi.

Pendekatan ini digunakan untuk mengurangi risiko perubahan terhadap data keuangan pengguna selama automated testing.

### E. Pengujian Aturan Bisnis

| Aturan Bisnis | Hasil yang Diharapkan |
|---|---|
| Registrasi email duplikat | Registrasi ditolak |
| Login dengan password salah | Autentikasi ditolak |
| Nominal di bawah batas minimum | Request ditolak |
| Tanggal tidak valid | Request ditolak |
| Anggaran menggunakan kategori pemasukan | Request ditolak |
| Akses data milik pengguna lain | Akses ditolak |
| Progres target tabungan | Diperbarui secara manual |
| Pelunasan tagihan | Tidak membuat transaksi otomatis |
| Logout | Sesi pengguna diakhiri |
| Token yang telah dicabut | Akses ditolak |
| Data antar akun | Data tetap terpisah |

Hasil aktual automated testing dapat diperiksa melalui output perintah `npm test`.

## 13. Dokumentasi Pengujian REST API

Pengujian REST API CatatanKeuanganKu dilakukan menggunakan Postman, automated testing, dan integrasi langsung dengan aplikasi Android.

### A. Dokumentasi Penggunaan Postman

<p align="center">
  <img src="src/screenshots/01_backend_postman_testing.png" width="100%" alt="Dokumentasi Pengujian REST API CatatanKeuanganKu Menggunakan Postman">
</p>

**Keterangan:**

Postman digunakan sebagai alat bantu pengujian REST API CatatanKeuanganKu.

Collection CatatanKeuanganKu API digunakan untuk mengelompokkan request autentikasi dan request pengelolaan data keuangan.

Dokumentasi di atas menampilkan konfigurasi request GET `/api/me` dengan Bearer Token untuk mengakses endpoint profil pengguna yang dilindungi autentikasi JWT.

Screenshot tersebut merupakan dokumentasi workspace, collection, dan konfigurasi request Postman.

### B. Collection Pengujian Postman

| No. | Request | Keterangan |
|---|---|---|
| 1 | Register Success | Registrasi pengguna |
| 2 | Register Second Account | Registrasi akun kedua |
| 3 | Register Duplicate | Validasi email duplikat |
| 4 | Login First Account | Login akun pertama |
| 5 | Login Second Account | Login akun kedua |
| 6 | Login Invalid Password | Validasi password salah |
| 7 | Refresh Token | Pembaruan access token |
| 8 | Logout | Pengakhiran sesi pengguna |
| 9 | Invalid Register Input | Validasi input registrasi |
| 10 | Category List Empty | Pemeriksaan daftar kategori |
| 11 | Create Category | Penambahan kategori |
| 12 | Health Check | Pemeriksaan kondisi server |
| 13 | Root API | Pemeriksaan akses REST API |
| 14 | User Profile | Akses profil menggunakan Bearer Token |

### C. Pengujian Integrasi Android

Selain menggunakan Postman, pengujian fungsional backend dilakukan melalui integrasi langsung dengan aplikasi Android CatatanKeuanganKu.

Aplikasi Android menggunakan REST API sebagai sumber data utama untuk autentikasi dan pengelolaan data keuangan.

Pengujian manual dilakukan menggunakan perangkat Android fisik realme RMX3630 dengan backend Node.js, Express.js, dan PostgreSQL melalui jaringan lokal.

### D. Ringkasan Dokumentasi Pengujian Android

| Tahap | Modul Pengujian | Jumlah Screenshot |
|---|---|---:|
| 1 | Splash Screen dan Autentikasi | 8 |
| 2 | Dashboard Keuangan | 5 |
| 3 | CRUDS Kategori Pribadi | 13 |
| 4 | CRUDS Transaksi | 15 |
| 5 | CRUDS Target Tabungan | 9 |
| 6 | CRUDS Anggaran Bulanan | 9 |
| 7 | CRUDS Tagihan | 7 |
| 8 | Statistik dan Grafik Keuangan | 1 |
| 9 | Laporan Keuangan dan Ekspor File | 5 |
| 10 | Profil dan Edit Profil | 5 |
| 11 | Logout dan Pengujian Sesi | 3 |
| 12 | Pemisahan Data Antar Akun | 3 |
| | **Total** | **83** |

Dokumentasi lengkap pengujian aplikasi Android tersedia pada repository berikut:

[Dokumentasi Hasil Running CatatanKeuanganKu Android](https://github.com/Wulandhika/0064_CatatanKeuanganKu#11-dokumentasi-hasil-running)

### E. Ringkasan Pengujian Fungsional

| Modul | Metode Pengujian |
|---|---|
| Authentication | Postman, automated testing, dan Android |
| Category CRUDS | Postman, automated testing, dan Android |
| Transaction CRUDS | Automated testing dan Android |
| Savings Goal CRUDS | Automated testing dan Android |
| Monthly Budget CRUDS | Automated testing dan Android |
| Bill CRUDS | Automated testing dan Android |
| Dashboard | Automated testing dan Android |
| User Profile | Postman dan Android |
| Session Management | Postman, automated testing, dan Android |
| Multi-User Data Isolation | Automated testing dan Android |
| Financial Validation | Automated testing |
| Local Network Integration | Android Physical Device |

### F. Pemeriksaan Perhitungan Keuangan

Pengujian integrasi pada aplikasi Android mendokumentasikan perhitungan keuangan dengan data berikut:

| Keterangan | Nominal |
|---|---:|
| Total Pemasukan | Rp10.000.000 |
| Total Pengeluaran | Rp300.000 |
| Saldo | Rp9.700.000 |
| Total Anggaran | Rp6.000 |
| Anggaran Terpakai | Rp300.000 |
| Sisa Anggaran | -Rp294.000 |
| Persentase Penggunaan Anggaran | 5.000% |

Perhitungan saldo:

```text
Saldo = Total Pemasukan - Total Pengeluaran

Saldo = Rp10.000.000 - Rp300.000

Saldo = Rp9.700.000
```

Perhitungan sisa anggaran:

```text
Sisa Anggaran = Total Anggaran - Anggaran Terpakai

Sisa Anggaran = Rp6.000 - Rp300.000

Sisa Anggaran = -Rp294.000
```

Perhitungan persentase penggunaan anggaran:

```text
Persentase = (Anggaran Terpakai / Total Anggaran) x 100%

Persentase = (300.000 / 6.000) x 100%

Persentase = 5.000%
```

Hasil perhitungan tersebut sesuai dengan nominal yang ditampilkan pada dokumentasi dashboard Android.

### G. Pengujian Pemisahan Data Antar Akun

Pengujian pemisahan data dilakukan menggunakan dua akun pengguna yang berbeda.

Skenario pengujian meliputi:

1. Menggunakan akun pertama yang telah memiliki data keuangan.
2. Melakukan logout dari akun pertama.
3. Melakukan registrasi akun kedua.
4. Melakukan login menggunakan akun kedua.
5. Memeriksa kondisi dashboard akun kedua.
6. Melakukan logout dari akun kedua.
7. Melakukan login kembali menggunakan akun pertama.
8. Memeriksa keberadaan data keuangan akun pertama.

Dokumentasi pengujian melalui antarmuka Android tersedia pada screenshot nomor 81 sampai 83 di repository Android.

Pengujian otorisasi akses langsung terhadap REST API disediakan melalui automated testing backend.

### H. Ringkasan Dokumentasi Project

| Keterangan | Informasi |
|---|---|
| Jumlah Modul CRUDS | 5 |
| Jumlah Tabel Database | 6 |
| Role Pengguna | User |
| Dokumentasi Postman | 1 Screenshot |
| Dokumentasi Android | 83 Screenshot |
| Tahap Pengujian Manual Android | 12 Tahap |
| Jumlah Commit Android per 26 Desember 2026 | 109 Commit |
| Automated Testing | Tersedia |
| Integrasi REST API dan Android | Telah digunakan dalam pengujian manual |
| Database | PostgreSQL |

Dokumentasi backend dilengkapi dengan dokumentasi pengujian Android untuk memberikan gambaran menyeluruh mengenai implementasi dan integrasi sistem CatatanKeuanganKu.

## 14. Repository Project

Project CatatanKeuanganKu dikembangkan menggunakan dua repository terpisah.

| Repository | Link |
|---|---|
| REST API Backend | [0064_API_CatatanKeuanganKu](https://github.com/Wulandhika/0064_API_CatatanKeuanganKu) |
| Android Application | [0064_CatatanKeuanganKu](https://github.com/Wulandhika/0064_CatatanKeuanganKu) |

### REST API Backend

Repository backend berisi:

- Source code Node.js dan Express.js.
- Konfigurasi PostgreSQL.
- Database schema.
- Autentikasi JWT.
- Routes.
- Controllers.
- Services.
- Middleware.
- Validasi request.
- Automated testing.
- Dokumentasi penggunaan Postman.
- Dokumentasi REST API.

### Android Application

Repository Android berisi:

- Source code Kotlin.
- Antarmuka Jetpack Compose.
- Material 3.
- Arsitektur MVVM.
- Navigation Compose.
- Retrofit API Service.
- Repository dan ViewModel.
- Manajemen sesi pengguna.
- Penyimpanan lokal.
- Ekspor laporan TXT dan CSV.
- Automated testing.
- Dokumentasi 83 screenshot hasil running aplikasi.

## 15. Pengembang

**Wulandhika Kurnaliawati**

| Keterangan | Informasi |
|---|---|
| Nama | Wulandhika Kurnaliawati |
| NIM | 20240140064 |
| Kelas | B |
| Mata Kuliah | Pengembangan Aplikasi Mobile |
| Tahun | 2026 |

GitHub: [Wulandhika](https://github.com/Wulandhika)

---

## Kesimpulan

REST API CatatanKeuanganKu merupakan backend pengelolaan keuangan pribadi yang dikembangkan menggunakan Node.js, Express.js, PostgreSQL, dan autentikasi JWT.

Backend menyediakan lima modul CRUDS utama, yaitu kategori pribadi, transaksi keuangan, target tabungan, anggaran bulanan, dan tagihan.

Selain itu, backend menyediakan layanan autentikasi, pengelolaan sesi pengguna, dashboard keuangan, profil pengguna, validasi input, serta pemisahan data antar akun.

REST API telah digunakan dalam integrasi aplikasi Android CatatanKeuanganKu yang dikembangkan menggunakan Kotlin, Jetpack Compose, dan arsitektur MVVM.

Pengembangan sistem dilengkapi dengan automated testing, dokumentasi penggunaan Postman, serta dokumentasi 12 tahap pengujian manual Android dengan total 83 screenshot.

---

<p align="center">
  <strong>REST API CatatanKeuanganKu</strong>
</p>

<p align="center">
  <em>Backend Pengelolaan Keuangan Pribadi.</em>
</p>

<p align="center">
  Dikembangkan sebagai Project Akhir Pengembangan Aplikasi Mobile 2026.
</p>

<p align="center">
  Wulandhika Kurnaliawati — 20240140064
</p>