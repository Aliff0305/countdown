# Countdown Tahun Baru 2026 → 2027

Halaman hitung mundur Tahun Baru **2026 ke 2027** yang secara otomatis menyesuaikan waktu dengan **lokasi dan zona waktu perangkat** pengguna.

## Fitur Utama

- **Deteksi Zona Waktu Perangkat Otomatis**: Menghitung mundur menuju `1 Januari 2027 00:00:00` berdasarkan zona waktu lokal perangkat (`new Date(2027, 0, 1, 0, 0, 0, 0)` dan `Intl.DateTimeFormat().resolvedOptions().timeZone`), serta menampilkan nama zona waktu IANA dan offset UTC (contoh: `Asia/Makassar (WITA • UTC+08:00)`).
- **Jam Lokal Real-Time & Progres Tahun 2026**: Menampilkan jam lokal perangkat secara langsung beserta persentase perjalanan tahun 2026 menuju 2027.
- **Perayaan Tahun Baru & Kembang Api Interaktif**: Menampilkan animasi kembang api di kanvas (otomatis aktif saat tahun baru tiba, melalui tombol peluncur, klik layar, atau tombol **Pratinjau 2027**).
- **Desain Responsif**: Tampilan modern dengan nuansa malam pergantian tahun yang nyaman di desktop maupun ponsel.

## Cara Menjalankan

Buka file `index.html` langsung di browser, atau jalankan server statis lokal:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.
