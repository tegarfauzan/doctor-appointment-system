# Doctor Appointment System
> Platform pemesanan jadwal konsultasi dokter daring untuk mempermudah pasien membuat janji temu dan membantu klinik mengelola operasional secara terpusat.

[![Laravel](https://img.shields.io/badge/Laravel-12.x-FF2D20?style=flat&logo=laravel)](https://laravel.com)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=flat&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com)
[![Security](https://img.shields.io/badge/Security-PHP2Shell_Patched-22c55e?style=flat&logo=shield)](https://mallory.ai/blog/php-rce-rapid-response)

🔗 **[Live Demo]**

**Akun Demo Customer:** `customer@bwa.com` / `password123`

**Manager:** `manager@bwa.com` / `password123`

[Screenshot/GIF: ....]

## Roadmap & Pengembangan Lanjutan
- ![Pending](https://img.shields.io/badge/Status-Pending-f59e0b?style=flat-square) **Optimasi Query Jadwal:** Mengubah pengecekan 18 slot di `DoctorService::getAvailableSlots` menjadi 1 *single query* agregasi untuk menghilangkan N+1 query.
- ![Pending](https://img.shields.io/badge/Status-Pending-f59e0b?style=flat-square) **Pencegahan Race Condition:** Menambahkan `DB::transaction()` dan *Pessimistic Locking* (`lockForUpdate`) saat pemesanan slot dokter.
- ![Pending](https://img.shields.io/badge/Status-Pending-f59e0b?style=flat-square) **Payment Gateway & Webhook:** Menggantikan unggah bukti transfer manual dengan pembayaran otomatis.
- ![Pending](https://img.shields.io/badge/Status-Pending-f59e0b?style=flat-square) **Realtime Slot Update:** Sinkronisasi status slot terisi secara *realtime* menggunakan WebSockets (Laravel Reverb).

## Fitur Utama
**Portal Pasien (Customer)**
- **Eksplorasi & Filter Dokter:** Mencari dokter berdasarkan kombinasi poliklinik spesialis dan lokasi rumah sakit.
- **Reservasi Jadwal Dinamis:** Memilih tanggal dan jam konsultasi yang masih tersedia untuk 3 hari ke depan.
- **Checkout & Kalkulasi Pajak:** Perhitungan otomatis tarif konsultasi spesialis + PPN 11% disertai unggah bukti transfer.
- **Pelacakan Status Pesanan:** Memantau status persetujuan janji temu (`Waiting`, `Approved`, `Rejected`).

**Portal Klinik (Manager)**
- **Manajemen Master Data:** Operasi CRUD penuh untuk data Rumah Sakit, Spesialisasi, Profil Dokter, dan penugasan poliklinik RS.
- **Verifikasi Transaksi:** Meninjau bukti pembayaran pasien dan menyetujui atau menolak pesanan konsultasi.

## Highlight Teknis
- **Proactive Security & CVE Hardening:** Mengamankan platform dari kerentanan *remote code execution* interpreter (**PHP2Shell / CVE-2026-109618 & 109619**) melalui *runtime guardrail* di `composer.json` (`>= 8.3.36 / 8.2.35`) guna memastikan proteksi penuh di level *production* dan *CI/CD*.
- **Service-Repository Pattern (Backend):** Memisahkan *Controller* dari logika bisnis (*Service*) dan query Eloquent (*Repository*) agar kode modular dan mudah diuji.
- **Multi-Guard RBAC (Keamanan):** Mengamankan seluruh *endpoint* API dan rute *client* menggunakan kombinasi **Laravel Sanctum** (SPA *cookie session*), **Spatie Permission**, dan React `ProtectedRoute`.
- **Dynamic Slot Availability:** Menghitung ketersediaan 18 slot jadwal dokter (sliding window H+1 s/d H+3, 6 jam operasional/hari) secara dinamis dari tabel transaksi tanpa redundansi tabel jadwal statis.
- **End-to-End Type Safety & Validation:** Validasi berlapis menggunakan skema **Zod + React Hook Form** di sisi *frontend* dan `FormRequest` di sisi *backend*, termasuk penanganan unggah berkas *multipart/form-data* bukti bayar.

## Sekilas Proyek & Peran Saya
- **Masalah & Solusi:** Menggantikan pencatatan janji temu medis manual yang rawan bentrok dengan sistem reservasi slot dokter otomatis dan verifikasi pembayaran terpusat.
- **Cakupan Sistem:** Aplikasi *fullstack* dengan 2 portal terpisah berdasarkan peran (**Customer Portal** untuk pasien & **Manager Dashboard** untuk admin rumah sakit).
- **Peran & Kontribusi:** [ISI MANUAL: Peran Anda (contoh: Solo Fullstack Developer) dan kontribusi utama Anda pada proyek ini].

## Tech Stack & Arsitektur
| Layer | Teknologi | Dipakai untuk |
|---|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS | Antarmuka pengguna SPA, *type-checking*, dan *styling* |
| State & Fetching | TanStack Query v5, Axios, React Router 7 | *Server-state caching*, *CSRF cookie handshake*, dan proteksi rute |
| Backend | PHP 8.2+, Laravel 12 | RESTful API, kalkulasi bisnis, dan penyimpanan berkas |
| Database & Auth | MySQL, Sanctum, Spatie Permission | Penyimpanan relasional Eloquent ORM dan otorisasi berbasis peran |
| Testing | PHPUnit 11 | Pengujian fungsional dan unit di sisi *backend* |

```text
doctor_appointment-portofolio/
├── backend/ # API Laravel 12 (Controller -> Service -> Repository -> Eloquent Models)
└── fontend/ # SPA React 19 (Pages, Custom Hooks TanStack Query, Zod Schemas, Axios Client)
```
Browser berkomunikasi dengan API melalui Axios (`withCredentials` & `withXSRFToken`). *Controller* menerima request tervalidasi, memanggil *Service* untuk memproses aturan bisnis (cek jadwal & hitung pajak), lalu meneruskannya ke *Repository* untuk transaksi database MySQL.

## API Endpoint Utama
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `POST` | `/api/login` | Publik | Autentikasi sesi pengguna (Sanctum SPA) |
| `GET` | `/api/user` | Auth | Mengambil profil dan daftar *role* pengguna aktif |
| `GET` | `/api/doctors-filter` | Customer | Memfilter dokter berdasarkan ID spesialis dan rumah sakit |
| `GET` | `/api/doctors/{id}/available-slots` | Customer | Mengambil daftar tanggal dan slot jam kosong (H+1 s/d H+3) |
| `POST` | `/api/my-orders` | Customer | Membuat pesanan janji temu baru dan mengunggah bukti bayar |
| `GET` | `/api/my-orders` | Customer | Mengambil riwayat pemesanan milik pasien |
| `GET` | `/api/transactions` | Manager | Mengambil seluruh daftar transaksi pasien |
| `PATCH` | `/api/transactions/{id}/status` | Manager | Memperbarui status transaksi (`Approved` / `Rejected`) |

## Cara Menjalankan (Quick Start)
**Prasyarat:** PHP >= 8.2, Composer, Node.js & npm, MySQL Server.

### 1. Backend (`/backend`)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```
> **Catatan Konfigurasi:** Sesuaikan kredensial MySQL pada `backend/.env`. Pastikan `APP_URL=http://localhost:8000` dan `SESSION_DRIVER=database` aktif agar otentikasi *cookie* Sanctum tersinkronisasi dengan *frontend*. Server berjalan di `http://localhost:8000`.

### 2. Frontend (`/fontend`)
```bash
cd ../fontend
npm install
npm run dev
```
Aplikasi berjalan di `http://localhost:5173`.

## Kontak
TEGAR FAUZAN FIRDAUS - https://www.linkedin.com/in/tegar-fauzan-firdaus-69142a2a1/ | tegarfauzanfirdaus@gmail.com
