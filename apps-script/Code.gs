/**
 * Backend RSVP & Ucapan untuk undangan Asa & Amrizal.
 * Cara pakai: Google Sheet baru > Ekstensi > Apps Script > tempel seluruh kode ini > Simpan.
 * Lalu Deploy > Deployment baru > Jenis: Aplikasi web > Jalankan sebagai: Saya > Akses: Siapa saja > Deploy.
 * Salin URL yang berakhiran /exec ke data.js (RSVP_ENDPOINT).
 */
const NAMA_SHEET = 'RSVP';
const KOLOM = ['Waktu', 'Nama', 'Kehadiran', 'Jumlah', 'Ucapan', 'Acara'];
// ID Google Sheet tujuan (bagian di antara /d/ dan /edit pada URL sheet).
// Kosongkan bila skrip dibuat dari menu Ekstensi > Apps Script di dalam sheet itu sendiri.
const ID_SHEET = '13d6ZoyiSvlISEHmECqP1HcsqtbnMYx2YnsE3CWdN0K0';

function sheet_() {
  const ss = ID_SHEET ? SpreadsheetApp.openById(ID_SHEET) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NAMA_SHEET);
  if (!sh) {
    sh = ss.insertSheet(NAMA_SHEET);
    sh.appendRow(KOLOM);
    sh.setFrozenRows(1);
  }
  if (sh.getRange(1, 6).getValue() === '') sh.getRange(1, 6).setValue('Acara'); // kolom Acara untuk sheet lama
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function bersih_(v, maks) {
  // Cegah formula spreadsheet dan batasi panjang
  let s = String(v == null ? '' : v).trim().slice(0, maks);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function doPost(e) {
  const kunci = LockService.getScriptLock();
  kunci.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const nama = bersih_(d.nama, 60);
    if (!nama) return json_({ ok: false, pesan: 'Nama wajib diisi' });
    const hadir = d.hadir === 'Tidak hadir' ? 'Tidak hadir' : 'Hadir';
    const jumlah = Math.max(0, Math.min(10, parseInt(d.jumlah, 10) || 0));
    const acara = bersih_(d.acara || 'Pernikahan', 30); // 'Pernikahan' atau 'Ngunduh mantu'
    sheet_().appendRow([new Date(), nama, hadir, jumlah, bersih_(d.ucapan, 500), acara]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, pesan: 'Data tidak valid' });
  } finally {
    kunci.releaseLock();
  }
}

function doGet(e) {
  const sh = sheet_();
  const n = sh.getLastRow();
  if (n < 2) return json_({ ok: true, data: [] });
  const awal = Math.max(2, n - 199);
  const rows = sh.getRange(awal, 1, n - awal + 1, 5).getValues().reverse();
  const data = rows.map(r => ({ waktu: r[0], nama: String(r[1]).replace(/^'/, ''), hadir: r[2], ucapan: String(r[4]).replace(/^'/, '') }));
  return json_({ ok: true, data: data });
}
