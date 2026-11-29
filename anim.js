/*
  Animasi undangan Asa & Amrizal (v5, ringan)
  - GSAP 3.13 + ScrollTrigger, SplitText, DrawSVGPlugin            github.com/greensock/GSAP
  - Lenis (scroll halus)                                          github.com/darkroomengineering/lenis
  - Sakura.js (kelopak berjatuhan, hanya di penutup)              github.com/jhammann/sakura
  Bunga hiasan = potongan lukisan "Nasturtiums" (Louis Prang, domain publik) berupa gambar.
  Goyangnya memakai animasi CSS (dikerjakan kartu grafis), jadi jauh lebih ringan daripada bunga SVG.
*/
(() => {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  // Animasi penuh untuk semua tamu (pengaturan "kurangi gerakan" HP diabaikan atas permintaan pemilik).
  // Mode lembut hanya lewat ?gerak=kurang.
  const hpKurangiGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tenang = /[?&]gerak=kurang\b/.test(location.search);
  const ada = typeof gsap !== "undefined";
  if (tenang) document.documentElement.classList.add("gerak-kurang");

  const pelanSakura = (sel) => {
    if (tenang || typeof Sakura === "undefined" || !document.querySelector(sel)) return null;
    try {
      return new Sakura(sel, { delay: 650, minSize: 9, maxSize: 14, fallSpeed: 1, colors: [
        { gradientColorStart: "rgba(242,230,207,.95)", gradientColorEnd: "rgba(226,211,182,.95)", gradientColorDegree: 120 },
        { gradientColorStart: "rgba(217,83,30,.85)", gradientColorEnd: "rgba(235,165,126,.85)", gradientColorDegree: 120 },
        { gradientColorStart: "rgba(158,27,31,.85)", gradientColorEnd: "rgba(217,83,30,.8)", gradientColorDegree: 120 },
        { gradientColorStart: "rgba(233,166,38,.9)", gradientColorEnd: "rgba(242,230,207,.9)", gradientColorDegree: 120 }] });
    } catch (e) { return null; }
  };

  // Mode cek (?cek=1): kotak info teknis untuk mendiagnosis di HP. Tidak memuat data pribadi.
  if (/[?&]cek=1\b/.test(location.search)) {
    const kotak = document.createElement("pre");
    kotak.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:99;margin:0;padding:10px;font:12px/1.4 monospace;white-space:pre-wrap;background:rgba(0,0,0,.82);color:#fff;border-radius:10px";
    document.body.appendChild(kotak);
    let fps = 0, n = 0, t0 = performance.now();
    const hitung = () => { n++; const t = performance.now(); if (t - t0 >= 1000) { fps = n; n = 0; t0 = t; } requestAnimationFrame(hitung); };
    requestAnimationFrame(hitung);
    const tulis = () => {
      kotak.textContent = [
        "versi anim: 13",
        "pengaturan HP kurangi gerakan: " + (hpKurangiGerak ? "YA (diabaikan, animasi tetap penuh)" : "tidak"),
        "mode animasi: " + (tenang ? "lembut (?gerak=kurang)" : "penuh"),
        "GSAP: " + (ada ? gsap.version : "TIDAK TERMUAT"),
        "frame/detik: " + fps,
        "bunga gambar: " + document.querySelectorAll(".sprig").length,
        "layar: " + innerWidth + "x" + innerHeight,
        (() => {
          const m = window.__musik, a = m && m.aktif();
          if (!a) return "musik: tidak ada";
          const kesalahan = a.error ? " | galat file " + a.error.code : "";
          return "musik: " + a.src.split("/").pop() + " | " + (a.paused ? "DIAM" : "MEMUTAR") + " | detik " + a.currentTime.toFixed(1) +
            " | volume " + a.volume.toFixed(2) + (a.muted ? " (BISU)" : "") + " | siap " + a.readyState + "/4" + kesalahan +
            (m.dimatikan() ? " | dimatikan tamu" : "") + (m.galat.length ? "\nditolak browser: " + m.galat.slice(-2).join(" / ") : "");
        })(),
        "browser: " + (navigator.userAgent.match(/(FBAN|Instagram|WhatsApp|Line|SamsungBrowser|CriOS|Chrome|Firefox|FxiOS|Version\/[\d.]+ Mobile.*Safari|Safari)[\/ ]?[\d.]*/) || ["?"])[0]
      ].join("\n");
    };
    setInterval(tulis, 500); tulis();
  }

  if (!ada || tenang) {
    window.setelahBuka = () => {}; window.bukaMulai = () => {}; window.amplopTerbuka = () => {}; window.ucapanBaru = () => {};
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  // Teks muncul per kata (tanpa "mask", supaya ujung huruf kaligrafi tidak terpotong)
  const pisahKata = (el) => SplitText.create(el, { type: "words", wordsClass: "kata" }).words;

  // Bunga gambar mekar dari pangkalnya (skala), sisanya goyang lewat CSS
  const mekarBunga = (wadah) => {
    const g = wadah && wadah.querySelector(".sprig-gerak");
    return g ? gsap.from(g, { scale: 0, y: 30, opacity: 0, transformOrigin: "50% 100%", duration: 1.2, ease: "back.out(1.5)" }) : gsap.timeline();
  };

  // 2. COVER: monogram, nama, tombol
  const animasiCover = () => {
    const tl = gsap.timeline({ delay: .3 });
    tl.from("#cover .mono-a1", { y: 40, opacity: 0, duration: 1, ease: "power3.out" })
      .from("#cover .mono-a2", { x: 30, y: 30, opacity: 0, duration: 1, ease: "power3.out" }, "-=.7")
      .from("#cover .mono-ekor", { drawSVG: 0, duration: 1.2, ease: "power2.inOut" }, "-=.5")
      .from(".judul-cover", { opacity: 0, y: 16, duration: .9, ease: "power3.out" }, "-=.8");
    const nama = document.querySelector(".nama-cover");
    if (nama) tl.from(pisahKata(nama), { y: 34, opacity: 0, duration: .9, ease: "power3.out", stagger: .12 }, "-=.6");
    tl.from(".lokasi-cover", { opacity: 0, y: 12, duration: .7 }, "-=.3")
      .from(".tamu", { opacity: 0, y: 20, duration: .7 }, "-=.3")
      .from("#bukaUndangan", { scale: .7, opacity: 0, duration: .8, ease: "back.out(2)" }, "-=.3")
      .from(".ajak-musik", { opacity: 0, duration: .6 }, "-=.2");
  };
  const fontSiap = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  let coverMulai = false;
  window.mulaiCover = () => { if (coverMulai) return; coverMulai = true; fontSiap.then(animasiCover); };
  if (!document.getElementById("gerbang") && !document.getElementById("amplopPembuka")) window.mulaiCover();
  window.sebelumTutupCover = () => { gsap.killTweensOf("#bukaUndangan"); };

  // 3. Animasi isi disiapkan bertahap saat browser senggang (sebelum tombol ditekan)
  const tugas = [];
  const senggang = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 500 }) : (fn) => setTimeout(fn, 50);
  const kerjakanBertahap = () => {
    if (!tugas.length) return;
    senggang((dl) => {
      do { tugas.shift()(); } while (tugas.length && dl && dl.timeRemaining && dl.timeRemaining() > 8);
      kerjakanBertahap();
    });
  };
  const jalankanSisa = () => { while (tugas.length) tugas.shift()(); };

  // Pembuka sambutan: diputar saat cover terbuka
  let intro = null;
  tugas.push(() => {
    intro = gsap.timeline({ paused: true });
    intro.fromTo(".foto-sambutan", { scale: 1.08 }, { scale: 1, duration: 2.2, ease: "power2.out" }, 0);
    const nm = document.querySelector(".sambutan .pisah-scroll");
    if (nm) intro.from(pisahKata(nm), { y: 30, opacity: 0, duration: .9, ease: "power3.out", stagger: .12 }, .5);
    intro.from(".sambutan .kecil, .tgl-sambutan", { y: 14, opacity: 0, duration: .7, stagger: .12 }, .45)
      .from("#hitung > div", { y: 30, opacity: 0, duration: .7, ease: "power3.out", stagger: .1 }, .85);
  });

  tugas.push(() => {
    gsap.to("#progres", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });
    gsap.to(".foto-sambutan", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".sambutan", start: "top top", end: "bottom top", scrub: true } });
  });

  // Bunga gambar: condong pelan mengikuti scroll + melengkung sesaat saat scroll cepat.
  // Goyang terus-menerus dikerjakan CSS (.sprig-img) dan dijeda saat di luar layar.
  const anginBunga = [];
  $$("main .sprig").forEach((sp, i) => tugas.push(() => {
    const g = sp.querySelector(".sprig-gerak"), arah = i % 2 ? -1 : 1;
    gsap.fromTo(g, { rotation: -6 * arah }, { rotation: 6 * arah, ease: "none", transformOrigin: "50% 100%",
      scrollTrigger: { trigger: sp, start: "top bottom", end: "bottom top", scrub: 1,
        onToggle: (st) => sp.classList.toggle("terlihat", st.isActive) } });
    anginBunga.push(gsap.quickTo(g, "skewX", { duration: .9, ease: "power3.out" }));
  }));

  // Nama besar di penutup
  $$(".pisah-scroll").filter((el) => !el.closest(".sambutan")).forEach((el) => tugas.push(() => {
    gsap.from(pisahKata(el), { y: 30, opacity: 0, duration: .9, ease: "power3.out", stagger: .12, scrollTrigger: { trigger: el, start: "top 88%" } });
  }));

  // Label bagian: muncul per kata (ujung huruf kaligrafi aman)
  $$(".label").forEach((lb) => tugas.push(() => {
    lb.removeAttribute("data-anim");
    const tl = gsap.timeline({ scrollTrigger: { trigger: lb, start: "top 88%" } });
    tl.from(lb, { opacity: 0, x: -14, duration: .6, ease: "power2.out" })
      .from(pisahKata(lb.querySelector("h2")), { y: 24, opacity: 0, duration: .7, ease: "power3.out", stagger: .1 }, "-=.3");
  }));

  // Profil: bingkai terbuka seperti tirai, bunga mekar
  $$(".profil").forEach((p) => tugas.push(() => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: "top 78%" } });
    tl.from(p.querySelector(".bingkai"), { clipPath: "inset(100% 0% 0% 0% round 999px 999px 18px 18px)", duration: 1.2, ease: "power4.inOut", clearProps: "clipPath" })
      .add(mekarBunga(p.querySelector(".rk-profil")), "-=.7")
      .from(p.querySelectorAll("h3, .lengkap, .ortu, a"), { y: 22, opacity: 0, duration: .6, stagger: .08, ease: "power2.out" }, "-=1");
  }));
  tugas.push(() => gsap.from(".dan-besar", { scale: .4, opacity: 0, duration: 1, ease: "back.out(2)", scrollTrigger: { trigger: ".dan-besar", start: "top 85%" } }));

  // Kartu acara
  $$("#daftarAcara .kartu").forEach((k) => tugas.push(() => {
    k.removeAttribute("data-anim");
    const tl = gsap.timeline({ scrollTrigger: { trigger: k, start: "top 84%" } });
    tl.from(k, { y: 60, opacity: 0, duration: .9, ease: "power3.out" }).add(mekarBunga(k.querySelector(".rk-kartu")), "-=.4");
  }));

  // Cerita: garis tumbuh, tiap momen muncul berurutan
  const gw = document.getElementById("daftarCerita");
  if (gw && gw.children.length) {
    tugas.push(() => gsap.fromTo(gw, { "--tinggi": "0%" }, { "--tinggi": "100%", ease: "none", scrollTrigger: { trigger: gw, start: "top 75%", end: "bottom 60%", scrub: true } }));
    $$("#daftarCerita li").forEach((li, i) => tugas.push(() => {
      li.removeAttribute("data-anim");
      const tl = gsap.timeline({ scrollTrigger: { trigger: li, start: "top 84%" } });
      tl.from(li.querySelector(".tanda"), { scale: 0, duration: .6, ease: "back.out(2)" })
        .from(li.querySelectorAll(".w, h3"), { x: 30, opacity: 0, duration: .6, stagger: .1, ease: "power3.out" }, "-=.35");
      const f = li.querySelector(".foto-cerita");
      if (f) tl.from(f, { y: 40, rotate: i % 2 ? 6 : -6, opacity: 0, duration: .9, ease: "power3.out" }, "-=.35");
      tl.from(li.querySelector("p"), { y: 16, opacity: 0, duration: .5 }, "-=.45");
    }));
  }

  // Ayat & penutup: bunga mekar, monogram tergambar, kelopak turun pelan
  tugas.push(() => {
    gsap.timeline({ scrollTrigger: { trigger: ".ayat", start: "top 70%" } }).add(mekarBunga(document.querySelector(".ayat .sprig")));
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".penutup", start: "top 60%" } });
    $$(".penutup .sprig").forEach((s, i) => tl.add(mekarBunga(s), i * .3));
    tl.from(".penutup .mono-a1, .penutup .mono-a2", { opacity: 0, y: 20, duration: .8, stagger: .2 }, .5)
      .from(".penutup .mono-ekor", { drawSVG: 0, duration: 1 }, 1.1);
    gsap.fromTo(".foto-penutup", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".penutup", start: "top bottom", end: "bottom top", scrub: true } });
    let hujanPenutup = null;
    ScrollTrigger.create({ trigger: ".penutup", start: "top 70%", end: "bottom top",
      onEnter: () => { if (!hujanPenutup) hujanPenutup = pelanSakura("#hujanPenutup"); else hujanPenutup.start(); },
      onEnterBack: () => { if (hujanPenutup) hujanPenutup.start(); },
      onLeave: () => { if (hujanPenutup) hujanPenutup.stop(true); },
      onLeaveBack: () => { if (hujanPenutup) hujanPenutup.stop(true); } });
  });

  // Elemen lain: muncul halus saat discroll
  tugas.push(() => {
    gsap.set("[data-anim]", { y: 30, opacity: 0 });
    ScrollTrigger.batch("[data-anim]", { start: "top 90%", once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: .8, ease: "power3.out", stagger: .1, overwrite: true }) });
  });

  // Mulai persiapan setelah animasi cover hampir selesai
  fontSiap.then(() => setTimeout(kerjakanBertahap, 1600));

  window.ucapanBaru = () => {
    const li = document.querySelector("#daftarUcapan li"); if (!li) return;
    gsap.from(li, { y: -20, opacity: 0, duration: .6, ease: "power3.out", delay: .3 });
    ScrollTrigger.refresh();
  };
  window.amplopTerbuka = (wadah) => {
    gsap.from(wadah.querySelectorAll(".kartu"), { y: 30, opacity: 0, duration: .7, stagger: .12, ease: "power3.out" });
    ScrollTrigger.refresh();
  };

  // 4. Tombol Buka Undangan ditekan
  window.bukaMulai = () => { jalankanSisa(); if (intro) intro.play(.1); };

  // 5. Cover sudah tergeser: scroll halus, hembusan angin pada bunga, hitung ulang posisi
  window.setelahBuka = () => {
    jalankanSisa();
    try {
      const lenis = window.lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      let kTerakhir = 0;
      lenis.on("scroll", (l) => {
        const k = gsap.utils.clamp(-12, 12, -(l.velocity || 0) * .5);
        if (Math.abs(k - kTerakhir) < .4) return; // jangan perbarui bila perubahan kecil
        kTerakhir = k; anginBunga.forEach((q, i) => q(i % 2 ? k * .8 : k));
      });
    } catch (e) {}
    senggang(() => ScrollTrigger.refresh());
  };
})();
