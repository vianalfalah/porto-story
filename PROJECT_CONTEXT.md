# Life in Levels · Vian Alfalah

Portofolio web interaktif yang menceritakan perjalanan Vian menjadi frontend developer. Gaya visual berkembang dari pixel art ke 3D seiring usia karakter. Ceritanya autobiografis dengan sudut pandang “aku” / “I”.

**Posisi terakhir** — Lantai 01–06 sudah dikerjakan. Lantai 07–10 sudah punya adegan yang bisa diputar. Lantai 07 menyediakan [Cerita](http://127.0.0.1:5189/#hybrid) sinematik dan [Mini Game](http://127.0.0.1:5189/?office=roam#hybrid) untuk menjelajahi kantor. Eksperimen [kantor chibi](http://127.0.0.1:5189/?office=3d#hybrid) dan [visual novel](http://127.0.0.1:5189/?office=2d#hybrid) tetap tersimpan.

## Mulai dari sini

1. Baca [progres per lantai](FLOOR_PROGRESS.md) untuk mengetahui perilaku yang sudah ada.
2. Baca [langkah berikutnya](NEXT_STEPS.md) untuk rencana Lantai 07 dan pengujian.
3. Cari bagian yang relevan di [naskah awal](NASKAH.md). Nomor bab 00–14 berbeda dari nomor lantai. Untuk kantor, mulai dari bab 10–12. [Riset awal](docs/RISET-GAME.md) memberi latar konsep.

Naskah masih draf. Gunakan koreksi terbaru Vian untuk detail cerita, dan cek kode untuk mengetahui apa yang tampil saat ini. Hindari memasukkan nama asli rekan, perusahaan, lokasi, nominal uang, atau percakapan pribadi. Dialog rekaan perlu dibedakan dari kutipan nyata.

## Peta kode

Lihat [README](README.md) untuk instalasi, pengujian, dan lokasi aset. Jalur berikut relatif ke [prototype/src/](prototype/src/).

| Area | Lokasi |
|---|---|
| React, bahasa, navigasi, dan label lantai | `main.tsx`, `career.ts`, `style.css` |
| Komponen teks dan waktu adegan | `shared/` |
| Perjalanan awal, sekolah, dan kuliah | `journey/` |
| Seleksi bootcamp | `bootcamp/` |
| Navigasi simulasi dan canvas Three.js | `simulation/` |
| Kerja dari rumah | `home/` |
| Kantor, Mini Game, dan eksperimen Lantai 07 | `office/` |
| Model dan animasi 3D lintas adegan | `three/` |
| Linimasa dan narasi Lantai 07–10 | `office/Hybrid.tsx` |
| Adegan 3D Lantai 08–10, kamar, tangan Vian dan kucing | `departure/` |

## Keputusan yang perlu dipertahankan

- Judul produk tetap **Life in Levels**. Untuk navigasi gunakan `floorLabel(language, n)` agar tampil “Lantai 07” atau “Floor 07”.
- Pilihan ID/EN di awal tersimpan di `life-in-levels-language`. Periksa juga tulisan di dalam dunia 3D, tombol, dan label aksesibilitas. Data koleksi dan motif layangan memakai `life-in-levels-v1`.
- Sinkronkan narasi dengan tindakan karakter. Satu gestur scroll sebaiknya memajukan satu adegan. Periksa arah mundur, keyboard, sentuhan, dan mode pengurangan gerak.
- Jaga kesinambungan kamar, kucing, pakaian, dan tokoh. Periksa titik kontak tangan dengan benda dari beberapa sudut.
- Buat video hanya jika Vian memintanya secara eksplisit. Gunakan satu bahasa per video dan kompres hasil ekspor.
