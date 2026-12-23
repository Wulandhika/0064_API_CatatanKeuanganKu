
# REST API CatatanKeuanganKu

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

## 2. Deskripsi Project

REST API CatatanKeuanganKu merupakan backend yang dikembangkan untuk mendukung aplikasi Android CatatanKeuanganKu dalam mengelola data keuangan pribadi.

Backend menyediakan layanan autentikasi pengguna, pengelolaan kategori pribadi, transaksi keuangan, target tabungan, anggaran bulanan, tagihan, dashboard, dan profil pengguna.

REST API menggunakan Node.js dan Express.js dengan PostgreSQL sebagai database. Keamanan akses data menggunakan JSON Web Token (JWT) dan validasi kepemilikan data berdasarkan akun pengguna.

## 3. Fitur Backend

### A. Authentication

- Registrasi pengguna.
- Login pengguna.
- Access token dan refresh token.
- Refresh token rotation.
- Verifikasi sesi pengguna.
- Logout.
- Validasi input autentikasi.
- Rate limiting pada endpoint autentikasi.

### B. Category CRUDS

- Menambahkan kategori pribadi.
- Menampilkan daftar kategori.
- Menampilkan detail kategori.
- Mengubah kategori.
- Menghapus kategori.
- Pencarian kategori.
- Validasi kepemilikan dan integritas data.

### C. Transaction CRUDS

- Menambahkan transaksi pemasukan dan pengeluaran.
- Menampilkan daftar transaksi.
- Menampilkan detail transaksi.
- Mengubah transaksi.
- Menghapus transaksi.
- Pencarian dan filter transaksi.
- Validasi nominal, tanggal, dan kategori.

### D. Savings Goal CRUDS

- Menambahkan target tabungan.
- Menampilkan daftar dan detail target tabungan.
- Mengubah target tabungan.
- Menghapus target tabungan.
- Pencarian target tabungan.
- Pengelolaan progres tabungan secara manual.

### E. Monthly Budget CRUDS

- Menambahkan anggaran bulanan.
- Menampilkan daftar dan detail anggaran.
- Mengubah anggaran.
- Menghapus anggaran.
- Pencarian anggaran.
- Validasi kategori pengeluaran.
- Perhitungan penggunaan dan sisa anggaran.

### F. Bill CRUDS

- Menambahkan tagihan.
- Menampilkan daftar dan detail tagihan.
- Mengubah tagihan.
- Menghapus tagihan.
- Pencarian tagihan.
- Pengelolaan tanggal jatuh tempo dan status pembayaran.

### G. Dashboard

- Ringkasan pemasukan.
- Ringkasan pengeluaran.
- Perhitungan saldo.
- Ringkasan penggunaan anggaran.
- Ringkasan keuangan berdasarkan periode pengguna.

### H. User Profile

- Menampilkan informasi pengguna.
- Mengubah nama dan email pengguna.
- Validasi keunikan email.
- Perlindungan akses profil menggunakan JWT.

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

## 5. Teknologi yang Digunakan

| Teknologi | Keterangan |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Framework REST API |
| PostgreSQL | Relational database |
| JSON Web Token | Autentikasi dan otorisasi |
| dotenv | Environment configuration |
| Node.js Test Runner | Automated testing |
| Git | Version control |
| GitHub | Repository project |

## 6. Arsitektur Backend

Backend menggunakan pemisahan tanggung jawab berdasarkan komponen aplikasi.

    Android Application
            |
         REST API
            |
          Routes
            |
        Middleware
            |
        Controller
            |
          Service
            |
        PostgreSQL

- Routes: Mengatur endpoint REST API.
- Middleware: Menangani autentikasi dan validasi request.
- Controller: Mengelola request dan response.
- Service: Mengelola logika bisnis aplikasi.
- Database: Menyimpan data pengguna dan data keuangan.

## 7. Struktur Project

    0064_API_CatatanKeuanganKu/
    |
    |-- scripts/
    |   |-- isolatedApi.js
    |
    |-- src/
    |   |-- config/
    |   |-- controllers/
    |   |-- middleware/
    |   |-- routes/
    |   |-- services/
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

## 8. Database

Database PostgreSQL terdiri dari enam tabel utama.

| Tabel | Deskripsi |
|---|---|
| users | Informasi akun dan sesi pengguna |
| categories | Kategori pemasukan dan pengeluaran |
| transactions | Data transaksi keuangan |
| savings_goals | Data target dan progres tabungan |
| budgets | Data anggaran bulanan |
| bills | Data tagihan dan status pembayaran |

Setiap data keuangan pribadi dihubungkan dengan akun pengguna untuk menjaga pemisahan dan keamanan data.

## 9. REST API Endpoints

### Authentication

| Method | Endpoint |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |
| POST | /api/auth/refresh |
| POST | /api/auth/logout |

### Categories

| Method | Endpoint |
|---|---|
| GET | /api/categories |
| GET | /api/categories/:id |
| POST | /api/categories |
| PATCH | /api/categories/:id |
| DELETE | /api/categories/:id |

### Transactions

| Method | Endpoint |
|---|---|
| GET | /api/transactions |
| GET | /api/transactions/:id |
| POST | /api/transactions |
| PATCH | /api/transactions/:id |
| DELETE | /api/transactions/:id |

### Savings Goals

| Method | Endpoint |
|---|---|
| GET | /api/savings-goals |
| GET | /api/savings-goals/:id |
| POST | /api/savings-goals |
| PATCH | /api/savings-goals/:id |
| DELETE | /api/savings-goals/:id |

### Monthly Budgets

| Method | Endpoint |
|---|---|
| GET | /api/budgets |
| GET | /api/budgets/:id |
| POST | /api/budgets |
| PATCH | /api/budgets/:id |
| DELETE | /api/budgets/:id |

### Bills

| Method | Endpoint |
|---|---|
| GET | /api/bills |
| GET | /api/bills/:id |
| POST | /api/bills |
| PATCH | /api/bills/:id |
| DELETE | /api/bills/:id |

### Dashboard dan Profil

| Method | Endpoint |
|---|---|
| GET | /api/dashboard |
| GET | /api/me |

Endpoint yang membutuhkan autentikasi menggunakan header:

    Authorization: Bearer <access_token>

## 10. Keamanan Sistem

- Autentikasi menggunakan JWT.
- Password pengguna disimpan menggunakan mekanisme hashing.
- Verifikasi sesi pengguna.
- Refresh token rotation.
- Validasi input request.
- Validasi kepemilikan data.
- Pemisahan data antar akun pengguna.
- Rate limiting pada endpoint autentikasi.
- Konfigurasi kredensial menggunakan environment variable.
- File .env tidak diunggah ke repository GitHub.
- Kredensial pengujian dibuat secara acak.

## 11. Cara Menjalankan Backend

### A. Clone Repository

    git clone https://github.com/Wulandhika/0064_API_CatatanKeuanganKu.git

### B. Masuk ke Direktori Project

    cd 0064_API_CatatanKeuanganKu

### C. Instal Dependencies

    npm install

### D. Konfigurasi Database

1. Pastikan PostgreSQL telah terinstal.
2. Buat database sesuai konfigurasi project.
3. Jalankan database schema yang tersedia pada repository.
4. Buat file .env berdasarkan template environment.
5. Sesuaikan konfigurasi PostgreSQL dan JWT dengan lingkungan lokal.

Jangan mengunggah file .env atau kredensial asli ke repository.

### E. Jalankan Server

Development mode:

    npm run dev

Normal mode:

    npm start

Backend menggunakan port 3000 pada konfigurasi lokal yang digunakan dalam pengembangan.

## 12. Automated Testing

Untuk menjalankan automated testing:

    npm test

Pengujian mencakup:

- Registrasi dan login pengguna.
- Refresh token dan logout.
- Validasi nominal keuangan.
- Validasi tanggal dan tahun kabisat.
- Validasi periode anggaran.
- CRUDS lima modul keuangan.
- Pencarian data.
- Validasi kepemilikan data.
- Pemisahan data antar akun.
- Progres tabungan manual.
- Pelunasan tagihan tanpa transaksi otomatis.
- Penolakan akses tanpa autentikasi.
- Penolakan token yang telah dicabut.

Pengujian integrasi menggunakan tabel sementara PostgreSQL dan akun pengujian yang dibuat secara acak.

## 13. Dokumentasi Pengujian REST API

Dokumentasi hasil pengujian akan ditambahkan pada bagian berikut.

### A. Database Connection dan Server

### B. Authentication

### C. Category CRUDS

### D. Transaction CRUDS

### E. Savings Goal CRUDS

### F. Monthly Budget CRUDS

### G. Bill CRUDS

### H. Dashboard dan User Profile

### I. Automated Testing

## 14. Repository Project

- Backend: https://github.com/Wulandhika/0064_API_CatatanKeuanganKu
- Android: https://github.com/Wulandhika/0064_CatatanKeuanganKu

## 15. Pengembang

**Wulandhika Kurnaliawati**

NIM: 20240140064

Kelas B — Pengembangan Aplikasi Mobile 2026

---

REST API CatatanKeuanganKu — Backend Pengelolaan Keuangan Pribadi.
