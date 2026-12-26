// ============================================================
//  OBA · DUNIA 3D — pilihan tampilan Penjaga Lentera untuk Latihan Level & Per Topik (portal.html)
//  • Hanya tampilan: soal dari obaSoal dan pengiriman poin (obaLatih) sama persis dengan latihan biasa.
//  • Benar/salah tetap baru terlihat di akhir. Waktu per soal sama (OB_MODE.detik).
//  • Kilat, Harian, Ulang, Tryout, Ujian, dan lomba tidak disentuh.
//  • HP yang tidak mendukung 3D otomatis memakai tampilan biasa.
// ============================================================
const OBL = { mau: false, el: null, t: null };
const OBL_IKON = { dunia: "M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10", kertas: "M7 3h8l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 11h6M9 15h6" };
const _oblMulai = obMulai, _oblHitung = obHitung, _oblSelesai = obSelesai;

obMulai = function (mode, topik, level) { // eslint-disable-line no-global-assign
  OBL.mau = false; if (mode !== "level" && mode !== "topik") return _oblMulai(mode, topik, level);
  const dulu = lsP.get("ps:oba:tampil", ""), t = escP(topik || "").replace(/'/g, "\\'");
  const kartu = (k, n, ket, ik, latar) => `<button class="pegas" onclick="obPilihDunia('${k}','${mode}','${t}',${+level || 0})" style="width:100%;border:0;border-radius:20px;padding:14px;margin-bottom:10px;display:flex;gap:12px;align-items:center;text-align:left;color:#fff;background:${latar}"><span style="width:46px;height:46px;border-radius:15px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;flex:0 0 auto">${svgP(ik, 23)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:15.5px">${n}</b><small style="font-size:12px;line-height:1.45;display:block">${ket}</small></span>${dulu === k ? `<small style="font-size:10.5px;font-weight:800;background:rgba(255,255,255,.22);border-radius:99px;padding:3px 9px;flex:0 0 auto">Terakhir</small>` : ""}</button>`;
  lembar("Pilih Tampilan", kartu("3d", "Dunia 3D", "Berjalan dari pulau ke pulau sambil menyalakan lentera", OBL_IKON.dunia, "linear-gradient(140deg,#5b3a8c,#c2553a)") + kartu("biasa", "Tampilan Biasa", "Soal di kartu, paling ringan dan cepat", OBL_IKON.kertas, "linear-gradient(140deg,var(--g1),var(--g2))") + `<p style="margin:2px 0 0;font-size:12px;color:#5a5474;text-align:center">Soal, waktu, dan poinnya sama.</p>`);
};
function obPilihDunia(k, mode, topik, level) { lsP.set("ps:oba:tampil", k); tutupLembar(); OBL.mau = k === "3d"; return _oblMulai(mode, topik, level); }
obHitung = function (n) { // eslint-disable-line no-global-assign
  if (n === 3 && OBL.mau && G.mode === "oba") return oblBuka(); return _oblHitung(n);
};
obSelesai = function (gugur) { oblTutup(); return _oblSelesai(gugur); }; // eslint-disable-line no-global-assign

function oblTutup() { clearTimeout(OBL.t); if (OBL.el) { OBL.el.remove(); OBL.el = null; } window.LENTERA_DATA = null; document.documentElement.style.overflow = ""; }
function oblBiasa(pesan) { oblTutup(); OBL.mau = false; if (pesan) toastP(pesan); _oblHitung(3); }
function oblBuka() {
  oblTutup(); clearInterval(OB.t); const m = OB_MODE[OB.mode], lv = OB_LEVEL[OB.level], jk = String((P.data && P.data.santri && P.data.santri.jk) || "");
  window.LENTERA_DATA = {
    judul: OB.level ? `OBA Level ${OB.level} ${lv[0]}. Nyalakan semua lentera sampai fajar.` : `OBA ${OB.topik || "Per Topik"}. Nyalakan semua lentera sampai fajar.`,
    putri: P.r === "Pi" || (P.r === "A" && /^p/i.test(jk)), rahasia: true, detik: m.detik, dunia: OB.level ? OB.level - 1 : (OB.topik || "").length,
    soal: OB.soal.map((s) => ({ j: "pg", topik: s.topik || "", t: (s.gambar ? s.gambar + " " : "") + s.tanya, teks: s.teks || "", o: s.opsi, b: [s.kunci], p: s.bahas || "" })),
    siap() { clearTimeout(OBL.t); const el = OBL.el; if (!el) return; const p = el.querySelector("p"); if (p) p.remove(); el.querySelector("iframe").focus(); },
    mulai() { OB.i = OB.b = OB.n = 0; OB.salahIni = []; OB.jawabIni = []; OB.mulai = Date.now(); },
    jawab(i, n) { const s = OB.soal[i], ok = n === s.kunci; OB.n++; OB.i = i + 1; if (ok) OB.b++; else OB.salahIni.push(s); OB.jawabIni.push({ s, j: n }); obCatatSalah(s.id, !ok); getar(12); },
    async selesai() { // sama dengan obSelesai: hasil dikirim, poin dihitung server
      lepasPenjaga(); tutupLembar(); G.mode = "harian"; const d = Math.max(1, Math.round((Date.now() - OB.mulai) / 1000));
      try { const r = await kirim("obaLatih", { mode: OB.mode, n: OB.n, b: OB.b, d, gugur: false, jw: OB.jawabIni.map(({ s, j }) => [s.id, j === s.kunci ? 1 : 0]), l: OB.level || undefined, topik: OB.topik || (OB.mode === "topik" ? "" : undefined) }); return { poin: angkaP(r.poin), total: angkaP(r.total), streak: r.streak }; } catch (e) { return { galat: e.message }; }
    },
    ulang() { oblTutup(); obPilihDunia("3d", OB.mode, OB.topik, OB.level); },
    keluar() { tanyaKeluar(); },
    tutup() { oblTutup(); lepasPenjaga(); G.mode = "harian"; keluarGame(); bukaOba(); },
    biasa() { setTimeout(() => oblBiasa("HP ini belum mendukung 3D, memakai tampilan biasa"), 0); },
  };
  const el = (OBL.el = document.createElement("div")); el.style.cssText = "position:fixed;inset:0;z-index:49;background:#1d1540"; // di bawah lembar peringatan (50)
  el.innerHTML = `<p style="position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">Menyiapkan dunia 3D…</p><iframe src="lentera3d.html" title="Penjaga Lentera 3D" allow="autoplay" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`;
  document.body.appendChild(el); document.documentElement.style.overflow = "hidden"; OBL.t = setTimeout(() => oblBiasa("Dunia 3D belum termuat, memakai tampilan biasa"), 25000);
}
