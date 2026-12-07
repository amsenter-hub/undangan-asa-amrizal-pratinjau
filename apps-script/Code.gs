/**
 * Backend RSVP & Ucapan untuk undangan Asa & Amrizal.
 * Cara pakai: Google Sheet baru > Ekstensi > Apps Script > tempel seluruh kode ini > Simpan.
 * Lalu Deploy > Deployment baru > Jenis: Aplikasi web > Jalankan sebagai: Saya > Akses: Siapa saja > Deploy.
 * Salin URL yang berakhiran /exec ke data.js (RSVP_ENDPOINT).
 */
const NAMA_SHEET = 'RSVP';
const KOLOM = ['Waktu', 'Nama', 'Kehadiran', 'Jumlah', 'Ucapan', 'Acara', 'Tampil'];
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
  if (sh.getRange(1, 7).getValue() === '') sh.getRange(1, 7).setValue('Tampil'); // isi "tidak" untuk menyembunyikan ucapan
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

// Kolom Tampil berisi "tidak" (atau no/false/0/sembunyi) = ucapan tidak ditampilkan di undangan
function tampil_(v) { return !/^(tidak|no|false|0|sembunyi)/i.test(String(v == null ? '' : v).trim()); }

function doGet(e) {
  const rows = rsvpBaris_(sheet_()).filter(r => r.tampil).reverse().slice(0, 200);
  const data = rows.map(r => ({ waktu: r.waktu, nama: r.nama, hadir: r.hadir, ucapan: r.ucapan }));
  return json_({ ok: true, data: data });
}

// Semua baris RSVP beserta nomor barisnya (untuk diubah dari halaman admin)
function rsvpBaris_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 7).getValues().map((r, i) => ({
    baris: i + 2,
    waktu: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''),
    nama: String(r[1]).replace(/^'/, ''),
    hadir: String(r[2] || ''),
    jumlah: Number(r[3]) || 0,
    ucapan: String(r[4]).replace(/^'/, ''),
    acara: String(r[5] || 'Pernikahan'),
    tampil: tampil_(r[6])
  }));
}

// Pastikan baris yang diubah masih baris yang sama (cocokkan waktu kirimnya)
function cocokBaris_(sh, baris, waktu) {
  const b = parseInt(baris, 10);
  if (!(b >= 2) || b > sh.getLastRow()) return false;
  const v = sh.getRange(b, 1).getValue();
  return (v instanceof Date ? v.toISOString() : String(v || '')) === String(waktu || '');
}

function adminRsvp_(d, saya) {
  const sh = sheet_();
  if (d.aksi === 'rsvp-ubah' || d.aksi === 'rsvp-hapus') {
    if (!cocokBaris_(sh, d.baris, d.waktu)) return json_({ ok: false, pesan: 'baris-berubah' });
    if (d.aksi === 'rsvp-hapus') sh.deleteRow(parseInt(d.baris, 10));
    else sh.getRange(parseInt(d.baris, 10), 2, 1, 4).setValues([[bersih_(d.nama, 60), d.hadir === 'Tidak hadir' ? 'Tidak hadir' : 'Hadir',
      Math.max(0, Math.min(10, parseInt(d.jumlah, 10) || 0)), bersih_(d.ucapan, 500)]]),
      sh.getRange(parseInt(d.baris, 10), 7).setValue(d.tampil === false ? 'tidak' : '');
  } else if (d.aksi !== 'rsvp-baca') {
    return json_({ ok: false, pesan: 'aksi-tidak-dikenal' });
  }
  return json_({ ok: true, akun: saya, rsvp: rsvpBaris_(sh), url: sh.getParent().getUrl() + '#gid=' + sh.getSheetId() });
}

/* ======================================================================
 * DAFTAR TAMU BERSAMA (halaman /admin/ di situs undangan)
 * Dua akun: Amrizal dan Asa, masing-masing dengan PIN sendiri.
 * PIN TIDAK ditulis di file ini (file ini ikut terunggah ke GitHub).
 * Atur sekali di Apps Script: Setelan proyek (ikon roda gigi) > Properti skrip:
 *   PIN_AMRIZAL = PIN Amrizal
 *   PIN_ASA     = PIN Asa
 * ====================================================================== */
const AKUN = ['Amrizal', 'Asa'];
const NAMA_SHEET_TAMU = 'Daftar Tamu';
const KOLOM_TAMU = ['ID', 'Nama', 'NomorWA', 'Versi', 'Acara', 'Pemilik',
  'Kirim Pernikahan', 'Oleh (Pernikahan)', 'Kirim Ngunduh', 'Oleh (Ngunduh)', 'Ditambahkan', 'Sesi'];
const JML_KOLOM = KOLOM_TAMU.length;

function sheetTamu_() {
  const ss = ID_SHEET ? SpreadsheetApp.openById(ID_SHEET) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NAMA_SHEET_TAMU);
  if (!sh) {
    sh = ss.insertSheet(NAMA_SHEET_TAMU);
    sh.appendRow(KOLOM_TAMU);
    sh.setFrozenRows(1);
    sh.getRange('C:C').setNumberFormat('@'); // nomor WA sebagai teks
  }
  if (sh.getRange(1, 12).getValue() === '') sh.getRange(1, 12).setValue('Sesi'); // kolom Sesi untuk sheet lama
  return sh;
}

// Kembalikan nama akun resmi bila PIN cocok, atau kode galat
function cekPin_(akun, pin) {
  const nama = AKUN.find(a => a.toLowerCase() === String(akun || '').toLowerCase());
  if (!nama) return { galat: 'akun' };
  const cache = CacheService.getScriptCache();
  const gagal = parseInt(cache.get('pin_gagal') || '0', 10);
  if (gagal >= 10) return { galat: 'terkunci' }; // terlalu banyak salah, tunggu 10 menit
  const benar = PropertiesService.getScriptProperties().getProperty('PIN_' + nama.toUpperCase());
  if (!benar) return { galat: 'belum-diatur' };
  if (String(pin || '') !== benar) { cache.put('pin_gagal', String(gagal + 1), 600); return { galat: 'salah' }; }
  cache.remove('pin_gagal');
  return { nama: nama };
}

const acara_ = (v) => (v === 'pernikahan' || v === 'ngunduh') ? v : 'keduanya';
const pemilik_ = (v, bawaan) => AKUN.find(a => a.toLowerCase() === String(v || '').toLowerCase()) || bawaan;
const tgl_ = (v) => v instanceof Date ? v.toISOString() : '';
const sesi_ = (v) => String(v) === '2' ? '2' : '1'; // sesi resepsi: 1 = 12.00-13.00, 2 = 13.00-14.00

function bacaTamu_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, JML_KOLOM).getValues().map(r => ({
    id: String(r[0]),
    nama: String(r[1]).replace(/^'/, ''),
    wa: String(r[2]),
    versi: r[3] === 'teman' ? 'teman' : 'formal',
    acara: acara_(r[4]),
    pemilik: String(r[5] || ''),
    kirim: { pernikahan: tgl_(r[6]), ngunduh: tgl_(r[8]) },
    oleh: { pernikahan: String(r[7] || ''), ngunduh: String(r[9] || '') },
    sesi: sesi_(r[11])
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
  const masuk = cekPin_(d.akun, d.pin);
  if (masuk.galat) return json_({ ok: false, pesan: masuk.galat });
  const saya = masuk.nama;
  if (String(d.aksi).indexOf('rsvp-') === 0) return adminRsvp_(d, saya);
  const sh = sheetTamu_();
  let info = {};
  if (d.aksi === 'tamu-tambah') {
    const ada = {};
    bacaTamu_(sh).forEach(t => { ada[t.nama.toLowerCase()] = true; });
    const baru = [];
    let lewati = 0;
    (d.tamu || []).slice(0, 500).forEach(t => {
      const nama = bersih_(t.nama, 60);
      if (!nama) return;
      if (ada[nama.toLowerCase()]) { lewati++; return; }
      ada[nama.toLowerCase()] = true;
      baru.push([Utilities.getUuid().slice(0, 8), nama, String(t.wa || '').replace(/\D/g, '').slice(0, 16),
        t.versi === 'teman' ? 'teman' : 'formal', acara_(t.acara), pemilik_(t.pemilik, saya), '', '', '', '', new Date(), sesi_(t.sesi)]);
    });
    if (baru.length) sh.getRange(sh.getLastRow() + 1, 1, baru.length, JML_KOLOM).setValues(baru);
    info = { tambah: baru.length, lewati: lewati };
  } else if (d.aksi === 'tamu-tandai') {
    const b = barisId_(sh, d.id);
    const kol = d.acara === 'ngunduh' ? 9 : 7;
    if (b > 0) sh.getRange(b, kol, 1, 2).setValues([[d.batal ? '' : new Date(), d.batal ? '' : saya]]);
  } else if (d.aksi === 'tamu-ubah') {
    const b = barisId_(sh, d.id);
    if (b > 0) sh.getRange(b, 2, 1, 5).setValues([[bersih_(d.nama, 60), String(d.wa || '').replace(/\D/g, '').slice(0, 16),
      d.versi === 'teman' ? 'teman' : 'formal', acara_(d.acara), pemilik_(d.pemilik, saya)]]);
    if (b > 0) sh.getRange(b, 12).setValue(sesi_(d.sesi));
  } else if (d.aksi === 'tamu-hapus') {
    const b = barisId_(sh, d.id);
    if (b > 0) sh.deleteRow(b);
  } else if (d.aksi !== 'tamu-baca') {
    return json_({ ok: false, pesan: 'aksi-tidak-dikenal' });
  }
  return json_(Object.assign({ ok: true, akun: saya, tamu: bacaTamu_(sh) }, info));
}
