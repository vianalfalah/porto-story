# Life in Levels

Portofolio interaktif Vian Alfalah dalam bahasa Indonesia dan Inggris. Perjalanan dari sekolah hingga dunia kerja dimulai dengan pixel art dan berlanjut ke adegan 3D. Lantai 07 punya dua mode, Cerita dan Mini Game.

## Jalankan di komputer

Gunakan Node.js 22.12+ dan npm. Dari root repo, jalankan perintah berikut.

```sh
cd prototype
npm ci
npm run dev
```

Buka [halaman awal](http://127.0.0.1:5189/), [Cerita Lantai 07](http://127.0.0.1:5189/#hybrid), atau [Mini Game kantor](http://127.0.0.1:5189/?office=roam#hybrid). Kalau port 5189 terpakai, ikuti alamat yang dicetak Vite.

## Pengujian dan build

Jalankan dari `prototype/` di terminal kedua dengan server pengembangan aktif. Jika Chromium untuk Playwright belum tersedia, jalankan `npx playwright install chromium` sekali.

```sh
npm test
npm run test:office
MOBILE=1 npm run test:office
```

Jika port berubah, sesuaikan `BASE_URL`, misalnya `BASE_URL=http://127.0.0.1:5190 npm test`.

Untuk rilis, jalankan `npm run build` di `prototype/`. Perintah ini memeriksa TypeScript dan menghasilkan situs statis di `prototype/dist/`. Sajikan isi folder itu di root situs. Build memakai aset siap pakai dan bisa dijalankan tanpa Blender.

## Struktur repo

| Lokasi | Isi |
| --- | --- |
| [prototype/src/](prototype/src/) | Aplikasi React, PixiJS, dan Three.js yang dikelompokkan per bagian cerita |
| [prototype/public/](prototype/public/) | Aset yang disalin ke situs, termasuk model kantor versi mobile dan standard |
| [prototype/tests/](prototype/tests/) | Pengujian browser dan pemeriksaan adegan |
| [prototype/scripts/](prototype/scripts/) | Skrip kompresi model kantor |
| [tools/blender/](tools/blender/) | Skrip pembuatan model, rig, animasi, dan render |
| [tools/humanoit/](tools/humanoit/) | Sumber model tangan Vian |
| [docs/](docs/) | [Riset awal](docs/RISET-GAME.md) |

## Melanjutkan pengembangan

Mulai dari [konteks dan peta kode](PROJECT_CONTEXT.md), [progres tiap lantai](FLOOR_PROGRESS.md), dan [langkah berikutnya](NEXT_STEPS.md). [Naskah](NASKAH.md) masih berupa draf. Nomor bab dan nomor lantai berbeda.

Git menyertakan [kredit karakter kantor](prototype/public/office/credits.txt) dan [sumber aset kepulangan](prototype/public/departure/SOURCES.txt). Simpan cadangan terpisah untuk file lokal berikut.

- `local/office/` berisi sembilan model master yang dibutuhkan untuk menjalankan `npm run pack:office` dari `prototype/`. Perintah ini menulis ulang kedua varian model di `public/office/`.
- `local/archives/`, `local/releases/`, `local/concepts/`, dan `local/reviews/` menyimpan arsip lama, paket rilis, konsep, dan rekaman.
- File kerja Blender dan hasil render di samping skrip `tools/blender/` juga diabaikan Git.
