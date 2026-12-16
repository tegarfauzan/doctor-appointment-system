# Azul Brant — Frontend CSS Color Style Guide

Fondasi style guide CSS untuk rebranding **Azul Brant** di `fontend/` melalui [`src/styles/theme.css`](src/styles/theme.css). Seluruh token dan class memakai prefix `brand-` sehingga **non-breaking** terhadap class `monday-*` di [`src/index.css`](src/index.css).

## 1. Proporsi 60-30-10 & Konsep Hybrid Surface

- **60% `#001B4B` (Deep Navy):** Latar utama aplikasi/shell, header, sidebar, footer, dan surface elevasi gelap (`#0A2863`, `#12367D`).
- **30% `#FFFFFF` + `#7086CC` (White + Periwinkle):** Card konten utama/form terang (`#FFFFFF`, `#F4F6FB`), teks utama di atas navy, border kontrol (`#7086CC`), serta aksen sekunder.
- **10% `#F5B300` (Gold):** CTA utama (`.brand-btn-primary`), highlight aktif, dan indikator status menunggu (`Pending`). **Wajib memakai teks `#001B4B`**, jangan putih.

## 2. Daftar Token `:root`

### Warna Inti & Turunan

| Token | Nilai | Fungsi |
| :--- | :--- | :--- |
| `--brand-navy` | `#001B4B` | Latar kanvas utama (60%) & teks utama di atas putih |
| `--brand-navy-deep` | `#001336` | State tekan tombol navy & track scrollbar gelap |
| `--brand-navy-surface` | `#0A2863` | Card/panel elevasi di atas navy |
| `--brand-navy-hover` | `#12367D` | Hover state tombol/navigasi navy |
| `--brand-white` | `#FFFFFF` | Card terang (30%) & teks utama di atas navy |
| `--brand-periwinkle` | `#7086CC` | Aksen sekunder (30%), border kontrol UI, thumb scrollbar |
| `--brand-periwinkle-light` | `#B8C4E6` | Teks sekunder/muted di atas navy |
| `--brand-surface-soft` | `#F4F6FB` | Latar sub-blok/surface netral dingin |
| `--brand-surface-tint` | `#E6EBF7` | Hover/badge tint di atas surface terang |
| `--brand-ink-muted-light` | `#4A5B7C` | Teks sekunder/placeholder di atas putih & soft |
| `--brand-gold` | `#F5B300` | CTA utama & highlight aktif (10%) |
| `--brand-gold-hover` | `#D99E00` | Hover CTA gold |
| `--brand-gold-active` | `#C28D00` | Active/press CTA gold |
| `--brand-gold-ink-light` | `#855F00` | Teks/label gold yang terbaca di latar putih |
| `--brand-gold-soft-light` | `#FFF6D6` | Latar badge gold/pending di card terang |
| `--brand-gold-soft-dark` | `rgb(245 179 0 / 0.16)` | Latar badge gold/pending di card gelap |

### Border, Semantik Status & Elevasi

- **Border:** `--brand-border-subtle-dark` (`rgb(112 134 204 / 0.28)`), `--brand-border-subtle-light` (`#D9E0F0`), `--brand-border-control-dark` / `--brand-border-control-light` (`#7086CC`).
- **Success:** Terang `--brand-success-light` (`#15803D`) di `--brand-success-soft-light` (`#EAF7EE`); Gelap `--brand-success-dark` (`#34D399`) di `--brand-success-soft-dark` (`rgb(52 211 153 / 0.14)`).
- **Danger / Error:** Terang `--brand-danger-light` (`#B91C1C`) di `--brand-danger-soft-light` (`#FDECEC`); Gelap `--brand-danger-dark` (`#FF8F8F`) di `--brand-danger-soft-dark` (`rgb(255 143 143 / 0.14)`).
- **Warning / Pending:** Memakai keluarga gold (`--brand-gold-ink-light` di `--brand-gold-soft-light` untuk terang; `--brand-gold` di `--brand-gold-soft-dark` untuk gelap).
- **Gradient & Shadow:** `--brand-gradient-navy`, `--brand-shadow-sm`, `--brand-shadow-md`.

### Surface Context Scopes

| Class Scope | Latar & `color-scheme` | Efek ke Anak Komponen |
| :--- | :--- | :--- |
| `.brand-surface-navy` | `#001B4B` (`dark`) | Mengatur `--brand-fg`, `--brand-fg-muted`, `--brand-focus-ring: #F5B300`, dan `--brand-status-*` versi gelap |
| `.brand-surface-navy-card` | `#0A2863` (`dark`) | Sama dengan scope gelap di atas pada elevasi card `#0A2863` |
| `.brand-surface-light` | `#FFFFFF` (`light`) | Mengatur `--brand-fg: #001B4B`, `--brand-fg-muted: #4A5B7C`, `--brand-focus-ring: #001B4B`, dan `--brand-status-*` versi terang |
| `.brand-surface-soft` | `#F4F6FB` (`light`) | Sama dengan scope terang di atas latar `#F4F6FB` |

## 3. Matriks Kontras WCAG 2.1

### Pasangan Aman (Terverifikasi)

| Teks / UI | Latar | Rasio | Penggunaan |
| :--- | :--- | :--- | :--- |
| `#FFFFFF` | `#001B4B` | `16.69:1` | Teks utama di canvas navy |
| `#B8C4E6` | `#001B4B` / `#0A2863` | `9.60:1` / `8.07:1` | Teks sekunder di latar gelap |
| `#F5B300` | `#001B4B` / `#0A2863` | `9.00:1` / `7.57:1` | Ikon, angka, badge di latar gelap |
| `#001B4B` | `#F5B300` / `#D99E00` | `9.00:1` / `7.03:1` | Tombol CTA `.brand-btn-primary` |
| `#001B4B` | `#FFFFFF` / `#F4F6FB` | `16.69:1` / `15.43:1` | Teks utama di card & form terang |
| `#4A5B7C` | `#FFFFFF` / `#F4F6FB` | `6.82:1` / `6.31:1` | Subjudul & placeholder di card terang |
| `#855F00` | `#FFFFFF` / `#FFF6D6` | `5.78:1` / `5.34:1` | Teks aksen gold & badge pending di terang |
| `#15803D` | `#FFFFFF` / `#EAF7EE` | `5.02:1` / `4.55:1` | Badge/teks sukses di card terang |
| `#34D399` | `#001B4B` / soft dark | `8.68:1` / `5.55:1` | Badge/teks sukses di latar gelap |
| `#B91C1C` | `#FFFFFF` / `#FDECEC` | `6.47:1` / `5.66:1` | Error & danger di card terang |
| `#FF8F8F` | `#001B4B` / soft dark | `7.61:1` / `5.21:1` | Error & danger di latar gelap |
| `#7086CC` | `#FFFFFF` / `#0A2863` | `3.52:1` / `3.99:1` | Border kontrol UI (`>= 3:1` WCAG 1.4.11) |

### Pasangan Dilarang (Gagal WCAG AA)

- `#FFFFFF` di atas `#F5B300` atau teks `#F5B300` di atas `#FFFFFF` (`1.85:1`).
- Teks ukuran normal `#7086CC` di atas `#FFFFFF` atau `#FFFFFF` di atas `#7086CC` (`3.52:1` — hanya sah untuk border, ikon, atau teks besar $\ge 24\text{px}$ / $18.66\text{px}$ bold).

## 4. Contoh Pemakaian Class Primitif

Kombinasikan utility layout/spacing dari `index.css` dengan class warna/komponen `theme.css`:

```tsx
<section className="brand-surface-navy p-6">
  <div className="brand-card p-6 flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <h2 className="text-brand-navy font-bold text-xl">Jadwal Konsultasi</h2>
      <span className="brand-badge brand-badge-gold">
        <span aria-hidden="true">●</span>
        <span>Pending</span>
      </span>
    </div>

    <input
      type="text"
      className="brand-input"
      placeholder="Masukkan kode booking"
    />

    <div className="flex items-center gap-3">
      <button type="button" className="brand-btn brand-btn-primary">
        Konfirmasi Jadwal
      </button>
      <button type="button" className="brand-btn brand-btn-navy">
        Lihat Detail
      </button>
    </div>
  </div>
</section>
```

> Catatan WCAG 1.4.1: selalu sertakan teks label atau ikon pada `.brand-badge-*` dan state error — jangan membedakan status lewat warna saja.

## 5. Checklist Fase Migrasi Halaman Nanti

### Pemetaan Cepat `monday-*` ke `brand-*`

| Token Lama (`index.css`) | Pengganti (`theme.css`) |
| :--- | :--- |
| `bg-monday-background` / `bg-monday-gray-background` | `.brand-surface-navy` (kanvas) atau `.brand-surface-soft` (sub-panel) |
| `bg-white` card | `.brand-card` (terang), `.brand-card-navy` (gelap), atau `.brand-card-glass` (`#162E58/60` + `border-white/10`) |
| `text-monday-black` / `text-monday-gray` | `.text-brand-navy` / `.text-brand-muted` |
| `text-monday-blue` / `bg-monday-blue` | `.text-brand-navy` / `.bg-brand-navy` / `.text-brand-gold` (di gelap) |
| `btn-primary` / `btn-black` | `.brand-btn .brand-btn-primary` (Gold) / `.brand-btn .brand-btn-navy` |
| `border-monday-border` / `border-monday-stroke` | `.border-brand-subtle` / `.border-brand-control` |
| Status `monday-green`, `monday-orange`, `monday-red` | `.brand-badge-success`, `.brand-badge-gold`, `.brand-badge-danger` |

### Audit Aset SVG Terjadwal

Terdapat 30+ aset SVG di `fontend/public/assets/images/` yang masih hardcode biru lama `#1053D5` / `#0F4ABD` (antara lain `banner.svg`, `Nav.svg`, `home-blue.svg`, `hospital-blue.svg`, `arrow-right-blue.svg`, `profile-photo-default.svg`). Saat memigrasikan tiap halaman ke tema Azul Brant, perbarui fill/stroke SVG yang dipakai halaman tersebut agar selaras dengan `#001B4B`, `#7086CC`, dan `#F5B300`.
