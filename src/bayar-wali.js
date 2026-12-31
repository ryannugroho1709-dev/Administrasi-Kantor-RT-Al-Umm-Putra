// ============================================================
//  PEMBAYARAN WALI (bendahara) — bukti transfer SPP & uang saku dari Portal Wali (ruang Pa / Putra)
//  kv "bayar:kirim" (diisi server functions/_bayar.js) · kv "bayar:atur" (rekening, SPP per santri, bulan mulai)
//  Terima SPP → otomatis 1 baris "masuk" di Kas Bendahara (kas_transaksi, nomor KM/…) + nomor kuitansi KW/YYYYMM/NNN.
//  Uang saku = titipan santri, BUKAN pemasukan sekolah: tidak dicatat di Kas (kecuali dicentang), saldo diisi di aplikasi Kesantrian.
// ============================================================
const BYW = { tab: "tunggu", kirim: {}, atur: null, siswa: [], filter: "", manual: {}, cari: "", st: "", sppSt: "" }; // tampilan: kas-baru.css; kamus: kas-baru.js
const _bwE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const _BW_BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const _bwBln = (b) => _BW_BLN[+b.slice(5, 7) - 1] + " " + b.slice(0, 4);
const _bwTgl = (t) => (t && /^\d{4}-\d{2}-\d{2}/.test(t) ? `${+t.slice(8, 10)} ${_BW_BLN[+t.slice(5, 7) - 1]} ${t.slice(0, 4)}` : t || "-");
const _bwLabel = (k) => (k.jenis === "spp" ? "SPP " + (k.bulan || []).map(_bwBln).join(", ") : "Uang Saku");
const BYW_ATUR0 = { rekening: { spp: { bank: "BSI", nomor: "7004378037", nama: "EVI AGUSTINA RAHAYU" }, saku: { bank: "BSI", nomor: "7004378037", nama: "EVI AGUSTINA RAHAYU" } }, spp: { bawaan: 850000, santri: {} }, mulai: "" };
// tiap jenjang punya rekening & bendahara sendiri (kv bayar:* per ruang); isian awal rekening hanya Putra (PSB)
const _bwRuang = () => STATE.ruang || "Pa";
const _bwHari = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
// yang boleh memeriksa bukti transfer: admin utama, bendahara, kepala sekolah
function bywBoleh() { return (isAdmin() || (typeof isBendahara === "function" && isBendahara()) || (typeof isKepsek === "function" && isKepsek())); }

async function renderBayarWaliInit() {
  const w = qs("bayar-wali-root"); if (!w) return; const kotak = (a, b, tb) => `<div class="bd"><section class="bd-kt3 bd-k12">${_abKosong("lonceng", a, b, tb)}</section></div>`;
  if (!bywBoleh()) { w.innerHTML = kotak(t("bwKunci"), t("bwKunciK")); return; }
  const isi = qs("bw-isi"); if (isi) isi.setAttribute("aria-busy", "true"); else w.innerHTML = loadingHTML(); // isi lama tetap tampil sampai yang baru siap
  try {
    const [k, a, s, m] = await Promise.all([_kvAmbil("bayar:kirim", {}), _kvAmbil("bayar:atur", {}), supa.from("siswa").select("id,nama,kelas,status").order("nama"), _kvAmbil("bayar:manual", {})]);
    BYW.manual = m || {};
    BYW.kirim = k || {}; const B0 = _bwRuang() === "Pa" ? BYW_ATUR0 : { rekening: { spp: { bank: "", nomor: "", nama: "" }, saku: { bank: "", nomor: "", nama: "" } }, spp: { bawaan: 0, santri: {} } };
    BYW.atur = { rekening: { ...B0.rekening, ...((a || {}).rekening || {}) }, spp: { ...B0.spp, ...((a || {}).spp || {}) }, mulai: (a || {}).mulai || "" };
    BYW.siswa = (s.data || []).filter((x) => !x.status || /aktif/i.test(x.status));
  } catch (e) { w.innerHTML = kotak(t("bwMuat0"), _bwE(e.message), `<button type="button" class="btn btn-accent" onclick="renderBayarWaliInit()">${t("kuUlang")}</button>`); return; }
  bywGambar();
}
const BW_CP = { tunggu: ["bwTunggu", "bd-jr"], terima: ["bwTerima", "bd-ok"], tolak: ["bwTolak", "bd-no"] };
const _bwLb = (k) => (k.jenis === "spp" ? brT("bwSppB", (k.bulan || []).map((b) => _kuBln(b, { month: "short", year: "numeric" })).join(", ")) : t("bwSaku")), _bwCp = (k) => { const c = BW_CP[k.status] || ["bwTunggu", ""]; return `<span class="bd-cp ${c[1]}">${t(c[0])}</span>`; };
const _bwTg = (s) => (/^\d{4}-\d\d-\d\d/.test(s || "") ? _kuTgl(s.slice(0, 10)) : "-");
function _bwStatus() { // status tiap siswa|bulan: lunas (portal), tunai, tunggu
  const st = {}; Object.values(BYW.kirim).filter((k) => k.jenis === "spp" && k.status !== "tolak").forEach((k) => (k.bulan || []).forEach((b) => { const key = k.s + "|" + b; if (st[key] !== "lunas") st[key] = k.status === "terima" ? "lunas" : "tunggu"; }));
  for (const [key, v] of Object.entries(BYW.manual)) if (v) st[key] = "tunai"; return st;
}
const _bwLunas = (v) => v === "lunas" || v === "tunai";
function bywGambar() {
  const w = qs("bayar-wali-root"); if (!w || !BYW.atur) return; const semua = Object.entries(BYW.kirim).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.t - a.t), n = semua.filter((x) => x.status === "tunggu").length;
  if (BYW.tab === "atur") { BYW.tab = "tunggu"; setTimeout(bywKelola, 0); }
  if (!qs("bw-isi") || w.dataset.bhs !== STATE.lang) {
    w.dataset.bhs = STATE.lang; w.innerHTML = `<div class="rka tq ku"><div class="bd nh-atas"><div class="nh-bar nh-papan"><div class="jp-tab rka-tab" data-gk-isi="#bw-isi">${[["tunggu", "bwTunggu"], ["riwayat", "bwRiwayat"], ["spp", "bwSpp"]].map(([k, j]) => `<button type="button" data-k="${k}" onclick="BYW.tab='${k}';bywGambar()">${t(j)}${k === "tunggu" ? ' <i class="ku-lc" id="bw-n"></i>' : ""}</button>`).join("")}</div><div class="nh-aksi"><button type="button" class="nh-kaca" onclick="bywKelola()">${t("kuKelola")}</button></div></div></div><div id="bw-rk" class="bd"></div><div id="bw-isi" class="nh-isi"></div></div>`;
  }
  w.querySelectorAll(".rka-tab button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === BYW.tab))); qs("bw-n").textContent = n; qs("bw-n").hidden = !n;
  const kini = _bwHari().slice(0, 7), st = _bwStatus(), S = BYW.siswa.length, L = BYW.siswa.filter((s) => _bwLunas(st[s.id + "|" + kini])).length, cek = BYW.siswa.filter((s) => st[s.id + "|" + kini] === "tunggu").length, trm = semua.filter((k) => k.status === "terima" && String(k.tk || "").startsWith(kini)), p = S ? Math.round((L / S) * 100) : 0;
  qs("bw-rk").innerHTML = `<section class="bd-kt3 bd-k12 rka-rk"><div class="nh-ring" style="--nhp:${p}%"><span><b class="bd-a">${p}<small>%</small></b><small>${t("bwLunas")}</small></span></div><div class="rka-rt"><h2>${brT("bwRkJ", _kuBln(kini))}</h2><p class="hr-ket">${t("bwRkK")}</p></div><dl><div><dt>${t("bwLunas")}</dt><dd>${L}</dd><small>${brT("kuDari", L, brT("bwNS", S))}</small></div><div><dt>${t("bwBelumB")}</dt><dd>${S - L - cek}</dd><small>${cek ? `${t("bwCek")}: ${cek}` : brT("bwNS", S - L - cek)}</small></div><div><dt>${t("bwTrmB")}</dt><dd>${trm.length}</dd><small>${_kuRp(trm.reduce((a, k) => a + Number(k.nominal || 0), 0))}</small></div></dl></section>`;
  const v = qs("bw-isi"); v.removeAttribute("aria-busy"); v.innerHTML = `<div class="bd"><section class="bd-kt3 bd-k12">${BYW.tab === "spp" ? _bwSppHtml() : _bwBukti()}</section></div>`;
}
// ── Bukti transfer: menunggu dan riwayat ──
function _bwBukti() {
  const rw = BYW.tab === "riwayat", ada = Object.values(BYW.kirim).some((k) => (k.status !== "tunggu") === rw); if (!ada) return _abKosong(rw ? "nota" : "medali", t(rw ? "bwR0" : "bwT0"), t(rw ? "bwR0K" : "bwT0K"));
  return `${rw ? `<div class="ku-sr"><input type="search" class="input" value="${_bwE(BYW.cari)}" placeholder="${t("bwCari")}" aria-label="${t("bwCari")}" oninput="BYW.cari=this.value;_bwSegar()"><div class="bd-pl" data-gk-isi="#bw-df">${[["", "kuSm"], ["terima", "bwTerima"], ["tolak", "bwTolak"]].map(([k, l]) => `<button type="button" aria-pressed="${(BYW.st || "") === k}" onclick="BYW.st='${k}';_kuTekan(this);_bwSegar()">${t(l)}</button>`).join("")}</div></div>` : ""}<div id="bw-df">${_bwDaftar()}</div>`;
}
const _kuTekan = (b) => b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
function _bwSegar() { const d = qs("bw-df"); if (d) d.innerHTML = BYW.tab === "spp" ? _bwSppDf() : _bwDaftar(); }
function _bwDaftar() {
  const rw = BYW.tab === "riwayat", q = rw ? (BYW.cari || "").toLowerCase().trim() : "", L = Object.entries(BYW.kirim).map(([id, v]) => ({ id, ...v })).filter((k) => (rw ? k.status !== "tunggu" && (!BYW.st || k.status === BYW.st) : k.status === "tunggu") && (!q || [k.nama, k.kelas, k.kuitansi, k.pengirim].some((x) => String(x || "").toLowerCase().includes(q)))).sort((a, b) => b.t - a.t);
  if (!L.length) return _abKosong("nota", t("bwC0"), t("kuCr0K"));
  return `<div class="ku-bw" data-angka-diam>${L.map((k) => `<article class="${k.jenis === "spp" ? "" : "sk"}"><header><span class="bd-ik3">${_abImg(k.jenis === "spp" ? "topi" : "koin")}</span><div><b><bdi>${_bwE(k.nama)}</bdi></b><small><bdi>${_bwE(k.kelas)}</bdi></small></div>${rw ? _bwCp(k) : ""}</header><p><b>${_kuRp(k.nominal)}</b><span>${_bwLb(k)}</span></p><small>${brT("bwTrf", _bwTg(k.tgl))}${k.pengirim ? ` · ${brT("bwAn", `<bdi>${_bwE(k.pengirim)}</bdi>`)}` : ""}${k.kuitansi ? ` · <bdi dir="ltr">${_bwE(k.kuitansi)}</bdi>` : ""}</small><button type="button" class="btn ${rw ? "btn-outline" : "btn-accent"}" onclick="bywBuka('${_bwE(k.id)}')">${t(rw ? "bwLihat" : "bwPeriksa")}</button></article>`).join("")}</div>`;
}
function bywBuka(id) {
  const k = BYW.kirim[id]; if (!k) return; const akun = (typeof KAS !== "undefined" && KAS.akun) || [], sp = k.jenis === "spp", bl = (k.bulan || []).length, harus = sp ? bl * bywSppSantri(k.s) : 0, tg = k.status === "tunggu", bawaan = akun.find((a) => a.jenis === "bank") || akun.find((a) => a.jenis !== "tunai");
  const br = (l, v) => (v ? `<div><dt>${t(l)}</dt><i aria-hidden="true"></i><dd><bdi>${v}</bdi></dd></div>` : "");
  njLukis("bwbuka", `${njKp(sp ? "topi" : "koin", t("bwBk"), `<bdi>${_bwE(k.nama)}</bdi> · <bdi>${_bwE(k.kelas)}</bdi>`)}<div class="tq ku"><div class="ku-st" data-angka-diam><small>${_bwLb(k)}</small><h2>${_kuRp(k.nominal)}</h2><dl>${br("kuTgl", _bwTg(k.tgl))}${br("kuTerima", _bwE(k.pengirim))}${br("kuKet", _bwE(k.catatan))}${br("kuNo", k.kuitansi ? _bwE(k.kuitansi) : "")}</dl>${tg ? "" : `<p>${_bwCp(k)} ${k.status === "terima" ? brT("bwOleh", _bwTg(k.tk), `<bdi>${_bwE(k.oleh)}</bdi>`) + (k.kas ? ` · ${t("bwKas")}` : "") : brT("bwOlehX", `<bdi>${_bwE(k.oleh)}</bdi>`) + `: <bdi>${_bwE(k.alasan)}</bdi>`}</p>`}</div>
    ${k.bukti ? `<div class="ku-bkt"><a ${/drive\.google/.test(k.bukti) ? 'class="btn btn-outline"' : ""} href="${_bwE(k.bukti)}" target="_blank" rel="noopener">${/drive\.google/.test(k.bukti) ? t("bwDrive") : `<img src="${_bwE(k.bukti)}" alt="${t("bwBk")}">`}</a></div>` : ""}
    ${harus && tg ? `<div class="nh-pitas">${_nhPita(harus === k.nominal ? "" : "warn", harus === k.nominal ? t("bwCocok") : brT("bwSls", _kuRp(harus), bl, _kuRp(k.nominal - harus)))}</div>` : ""}
    ${tg ? (sp ? _kuF("bwAkun", `<select id="byw-akun" class="input">${akun.length ? akun.map((a) => `<option value="${_bwE(a.id)}" ${a === bawaan ? "selected" : ""}>${_bwE(a.nama)}</option>`).join("") : `<option value="">${t("bwAkunM")}</option>`}</select>`) : `<div class="nh-pitas">${_nhPita("", t("bwTitip"))}</div>`) + `<div id="byw-tolak"></div>` : ""}</div>
    <div class="nj-kk">${tg ? `<button type="button" class="btn btn-outline nj-merah" onclick="bywTolakForm('${_bwE(id)}')">${t("bwBtnX")}</button><button type="button" class="btn btn-accent" id="byw-ya" onclick="bywTerima('${_bwE(id)}')">${t("bwBtnT")}</button>` : k.status === "terima" ? `<a class="btn btn-accent" href="/kuitansi?id=${encodeURIComponent(id)}${_bwRuang() !== "Pa" ? "&r=" + _bwRuang() : ""}" target="_blank" rel="noopener">${t("bwKw")}</a>` : `<button type="button" class="btn btn-outline" onclick="closeModal()">${t("bwTutup")}</button>`}</div>`, false);
  if (tg && sp && !akun.length && typeof kasMuatMaster === "function") kasMuatMaster().then(() => { if (qs("byw-akun") && KAS.akun.length) bywBuka(id); }).catch(() => {});
}
function bywSppSantri(sid) { return +(BYW.atur.spp.santri || {})[sid] || +BYW.atur.spp.bawaan || 0; }
function _bwNama() { const g = (LOOKUP.guruAll || []).find((x) => x.id === STATE.guruId); return (g && g.nama) || (isAdmin() ? "Admin" : "Bendahara"); }
async function _bwNomorKuitansi(hari) {
  const awal = `KW/${hari.slice(0, 7).replace("-", "")}/`;
  const ada = Object.values(BYW.kirim).map((x) => x.kuitansi || "").filter((x) => x.startsWith(awal)).map((x) => +x.split("/").pop() || 0);
  return awal + String((ada.length ? Math.max(...ada) : 0) + 1).padStart(3, "0");
}
async function bywTerima(id) {
  const k = BYW.kirim[id]; if (!k || k.status !== "tunggu") return;
  const btn = qs("byw-ya"); if (btn) { btn.disabled = true; btn.textContent = t("bwSdg"); }
  try {
    // baca ulang: cegah diterima dua kali oleh dua bendahara
    BYW.kirim = await _kvAmbil("bayar:kirim", {}); const kini = BYW.kirim[id];
    if (!kini || kini.status !== "tunggu") { closeModal(); toast(t("bwDulu"), "warn"); return bywGambar(); }
    const hari = _bwHari();
    const kuitansi = await _bwNomorKuitansi(hari);
    let kasId = null;
    if (k.jenis === "spp") {
      if (typeof kasMuatMaster === "function" && !(KAS.kategori || []).length) await kasMuatMaster();
      const akunId = qs("byw-akun")?.value || ((KAS.akun || []).find((a) => a.jenis !== "tunai") || (KAS.akun || [])[0] || {}).id;
      if (!akunId && _bwRuang() === "Pa") throw new Error(t("bwAkun0"));
      if (akunId) {
      const kat = (KAS.kategori || []).find((c) => c.jenis === "masuk" && /spp/i.test(c.nama)) || (KAS.kategori || []).find((c) => c.jenis === "masuk");
      const ym = k.tgl.slice(0, 7), awal = `KM/${ym.replace("-", "")}/`;
      const { data: akhir } = await supa.from("kas_transaksi").select("nomor_bukti").like("nomor_bukti", awal + "%").order("nomor_bukti", { ascending: false }).limit(1);
      const urut = (akhir && akhir[0] ? +String(akhir[0].nomor_bukti).split("/").pop() || 0 : 0) + 1;
      const row = await kasSimpanTransaksiApi({ jenis: "masuk", tanggal: k.tgl, nominal: k.nominal, akun_id: akunId, akun_tujuan_id: null, kategori_id: kat ? kat.id : null,
        pihak: k.pengirim || ("Wali " + k.nama), keterangan: `${_bwLabel(k)} — ${k.nama} (${k.kelas}) · Portal Wali · ${kuitansi}`, metode: "Transfer",
        bukti_url: k.bukti || null, dicatat_oleh: STATE.guruId || null, dihapus: false, nomor_bukti: awal + String(urut).padStart(3, "0") });
      kasId = row && row.id;
      }
    }
    await _kvGabung("bayar:kirim", { [id]: { ...kini, status: "terima", tk: hari, oleh: _bwNama(), kuitansi, kas: kasId } });
    BYW.kirim[id] = { ...kini, status: "terima", tk: hari, oleh: _bwNama(), kuitansi, kas: kasId };
    closeModal(); toast(brT(kasId ? "bwOkK" : "bwOk", kuitansi), "ok"); bywGambar();
  } catch (e) { console.error(e); toast(brT("kuGagal", e.message || e), "err"); if (btn) { btn.disabled = false; btn.textContent = t("bwBtnT"); } }
}
function bywTolakForm(id) { // alasannya dibaca wali, jadi tetap berbahasa Indonesia
  qs("byw-tolak").innerHTML = `<section class="bd-kt3 ku-tlk">${_kuF("bwAls", `<input id="byw-alasan" class="input" maxlength="160" placeholder="${t("bwAlsC")}">`)}<div>${["Nominal tidak sesuai", "Foto bukti tidak jelas", "Dana belum masuk ke rekening", "Bukti ganda / sudah pernah dikirim"].map((a) => `<button type="button" class="btn btn-outline" onclick="qs('byw-alasan').value='${a}'">${a}</button>`).join("")}</div><button type="button" class="btn ku-bhy2" onclick="bywTolak('${_bwE(id)}')">${t("bwTolakIni")}</button></section>`;
  qs("byw-tolak").scrollIntoView({ block: "center", behavior: gkKurangi() ? "auto" : "smooth" });
}
async function bywTolak(id) {
  const alasan = (qs("byw-alasan")?.value || "").trim(); if (!alasan) return toast(t("bwAls0"), "warn");
  try { const kini = (await _kvAmbil("bayar:kirim", {}))[id]; if (!kini || kini.status !== "tunggu") { closeModal(); toast(t("bwDulu"), "warn"); return renderBayarWaliInit(); }
    await _kvGabung("bayar:kirim", { [id]: { ...kini, status: "tolak", alasan, oleh: _bwNama(), tk: _bwHari() } }); BYW.kirim[id] = { ...BYW.kirim[id], status: "tolak", alasan, oleh: _bwNama() }; closeModal(); toast(t("bwXok"), "ok"); bywGambar(); }
  catch (e) { toast(brT("kuGagal", e.message), "err"); }
}
// ── Status SPP per santri (dari kiriman yang diterima/dicek) ──
function _bwBulanTa() { const h = _bwHari(), y = +h.slice(0, 4), m = +h.slice(5, 7), a = m >= 7 ? y : y - 1; return [...Array(12)].map((_, i) => { const mm = ((6 + i) % 12) + 1; return `${mm >= 7 ? a : a + 1}-${String(mm).padStart(2, "0")}`; }).filter((b) => !BYW.atur.mulai || b >= BYW.atur.mulai); }
const BW_ST = { lunas: ["bwSt1", "✓"], tunai: ["bwSt2", "✓"], tunggu: ["bwSt3", "?"], belum: ["bwSt4", "!"], nanti: ["bwSt5", "–"] };
function _bwSppHtml() {
  return `<div class="ku-sr"><input type="search" class="input" value="${_bwE(BYW.filter)}" placeholder="${t("bwCariS")}" aria-label="${t("bwCariS")}" oninput="BYW.filter=this.value;_bwSegar()"><div class="bd-pl" data-gk-isi="#bw-df">${[["", "bwSemuaS"], ["belum", "bwBelumB"], ["lunas", "bwLunas"]].map(([k, l]) => `<button type="button" aria-pressed="${(BYW.sppSt || "") === k}" onclick="BYW.sppSt='${k}';_kuTekan(this);_bwSegar()">${t(l)}</button>`).join("")}</div></div>
    <div class="ku-lg">${Object.entries(BW_ST).map(([k, [l, s]]) => `<span><i class="${k}">${s}</i>${t(l)}</span>`).join("")}</div><p class="hr-ket">${t("bwStK")}</p><div id="bw-df">${_bwSppDf()}</div>`;
}
function _bwSppDf() {
  const B = _bwBulanTa(), kini = _bwHari().slice(0, 7), st = _bwStatus(), q = BYW.filter.toLowerCase().trim(), f = BYW.sppSt, L = BYW.siswa.filter((s) => (!q || s.nama.toLowerCase().includes(q) || String(s.kelas).toLowerCase().includes(q)) && (!f || _bwLunas(st[s.id + "|" + kini]) === (f === "lunas")));
  if (!L.length) return _abKosong("data", t("bwC0"), t("kuCr0K"));
  return `<div class="ku-sp" data-angka-diam>${L.map((s) => { const lw = B.filter((b) => b <= kini), n = lw.filter((b) => _bwLunas(st[s.id + "|" + b])).length; return `<div><div class="ku-sp-n"><b><bdi>${_bwE(s.nama)}</bdi></b><small><bdi>${_bwE(s.kelas)}</bdi> · ${_kuRp(bywSppSantri(s.id))}</small><small>${brT("bwNLns", n, lw.length)}</small></div><div class="ku-sp-b">${B.map((b) => { const v = st[s.id + "|" + b] || (b <= kini ? "belum" : "nanti"); return `<button type="button" class="${v}${b === kini ? " ini" : ""}" aria-label="${_kuBln(b)}: ${t(BW_ST[v][0])}" title="${_kuBln(b)}: ${t(BW_ST[v][0])}" onclick="bywTandaiTunai('${_bwE(s.id)}','${b}')"><span>${_kuBln(b, { month: "short" })}</span><i>${BW_ST[v][1]}</i></button>`; }).join("")}</div></div>`; }).join("")}</div>`;
}
async function bywTandaiTunai(sid, b) {
  const key = sid + "|" + b, ada = !!BYW.manual[key], s = BYW.siswa.find((x) => x.id === sid) || {};
  const lewatPortal = Object.values(BYW.kirim).some((k) => k.s === sid && k.status === "terima" && (k.bulan || []).includes(b));
  if (lewatPortal) return toast(t("bwSdPortal"), "info");
  const ok = await konfirmasiTema(brT(ada ? "bwTnX" : "bwTn", _kuBln(b), _bwE(s.nama)), { judul: t("bwSpp"), teksYa: t(ada ? "bwTnB" : "bwTnY") });
  if (!ok) return;
  try { await _kvGabung("bayar:manual", { [key]: ada ? null : { oleh: _bwNama(), t: Date.now() } }); if (ada) delete BYW.manual[key]; else BYW.manual[key] = { oleh: _bwNama(), t: Date.now() }; bywGambar(); }
  catch (e) { toast(brT("kuGagal", e.message), "err"); }
}
// ── Pengaturan: rekening, besaran SPP per santri, bulan mulai ──
function bywKelola() {
  if (!BYW.atur) return; const a = BYW.atur, P = [850000, 950000, 1050000], rek = (k, j) => `<section class="bd-kt3 ku-fm"><h4>${t(j)}</h4>${_kuF("bwNmBank", `<input class="input" id="byw-${k}-bank" value="${_bwE(a.rekening[k].bank)}">`)}${_kuF("bwNoRek", `<input class="input" id="byw-${k}-nomor" value="${_bwE(a.rekening[k].nomor)}" inputmode="numeric" dir="ltr">`)}${_kuF("bwAtasN", `<input class="input" id="byw-${k}-nama" value="${_bwE(a.rekening[k].nama)}">`)}</section>`;
  njLukis("bwatur", `${njKp("koin", `${t("kuKelola")} · ${t("menuBayarWali")}`, t("bwAtK"))}<div class="tq ku ku-kel"><div class="tq-2">${rek("spp", "bwRekS")}${rek("saku", "bwRekU")}</div><section class="bd-kt3 ku-fm"><h4>${t("bwBesar")}</h4><div class="tq-g">${_kuF("bwBawaan", `<input class="input" id="byw-bawaan" inputmode="numeric" value="${formatRibuan(a.spp.bawaan)}" oninput="this.value=formatRibuan(parseRibuan(this.value))">`)}${_kuF("bwMulai", `<input class="input" id="byw-mulai" type="month" value="${_bwE(a.mulai)}">`)}</div><p class="hr-ket">${t("bwBesarK")}</p></section>
    <section class="bd-kt3"><h4>${t("bwPerS")}</h4><div class="ku-gl" data-gulir="s">${BYW.siswa.map((s) => { const v = +(a.spp.santri || {})[s.id] || 0; return `<label class="ku-at"><span><b><bdi>${_bwE(s.nama)}</bdi></b><small><bdi>${_bwE(s.kelas)}</bdi></small></span><select class="input byw-spp" data-id="${_bwE(s.id)}" aria-label="${t("bwPerS")}: ${_bwE(s.nama)}"><option value="">${t("bwBw")}</option>${P.map((p, i) => `<option value="${p}" ${v === p ? "selected" : ""}>${brT("bwPil", i + 1, _kasRp(p))}</option>`).join("")}${v && !P.includes(v) ? `<option value="${v}" selected>${_kasRp(v)}</option>` : ""}</select></label>`; }).join("")}</div></section></div><div class="nj-kk"><button type="button" class="btn btn-accent" onclick="bywSimpanAtur()">${t("kuSimpan")}</button></div>`);
}
async function bywSimpanAtur() {
  const r = (k) => ({ bank: qs(`byw-${k}-bank`).value.trim(), nomor: qs(`byw-${k}-nomor`).value.replace(/[^\d]/g, ""), nama: qs(`byw-${k}-nama`).value.trim() });
  const santri = {}; document.querySelectorAll(".byw-spp").forEach((x) => { santri[x.dataset.id] = x.value ? +x.value : null; });
  const pot = { rekening: { spp: r("spp"), saku: r("saku") }, spp: { bawaan: parseRibuan(qs("byw-bawaan").value) || 0, santri }, mulai: qs("byw-mulai").value || "" };
  try { await _kvGabung("bayar:atur", pot); closeModal(); toast(t("bwAtOk"), "ok"); renderBayarWaliInit(); }
  catch (e) { toast(brT("kuGagal", e.message), "err"); }
}
