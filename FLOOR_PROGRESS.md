# Progres Life in Levels

Ringkasan implementasi saat serah terima. Lihat [README](README.md) untuk cara menjalankan dan [rencana kantor](NEXT_STEPS.md) untuk pekerjaan selanjutnya.

## Pembuka dan Lantai 01–04

| Lantai | Yang sudah tampil | Hal yang perlu dijaga |
|---|---|---|
| Pembuka | Life in Levels, pilihan bahasa dan audio, Vian dewasa di atap | Efek rewind menuju masa kecil dan sambungan kabel listrik |
| 01 · Masa kecil | Rumah susun dan toko kelontong orang tua | Keluarga tinggal di atas, toko di bawah |
| 02 · Sekolah | SD 2006–2012, SMP 2012–2015, SMK 2015–2018 | Pertumbuhan, seragam, dan narasi mengikuti area bendera saat maju maupun mundur |
| 02 · Side Event | Setelah bengkel, gerbang ganti baju, pasar kaget pagi, tenda pakaian, pembeli, mobil dengan bagasi terbuka | Layangan mengikuti Vian sampai masuk pasar lalu lepas ke atas. Papan bengkel memakai BENGKEL / WORKSHOP |
| 03 · [Kuliah](http://127.0.0.1:5189/#kampus) | Informatika pada 2018, teman kelas, pandemi, kuliah daring, pasar tutup, masa sulit, [pesan teman](http://127.0.0.1:5189/#pesan) | Cerita pasar berlanjut ke dampak penutupan. Beri waktu sampai animasi menguap selesai |
| 04 · [Seleksi](http://127.0.0.1:5189/#bootcamp) | Pertarungan RPG, lolos tes dan wawancara pada percobaan kelima | Kartu [hasil](http://127.0.0.1:5189/#lolos) harus berbunyi **KAU LULUS / YOU PASSED** |

Judul sekolah yang dipilih Vian adalah **Pelajaran Pertama / First Lesson**, **Asrama Sekolah / Dorm School**, dan **Sekolah Kejuruan / Vocational School**. Detail teks di [career.ts](prototype/src/career.ts). SD berfokus pada sekolah dekat rumah. Di SMK Vian belajar Teknik Sepeda Motor karena biaya jurusan Teknik Komputer terlalu tinggi.

## Lantai 05 · Simulasi

[Kamar voxel](http://127.0.0.1:5189/#simulasi) → bootcamp → [pencarian kerja](http://127.0.0.1:5189/#kerja) → email diterima → mengabari orang tua. Narasi terakhir berakhir pada “Besok aku mulai bekerja dari rumah.” / “Tomorrow I’d start working from home.” React.js baru disebut di Lantai 06.

## Lantai 06 · Kerja pertama

[Mulai dari kamar](http://127.0.0.1:5189/#hari-pertama). Kamera mendekati meja, layar meredup dan model voxel berubah menjadi karakter 3D lebih detail. Canvas yang sama dipakai sepanjang transisi maju.

| Tahap di FirstDay.tsx | Isi |
|---|---|
| enter → morning | Awal 2021, mulai sebagai Frontend Developer dari meja kecil di kamar dan membantu ekonomi keluarga |
| call | Senior membimbing lewat video call. Frasa pilihan Vian adalah “seperti saudaraku sendiri” / “as my big brother” |
| class → pay | Kuliah daring malam, gaji masuk dan pembayaran kuliah sendiri |
| 2021 | Beradaptasi di bawah bimbingan dan pengawasan senior. Timelapse bekerja, bermain dengan kucing, beristirahat |
| 2022 → out | Mulai hybrid, menutup laptop, mengelus kucing, menyandang tas dan membuka pintu |

Cerita berjalan otomatis dan menerima scroll, tombol arah, atau usapan. Transisi masuk dan timelapse sengaja menuntaskan animasi utama. Saat kembali dari kantor, `returnDay` membuka tahap 2022.

Perbaikan terakhir menyentuh [workDesk.ts](prototype/src/home/workDesk.ts), [studio.ts](prototype/src/simulation/studio.ts), [hybridOffice.ts](prototype/src/office/hybridOffice.ts), dan [officeModels.ts](prototype/src/three/officeModels.ts). Tangan mengikuti tepi layar lalu menepi. Tas berada di karpet saat Vian duduk dan diangkat lewat sisi tubuh. Pertahankan jarak dengan kursi, lengan, dan badan saat mengganti model.

## Lantai 07–10 · Sudah ada dalam aplikasi

- **07 · [Hybrid](http://127.0.0.1:5189/#hybrid)** — [Mini Game](http://127.0.0.1:5189/?office=roam#hybrid) menyediakan eksplorasi kantor dan lima rekan yang bisa disapa. Mode Cerita memakai alur 3D otomatis dengan lima karakter berproporsi dewasa, pertemuan langsung, diskusi, rapat, rehat kopi, dan kerja jarak jauh. Narasi kantor tersedia dalam ID/EN. Eksperimen [visual novel](http://127.0.0.1:5189/?office=2d#hybrid) dan [eksplorasi chibi](http://127.0.0.1:5189/?office=3d#hybrid) tetap tersedia. Di versi chibi, dekati senior untuk mengobrol atau meja kanan untuk melanjutkan cerita otomatis.
- **08 · [Pulang](http://127.0.0.1:5189/#phk)** — PHK, keluar kantor membawa kardus, kembali ke kamar. Kode menyebut “Awal 2026”, sedangkan bab 12 naskah menyebut April 2026. Jangan menambahkan kepastian bulan tanpa konfirmasi.
- **09 · [Pagi](http://127.0.0.1:5189/#pagi)** — Hari pertama menganggur, proyek lepas, melamar kerja, belajar AI dan membuat gim portofolio.
- **10 · [Penutup](http://127.0.0.1:5189/#ending)** — Pesan lama, kembali ke laptop, tautan portofolio dan ulangi cerita.

Narasi 08–10 masih dominan bahasa Indonesia. Arah grafis sinematik dan semi-realistis untuk tahap akhir masih usulan. Bab 11 tentang cicilan dan keinginan yang tertunda belum menjadi adegan tersendiri.

## Verifikasi terakhir

- Instalasi dari lockfile dan build berhasil dari salinan yang hanya berisi berkas calon commit. Vite masih memberi peringatan ukuran bundel Three.js.
- Uji alur cerita Playwright lulus pada enam ukuran layar. Uji khusus Mini Game lulus untuk desktop dan simulasi ponsel di server pengembangan serta pratinjau produksi. Kelima rekan bisa disapa.
- Kompresi ulang sembilan master di salinan sementara menghasilkan 18 model yang identik dengan aset web. Blender tidak dijalankan ulang.
