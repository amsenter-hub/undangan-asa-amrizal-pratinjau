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
    if (d.aksi) return admin_(d); // generator bersama (halaman /admin/)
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

/* ======================================================================
 * DAFTAR TAMU BERSAMA (halaman /admin/ di situs undangan)
 * PIN TIDAK ditulis di sini. Atur di Apps Script: Setelan proyek (ikon roda gigi)
 * > Properti skrip > Tambah properti: nama PIN_ADMIN, nilai = PIN pilihan Anda.
 * ====================================================================== */
const NAMA_SHEET_TAMU = 'Tamu';
const KOLOM_TAMU = ['ID', 'Nama', 'NomorWA', 'Versi', 'Acara', 'Dikirim', 'Oleh'];

function sheetTamu_() {
  const ss = ID_SHEET ? SpreadsheetApp.openById(ID_SHEET) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NAMA_SHEET_TAMU);
  if (!sh) {
    sh = ss.insertSheet(NAMA_SHEET_TAMU);
    sh.appendRow(KOLOM_TAMU);
    sh.setFrozenRows(1);
    sh.getRange('C:C').setNumberFormat('@'); // nomor WA sebagai teks
  }
  return sh;
}

function cekPin_(pin) {
  const cache = CacheService.getScriptCache();
  const gagal = parseInt(cache.get('pin_gagal') || '0', 10);
  if (gagal >= 10) return 'terkunci'; // terlalu banyak salah, tunggu 10 menit
  const benar = PropertiesService.getScriptProperties().getProperty('PIN_ADMIN');
  if (!benar) return 'belum-diatur';
  if (String(pin || '') !== benar) { cache.put('pin_gagal', String(gagal + 1), 600); return 'salah'; }
  cache.remove('pin_gagal');
  return 'ok';
}

function bacaTamu_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 7).getValues().map(r => ({
    id: String(r[0]),
    nama: String(r[1]).replace(/^'/, ''),
    wa: String(r[2]),
    versi: r[3] === 'teman' ? 'teman' : 'formal',
    acara: r[4] === 'ngunduh' ? 'ngunduh' : 'pernikahan',
    dikirim: r[5] instanceof Date ? r[5].toISOString() : '',
    oleh: String(r[6] || '')
  }));
}

function barisId_(sh, id) {
  const n = sh.getLastRow();
  if (n < 2) return -1;
  const ids = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return -1;
}

function admin_(d) {
  const st = cekPin_(d.pin);
  if (st !== 'ok') return json_({ ok: false, pesan: st });
  const sh = sheetTamu_();
  let info = {};
  if (d.aksi === 'tamu-tambah') {
    const ada = {};
    bacaTamu_(sh).forEach(t => { ada[t.nama.toLowerCase() + '|' + t.acara] = true; });
    const baru = [];
    let lewati = 0;
    (d.tamu || []).slice(0, 300).forEach(t => {
      const nama = bersih_(t.nama, 60);
      if (!nama) return;
      const acara = t.acara === 'ngunduh' ? 'ngunduh' : 'pernikahan';
      const kunci = nama.toLowerCase() + '|' + acara;
      if (ada[kunci]) { lewati++; return; }
      ada[kunci] = true;
      baru.push([Utilities.getUuid().slice(0, 8), nama, String(t.wa || '').replace(/\D/g, '').slice(0, 16),
        t.versi === 'teman' ? 'teman' : 'formal', acara, '', '']);
    });
    if (baru.length) sh.getRange(sh.getLastRow() + 1, 1, baru.length, 7).setValues(baru);
    info = { tambah: baru.length, lewati: lewati };
  } else if (d.aksi === 'tamu-tandai') {
    const b = barisId_(sh, d.id);
    if (b > 0) sh.getRange(b, 6, 1, 2).setValues([[d.batal ? '' : new Date(), d.batal ? '' : bersih_(d.oleh, 30)]]);
  } else if (d.aksi === 'tamu-ubah') {
    const b = barisId_(sh, d.id);
    if (b > 0) sh.getRange(b, 2, 1, 4).setValues([[bersih_(d.nama, 60), String(d.wa || '').replace(/\D/g, '').slice(0, 16),
      d.versi === 'teman' ? 'teman' : 'formal', d.acara === 'ngunduh' ? 'ngunduh' : 'pernikahan']]);
  } else if (d.aksi === 'tamu-hapus') {
    const b = barisId_(sh, d.id);
    if (b > 0) sh.deleteRow(b);
  } else if (d.aksi !== 'tamu-baca') {
    return json_({ ok: false, pesan: 'aksi-tidak-dikenal' });
  }
  return json_(Object.assign({ ok: true, tamu: bacaTamu_(sh) }, info));
}
