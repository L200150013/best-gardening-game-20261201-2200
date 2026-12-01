# Kebun Ember — Game Berkebun Empat Musim

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200) [![rank](https://make.fun/badge/best-gardening-game-20261201-2200/L200150013/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200) [![reward](https://make.fun/badge/best-gardening-game-20261201-2200/L200150013/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

Game berkebun 2D orisinal yang berjalan offline di browser desktop, dari
file statis tanpa satu pun permintaan jaringan. Kamu mengelola tiga bedeng
(24 petak), menanam enam tanaman, menyiramnya sampai matang, memanen, dan
menjual hasil panen untuk mengejar target 150 koin di setiap musim.

## Cara bermain

1. **Pilih benih** — klik kartu benih di panel kiri (atau tekan `1`–`6`),
   lalu klik petak kosong untuk menanam. Tombol `+` di kartu membeli satu
   benih seharga yang tertera.
2. **Siram** — pilih penyiram (`W` atau klik tombol Penyiram), lalu klik
   tanaman. Tanah yang basah membuat tanaman tumbuh satu tahap semalam.
   Hujan membasahi semua bedeng gratis.
3. **Panen** — pilih alat panen (`H`), lalu klik tanaman yang sudah matang
   (lingkar emas). `P` memanen semua yang matang sekaligus.
4. **Jual** — tombol Jual Panen (`J`) menjual seluruh isi keranjang.
5. **Akhiri hari** — `Spasi` atau tombol Akhiri Hari. Tanaman yang disiram
   tumbuh; musim berganti setiap 5 hari.

## Tanaman

| Tanaman | Benih | Jual | Malam matang | Musim bonus |
| --- | --- | --- | --- | --- |
| Wortel | 6 | 14 | 2 | Dingin |
| Selada | 5 | 12 | 2 | Semi |
| Tomat | 10 | 26 | 3 | Panas |
| Stroberi | 12 | 30 | 3 | Semi |
| Jagung | 9 | 22 | 3 | Panas |
| Labu | 14 | 38 | 4 | Gugur |

Tanaman musim bonus matang satu malam lebih cepat dan terjual dua kali
lipat selama musimnya — jadi pilihan "tanam apa sekarang" berubah setiap
lima hari. Kalender musim di atas layar menunjukkan hari ini, hari yang
sudah lewat, dan bonus tiap musim.

## Sistem

- **Air dan tanah:** tanaman hanya tumbuh di malam hari bila tanahnya basah.
  Menyiram memberi satu malam pertumbuhan; hujan (peluang 25% per hari,
  dari generator berseed tetap) membasahi semua bedeng gratis.
- **Musim:** empat musim × 5 hari = 20 hari setahun. Tiap musim punya satu
  tanaman bonus (panen ganda + matang lebih cepat). Target musim 150 koin,
  direset tiap ganti musim.
- **Ekonomi:** koin dipakai membeli benih; panen dijual sekaligus dari
  keranjang. Tidak ada jalan pintas berbayar — semua dari bermain.
- **Suara:** bip WebAudio sederhana untuk aksi (tanpa file suara); bila
  browser tidak punya audio, game tetap jalan.

## Struktur file

- `game/index.html` — halaman game (canvas fullscreen).
- `game/src/config.js` — tanaman, musim, harga, dan geometri layout.
- `game/src/random.js` — generator acak berseed (mulberry32) + helper.
- `game/src/world.js` — state kebun dan semua aturan (tanam, siram, panen,
  jual, ganti hari). Tanpa DOM — bisa diuji dari Node.
- `game/src/input.js` — mouse + keyboard menjadi aksi dunia.
- `game/src/render.js` — semua gambar: langit, bedeng, tanaman per tahap,
  kalender musim, panel benih/panen, tukang kebun dengan penyiram.
- `game/src/main.js` — boot + loop frame; `?shot=1|2|3` menata scene demo
  untuk screenshot, `?seed=` mengulang cuaca yang tetap.
- `game/src/shots.js` — tiga scene demo (cover, menanam, panen raya).
- `main.ts` — program hand-in: menyalin `game/` + `screenshots/` ke output
  dan menulis `dossier.json` via `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — salinan kit, tidak diubah.

## Menjalankan

```sh
# main.ts dua kali, hasilnya harus byte-identik:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Sajikan `game/` dengan server statis apa pun (mis. `npx serve game`), lalu
buka `http://localhost:8080` di Chrome desktop. Screenshot: buka
`game/index.html?shot=1` (lalu `?shot=2`, `?shot=3`) dan tangkap layar
1280×800 — ketiganya menampilkan bedeng multi-tahap, penyiram di tangan,
inventaris benih + panen, dan kalender musim.

## Verifikasi lokal

- Siklus penuh tanam → siram → panen diuji dari Node lewat `world.js`
  (tanpa error, koin bertambah setelah jual).
- `main.ts` dijalankan dua kali; kedua output dibandingkan byte per byte.
- Screenshot diperiksa visual: 4/4 elemen wajib terlihat di tiap gambar.
