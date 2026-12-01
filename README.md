# Ramadhan Fest 1448 H · Masjid Umar Al Faruq

Halaman infaq Ramadhan Fest. Catatan infaq dan masukan pengunjung tersimpan otomatis ke Google Sheets.

```
index.html          ← halaman website
qris.jpg            ← gambar QRIS
apps-script/Code.gs ← kode penerima data untuk Google Sheets
```

## 1. Siapkan Google Spreadsheet

1. Buka https://sheets.new, lalu beri nama, misalnya **Ramadhan Fest 1448 H**.
2. Pilih menu **Extensions → Apps Script**.
3. Hapus isi `Code.gs`, tempel seluruh isi `apps-script/Code.gs`, lalu klik **Save**.
4. Pilih **Deploy → New deployment** → ikon roda gigi → **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Klik **Deploy**, lalu izinkan akses (Advanced → Go to … → Allow).
6. Salin **Web app URL** (berakhiran `/exec`).

## 2. Hubungkan website

Di GitHub, buka `index.html` dan klik ikon pensil ✏️. Cari baris `const SHEET_URL = "";`, lalu isi dengan URL tadi:

```js
const SHEET_URL = "https://script.google.com/macros/s/XXXX/exec";
```

Klik **Commit changes**. Vercel akan memperbarui website secara otomatis.

## 3. Deploy di Vercel

vercel.com → **Add New… → Project** → pilih repositori ini → **Import** → **Deploy**. Tidak ada pengaturan yang perlu diubah.

## Cara kerja untuk panitia

- Setiap formulir infaq yang dikirim akan muncul sebagai baris baru di sheet **Infaq** dengan status **Menunggu**.
- Setelah bukti transfer dicek, ubah **Status** menjadi **Terverifikasi** lewat dropdown.
- *Dana terkumpul*, *Donatur*, *Paket anak*, dan daftar doa di website hanya menghitung baris yang **Terverifikasi**.
- Saran dan kritik masuk ke sheet **Masukan**.
- Kalau `Code.gs` diubah, deploy ulang lewat **Deploy → Manage deployments → Edit → Version: New version** supaya URL-nya tetap sama.
