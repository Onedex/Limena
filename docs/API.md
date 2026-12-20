# Dokumentasi REST API v1 — LIMENA (PT Lintas Menara Nalar)

Base URL: `/api/v1`

## 1. Keamanan, Autentikasi, CORS & Rate Limiting

- **Autentikasi Ganda (`Authorization: Bearer <token>`)**:
  - **Token Lokal (`lmn.*`)**: Diterbitkan oleh `POST /api/v1/auth/register` dan `POST /api/v1/auth/login` menggunakan tanda tangan HMAC-SHA256. Kata sandi di-hash dengan `crypto.scrypt` + salt acak 16-byte (`timingSafeEqual`, tanpa teks biasa).
  - **Firebase ID Token**: Diverifikasi melalui `firebase-admin` dan disinkronkan ke tabel `users` PostgreSQL.
- **RBAC (Role-Based Access Control)**:
  - Peran bawaan: `ADMIN`, `EDITOR`, `AUTHOR`, `CUSTOMER`, `USER`.
  - Penetapan hak akses granular tersimpan di tabel `roles`, `permissions`, dan `role_permissions`.
- **Rate Limiting**:
  - Umum `/api/v1/*`: 180 permintaan / menit per IP.
  - Autentikasi (`/api/v1/auth/register`, `/api/v1/auth/login`): 30 permintaan / 15 menit per IP.
- **CORS Allowlist**:
  - Hanya mengizinkan origin terdaftar (`APP_URL`, `http://localhost:3000`, `CORS_ALLOWED_ORIGINS`, dan domain `*.run.app`), tanpa wildcard `*`.
- **Format Error Standar**:
  ```json
  {
    "error": "Pesan kesalahan yang mudah dipahami",
    "code": "VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | RATE_LIMITED | INTERNAL_ERROR"
  }
  ```

---

## 2. Daftar Endpoint `/api/v1`

### Health Check
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Publik | Status layanan API v1. |

### Authentication (`/api/v1/auth`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Publik | Registrasi akun baru (`email`, `password` min 8 karakter, `name`, `phone?`). |
| `POST` | `/api/v1/auth/login` | Publik | Masuk dengan email dan kata sandi, mengembalikan Bearer token `lmn.*`. |
| `GET` | `/api/v1/auth/me` | Login | Mendapatkan profil pengguna aktif dan daftar `permissions`. |
| `POST` | `/api/v1/auth/logout` | Login | Mencabut token sesi aktif dan mencatat audit log. |

### User Management (`/api/v1/users`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/users` | `ADMIN` | Daftar seluruh pengguna aktif (tanpa `passwordHash`). |
| `GET` | `/api/v1/users/:id` | `ADMIN` / Pemilik | Detail profil pengguna tertentu. |
| `PATCH` | `/api/v1/users/:id` | `ADMIN` / Pemilik | Perbarui nama, telepon, bio, rekening bank, atau status aktif (khusus Admin). |
| `DELETE` | `/api/v1/users/:id` | `ADMIN` | Soft delete pengguna (`deleted_at`, `is_active=false`). |

### Role & Permission Management (`/api/v1/roles`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/roles` | `ADMIN` | Daftar peran beserta matriks izin (`permissions`). |
| `GET` | `/api/v1/roles/permissions` | `ADMIN` | Daftar seluruh izin sistem. |
| `POST` | `/api/v1/roles` | `ADMIN` | Tambah peran baru beserta izinnya. |
| `PATCH` | `/api/v1/roles/users/:userId` | `ADMIN` (`users:manage`) | Ubah peran pengguna (`ADMIN`, `EDITOR`, `AUTHOR`, `CUSTOMER`, `USER`). |

### Book, Imprint & Category Management (`/api/v1/books`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/books/taxonomy` | Publik | Daftar imprint (`PUSTAKA`, `KARYA`) dan kategori buku. |
| `GET` | `/api/v1/books` | Publik | Katalog buku terbit (filter `?imprint=`, `?category=`, `?q=`). |
| `GET` | `/api/v1/books/:slugOrId` | Publik | Detail buku beserta format (`PAPERBACK`, `EPUB`) dan kategori. |
| `POST` | `/api/v1/books` | `ADMIN`, `EDITOR` | Tambah buku baru + format awal + pergerakan stok awal (transaksional). |
| `PATCH` | `/api/v1/books/:id` | `ADMIN`, `EDITOR` | Perbarui metadata atau stok buku. |
| `DELETE` | `/api/v1/books/:id` | `ADMIN` | Soft delete buku (`deleted_at`). |

### Author Management (`/api/v1/authors`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/authors` | Publik | Daftar profil penulis terdaftar. |
| `GET` | `/api/v1/authors/:id` | Publik | Detail penulis dan daftar buku terbitannya. |
| `PUT` | `/api/v1/authors/profile` | Login | Buat/perbarui profil kepenulisan dan rekening royalti pengguna aktif. |

### Submission & Editorial Curation (`/api/v1/submissions`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/submissions` | Login | Pengajuan naskah (kurator melihat semua; penulis melihat miliknya). |
| `POST` | `/api/v1/submissions` | Login | Kirim naskah baru ke Limena Pustaka (membuat `manuscripts`, `submissions`, `manuscript_versions` v1). |
| `POST` | `/api/v1/submissions/:id/versions` | Pemilik / `ADMIN` | Unggah versi revisi naskah baru. |
| `POST` | `/api/v1/submissions/:id/reviews` | `ADMIN`, `EDITOR` | Tambah skor penilaian editorial (orisinalitas, struktur, potensi pasar). |
| `POST` | `/api/v1/submissions/:id/decisions` | `ADMIN`, `EDITOR` | Putuskan Grade `A` / `B` / `C` / `D` dan kirim notifikasi ke penulis. |
| `POST` | `/api/v1/submissions/:id/grade-b-consent` | Pemilik / `ADMIN` | Persetujuan eksplisit penulis atas penawaran Limena Karya pada naskah Grade B (`ACCEPT` / `DECLINE`). |

### Service & Quotation Management (`/api/v1/services`, `/api/v1/quotations`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/services` | Publik | Katalog 8 layanan Limena Karya beserta paket harga (`service_packages`). |
| `GET` | `/api/v1/services/requests` | Login | Daftar permintaan layanan beserta rincian quotation. |
| `POST` | `/api/v1/services/requests` | Login | Ajukan permintaan layanan profesional Limena Karya. |
| `GET` | `/api/v1/quotations` | Login | Daftar quotation. |
| `POST` | `/api/v1/quotations` | `ADMIN` | Terbitkan quotation terperinci (`quotation_items`) secara transaksional. |
| `POST` | `/api/v1/quotations/:id/respond` | Pelanggan / `ADMIN` | Setujui atau tolak quotation; persetujuan otomatis menerbitkan kontrak & invoice. |

### Order, Cart & Shipment Management (`/api/v1/orders`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/orders/cart` | Login | Ambil keranjang belanja aktif pengguna. |
| `POST` | `/api/v1/orders/cart` | Login | Tambah/ubah item keranjang. |
| `GET` | `/api/v1/orders` | Login | Riwayat pesanan toko buku beserta item, invoice, dan pengiriman. |
| `POST` | `/api/v1/orders` | Login | Checkout pesanan toko buku (transaksional: order + items + invoice + shipment). |
| `PATCH` | `/api/v1/orders/:id/shipment` | `ADMIN`, `EDITOR` | Perbarui status pengiriman (`PREPARING`, `SHIPPED`, `DELIVERED`) & resi. |

### Payment & Invoice Management (`/api/v1/payments`)
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/payments/invoices` | Login | Daftar invoice beserta riwayat pembayaran & event verifikasi. |
| `POST` | `/api/v1/payments/invoices/:invoiceId` | Login | Kirim konfirmasi & bukti transfer pembayaran (`payments` + `payment_events`). |
| `PATCH` | `/api/v1/payments/:paymentId/verify` | `ADMIN` | Verifikasi atau tolak pembayaran secara transaksional (mengaktifkan produksi Karya atau mencatat royalti & mutasi stok Pustaka). |

### CMS, Notifications & Audit Logs
| Metode | Path | Akses | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/v1/cms/articles` | Publik | Daftar esai & artikel redaksi terbit (`?all=true` untuk menyertakan draf). |
| `GET` | `/api/v1/cms/articles/:slug` | Publik | Baca artikel lengkap berdasarkan slug. |
| `POST` | `/api/v1/cms/articles` | `ADMIN`, `EDITOR` | Buat artikel CMS baru. |
| `PATCH` | `/api/v1/cms/articles/:id` | `ADMIN`, `EDITOR` | Perbarui atau terbitkan artikel CMS. |
| `DELETE` | `/api/v1/cms/articles/:id` | `ADMIN` | Soft delete artikel CMS. |
| `GET` | `/api/v1/notifications` | Login | Daftar notifikasi pengguna. |
| `PATCH` | `/api/v1/notifications/:id/read` | Login | Tandai notifikasi sebagai sudah dibaca. |
| `GET` | `/api/v1/audit-logs` | `ADMIN` | Jejak audit aktivitas sensitif & finansial. |
