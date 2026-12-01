/**
 * Ramadhan Fest 1448 H — penerima data infaq & masukan ke Google Sheets.
 *
 * Cara pakai singkat (lengkapnya di PANDUAN.md):
 * 1. Buat Google Spreadsheet baru → Extensions → Apps Script.
 * 2. Hapus isi Code.gs, tempel seluruh file ini, simpan.
 * 3. Deploy → New deployment → Web app
 *      Execute as : Me
 *      Who has access : Anyone
 * 4. Salin URL berakhiran /exec → tempel ke SHEET_URL di index.html.
 *
 * Sheet "Infaq" dan "Masukan" dibuat otomatis pada data pertama.
 * Dana terkumpul di website HANYA menghitung baris berstatus "Terverifikasi".
 */

const TARGET = 116000000;
const SHEET_INFAQ = 'Infaq';
const SHEET_SARAN = 'Masukan';
const STATUS = ['Menunggu', 'Terverifikasi', 'Ditolak'];

const KOLOM_INFAQ = ['Waktu masuk', 'Nama', 'Ditampilkan sebagai', 'WhatsApp', 'Nominal', 'Tanggal transfer', 'Lewat', 'Doa / pesan', 'Status'];
const KOLOM_SARAN = ['Waktu masuk', 'Nama', 'Kepuasan (1-5)', 'Topik', 'Saran / kritik'];

/* ---------- terima data dari website ---------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const waktu = new Date();

    if (d.jenis === 'donasi') {
      const nominal = Math.round(Number(d.nominal) || 0);
      if (!d.nama || nominal < 1000) return json_({ ok: false, error: 'data tidak lengkap' });
      const sh = sheet_(SHEET_INFAQ, KOLOM_INFAQ);
      sh.appendRow([
        waktu,
        aman_(d.nama, 100),
        aman_(d.tampil || d.nama, 100),
        aman_(d.hp, 30),
        nominal,
        aman_(d.tanggal, 20),
        aman_(d.via, 30),
        aman_(d.doa, 300),
        'Menunggu'
      ]);
      const r = sh.getLastRow();
      sh.getRange(r, 1).setNumberFormat('dd/mm/yyyy HH:mm');
      sh.getRange(r, 5).setNumberFormat('"Rp "#,##0');
      return json_({ ok: true });
    }

    if (d.jenis === 'saran') {
      const sh = sheet_(SHEET_SARAN, KOLOM_SARAN);
      sh.appendRow([
        waktu,
        aman_(d.nama || 'Anonim', 100),
        Math.max(1, Math.min(5, Number(d.kepuasan) || 0)),
        aman_(d.topik, 60),
        aman_(d.isi, 1000)
      ]);
      sh.getRange(sh.getLastRow(), 1).setNumberFormat('dd/mm/yyyy HH:mm');
      return json_({ ok: true });
    }

    return json_({ ok: false, error: 'jenis tidak dikenal' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- ringkasan untuk progres di website ---------- */
function doGet() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_INFAQ);
  let terkumpul = 0, donatur = 0;
  const doa = [];

  if (sh && sh.getLastRow() > 1) {
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, KOLOM_INFAQ.length).getValues();
    rows.forEach(r => {
      if (String(r[8]).trim() !== 'Terverifikasi') return;
      terkumpul += Number(r[4]) || 0;
      donatur++;
      if (r[7]) doa.push({ nama: String(r[2]), doa: String(r[7]).replace(/^'/, '') });
    });
  }

  return json_({
    terkumpul,
    donatur,
    target: TARGET,
    doa: doa.reverse().slice(0, 6),
    diperbarui: new Date().toISOString()
  });
}

/* ---------- pembantu ---------- */
function sheet_(nama, kolom) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(nama);
  if (!sh) {
    sh = ss.insertSheet(nama);
    sh.appendRow(kolom);
    sh.getRange(1, 1, 1, kolom.length).setFontWeight('bold').setBackground('#14583a').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    if (nama === SHEET_INFAQ) {
      const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).build();
      sh.getRange(2, 9, sh.getMaxRows() - 1, 1).setDataValidation(rule);
      sh.setColumnWidth(8, 280);
    }
  }
  return sh;
}

// Potong panjang teks & cegah formula injection (=, +, -, @ di awal sel)
function aman_(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
