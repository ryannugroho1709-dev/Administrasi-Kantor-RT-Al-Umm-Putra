// ============================================================
//  OBA · DUNIA 3D — pilihan tampilan Penjaga Lentera & Pinalti 3D untuk Latihan Level & Per Topik (portal.html)
//  • Hanya tampilan: soal dari obaSoal dan pengiriman poin (obaLatih) sama persis dengan latihan biasa.
//  • Penjaga Lentera: benar/salah baru terlihat di akhir. Pinalti (khusus putra): langsung terlihat, gol atau ditangkap.
//  • Waktu per soal sama (OB_MODE.detik). Lama main Pinalti dihitung dari waktu menjawab saja, bukan animasinya.
//  • Kilat, Harian, Ulang, Tryout, Ujian, dan lomba tidak disentuh.
//  • HP yang tidak mendukung 3D otomatis memakai tampilan biasa.
// ============================================================
const OBL = { mau: false, d3: false, ajak: null, el: null, t: null };
const OBL_IKON = { bola: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 8l3.8 2.8-1.4 4.4H9.6L8.2 10.8zM12 2v6M21.5 9l-5.7 1.8M18 20l-3.6-4.8M6 20l3.6-4.8M2.5 9l5.7 1.8", dunia: "M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10", kertas: "M7 3h8l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 11h6M9 15h6" };
const _oblMulai = obMulai, _oblHitung = obHitung, _oblSelesai = obSelesai;

obMulai = function (mode, topik, level) { // eslint-disable-line no-global-assign
  OBL.mau = ""; OBL.d3 = false; if (mode !== "level" && mode !== "topik") return _oblMulai(mode, topik, level);
  const putri = oblPutri();
  const dulu = lsP.get("ps:oba:tampil", ""), t = escP(topik || "").replace(/'/g, "\\'");
  const kartu = (k, n, ket, ik, latar) => `<button class="pegas" onclick="obPilihDunia('${k}','${mode}','${t}',${+level || 0})" style="width:100%;border:0;border-radius:20px;padding:14px;margin-bottom:10px;display:flex;gap:12px;align-items:center;text-align:left;color:#fff;background:${latar}"><span style="width:46px;height:46px;border-radius:15px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;flex:0 0 auto">${svgP(ik, 23)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:15.5px">${n}</b><small style="font-size:12px;line-height:1.45;display:block">${ket}</small></span>${dulu === k ? `<small style="font-size:10.5px;font-weight:800;background:rgba(255,255,255,.22);border-radius:99px;padding:3px 9px;flex:0 0 auto">Terakhir</small>` : ""}</button>`;
  lembar("Pilih Tampilan", kartu("3d", "Dunia 3D", "Berjalan dari pulau ke pulau sambil menyalakan lentera", OBL_IKON.dunia, "linear-gradient(140deg,#5b3a8c,#c2553a)") + (putri ? "" : kartu("bola", "Pinalti 3D", "Jawaban benar jadi gol, jawaban salah ditangkap kiper", OBL_IKON.bola, "linear-gradient(140deg,#0c4f4a,#1f8a4c)")) + kartu("biasa", "Tampilan Biasa", "Soal di kartu, paling ringan dan cepat", OBL_IKON.kertas, "linear-gradient(140deg,var(--g1),var(--g2))") + `<p style="margin:2px 0 0;font-size:12px;color:#5a5474;text-align:center">Soal, waktu, dan poinnya sama.</p>`);
};
function obPilihDunia(k, mode, topik, level) { lsP.set("ps:oba:tampil", k); tutupLembar(); OBL.d3 = false; OBL.mau = k === "biasa" ? "" : k; return _oblMulai(mode, topik, level); }
obHitung = function (n) { // eslint-disable-line no-global-assign
  if (n === 3 && OBL.mau && G.mode === "oba") return oblBuka(); return _oblHitung(n);
};
obSelesai = function (gugur) { oblTutup(); return _oblSelesai(gugur); }; // eslint-disable-line no-global-assign

const oblPutri = () => P.r === "Pi" || (P.r === "A" && /^p/i.test(String((P.data && P.data.santri && P.data.santri.jk) || "")));
function oblTutup() { clearTimeout(OBL.t); if (OBL.el) { OBL.el.remove(); OBL.el = null; } window.LENTERA_DATA = window.PINALTI_DATA = null; document.documentElement.style.overflow = ""; }
function oblBiasa(pesan) { oblTutup(); OBL.mau = ""; OBL.d3 = false; if (pesan) toastP(pesan); _oblHitung(3); }
function oblBuka() {
  oblTutup(); clearInterval(OB.t); const m = OB_MODE[OB.mode], lv = OB_LEVEL[OB.level], bola = OBL.mau === "bola"; let lama = 0; // lama = detik menjawab (Pinalti)
  if (bola && !OB.soal.every((s) => s.opsi.length >= 2 && s.opsi.length <= 5)) return oblBiasa("Soal ini belum cocok untuk Pinalti, memakai tampilan biasa");
  const data = {
    judul: OB.level ? `OBA Level ${OB.level} ${lv[0]}. Nyalakan semua lentera sampai fajar.` : `OBA ${OB.topik || "Per Topik"}. Nyalakan semua lentera sampai fajar.`,
    putri: oblPutri(), rahasia: !bola, detik: m.detik, dunia: OB.level ? OB.level - 1 : (OB.topik || "").length,
    soal: OB.soal.map((s) => ({ j: "pg", topik: s.topik || "", t: (s.gambar ? s.gambar + " " : "") + s.tanya, teks: s.teks || "", o: s.opsi, b: bola ? s.kunci : [s.kunci], p: s.bahas || "" })),
    siap() { clearTimeout(OBL.t); const el = OBL.el; if (!el) return; const p = el.querySelector("p"); if (p) p.remove(); el.querySelector("iframe").focus(); },
    mulai() { OBL.d3 = !bola; lama = 0; OB.i = OB.b = OB.n = 0; OB.salahIni = []; OB.jawabIni = []; OB.mulai = Date.now(); },
    jawab(i, n, dtk) { lama += dtk || 0; const s = OB.soal[i], ok = n === s.kunci; OB.n++; OB.i = i + 1; if (ok) OB.b++; else OB.salahIni.push(s); OB.jawabIni.push({ s, j: n }); obCatatSalah(s.id, !ok); getar(12); if (OBL.ajak && !bola) OBL.ajak.coba = true; },
    async selesai() { // sama dengan obSelesai: hasil dikirim, poin dihitung server
      lepasPenjaga(); tutupLembar(); G.mode = "harian"; const d = bola ? Math.max(OB.n * 2, Math.round(lama)) : Math.max(1, Math.round((Date.now() - OB.mulai) / 1000));
      try { const r = await kirim("obaLatih", { g3: bola ? undefined : 1, mode: OB.mode, n: OB.n, b: OB.b, d, gugur: false, jw: OB.jawabIni.map(({ s, j }) => [s.id, j === s.kunci ? 1 : 0]), l: OB.level || undefined, topik: OB.topik || (OB.mode === "topik" ? "" : undefined) }); return { poin: angkaP(r.poin), total: angkaP(r.total), streak: r.streak }; } catch (e) { return { galat: e.message }; }
    },
    ulang() { oblTutup(); obPilihDunia(bola ? "bola" : "3d", OB.mode, OB.topik, OB.level); },
    keluar() { tanyaKeluar(); },
    tutup() { oblTutup(); lepasPenjaga(); G.mode = "harian"; keluarGame(); bukaOba(); },
    biasa() { setTimeout(() => oblBiasa("HP ini belum mendukung 3D, memakai tampilan biasa"), 0); },
  };
  window[bola ? "PINALTI_DATA" : "LENTERA_DATA"] = data;
  const el = (OBL.el = document.createElement("div")); el.style.cssText = "position:fixed;inset:0;z-index:49;background:" + (bola ? "#071d22" : "#1d1540"); // di bawah lembar peringatan (50)
  el.innerHTML = `<p style="position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">${bola ? "Menyiapkan lapangan…" : "Menyiapkan dunia 3D…"}</p><iframe src="${bola ? "pinalti3d.html" : "lentera3d.html"}" title="${bola ? "Pinalti 3D" : "Penjaga Lentera 3D"}" allow="autoplay" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`;
  document.body.appendChild(el); document.documentElement.style.overflow = "hidden"; OBL.t = setTimeout(() => oblBiasa(bola ? "Lapangan belum termuat, memakai tampilan biasa" : "Dunia 3D belum termuat, memakai tampilan biasa"), 25000);
}

// ════════════ AJAKAN MENCOBA (Beranda) ════════════
//  Santri & guru yang belum pernah mencoba: satu kali jendela ajakan, lalu kartu di Beranda sampai dicoba.
//  Tidak muncul bila soal jenjangnya belum ada. Siapa yang sudah mencoba dicatat server (rekap OBA: d3) saat hasil latihan terkirim.
const _oblLs = (k) => "ps:oba3d:" + k + ":" + ((P.akun && P.akun.r + ":" + P.akun.id) || "x");
const oblUji = () => !!(P.data && P.data.uji);
async function oblAjak() {
  OBL.ajak = null; const akun = P.akun, sudah = !oblUji() && lsP.get(_oblLs("coba"), 0);
  if (sudah && !isGuru()) return;
  try { OBL.ajak = await api("obaAjak"); } catch (e) { return; }
  if (P.akun !== akun) { OBL.ajak = null; return; }
  if (sudah) OBL.ajak.coba = true; else if (OBL.ajak.coba) lsP.set(_oblLs("coba"), 1); // server sudah mencatat: tidak perlu ditanya lagi
  const el = $p("obl-slot"); if (el) el.innerHTML = oblKartu();
  if (!OBL.ajak.ada || OBL.ajak.coba || (!oblUji() && lsP.get(_oblLs("lihat"), 0))) return;
  let n = 0; const iv = setInterval(() => { // tunggu salam, nama panggilan, dan jendela lain selesai dulu
    if (++n > 240 || P.akun !== akun || !OBL.ajak || OBL.ajak.coba) return clearInterval(iv);
    if (n < 5 || document.hidden || $p("lapis").classList.contains("buka") || document.querySelector(".salam-masuk") || P.tab !== "beranda" || $p("nav").hidden) return;
    clearInterval(iv); lsP.set(_oblLs("lihat"), 1); oblUndang();
  }, 1200);
}
function oblKartu() {
  const a = OBL.ajak; if (!a || !a.ada || (a.coba && !isGuru())) return "";
  return `<button class="pegas masuk" onclick="${a.coba ? "bukaOba()" : "oblCoba()"}" style="position:relative;overflow:hidden;width:100%;border:0;border-radius:22px;padding:14px;margin-bottom:12px;display:flex;gap:12px;align-items:center;text-align:left;font-family:inherit;color:#fff;background:linear-gradient(140deg,#3b2470,#5b3a8c 45%,#c2553a);box-shadow:0 14px 24px -14px #5b3a8c">
    <span style="width:50px;height:50px;border-radius:16px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;flex:0 0 auto">${svgP(OBL_IKON.dunia, 26)}</span>
    <span style="flex:1;min-width:0"><b style="display:block;font-size:15px">${a.coba ? "Latihan OBA" : "Coba OBA Dunia 3D"}</b><small style="display:block;font-size:12px;line-height:1.45">${a.coba ? "Bahasa Arab, dengan Dunia 3D atau tampilan biasa" : "Jawab soal Bahasa Arab sambil menyalakan lentera"}</small></span>
    <span class="chip" style="flex:0 0 auto">${a.coba ? "Buka" : "Coba"} ${svgP(D.putar, 12)}</span></button>`;
}
function oblUndang() {
  lembar("Ada yang Baru!", `<div style="border-radius:22px;padding:20px 16px;text-align:center;color:#fff;background:radial-gradient(90% 80% at 50% 0%,#f0a24a,transparent 60%),linear-gradient(160deg,#2a1a55,#5b3a8c 60%,#c2553a)">
      <svg width="74" height="92" viewBox="0 0 74 92" aria-hidden="true"><path d="M37 4v10" stroke="#fde68a" stroke-width="4" stroke-linecap="round"/><path d="M18 26 37 12l19 14z" fill="#f4c95d"/><rect x="20" y="26" width="34" height="44" rx="5" fill="#2a1a55" stroke="#f4c95d" stroke-width="4"/><path d="M37 34c8 9 9 15 9 19a9 9 0 0 1-18 0c0-4 1-10 9-19z" fill="#ffd976"/><path d="M37 45c4 5 4 7 4 9a4 4 0 0 1-8 0c0-2 0-4 4-9z" fill="#fff7dc"/><rect x="15" y="70" width="44" height="9" rx="4" fill="#f4c95d"/></svg>
      <b style="display:block;font-size:20px;margin-top:6px">Penjaga Lentera 3D</b><p style="margin:6px 0 0;font-size:13.5px;line-height:1.6">Latihan Olimpiade Bahasa Arab sambil berjalan dari pulau ke pulau. Setiap soal yang dijawab menyalakan lentera.</p></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0">${[["10", "soal singkat"], ["5", "menit saja"], ["+", "dapat poin"]].map(([v, t], i) => `<div style="border-radius:16px;padding:10px 4px;text-align:center;color:#fff;background:linear-gradient(150deg,var(--c${i + 1}a),var(--c${i + 1}b))"><b style="display:block;font-size:18px">${v}</b><small style="font-size:11.5px">${t}</small></div>`).join("")}</div>
    <button class="tombol lebar" onclick="oblCoba()">Coba Sekarang</button>
    <button class="tombol garis lebar" style="margin-top:8px;color:var(--dk)" onclick="tutupLembar()">Nanti Saja</button>
    <p style="margin:10px 0 0;font-size:12px;color:#5a5474;text-align:center">Setelah ini bisa dibuka lagi dari ${isGuru() ? "Beranda" : "Beranda atau Akademik, menu OBA"}.</p>`);
}
function oblCoba() { obPilihDunia("3d", "topik", "", 0); } // 10 soal campuran dari level santri saat ini
