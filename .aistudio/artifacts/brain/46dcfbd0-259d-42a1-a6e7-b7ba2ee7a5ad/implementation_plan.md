# Pemisahan Alamat Web & Sistem Login Khusus Dashboard Admin Indorent Aurora

Rencana ini memisahkan akses **Dashboard Admin** ke alamat URL tersendiri (`/admin` dan `#admin`) yang disembunyikan sepenuhnya dari menu navigasi website publik, dilengkapi gerbang autentikasi email dan kata sandi admin serta tampilan ruang kerja (workspace) admin mandiri dengan fitur keluar (Logout).

## User Review & Critical Decisions

> [!IMPORTANT]
> Berdasarkan jawaban klarifikasi Anda, berikut adalah keputusan utama yang akan diterapkan:

- **Metode Autentikasi Terkonfirmasi**: Menggunakan sistem login **Email dan Password Admin khusus di dalam aplikasi** (dengan sesi tersimpan di browser serta kredensial akses cepat untuk pengujian/operasional).
- **Pemisahan Alamat Web & Visibilitas Publik Terkonfirmasi**: Halaman Admin hanya diakses melalui alamat khusus **`/admin`** (atau **`#admin`**) dan seluruh pintasan/tombol Admin dihapus dari Header maupun Footer website publik agar pengunjung umum tidak melihatnya.
- **Layout Ruang Kerja Mandiri Terkonfirmasi**: Saat berada di alamat `/admin`, aplikasi menampilkan **ruang kerja eksklusif Admin** tanpa Header dan Footer website publik, lengkap dengan bilah atas admin, informasi akun yang sedang masuk, tautan untuk meninjau website publik, serta tombol **Logout**.

---

## 1. Overview & Core Concept

- **What It Does**: Memisahkan pengalaman pengunjung publik (B2B/B2C) dari portal manajemen internal. Pengunjung umum hanya melihat halaman korporat dan katalog armada, sedangkan tim operasional mengakses `/admin` untuk masuk melalui layar login sebelum mengelola katalog mobil, harga sewa, total unit armada, artikel berita, dan analitik pengunjung.
- **Target Audience / Persona**:
  - **Tim Manajemen & Operasional Armada (Admin)**: Membutuhkan ruang kerja yang bersih, aman, dan terfokus tanpa gangguan elemen pemasaran publik.
  - **Klien Korporat & Pelanggan Sewa (Publik)**: Melihat tampilan website perusahaan yang profesional tanpa tombol internal admin di navigasi utama.
- **Key Value**: Meningkatkan keamanan akses pengelolaan data (harga, stok unit, berita) dan menjaga kredibilitas tampilan publik website korporat.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Alur Pengunjung Publik**: Pengunjung membuka alamat utama website (`/`), menjelajahi Beranda, Layanan, Armada, Kemitraan, Berita, dan Kontak. Tidak ada tombol atau tautan "Dashboard Admin" di navigasi atas maupun bawah.
  2. **Alur Akses Alamat Khusus `/admin` (Belum Login)**: Ketika staf atau pengguna mengetikkan alamat `/admin` (atau `#admin`) di browser, sistem mendeteksi belum adanya sesi aktif dan menampilkan **Halaman Login Eksekutif Admin** secara penuh.
  3. **Alur Autentikasi Login**: Admin memasukkan alamat email dan kata sandi (tersedia tombol pengisian cepat kredensial demo/default untuk kemudahan pengujian), dapat melihat/menyembunyikan kata sandi, dan menekan tombol **Masuk ke Portal Admin**. Jika kredensial salah, muncul pesan peringatan yang jelas.
  4. **Alur Ruang Kerja Admin & Logout**: Setelah berhasil masuk, Admin langsung diarahkan ke ruang kerja **Dashboard Admin** mandiri yang memiliki bilah navigasi khusus berisi identitas akun aktif, tombol **"Lihat Website Publik"**, dan tombol **"Keluar (Logout)"** yang langsung menghapus sesi dan mengembalikan tampilan ke layar login.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: **Enterprise SaaS & Fleet Operations Console** — tegas, bersih, dan berorientasi data dengan struktur ruang kerja profesional.
  - *Color Palette & Mood*:
    - Kanvas dominan (60%): Abu-abu sejuk terang (`#F1F5F9`) untuk area kerja tabel dan formulir, serta putih bersih (`#FFFFFF`) untuk permukaan kartu data.
    - Permukaan struktural (30%): Biru malam korporat (`#041226` & `#071E3D`) pada layar login dan bilah kontrol atas ruang kerja admin, dipadukan garis batas halus (`#E2E8F0`).
    - Aksen utama (10%): Biru elektrik Indorent (`#0284C7`) untuk aksi utama/tab aktif, hijau zamrud (`#16A34A`) untuk indikator ketersediaan unit, dan merah (`#DC2626`) untuk aksi hapus/keluar.
  - *Typography & Hierarchy*:
    - *Display & Navigation*: `Plus Jakarta Sans` / `Outfit` untuk judul halaman login dan struktur navigasi konsol.
    - *Body & Form Controls*: `Plus Jakarta Sans` ukuran 13px–15px untuk keterbacaan tabel dan input formulir.
    - *Data & Telemetry*: `JetBrains Mono` dengan `tabular-nums` wajib pada seluruh angka harga (IDR), jumlah unit armada, statistik pengunjung, dan stempel waktu agar sejajar vertikal.
  - *Component Styling & Layout*:
    - Mengikuti aturan *Single-Elevation Depth* (permukaan datar dengan batas `1px solid` yang rapi tanpa tumpukan kartu di dalam kartu).
    - Mengikuti aturan *Zero-Pill Metadata* (informasi status dan kategori disajikan dengan tipografi bersih dan pemisah `·` tanpa lencana kapsul dekoratif yang berlebihan).

- **Interactive Feedback & Motion**:
  - Validasi instan pada formulir login dengan pesan kesalahan yang jelas apabila email atau kata sandi tidak sesuai.
  - Tombol tampilkan/sembunyikan kata sandi (*show/hide password*) dan pengisian kredensial sekali klik untuk kemudahan evaluasi.
  - Notifikasi *toast* konfirmasi saat berhasil masuk, memperbarui stok/harga unit, mempublikasikan berita, atau keluar dari sesi admin.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Dukungan Ganda URL Path (`/admin`) dan Hash (`#admin`)**
  - *Chosen Approach*: Router aplikasi mendengarkan baik perubahan *pathname* (`/admin`) maupun *hash* (`#admin`), serta memperbarui URL menggunakan History API.
  - *Why*: Memastikan alamat `/admin` dapat diakses langsung dengan mengetik di bilah alamat browser maupun melalui navigasi internal aplikasi tanpa memuat ulang seluruh halaman secara lambat.
  - *Alternatives Considered*: Hanya mengandalkan `#admin` — kurang intuitif jika pengguna mengetik `/admin` secara langsung di URL browser.

- **Decision 2: Manajemen Sesi Autentikasi Berbasis Penyimpanan Lokal Terproteksi**
  - *Chosen Approach*: Menyimpan status sesi login admin (email, nama peran, waktu masuk) di `localStorage` dengan verifikasi kredensial terstruktur serta opsi ubah kata sandi / keluar sesi (*Logout*).
  - *Why*: Memberikan pengalaman login yang cepat, tahan terhadap *refresh* halaman browser, dan langsung bekerja tanpa ketergantungan layanan eksternal, sembari tetap menyediakan tombol isi-cepat kredensial di halaman login agar Anda mudah mengujinya.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Application Root & Router                         │
│            Deteksi URL: Pathname (/admin) atau Hash (#admin)              │
└───────────────────┬───────────────────────────────────┬───────────────────┘
                    │                                   │
        [Rute Publik: /, #fleet, dll.]          [Rute Khusus: /admin]
                    │                                   │
                    ▼                                   ▼
┌───────────────────────────────────────┐   ┌───────────────────────────────┐
│        Public Website Layout          │   │     Admin Auth Gatekeeper     │
│  ┌─────────────────────────────────┐  │   │  (Cek Sesi Login di Storage)  │
│  │ Public Navbar (Tanpa Link Admin)│  │   └───────┬───────────────┬───────┘
│  ├─────────────────────────────────┤  │           │               │
│  │ Halaman Publik:                 │  │    [Belum Login]    [Sudah Login]
│  │ • Beranda & Katalog Armada      │  │           │               │
│  │ • Detail Mobil & Kalkulator     │  │           ▼               ▼
│  │ • Layanan, Kemitraan, Berita    │  │   ┌───────────────┐ ┌─────────────┐
│  │ • Formulir Kontak & Penawaran   │  │   │  Admin Login  │ │  Dedicated  │
│  ├─────────────────────────────────┤  │   │     Screen    │ │    Admin    │
│  │ Public Footer (Tanpa Link Admin)│  │   │ • Input Email │ │  Workspace  │
│  └─────────────────────────────────┘  │   │ • Input Sandi │ │ • Topbar    │
└───────────────────────────────────────┘   │ • Validasi    │ │ • 4 Modul   │
                                            └───────────────┘ │ • Logout    │
                                                              └─────────────┘
```

- **Data Model & State**:
  - **State Sesi Admin (`AdminAuthSession`)**: Menyimpan status `isAuthenticated`, `adminEmail`, `adminName`, `role`, dan `loginTimestamp` di penyimpanan browser sehingga sesi tetap aktif saat halaman dimuat ulang hingga tombol **Logout** ditekan.
  - **Sinkronisasi Data Real-Time**: Seluruh perubahan yang dilakukan di dalam ruang kerja `/admin` (penambahan/pengeditan mobil, perubahan harga harian/bulanan IDR, penyesuaian total unit, dan publikasi berita) langsung tersimpan dan tercermin pada halaman publik.

- **Interactive Component & State Mapping**:
  - **Gerbang Login Admin**: Menangani input `email` dan `password`, toggle visibilitas password, validasi kecocokan kredensial, tampilan pesan error jika gagal, serta tombol pengisi kredensial cepat untuk mempermudah pengujian.
  - **Bilah Atas Ruang Kerja Admin (Dedicated Admin Topbar)**: Menampilkan identitas portal admin, alamat URL aktif (`/admin`), bahasa (`ID`/`EN`), tombol **"Buka Website Publik"** (untuk meninjau hasil perubahan di halaman depan), dan tombol **"Logout"** yang membersihkan sesi serta mengembalikan pengguna ke layar login `/admin`.
  - **Pembersihan Navigasi Publik**: Menghapus tombol "Dashboard Admin" dari `Navbar` (baik versi desktop maupun menu mobile) dan menghapus tombol/tautan "Panel Admin" dari `Footer`.
