/*
  DATA UNDANGAN ASA & AMRIZAL (v3)
  Ubah isi file ini saja.
  Format tanggal: "TAHUN-BULAN-TANGGALTJAM:MENIT:00+07:00" (+07:00 = WIB)
*/
window.UNDANGAN = {
  wanita: {
    panggilan: "Asa",
    lengkap: "Asa Nursiwi Widodo",
    keterangan: "Putri kedua dari",
    orangTua: "Bapak Widodo & Ibu Sukarti",
    instagram: "asanrsw17",
    foto: "assets/img/asa.jpg"
  },
  pria: {
    panggilan: "Amrizal",
    lengkap: "Rizki Amrizal",
    keterangan: "Putra kedua dari",
    orangTua: "Bapak Ahmad Suhadi & Ibu Nurhayati",
    instagram: "am_senter",
    foto: "assets/img/amrizal.jpg"
  },
  inisial: "AA",
  tempatSingkat: "Bukit Daun, Kediri", // tampil di cover
  namaHariMinggu: "Ahad",
  hashtag: "#AMazingdayswithASA",

  // Tanggal utama untuk cover dan hitung mundur (mulai akad)
  tanggalUtama: "2027-01-03T09:00:00+07:00",

  acara: [
    {
      nama: "Akad Nikah",
      catatan: "hanya untuk keluarga", // tampil di bawah judul kartu Akad
      mulai: "2027-01-03T09:00:00+07:00",
      selesai: "2027-01-03T10:00:00+07:00",
      jamPasti: true,
      zona: "WIB",
      tempat: "Godhong Resto, Bukit Daun Hotel & Resort",
      alamat: "Jl. Argowilis No. 777, Bajang, Kec. Semen, Kabupaten Kediri, Jawa Timur 64161",
      maps: "https://maps.app.goo.gl/zM2ttkha91cMzVjN8"
    },
    {
      nama: "Resepsi",
      mulai: "2027-01-03T12:00:00+07:00",
      selesai: "2027-01-03T14:00:00+07:00",
      // Dua sesi. Link tamu berisi &sesi=1 atau &sesi=2 sehingga tamu hanya melihat jam sesinya.
      sesi: [
        { nama: "Sesi 1", mulai: "2027-01-03T12:00:00+07:00", selesai: "2027-01-03T13:00:00+07:00" },
        { nama: "Sesi 2", mulai: "2027-01-03T13:00:00+07:00", selesai: "2027-01-03T14:00:00+07:00" }
      ],
      jamPasti: true,
      zona: "WIB",
      tempat: "Godhong Resto, Bukit Daun Hotel & Resort",
      alamat: "Jl. Argowilis No. 777, Bajang, Kec. Semen, Kabupaten Kediri, Jawa Timur 64161",
      maps: "https://maps.app.goo.gl/zM2ttkha91cMzVjN8"
    }
  ],

  // Cerita bergambar. Foto sudah dipotong persegi dan disetarakan warnanya. ikon = nama ikon di ikon.js.
  cerita: [
    { waktu: "2019", judul: "Pertama Kali Bertemu", foto: "cerita-1.jpg", ikon: "kampus",
      isi: "Kami pertama kali bertemu di Teknik Industri ITS, Surabaya, sebagai dua mahasiswa yang belum tahu ke mana perkenalan ini akan berlanjut." },
    { waktu: "2019 – 2023", judul: "Teman Dekat Selama Kuliah", foto: "cerita-2.jpg", ikon: "buku",
      isi: "Empat tahun menjadi teman belajar dan bermain, saling menemani dari masa pandemi Covid-19 hingga wisuda." },
    { waktu: "September 2023", judul: "Wisuda Bersama", foto: "cerita-3.jpg", ikon: "toga",
      isi: "Kami mengenakan toga di hari yang sama dan menutup masa kuliah sebagai sahabat." },
    { waktu: "Agustus 2025", judul: "Awal Mula Jadian", foto: "cerita-4.jpg", ikon: "hati",
      isi: "Kami memutuskan untuk melangkah bersama, walaupun terpisah jarak Jakarta – Bandung." },
    { waktu: "2025 – 2026", judul: "Menjalani LDR", foto: "cerita-5.jpg", ikon: "video",
      isi: "Dua minggu sekali bergantian menempuh Bandung – Jakarta. Dari jarak itu kami belajar sabar dan saling percaya." },
    { waktu: "16 Agustus 2026", judul: "Lamaran", foto: "cerita-6.jpg", ikon: "kado",
      isi: "Amrizal dan keluarga datang ke Kediri menyampaikan niat baiknya, dan kami mulai menyiapkan hari ini." }
  ],

  galeri: [
    "galeri-01.jpg", "galeri-02.jpg", "galeri-03.jpg", "galeri-04.jpg", "galeri-05.jpg",
    "galeri-06.jpg", "galeri-07.jpg", "galeri-08.jpg", "galeri-09.jpg", "galeri-10.jpg",
    "galeri-11.jpg", "galeri-12.jpg", "galeri-13.jpg",
    "galeri-14.jpg", "galeri-15.jpg", "galeri-16.jpg", "galeri-17.jpg"
  ],

  // Kosong = amplop digital disembunyikan.
  rekening: [
    { bank: "Bank Mandiri", logo: "mandiri", nomor: "1710014799707", atasNama: "Asa Nursiwi Widodo" },
    { bank: "Bank BRI", logo: "bri", nomor: "384101029469539", atasNama: "Rizki Amrizal" }
  ],
  alamatKado: "Jl. Teratai No. 53, Ngampel, Kec. Mojoroto, Kota Kediri, Jawa Timur 64112",

  musikPembuka: "assets/audio/pembuka.mp3", // diputar di cover sebelum undangan dibuka
  musik: "assets/audio/lagu.mp3",            // diputar setelah undangan dibuka
  kreditLagu: "Lagu: New Day (acoustic ukulele) · A Thousand Years – Christina Perri",

  // RSVP: isi dengan URL Web App Google Apps Script (berakhiran /exec).
  RSVP_ENDPOINT: "", // PRATINJAU: RSVP dimatikan agar isian uji tidak masuk ke Google Sheet
  whatsappRSVP: "",
  maksTamu: 2,
  batasRSVP: "2026-12-31T23:59:59+07:00"
};

/* ------------------------------------------------------------------
  VERSI NGUNDUH MANTU (link: .../ngunduh/ atau ?acara=ngunduh)
  Hanya bagian di bawah ini yang berbeda dari undangan utama.
------------------------------------------------------------------- */
window.UNDANGAN_NGUNDUH = {
  judul: "Ngunduh Mantu Asa & Amrizal",
  pengantar: "Kami bermaksud menyelenggarakan acara ngunduh mantu putra-putri kami:",
  tempatSingkat: "Sumberrejo, Bojonegoro",
  labelTempat: "Sumuragung, Sumberrejo, Bojonegoro",
  jenisAcara: "Ngunduh mantu",
  tanggalUtama: "2027-01-05T10:00:00+07:00",
  acara: [
    {
      nama: "Ngunduh Mantu",
      mulai: "2027-01-05T10:00:00+07:00",
      selesai: "2027-01-05T13:00:00+07:00",
      jamPasti: true,
      zona: "WIB",
      tempat: "Jl. Pahlawan No. 193",
      alamat: "RT 04/RW 02, Sumuragung, Kec. Sumberrejo, Kabupaten Bojonegoro, Jawa Timur",
      maps: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Jl. Pahlawan No. 193, Sumuragung, Sumberrejo, Bojonegoro")
    }
  ]
};
if (document.documentElement.getAttribute("data-acara") === "ngunduh") Object.assign(window.UNDANGAN, window.UNDANGAN_NGUNDUH);
