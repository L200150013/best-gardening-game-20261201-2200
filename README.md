# Kebun Ember — Game Berkebun Empat Musim (v2)

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/L200150013/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/L200150013/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

Game berkebun 2D yang berjalan offline di browser desktop, tanpa jaringan.
Tanam, siram, panen, dan jual hasil kebunmu melewati 4 musim × 5 hari,
dengan target 150 koin di setiap musim.

## Cara main

- **1–6** pilih benih (Wortel, Selada, Tomat, Stroberi, Jagung, Labu), lalu
  klik petak kosong untuk menanam. Klik **+** untuk membeli benih.
- **W** pegang penyiram (6 siraman, isi ulang dengan klik kolam), klik petak
  bertanaman untuk menyiram. Tanaman yang disiram tumbuh semalaman.
- **H** pegang keranjang panen, klik tanaman matang (cincin emas) untuk
  memanen. **P** memanen semua yang matang.
- **Spasi** mengakhiri hari: hujan (25%) menyiram gratis, petak kering bisa
  ditumbuhi gulma — klik gulma untuk mencabutnya.
- **J** menjual semua panen. Tanaman bonus musim matang 1 malam lebih cepat
  dan terjual 2× lipat.

## Tanaman & musim

| Tanaman | Matang | Benih | Jual | Bonus musim |
| ------- | ------ | ----- | ---- | ----------- |
| Wortel | 2 malam | 6 | 14 | Musim Dingin |
| Selada | 1 malam | 5 | 12 | Musim Semi |
| Tomat | 3 malam | 10 | 26 | Musim Panas |
| Stroberi | 3 malam | 12 | 30 | — |
| Jagung | 4 malam | 9 | 22 | — |
| Labu | 4 malam | 14 | 38 | Musim Gugur |

Setiap musim 5 hari, target 150 koin. Hujan turun 25% semalam dan menyiram
semua petak gratis. Penyiram berisi 6 siraman; isi ulang di kolam.

## v2 — yang berubah dari v1

Hanya staging screenshot dan polish sprite, tanpa perubahan gameplay:

1. **Shot 2 di-stage ulang sebagai pertengahan musim**: semua 24 petak
   tertanam dengan tahap tumbuh campuran, inventaris panen berisi.
2. **Shot 3 menjadi layar finale**: "Target tercapai ✓ 168/150 koin" +
   total panen + tombol musim berikutnya.
3. **Polish sprite**: buah lebih besar dengan pinggir putih kontras, cincin
   emas tanaman matang lebih tebal.

## Menjalankan

Buka `game/index.html` di desktop Chrome (atau `node serve.ts` bila ada),
mainkan dengan mouse dan keyboard. Screenshot diambil dari adegan
`?shot=start`, `?shot=play`, dan `?shot=end`; `?selftest=1` menjalankan
satu siklus tanam → siram → panen → jual tanpa browser.

Entri untuk kompetisi make.fun `best-gardening-game-20261201-2200`.
