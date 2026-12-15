# Ruang Teduh

Aplikasi daftar tugas harian berbasis **React Native dan Expo**. Ruang Teduh dirancang dengan suasana warm editorial dan cozy journal—ruang kecil untuk mengatur hari dengan lebih tenang.

## Tampilan aplikasi

<p align="center">
   <img src="assets/ss%20tampilan%201.jpg" alt="Ruang Teduh — halaman utama dan ringkasan progres" width="320" />
   <br />
   <em>Halaman utama, vibe harian, progres, dan form tugas.</em>
</p>

<p align="center">
   <img src="assets/ss%20tampilan%202.jpeg" alt="Ruang Teduh — daftar tugas dan riwayat tuntas" width="320" />
   <br />
   <em>Daftar tugas, bookmark prioritas, dan riwayat penyelesaian.</em>
</p>

## Fitur

- **Vibe harian** — pilih Fokus, Santai, atau Pelan-pelan untuk mengganti pesan penyemangat di header.
- **Mode Hari Tenang** — gunakan label status yang lebih lembut.
- **Daftar tugas personal** — tambah tugas dengan catatan singkat opsional dan estimasi 10 menit, 30 menit, atau 1 jam.
- **Prioritas Top 3** — tandai hingga tiga tugas penting dengan bookmark.
- **Status dan filter** — tampilkan semua tugas, tugas belum selesai, atau tugas selesai.
- **Edit judul** — tekan lama pada tugas untuk membuka dialog edit.
- **Konfirmasi penghapusan** — konfirmasi sebelum menghapus satu tugas atau seluruh tugas yang selesai.
- **Urungkan penghapusan** — pulihkan tugas melalui notifikasi sementara setelah penghapusan.
- **Progress harian** — lihat persentase penyelesaian dan estimasi waktu tersisa.
- **Riwayat selesai** — buka-tutup daftar tugas selesai beserta waktu penyelesaiannya.
- **Penyimpanan lokal** — tugas dan preferensi tersimpan di perangkat menggunakan AsyncStorage.

## Teknologi

- React Native
- Expo SDK 58
- JavaScript
- AsyncStorage

## Persyaratan

- Node.js yang kompatibel dengan Expo SDK 58
- npm
- Expo Go di perangkat, atau emulator Android/iOS

## Menjalankan aplikasi

1. Clone repositori dan masuk ke folder project:

   ```bash
   git clone https://github.com/dewisintya/To-Do-App-Dewi.git
   cd To-Do-App-Dewi
   ```

2. Pasang dependency:

   ```bash
   npm install
   ```

3. Jalankan server Expo:

   ```bash
   npx expo start
   ```

4. Pindai QR code dengan Expo Go, atau tekan `a` untuk Android emulator maupun `i` untuk iOS Simulator.

Untuk menjalankan versi web:

```bash
npx expo start --web
```

## Penggunaan singkat

- Isi judul tugas lalu pilih **Tambah**.
- Catatan satu baris dan durasi dapat ditambahkan sebelum menyimpan tugas.
- Tekan lingkaran di kartu untuk mengubah status selesai.
- Ketuk ikon hati untuk menambahkan atau melepas tugas dari Top 3.
- Tekan lama pada teks tugas untuk mengedit judul.
- Gunakan tombol **Hapus yang selesai** untuk membersihkan tugas selesai. Penghapusan memerlukan konfirmasi dan dapat diurungkan sementara.

## Struktur project

```text
.
├── App.js          # Layar utama, tampilan, dan logika daftar tugas
├── app.json        # Konfigurasi aplikasi Expo
├── index.js        # Entry point aplikasi
├── assets/         # Ikon dan aset visual
└── package.json    # Dependency dan perintah npm
```

## Data dan privasi

Data daftar tugas, vibe harian, dan pengaturan Hari Tenang disimpan secara lokal di perangkat. Aplikasi tidak memerlukan akun atau backend.

## Pemeriksaan kode

Lint dapat dijalankan dari folder project:

```bash
npx expo lint
```

## Lisensi

Lihat file [LICENSE](./LICENSE).
