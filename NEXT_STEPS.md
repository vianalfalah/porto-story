# Lantai 07–10 · Kantor dan kepulangan

## Pemeriksaan Lantai 08–10

- [Last Day](http://127.0.0.1:5189/#phk) — Periksa urutan mengemas barang, berjalan ke mesin absen, menempelkan kartu, lalu menuju lift. Narasi berakhir sebelum Vian masuk kamar.
- [Hari Pertama, Lagi](http://127.0.0.1:5189/#pagi) — Coba tombol alarm dan biarkan adegan berikutnya berlanjut otomatis. Periksa perpindahan dari kasur ke meja dan dari gim tanpa suara ke email.
- [Bab Berikutnya](http://127.0.0.1:5189/#ending) — Setelah membaca pesan, Vian meletakkan HP dan mengelus kucing. Periksa tautan kontak, portofolio, dan ulang cerita dalam kedua bahasa.

Kamar dan propertinya dipakai bersama di [returnRoom.ts](prototype/src/departure/returnRoom.ts). Saat mengubah tata letak, cek ketiga lantai dalam orientasi potret dan lanskap.

## Lantai 07 · Office Life

**Dua mode Lantai 07** — Pilih [Cerita](http://127.0.0.1:5189/#hybrid) untuk sinematik lama atau [Mini Game](http://127.0.0.1:5189/?office=roam#hybrid) untuk menyapa Bronya, Yanagi, Wise, Welt dan Dr. MEI. Kafka mengamati layar Yanagi, Alexandrina mengantar dua cangkir kopi dan Campus Lead Moonlit berjalan di ruang rapat. Ketiganya tanpa dialog. Bronya bergantian mengetik dan mengunjungi ruang rapat. Dr. MEI duduk di seberang Wise. Geser layar atau gunakan Q/E untuk memutar kamera. Bergerak dengan WASD atau tombol panah mengikuti arah kamera. Tekan F atau ketuk nama rekan lalu pilih satu respons. Satu sapaan per karakter dihitung selama sesi tersebut. Pindah mode memuat ulang halaman. Gunakan port Vite yang aktif.

Rekaman Mini Game (`local/reviews/team/Kopi-07.mp4`, lokal) menampilkan lift di belakang sofa, layanan kopi dan ruang rapat. Untuk rilis web gunakan isi `prototype/dist` pada root situs. Mode Cerita dan Mini Game tersedia di build produksi. Pratinjau animasi Wise dan duo hanya di server pengembangan.

Pemilik proyek mengonfirmasi izin publikasi untuk seluruh aset. Simpan konfirmasi izin terpisah bersama catatan sumber karena beberapa arsip awal membatasi redistribusi. [Kredit karakter](prototype/public/office/credits.txt) ikut disalin ke build. Nama pembuat VRM Vian kosong pada berkas sumber.

### Model kantor

Kesembilan master GLB di `local/office` tetap lokal. Versi terkompresi di `prototype/public/office` memakai Meshopt dan WebP. Mini Game hanya mengambil satu varian. Perangkat dengan pointer kasar atau viewport hingga 760 piksel memakai tekstur maksimal 768 piksel, rasio piksel maksimal 1,25, bayangan 1024 piksel dan target 30 fps. Desktop memakai tekstur maksimal 1536 piksel.

Jalankan dari `prototype` untuk membuat ulang NPC dari empat ZIP PMX, Kafka dan CampusLeadMoonlit 7z serta d.r_mei.glb di Downloads. Siapkan master Vian dan Bronya melalui skrip masing-masing sebelum mengompresi. Untuk membangun dengan model terkompresi yang sudah tersedia cukup jalankan `npm run build`.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 -P ../tools/blender/prepare-office.py
npm run pack:office
npm run build
# Dengan server pengembangan aktif di 5189
npm run test:office
MOBILE=1 npm run test:office
```

**Versi utama** — [Kantor 3D sinematik](http://127.0.0.1:5189/#hybrid). Narasi ID/EN berjalan otomatis sampai Lantai 08. Karakter dewasa, furnitur, tanaman, dan alat kopi dibuat secara prosedural di `prototype/src/three/officeModels.ts` dan `prototype/src/office/hybridOffice.ts`. Uji dengan `cd prototype && node tests/check-cinema.mjs` saat server aktif. Sebelum mengganti kostum dengan model dari luar, periksa tekstur, kerangka, bobot kulit, izin penggunaan, dan posisi tas selama animasi.

**Eksplorasi Vian** — [Jelajah kantor](http://127.0.0.1:5189/?office=roam#hybrid) atau rekaman dari game (`local/reviews/bronya/Free-Roam.mp4`, lokal). Gunakan WASD, tombol panah, atau tahan kontrol arah di layar. Dari posisi awal, maju ke meja Bronya di kanan. Tekan F atau ketuk tombol obrolan saat muncul. Pilih dengan 1–3, klik, atau sentuh. F, Enter, dan Spasi melanjutkan teks. Esc atau Selesai menutup dialog. Pilihan menghasilkan tiga respons rekaan tanpa mengubah alur utama. Uji dengan `node tests/check-roam.mjs` dari prototype. Sesuaikan BASE_URL jika port berbeda.

**Pratinjau Bronya dan Vian** — [Kantor berdua](http://127.0.0.1:5189/?office=duo#hybrid) mengulang 24 detik jalan, duduk, mengetik dan percakapan rekaan ID/EN. Rekaman terbaru (`local/reviews/bronya/Office-Talk.mp4`, lokal) dan versi awal (`local/reviews/bronya/Bronya-Vian.mp4`, lokal) berasal dari browser. Uji dengan `DUO=1 node tests/check-wise.mjs` dari prototype. Tambahkan `MOBILE=1` untuk simulasi layar 390 × 844.

Sumber Bronya adalah [Bronya 2 honkai impact oleh ilyakardailskiy](https://sketchfab.com/3d-models/bronya-2-honkai-impact-b73105772ecd468d9b260c39e13ebad0). Metadata GLB mencantumkan [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptasi meliputi skala, rok, rig dan gerakan. Dari `tools/blender/bronya`, jalankan `/Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 -P rig.py` dengan berkas asal di Downloads. Satu timeline 24 fps memuat jalan pada frame 1–25, duduk pada 26–80, mengetik pada 81–176, lalu berputar dan berbicara mulai frame 177. Gerak rambut dan rok memakai keyframe. Setelah mengubah waktu dialog di `prototype/src/office/duoLines.json`, jalankan kembali rig.py agar animasi mulut Bronya sesuai. Gerak balasan Vian dijalankan di wisePreview.ts.

**Pratinjau Vian** — [Jalan dan duduk di kantor](http://127.0.0.1:5189/?office=wise#hybrid) mengulang dua sudut kamera selama delapan detik. Sesuaikan port dengan server Vite yang aktif. Mode pengurangan gerak menampilkan pose duduk. Rekaman dari game (`tools/blender/wise/Office.mp4`, lokal) dan file Blender (`tools/blender/wise/Wise-Smooth.blend`, lokal) tersedia secara lokal.

Untuk membuat ulang model, jalankan perintah berikut dari `tools/blender/wise` dengan Blender 5.3.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b Wise-Office.blend --python-exit-code 1 -P motion.py -P export.py
```

Uji dari prototype dengan `BASE_URL=http://127.0.0.1:5189 node tests/check-wise.mjs`. Master Vian ada di `local/office/wise-office.glb`. Hanya versi terkompresi masuk dist. Metadata VRM 7889537586312711199 menetapkan penggunaan nonkomersial dan kredit wajib. Nama pembuat kosong. Lengkapi atribusi dan periksa izin sebelum publikasi.

**Eksperimen 2D** — [Visual novel 2D](http://127.0.0.1:5189/?office=2d#hybrid) menggunakan lima ilustrasi di `prototype/public/novel`. Klik, ketuk, Enter atau Spasi untuk menuntaskan teks lalu maju. Pilih respons dengan 1/2 atau ketuk, dan gunakan panah kiri untuk mundur. Dialog rekaan tersedia dalam ID dan EN. Adegan berangkat masih bagian dari Lantai 06. Uji dengan `cd prototype && node tests/check-novel.mjs`.

**Eksperimen chibi** — Buka [kantor chibi](http://127.0.0.1:5189/?office=3d#hybrid). Setelah sekitar 16 detik, cerita berhenti untuk eksplorasi. Sapa senior dengan F atau ketuk tombol, pilih respons dengan 1/2 atau ketuk, lalu tekan Enter atau Spasi. Bergerak ke kanan menuju meja untuk melanjutkan. Dialog masih rekaan. Uji khusus dengan `cd prototype && node tests/check-office.mjs` saat server aktif.

**Catatan aset** — Eksperimen chibi memakai geometri yang sama dengan proporsi berbeda. Lembar konsep awal Vian (`local/concepts/Vian-07-concept.png`, lokal) menjadi acuan pakaian dan ekspresi versi anime dewasa. Prioritas berikutnya adalah mengukur performa di ponsel fisik dan memperluas interaksi di sudut kopi serta area rapat.

## Catatan rancangan awal

Baca [konteks](PROJECT_CONTEXT.md), [progres](FLOOR_PROGRESS.md), dan bab 10–12 [naskah](NASKAH.md) bila perlu. Buka [transisi dari rumah](http://127.0.0.1:5189/#hari-pertama) atau [pratinjau hybrid](http://127.0.0.1:5189/#hybrid).

### Mulai dengan satu percakapan

1. Pertahankan momen Vian menutup laptop, mengelus kucing, mengambil tas dari lantai, dan keluar lewat pintu terang. Saat tiba di kantor, senior yang dikenal dari video call melambaikan tangan. Pertahankan kacamata dan ciri wajahnya.
2. Dekatkan kamera. Biarkan kantor tetap bergerak pelan di belakang dialog. Coba potret dari model yang sama, nama pembicara, jabatan, ekspresi, dan penanda pembicara aktif. Gunakan aksen pixel art yang sudah ada.
3. Tampilkan dialog pendek dalam bahasa yang dipilih. Contoh rekaan untuk uji suasana, belum disetujui sebagai percakapan asli.

| Tokoh | Indonesia | English |
|---|---|---|
| Senior | Akhirnya ketemu juga, Vian! | We finally get to meet in person, Vian! |
| Vian | Iya, Bang. Biasanya cuma ketemu di layar. | Yeah! I’m so used to seeing you on a screen. |
| Senior | Sini, duduk di sebelahku. Kalau ada yang bikin bingung, langsung tanya aja. | Come sit next to me. If you get stuck, just ask. |

4. Klik, ketuk, Enter atau Spasi menuntaskan teks yang sedang diketik. Input berikutnya maju satu baris. Jangan biarkan satu gestur sekaligus melewati dialog dan memajukan adegan. Sediakan teks penuh untuk pembaca layar dan mode pengurangan gerak.
5. Setelah obrolan, kembalikan kamera ke Vian menuju meja. Uji alurnya dahulu. Pengembangan berikutnya bisa mencakup pilihan respons saat code review, riwayat dialog, mode otomatis, rapat, dan obrolan saat rehat kopi. Respons bisa bervariasi tanpa mengubah peristiwa utama.

## Sambungan ke kode yang ada

- [main.tsx](prototype/src/main.tsx) membedakan mode `out` dan `hybrid`. Pada perjalanan normal, label lantai berubah dari 06 ke 07 saat tiba di kantor. Tautan langsung #hybrid menginisialisasi mode hybrid sejak awal.
- [Hybrid.tsx](prototype/src/office/Hybrid.tsx) mengatur waktu dan teks. Detik 0 dan 5 masih di rumah, 10,5 tiba di kantor, 17 duduk bersama, 23 diskusi, 29 rapat, 35 kopi, 41 kerja jarak jauh, 49 akhir 2025. Lantai 08, 09 dan 10 mulai pada detik 56, 152 dan 207 di linimasa. Pilihan penutup muncul pada detik 239.
- Saat dialog aktif, tahan waktu cerita sebelum menambah `seconds`. Perbarui acuan waktu tiap frame agar tidak meloncat saat dilanjutkan. Pisahkan animasi kedip dan ekspresi dari waktu cerita. [studio.ts](prototype/src/simulation/studio.ts) melewati render ketika waktu kantor tidak berubah dan adegan tidak ditandai perlu digambar ulang.
- [Simulation.tsx](prototype/src/simulation/Simulation.tsx) menangani wheel, keyboard, dan sentuhan. Saat hybrid, input mundur bisa langsung kembali ke Lantai 06. Prioritaskan dialog aktif dan bedakan kembali satu baris dari keluar lantai. Pertahankan perilaku saat menu terbuka.
- [hybridOffice.ts](prototype/src/office/hybridOffice.ts) mengatur kamera, ruangan, dan pemeran. [officeModels.ts](prototype/src/three/officeModels.ts) dan [figure.ts](prototype/src/three/figure.ts) membuat karakter serta gerak secara prosedural. Pertahankan jalur lama saat aset baru belum siap.
- Jika mengubah urutan adegan, periksa pasangan `scenes`, `officeEnglish`, `stills`, `starts`, pergantian kamera dan [test.mjs](prototype/tests/test.mjs). Menambahkan dialog di dalam adegan yang ada mengurangi risiko menggeser seluruh urutan.

### Pilihan aset

Salah satu opsi awal adalah membuat dua karakter percobaan, Vian dewasa dan senior, di [VRoid Studio](https://vroid.com/en/studio), ekspor VRM 1.0, lalu evaluasi [three-vrm](https://github.com/pixiv/three-vrm). Paket ini belum terpasang. Periksa ukuran unduhan, lisensi aset pihak ketiga termasuk [BOOTH](https://booth.pm/en), ekspresi, gerak tubuh, dan performa ponsel sebelum menambah pemeran.

[Humanoit](https://humanoit.dev) dan Blender tetap menjadi opsi. File Mira.glb (`tools/blender/mira/Mira.glb`, lokal) berukuran sekitar 5,2 MB. Pemeriksaan struktur menunjukkan tidak ada skin, klip animasi, atau morph target. Jangan menganggapnya siap untuk dialog beranimasi. Pemilihan karakter belum menghalangi pengujian UI dengan model kantor yang ada.

## Pemeriksaan sebelum lanjut

- Jalankan build dan uji kedua bahasa, desktop, layar sempit, mode pengurangan gerak, dan pemuatan aset yang gagal.
- Coba maju, mundur, scroll cepat, dan jeda panjang di tengah percakapan. Pastikan narasi, bahasa, dan kamera tetap sinkron.
- Ulangi alur normal 05 → 06 → 07 dan kembali ke 06. Periksa tangan, laptop, tas, kursi, serta kesinambungan pakaian saat masuk kantor.
- Pastikan akhir 07 tetap menuju 08 dan tautan langsung untuk 08–10 tetap berfungsi. Catat pengujian yang benar-benar dijalankan.
