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
- **08 · [Last Day](http://127.0.0.1:5189/#phk)** — 96 detik dari sudut pandang Vian. Narasi ID/EN berakhir di lift. Puluhan orang kena PHK tepat saat Vian genap lima tahun bekerja. Monitor padam, Vian mengemas buku, pot kecil, dan gelas berisi pulpen, berjalan membawa kardus ke pintu, absen pulang terakhir, memasukkan kartu ke kardus, menuju lift, lalu duduk membuka laptop di kamar sebelum kucing putihnya menghampiri. Kode menyebut “Awal 2026”, sedangkan bab 12 naskah menyebut April 2026. Jangan menambahkan kepastian bulan tanpa konfirmasi.
- **09 · [Hari Pertama, Lagi / Day One, Again](http://127.0.0.1:5189/#pagi)** — Vian mematikan alarm pukul 07.12 sambil berbaring, duduk di tepi kasur, berdiri dan berjalan ke meja tanpa potongan kamera. Gerak kaki memakai rig Humanoit dalam `vian-lap.glb`. Saat bermain, tangan kanan menggerakkan mouse dan tangan kiri menekan tombol. Layar laptop memutar `gameplay.mp4` selama 19 detik tanpa audio. Di kamar yang sama dengan Lantai 08, ia mengerjakan proyek lepas, mengikuti wawancara, bermain gim hingga malam, menerima kabar kontrak berakhir dan mengingat cicilan. Ia kembali melamar, belajar AI, lalu menjalankan Life in Levels. Empat tombol opsional meneruskan adegan secara otomatis setelah tiga detik.
- **10 · [Bab Berikutnya / The Next Chapter](http://127.0.0.1:5189/#ending)** — Penutup 32 detik di kamar Lantai 09. Vian menoleh ke jendela saat hujan, membaca kembali ajakan bootcamp tahun 2020, meletakkan HP, lalu mengelus kucing putih di meja. Layar akhir menyediakan email kerja, portofolio dan ulang cerita.

Narasi 08–10, pesan di HP dan tombol penutup tersedia dalam bahasa Indonesia dan Inggris. Arah grafis sinematik dan semi-realistis untuk tahap akhir masih usulan. Bab 11 tentang cicilan dan keinginan yang tertunda belum menjadi adegan tersendiri.

## Verifikasi terakhir

- `npm ci` dan `npm run build` berhasil dari salinan bersih berkas Git. Vite memberi peringatan ukuran bundel utama (597 kB sebelum gzip).
- Di build produksi, Playwright menelusuri alur bahasa Inggris dari `#phk` hingga tiga tautan penutup pada ukuran 390 × 844. Semua aset Lantai 08–10 berhasil dimuat. Klip gim berdurasi 18,97 detik tanpa trek audio.
- Uji alur cerita Playwright lulus pada enam ukuran layar. Uji khusus Mini Game lulus untuk desktop dan simulasi ponsel di server pengembangan serta pratinjau produksi. Kelima rekan bisa disapa.
- Kompresi ulang sembilan master di salinan sementara menghasilkan 18 model yang identik dengan aset web. Blender tidak dijalankan ulang.
