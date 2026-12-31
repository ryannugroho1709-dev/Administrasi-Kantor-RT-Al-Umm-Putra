// ============================================================
//  🧾 SLIP GAJI PAKET A (31 Des 2026) — tab "Slip Gaji" di menu Insentif Guru ruang Paket A
//  Sama dengan Laporan Kinerja Putra: slip berupa gambar berkop dikirim ke WA guru, atau diunduh sebagai PDF terkompres.
//  • HP: lembar bagikan bawaan (foto terlampir) → pilih WhatsApp → pilih guru.
//  • Komputer: foto disalin ke papan klip + chat WA guru dibuka → tekan Ctrl+V lalu Enter (cadangan: foto terunduh).
//  Data dari Insentif Tutor (PKA.bln); nomor WA dari Data Guru (kolom guru_id pada baris pegawai).
// ============================================================
Object.assign(I18N.id, {
  pksTab: "Slip Gaji", pksJudul: "Kirim Slip Gaji", pksSub: "Slip berupa gambar berkop. Di HP: tekan WA, pilih WhatsApp, lalu pilih guru. Di komputer: chat WA terbuka, tekan Ctrl+V lalu Enter.",
  pksWa: "WA", pksPdf: "PDF", pksTanpaWa: "belum ada nomor WA", pksTanpaAkun: "belum ditautkan ke Data Guru", pksKosong: "Belum ada insentif bulan ini.", pksKosongLangkah: "Isi tabel Insentif Tutor dulu, lalu kirim slipnya dari sini.",
  pksMenyiapkan: "Menyiapkan slip…", pksPilihWa: "Pilih WhatsApp lalu {0}", pksTersalin: "Foto slip sudah disalin. Di chat WA {0}, tekan Ctrl+V lalu Enter", pksTerunduh: "Foto slip terunduh. Lampirkan di chat WA {0} yang sudah terbuka",
  pksGagal: "Gagal membuat slip:", pksPesan: "Assalamu'alaikum {0}, berikut slip insentif bulan {1}. Jazakumullah khairan.", pksDiterima: "Diterima", pksCari: "Cari nama guru", pksSemua: "{0} guru · {1} punya nomor WA",
});
Object.assign(I18N.en, {
  pksTab: "Pay Slips", pksJudul: "Send Pay Slips", pksSub: "Slips are letterhead images. On a phone: tap WA, choose WhatsApp, then the teacher. On a computer: the WA chat opens, press Ctrl+V then Enter.",
  pksWa: "WA", pksPdf: "PDF", pksTanpaWa: "no WhatsApp number yet", pksTanpaAkun: "not linked to Teacher Data", pksKosong: "No incentives this month yet.", pksKosongLangkah: "Fill in the Tutor Incentive table first, then send slips from here.",
  pksMenyiapkan: "Preparing slip…", pksPilihWa: "Choose WhatsApp, then {0}", pksTersalin: "Slip image copied. In {0}'s WA chat, press Ctrl+V then Enter", pksTerunduh: "Slip image downloaded. Attach it in {0}'s open WA chat",
  pksGagal: "Could not create the slip:", pksPesan: "Assalamu'alaikum {0}, here is your incentive slip for {1}. Jazakumullah khairan.", pksDiterima: "Received", pksCari: "Search teacher name", pksSemua: "{0} teachers · {1} with WhatsApp",
});
Object.assign(I18N.ar, {
  pksTab: "قسائم الرواتب", pksJudul: "إرسال قسائم الرواتب", pksSub: "القسيمة صورة بترويسة. في الهاتف: اضغط واتساب ثم اختر المعلم. في الحاسوب: تُفتح المحادثة، اضغط Ctrl+V ثم Enter.",
  pksWa: "واتساب", pksPdf: "PDF", pksTanpaWa: "لا يوجد رقم واتساب", pksTanpaAkun: "غير مرتبط ببيانات المعلمين", pksKosong: "لا توجد حوافز لهذا الشهر بعد.", pksKosongLangkah: "املأ جدول حوافز المعلمين أولًا ثم أرسل القسائم من هنا.",
  pksMenyiapkan: "جارٍ تجهيز القسيمة…", pksPilihWa: "اختر واتساب ثم {0}", pksTersalin: "نُسخت صورة القسيمة. في محادثة {0} اضغط Ctrl+V ثم Enter", pksTerunduh: "نُزّلت صورة القسيمة. أرفقها في محادثة {0} المفتوحة",
  pksGagal: "تعذر إنشاء القسيمة:", pksPesan: "السلام عليكم {0}، هذه قسيمة الحوافز لشهر {1}. جزاكم الله خيرًا.", pksDiterima: "المستلم", pksCari: "ابحث باسم المعلم", pksSemua: "{0} معلمًا · {1} لديهم واتساب",
});

const PKS = { wa: {}, cari: "" };
async function pksMuatWa() {
  const ids = [...new Set(Object.values(PKA.bln || {}).map((r) => r && r.guru_id).filter(Boolean))];
  if (!ids.length) { PKS.wa = {}; return; }
  try { const { data } = await supa.from("guru").select("id,no_wa").in("id", ids); PKS.wa = Object.fromEntries((data || []).map((g) => [g.id, g.no_wa || ""])); } catch (e) { PKS.wa = {}; }
}
async function pksHtmlDaftar() {
  const rows = pkaBarisUrut().filter((r) => pkaTotal(r));
  if (!rows.length) return `<div class="card empty-state"><b>${t("pksKosong")}</b><p>${t("pksKosongLangkah")}</p><button class="btn btn-accent" onclick="PKA.tab='insentif';pkaGambar()">💵 Insentif Tutor</button></div>`;
  await pksMuatWa();
  const adaWa = rows.filter((r) => PKS.wa[r.guru_id]).length, E = escapeHtml;
  return `<div class="card pks"><div class="pka-bag">🧾 ${t("pksJudul")} · ${_pkaNamaBln(PKA.ym)}</div><p class="pka-sub">${t("pksSub")}</p>
    <div class="pks-alat"><input class="input" placeholder="${t("pksCari")}" aria-label="${t("pksCari")}" value="${E(PKS.cari)}" oninput="PKS.cari=this.value;pksSaring()"><small>${brT("pksSemua", rows.length, adaWa)}</small></div>
    <ul class="pks-daftar">${rows.map((r) => { const wa = PKS.wa[r.guru_id];
      return `<li data-nama="${E((r.nama || "").toLowerCase())}"><span class="pks-nm"><b>${E(r.nama || "-")}</b><small>${E(r.jab || "")}${!r.guru_id ? ` · <i>${t("pksTanpaAkun")}</i>` : !wa ? ` · <i>${t("pksTanpaWa")}</i>` : ""}</small></span>
        <b class="pks-rp">${_pkaRp(pkaTotal(r))}</b>
        <span class="pks-tb"><button class="btn btn-sm btn-accent" id="pks-wa-${E(r.id)}" onclick="pksKirimWa('${E(r.id)}')">💬 ${t("pksWa")}</button><button class="btn btn-sm btn-outline" onclick="pksUnduhPdf('${E(r.id)}',this)">⬇️ ${t("pksPdf")}</button></span></li>`; }).join("")}</ul></div>`;
}
function pksSaring() { const q = PKS.cari.trim().toLowerCase(); document.querySelectorAll(".pks-daftar li").forEach((li) => { li.hidden = !!q && !li.dataset.nama.includes(q); }); }

// isi kartu slip (gaya sama dengan slip Putra: kop, identitas, rincian, total, tanda tangan)
function pksHtmlKartu(r) {
  const E = escapeHtml, W = typeof _warnaDok === "function" ? _warnaDok() : { tua: "#0b4a3c", utama: "#0f6b55", lembut: "#e4f3ee" };
  const K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : { lembaga: "PKBM AL UMM BARABAI" };
  const ang = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID"), sk = PKA.atur.sanksi;
  const L = [], tambah = (l, v, k) => { if (Number(v)) L.push(`<tr><td style="padding:5px 0">${l}${k ? `<div style="font-size:10.5px;color:#5E7267">${k}</div>` : ""}</td><td style="padding:5px 0;text-align:right;white-space:nowrap;font-weight:600">${v < 0 ? "− " + ang(-v) : ang(v)}</td></tr>`); };
  tambah("Gaji pokok", r.pokok); tambah("Tunjangan kinerja", r.kinerja);
  if (r.tunjJab) { const it = Array.isArray(r.jabRinci) && r.jabRinci.some((x) => x && Number(x.n)) ? r.jabRinci.filter((x) => x && x.j) : (typeof pkaJrPecah === "function" ? pkaJrPecah(r.jabTambah) : []).map((j) => ({ j }));
    tambah("Tunjangan jabatan", r.tunjJab, it.map((x) => E(x.j) + (Number(x.n) && it.length > 1 ? " " + ang(x.n) : "")).join(" · ")); }
  tambah("Transport", r.transport); tambah("Tambahan kebersihan", r.bersih); tambah("Tambahan ekskul", r.ekskul); tambah("Tambahan lain", r.lain);
  tambah("Mengajar", (r.jam || 0) * (r.tarifJam || 0), `${r.jam || 0} jam × ${ang(r.tarifJam)}`);
  tambah("Mapel agama", (r.jamAgama || 0) * (r.tarifAgama || 0), `${r.jamAgama || 0} jam × ${ang(r.tarifAgama)}`);
  tambah("Menggantikan", (r.jamGanti || 0) * (r.tarifGanti || 0), `${r.jamGanti || 0} jam × ${ang(r.tarifGanti)}`);
  tambah("Potongan ketidakhadiran", -pkaSanksi(r), [[r.sTanpa, "tanpa keterangan", sk.tanpa], [r.sPribadi, "izin pribadi", sk.pribadi], [r.sSakit, "sakit", sk.sakit]].filter((x) => Number(x[0])).map((x) => `${x[0]} hari ${x[1]}`).join(", "));
  const st = (PKA_STATUS.find((s) => s[0] === _pkaStatus(r.status)) || [, r.status || ""])[1];
  const akhir = new Date(+PKA.ym.slice(0, 4), +PKA.ym.slice(5, 7), 0).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
  const bend = (typeof _guruDenganJabatan === "function" && _guruDenganJabatan("bendahara")?.nama) || "";
  return `<div style="width:560px;background:#fff;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#13201A;border-radius:18px;overflow:hidden;border:1px solid #DDE5E0">
    <div style="background:linear-gradient(135deg,${W.tua},${W.utama});color:#fff;padding:18px 22px;display:flex;gap:14px;align-items:center">
      <img src="assets/logo-pkbm-256.png" style="width:54px;height:54px;object-fit:contain;background:#fff;border-radius:50%;padding:3px">
      <div><div style="font-size:11px;opacity:.85;letter-spacing:.08em">SLIP INSENTIF GURU · PAKET A</div><div style="font-size:18px;font-weight:800;letter-spacing:.04em">${E(K.lembaga)}</div><div style="font-size:12px;opacity:.9">${E(_pkaNamaBln(PKA.ym))}</div></div></div>
    <div style="padding:16px 22px 6px;display:grid;grid-template-columns:1fr auto;gap:4px 14px;font-size:12px">
      <div><div style="font-size:16px;font-weight:800">${E(r.nama || "-")}</div><div style="color:#5E7267">${E(r.jab || "")}</div></div>
      <div style="text-align:right;color:#5E7267">${E(st)}${r.tmt ? `<br>TMT ${E(new Date(r.tmt + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }))}` : ""}</div></div>
    <div style="padding:4px 22px 8px"><table style="width:100%;border-collapse:collapse;font-size:12.5px">${L.join("").replace(/<tr>/g, '<tr style="border-bottom:1px dashed #DDE5E0">')}</table></div>
    <div style="margin:6px 22px 0;background:linear-gradient(135deg,${W.tua},${W.utama});border-radius:14px;padding:13px 18px;display:flex;justify-content:space-between;align-items:center;color:#fff">
      <div style="font-size:12.5px;font-weight:700">TOTAL DITERIMA</div><div style="font-size:21px;font-weight:800">${ang(pkaTotal(r))}</div></div>
    ${r.ket ? `<div style="margin:8px 22px 0;font-size:11px;color:#5E7267;font-style:italic">Catatan: ${E(r.ket)}</div>` : ""}
    <div style="display:flex;justify-content:flex-end;padding:18px 22px 20px"><div style="text-align:center;font-size:11.5px;min-width:200px">
      <div>Barabai, ${E(akhir)}</div><div style="color:#5E7267;margin-top:2px">Bendahara Paket A,</div><div style="height:46px"></div><div style="font-weight:700">${E(bend || "( ............................ )")}</div></div></div></div>`;
}
async function pksKanvas(r) {
  const h = document.createElement("div"); h.style.cssText = "position:fixed;left:-99999px;top:0;z-index:-1;"; h.innerHTML = pksHtmlKartu(r); document.body.appendChild(h);
  try { return await html2canvas(h.firstElementChild, { backgroundColor: "#ffffff", scale: 2, useCORS: true, imageTimeout: 15000, onclone: typeof _bersihWarnaKanvas === "function" ? _bersihWarnaKanvas : undefined }); }
  finally { h.remove(); }
}
const _pksNamaFile = (r) => `Slip_Insentif_${(r.nama || "guru").replace(/[^a-zA-Z0-9]+/g, "_")}_${_pkaNamaBln(PKA.ym).replace(/\s+/g, "_")}`;
async function pksKirimWa(id) {
  const r = PKA.bln[id]; if (!r) return;
  const btn = qs("pks-wa-" + id), teks = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.setAttribute("aria-busy", "true"); }
  setGlobalLoading(true, t("pksMenyiapkan"));
  try {
    const canvas = await pksKanvas(r), pesan = brT("pksPesan", r.nama || "", _pkaNamaBln(PKA.ym));
    const jpg = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.88)), berkas = new File([jpg], _pksNamaFile(r) + ".jpg", { type: "image/jpeg" });
    const nomor = String(PKS.wa[r.guru_id] || "").replace(/[^0-9]/g, "").replace(/^0/, "62");
    if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [berkas] })) {
      setGlobalLoading(false); await navigator.share({ files: [berkas], text: pesan }); toast(brT("pksPilihWa", r.nama || ""), "ok"); return;
    }
    let tersalin = false;
    try { const png = await new Promise((ok) => canvas.toBlob(ok, "image/png")); await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]); tersalin = true; } catch (e) {}
    if (!tersalin) { const a = document.createElement("a"); a.href = URL.createObjectURL(jpg); a.download = berkas.name; document.body.appendChild(a); a.click(); a.remove(); }
    window.open(`https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`, "_blank");
    toast(brT(tersalin ? "pksTersalin" : "pksTerunduh", r.nama || ""), "ok");
  } catch (e) { if (e.name !== "AbortError") toast(t("pksGagal") + " " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); if (btn) { btn.disabled = false; btn.removeAttribute("aria-busy"); btn.innerHTML = teks; } }
}
async function pksUnduhPdf(id, btn) {
  const r = PKA.bln[id]; if (!r) return;
  if (btn) btn.disabled = true; setGlobalLoading(true, t("pksMenyiapkan"));
  try {
    const canvas = await pksKanvas(r), w = (canvas.width / 2) * 0.75, h = (canvas.height / 2) * 0.75, { jsPDF } = window.jspdf;
    // JPEG terkompres (± 200 KB), ukuran halaman = ukuran kartu, sama dengan slip Putra
    const pdf = new jsPDF({ unit: "pt", format: [w, h], orientation: w > h ? "landscape" : "portrait", compress: true });
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.85), "JPEG", 0, 0, w, h, undefined, "FAST"); pdf.save(_pksNamaFile(r) + ".pdf");
  } catch (e) { toast(t("pksGagal") + " " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); if (btn) btn.disabled = false; }
}
(function () {
  const s = document.createElement("style"); s.textContent = `
  .pks-alat{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}.pks-alat .input{flex:1;min-width:200px}.pks-alat small{color:var(--text-secondary);font-size:12px}
  .pks-daftar{list-style:none;margin:0;padding:0;display:grid;gap:8px}
  .pks-daftar li{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--border-soft);border-radius:12px;background:var(--surface);box-shadow:var(--tl-shadow-sm)}
  .pks-nm b{display:block;font-size:13.5px}.pks-nm small{color:var(--text-secondary);font-size:12px}.pks-nm i{color:var(--warn);font-style:normal}
  .pks-rp{font-variant-numeric:tabular-nums;white-space:nowrap;direction:ltr;unicode-bidi:isolate}.pks-tb{display:flex;gap:6px}
  @media(max-width:860px){.pks-daftar li{grid-template-columns:1fr auto}.pks-tb{grid-column:1/-1}.pks-tb .btn{flex:1;min-height:44px}}`;
  document.head.appendChild(s);
})();
