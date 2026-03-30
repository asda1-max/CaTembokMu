# Dokumentasi Endpoint - CaTembokMu

Dokumen ini menjelaskan endpoint yang digunakan pada backend aplikasi **CaTembokMu, kemudian dilanjutkan dengan tabel yang digunakan oleh setiap endpoint.

> Catatan: Pada implementasi saat ini, seluruh endpoint menggunakan satu tabel yang sama yaitu `notes`.

---

## 1) Endpoint `GET /api/notes`

### Penjelasan Endpoint
Endpoint ini digunakan untuk mengambil seluruh data catatan dari database, diurutkan berdasarkan waktu pembuatan terbaru (`tanggal_dibuat DESC`).

### Tabel yang Digunakan: `notes`
- `id` → **Primary Key** (`INT`, `AUTO_INCREMENT`)
- `judul` → judul catatan (`VARCHAR(255)`, `NOT NULL`)
- `isi` → isi catatan (`TEXT`, `NOT NULL`)
- `warna_1` → data warna/palet utama (`TEXT`)
- `warna_2` → warna tambahan (`VARCHAR(10)`, default `#000000`)
- `tanggal_dibuat` → waktu pembuatan (`TIMESTAMP`, default `CURRENT_TIMESTAMP`)

**Foreign Key:** Tidak ada.

---

## 2) Endpoint `POST /api/notes`

### Penjelasan Endpoint
Endpoint ini digunakan untuk menambahkan catatan baru ke database. Data yang dikirim dari client: `judul`, `isi`, `warna_1`, `warna_2`.

### Tabel yang Digunakan: `notes`
- Kolom yang diisi saat insert: `judul`, `isi`, `warna_1`, `warna_2`
- Kolom otomatis:
  - `id` → **Primary Key** (dibuat otomatis)
  - `tanggal_dibuat` → otomatis oleh database

**Foreign Key:** Tidak ada.

---

## 3) Endpoint `PUT /api/notes/:id`

### Penjelasan Endpoint
Endpoint ini digunakan untuk memperbarui data catatan berdasarkan `id` pada URL parameter.

### Tabel yang Digunakan: `notes`
- Kolom acuan update: `id` → **Primary Key**
- Kolom yang diperbarui: `judul`, `isi`, `warna_1`, `warna_2`

**Foreign Key:** Tidak ada.

---

## 4) Endpoint `DELETE /api/notes/:id`

### Penjelasan Endpoint
Endpoint ini digunakan untuk menghapus data catatan berdasarkan `id` pada URL parameter.

### Tabel yang Digunakan: `notes`
- Kolom acuan hapus: `id` → **Primary Key**

**Foreign Key:** Tidak ada.

---

## Ringkasan PK/FK
- **Primary Key:** `notes.id`
- **Foreign Key:** Belum ada pada desain saat ini (single-table).
