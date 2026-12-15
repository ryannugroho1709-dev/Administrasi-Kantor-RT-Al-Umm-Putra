// ============================================================
//  EKSKUL RAPOR — tampilan baru (satu santri & banyak santri)
//  • Pilihan kegiatan: katalog ekskul ruang ini (tabel ekskul_master) + pilihan awal
//    (Kelistrikan, Perkebunan, Canva, Khot, Teknisi Komputer dan Jaringan). Ekskul baru bisa ditambah
//    dan langsung tersimpan di katalog; pilihan awal masuk katalog saat pertama kali dipakai.
//  • Predikat → kalimat keterangan otomatis (bisa diubah). Santri yang sudah ikut ditandai & diperbarui.
// ============================================================
const EKW = { master: [], pilih: "", predikat: "Baik", ketManual: false, siswa: [], ada: [], ctx: null };
const EKW_AWAL = ["Kelistrikan", "Perkebunan", "Canva", "Khot", "Teknisi Komputer dan Jaringan"];
const EKW_PREDIKAT = {
  "Sangat Baik": { w: "#059669", t: (e) => `Sangat aktif dan bersemangat mengikuti kegiatan ${e}; menguasai keterampilan yang dilatihkan dengan sangat baik.` },
  "Baik": { w: "#2563eb", t: (e) => `Aktif mengikuti kegiatan ${e} dan menguasai keterampilan dasarnya dengan baik.` },
  "Cukup": { w: "#d97706", t: (e) => `Cukup aktif mengikuti kegiatan ${e}; perlu meningkatkan kehadiran dan keterampilan.` },
  "Perlu Bimbingan": { w: "#dc2626", t: (e) => `Perlu bimbingan dan motivasi agar lebih aktif mengikuti kegiatan ${e}.` },
};
const _ekwE = (s) => escapeHtml(String(s ?? ""));
function _ekwIkon(n) {
  const s = String(n).toLowerCase();
  const pilihan = (EKW.ikon || {})[s.trim()]; if (pilihan) return pilihan;
  return /listrik/.test(s) ? "⚡" : /kebun|tani|tanam/.test(s) ? "🌱" : /canva|desain|design|media kreatif/.test(s) ? "🎨" : /khot|khat|kaligrafi/.test(s) ? "✒️" : /komputer|jaringan|tkj|tik/.test(s) ? "🖥️"
    : /pramuka/.test(s) ? "⛺" : /panah|memanah/.test(s) ? "🏹" : /karate|silat|bela/.test(s) ? "🥋" : /boga|masak/.test(s) ? "🍳" : /jahit/.test(s) ? "🧵" : /olahraga|futsal|bola/.test(s) ? "⚽"
    : /kerajinan|prakarya/.test(s) ? "🧶" : /tahfi|quran|tilawah/.test(s) ? "📖" : /pidato|muhadhoroh|bahasa/.test(s) ? "🎤" : "🏅";
}
const _ekwKunci = (n) => String(n || "").toLowerCase().replace(/s+/g, " ").trim();
// Katalog unik: nama yang sama (beda huruf besar/kecil/spasi) hanya tampil sekali — sisanya = ganda
function _ekwUnik() { const peta = new Map(), ganda = []; EKW.master.forEach((m) => { const k = _ekwKunci(m.nama_ekskul); if (peta.has(k)) ganda.push({ id: m.id, ke: peta.get(k).id }); else peta.set(k, m); }); return { unik: [...peta.values()], ganda }; }
const _ekwSemua = () => { const { unik } = _ekwUnik(), ada = new Set(unik.map((m) => _ekwKunci(m.nama_ekskul))); return [...unik.map((m) => ({ nama: m.nama_ekskul, id: m.id })), ...EKW_AWAL.filter((n) => !ada.has(_ekwKunci(n))).map((nama) => ({ nama, awal: true }))]; };
// Sebelum menambah ke katalog, baca ulang dulu — supaya dua wali kelas yang menyimpan bersamaan tidak membuat ganda
async function _ekwPastikanDiKatalog(nama) { await _ekwMuatMaster(); if (!EKW.master.some((m) => _ekwKunci(m.nama_ekskul) === _ekwKunci(nama))) { await apiSimpanEkskulMaster({ nama_ekskul: nama }); await _ekwMuatMaster(); } }
async function _ekwMuatMaster() { try { EKW.master = await apiGetEkskulMaster(); } catch (e) { EKW.master = []; } try { EKW.ikon = (await _kvAmbil("ekskul:ikon", {})) || {}; } catch (e) { EKW.ikon = {}; } if (typeof _RWK_MASTER !== "undefined") _RWK_MASTER = EKW.master; }

// ── Banyak santri ──
bukaEkskulMassal = async function (prefix) {
  document.querySelector(".ekw")?.remove();
  const kelasId = qs(prefix + "-kelas")?.value; if (!kelasId) { toast("Pilih kelas dulu", "err"); return; }
  const semester = qs(prefix + "-semester").value, tahun = qs(prefix + "-tahun").value;
  const [siswa] = await Promise.all([apiGetSiswaByKelas(kelasId), _ekwMuatMaster()]);
  EKW.ctx = { mode: "massal", prefix, kelasId, semester, tahun, kelas: (LOOKUP.kelas || []).find((k) => k.id === kelasId)?.nama_kelas || "" };
  EKW.siswa = siswa; EKW.ada = await apiGetEkstrakurikulerKelas(siswa.map((s) => s.id), semester, tahun).catch(() => []);
  EKW.pilih = ""; EKW.predikat = "Baik"; EKW.ketManual = false; EKW.cek = new Set(siswa.map((s) => s.id)); EKW.cari = ""; EKW.predS = {};
  _ekwGambar();
};
// ── Satu santri (dari Rapor Wali Kelas) ──
bukaFormEkstrakurikulerWK = async function (row, siswaId) {
  if (!RAPOR_WK_CACHE) return;
  document.querySelector(".ekw")?.remove();
  _EKSKUL_WK_CTX = { siswaId, semester: RAPOR_WK_CACHE.semester, tahun: RAPOR_WK_CACHE.tahun };
  await _ekwMuatMaster();
  const s = (RAPOR_WK_CACHE.siswaList || []).find((x) => x.id === siswaId);
  EKW.ctx = { mode: "satu", rowId: row?.id || "", siswaId, nama: s?.nama || "", semester: RAPOR_WK_CACHE.semester, tahun: RAPOR_WK_CACHE.tahun, kelas: RAPOR_WK_CACHE.kelasObj?.nama_kelas || "" };
  EKW.pilih = row?.nama_ekstrakurikuler || ""; EKW.ketAwal = row?.keterangan || "";
  EKW.predikat = Object.keys(EKW_PREDIKAT).find((p) => (row?.keterangan || "").startsWith(EKW_PREDIKAT[p].t(EKW.pilih).slice(0, 20))) || "Baik";
  EKW.ketManual = !!row?.keterangan;
  _ekwGambar();
};

function _ekwKetOtomatis() { return EKW.pilih ? EKW_PREDIKAT[EKW.predikat].t(EKW.pilih) : ""; }
function _ekwGambar() {
  const c = EKW.ctx, e = _ekwE, massal = c.mode === "massal";
  const ketLama = qs("ekw-ket")?.value; const ket = EKW.ketManual ? (ketLama ?? EKW.ketAwal ?? "") : _ekwKetOtomatis();
  const kartu = _ekwSemua().map((x) => `<button type="button" class="ekw-kartu ${x.nama === EKW.pilih ? "on" : ""}" onclick="_ekwPilih(this.dataset.n)" data-n="${e(x.nama)}">
      <span class="ekw-ik">${_ekwIkon(x.nama)}</span><b>${e(x.nama)}</b>${x.awal ? `<small>pilihan awal</small>` : ""}</button>`).join("");
  const sudah = (id) => EKW.ada.find((a) => a.siswa_id === id && a.nama_ekstrakurikuler === EKW.pilih);
  const daftar = massal ? EKW.siswa.filter((s) => !EKW.cari || s.nama.toLowerCase().includes(EKW.cari.toLowerCase())) : [];
  const nCek = massal ? EKW.siswa.filter((s) => EKW.cek.has(s.id)).length : 1;
  const html = `<div class="ekw">
    <div class="ekw-hero">${isAdmin() ? `<button type="button" class="ekw-kelola-b" onclick="ekwKelola()">⚙️ Kelola Katalog${_ekwUnik().ganda.length ? ` <b>${_ekwUnik().ganda.length} ganda</b>` : ""}</button>` : ""}<span class="ekw-pil">🏃 Ekstrakurikuler</span><h3>${massal ? "Isi Ekskul untuk Banyak Santri" : e(c.nama)}</h3><p>${e(c.kelas)} · Semester ${e(c.semester)} ${e(c.tahun)}</p></div>
    <div class="ekw-langkah"><span>1</span><b>Pilih Kegiatan</b></div>
    <div class="ekw-grid">${kartu}</div>
    <div class="ekw-tambah"><input id="ekw-baru" class="input" placeholder="Ekskul lain? Ketik namanya, mis. Pramuka" onkeydown="if(event.key==='Enter'){event.preventDefault();_ekwTambah()}"><button class="btn btn-sm btn-accent" onclick="_ekwTambah()">＋ Tambah ke Katalog</button></div>
    <div class="ekw-langkah"><span>2</span><b>Predikat & Keterangan</b></div>
    <div class="ekw-pred">${Object.entries(EKW_PREDIKAT).map(([p, v]) => `<button type="button" class="${p === EKW.predikat ? "on" : ""}" style="--w:${v.w}" onclick="_ekwPredikat('${p}')">${e(p)}</button>`).join("")}</div>
    <textarea id="ekw-ket" class="input ekw-ket" rows="3" placeholder="${EKW.pilih ? "" : "Pilih kegiatan dulu — keterangan terisi otomatis"}" oninput="EKW.ketManual=true">${e(ket)}</textarea>
    <small class="ekw-kecil">Keterangan terisi otomatis sesuai predikat dan boleh diubah. Teks ini yang tercetak di rapor.</small>
    ${massal ? `<div class="ekw-langkah"><span>3</span><b>Santri</b><em>${nCek} dari ${EKW.siswa.length} dipilih</em></div>
    <div class="ekw-alat"><input class="input" placeholder="🔍 Cari nama" value="${e(EKW.cari)}" oninput="EKW.cari=this.value;_ekwGambarSantri()"><button class="btn btn-sm btn-outline" onclick="_ekwSemuaCek(true)">Pilih Semua</button><button class="btn btn-sm btn-outline" onclick="_ekwSemuaCek(false)">Kosongkan</button></div>
    <small class="ekw-kecil">Predikat tiap santri bisa dibedakan: ketuk <b>SB</b> / <b>B</b> / <b>C</b> / <b>PB</b> di kartu santri. Yang tidak diubah ikut predikat di langkah 2. Santri dengan predikat berbeda memakai kalimat otomatis predikatnya.</small>
    <div class="ekw-santri" id="ekw-santri">${_ekwHtmlSantri(daftar, sudah)}</div>` : ""}
    <div class="ekw-kaki">${massal && EKW.pilih && EKW.ada.some((a) => a.nama_ekstrakurikuler === EKW.pilih) ? `<button class="btn btn-outline ekw-hapus-m" onclick="_ekwHapusMassal()">🗑️ Hapus dari Santri Terpilih</button>` : ""}<button class="btn btn-outline" onclick="closeModal()">Batal</button>
      <button class="btn btn-accent ekw-simpan" onclick="_ekwSimpan()" ${EKW.pilih ? "" : "disabled"}>💾 ${massal ? `Simpan untuk ${nCek} Santri` : "Simpan"}</button></div>
  </div>`;
  const lama = document.querySelector(".ekw");
  if (lama) { const wadah = lama.closest(".modal-panel, #modal-panel") || lama.parentElement, gulir = wadah.scrollTop; lama.outerHTML = html; wadah.scrollTop = gulir; }
  else openModal(html, { lebar: true });
}
function _ekwHtmlSantri(daftar, sudah) {
  return daftar.map((s) => { const on = EKW.cek.has(s.id), ad = EKW.pilih && sudah(s.id);
    return `<label class="ekw-s ${on ? "on" : ""}"><input type="checkbox" ${on ? "checked" : ""} onchange="_ekwCek('${s.id}',this.checked)"><span class="ekw-av">${_ekwE(String(s.nama).trim()[0] || "?")}</span><span class="ekw-nm">${_ekwE(s.nama)}</span>${ad ? `<em title="Sudah tercatat ikut — akan diperbarui">✓ sudah</em>` : ""}${on && EKW.pilih ? _ekwPredSantriHtml(s.id) : ""}</label>`; }).join("") || `<div class="ekw-kecil">Tidak ada nama yang cocok.</div>`;
}
function _ekwGambarSantri() {
  const w = qs("ekw-santri"); if (!w) return;
  const sudah = (id) => EKW.ada.find((a) => a.siswa_id === id && a.nama_ekstrakurikuler === EKW.pilih);
  w.innerHTML = _ekwHtmlSantri(EKW.siswa.filter((s) => !EKW.cari || s.nama.toLowerCase().includes(EKW.cari.toLowerCase())), sudah);
  const n = EKW.siswa.filter((s) => EKW.cek.has(s.id)).length;
  const em = document.querySelector(".ekw-langkah em"); if (em) em.textContent = `${n} dari ${EKW.siswa.length} dipilih`;
  const b = document.querySelector(".ekw-simpan"); if (b) b.textContent = `💾 Simpan untuk ${n} Santri`;
}
function _ekwCek(id, v) { v ? EKW.cek.add(id) : EKW.cek.delete(id); _ekwGambarSantri(); }
function _ekwSemuaCek(v) { EKW.siswa.filter((s) => !EKW.cari || s.nama.toLowerCase().includes(EKW.cari.toLowerCase())).forEach((s) => (v ? EKW.cek.add(s.id) : EKW.cek.delete(s.id))); _ekwGambarSantri(); }
function _ekwPilih(n) { EKW.pilih = n; if (!EKW.ketManual) EKW.ketAwal = ""; _ekwBacaPredLama(); _ekwGambar(); }
// Predikat per santri (massal): kosong = ikut predikat umum di langkah 2
const _EKW_SINGKAT = { "Sangat Baik": "SB", "Baik": "B", "Cukup": "C", "Perlu Bimbingan": "PB" };
function _ekwPredSantri(id) { return (EKW.predS || {})[id] || EKW.predikat; }
function _ekwPredSantriHtml(id) {
  const p = _ekwPredSantri(id), khusus = !!(EKW.predS || {})[id] && EKW.predS[id] !== EKW.predikat;
  return `<span class="ekw-sp ${khusus ? "khusus" : ""}">${Object.entries(EKW_PREDIKAT).map(([k, v]) => `<button type="button" title="${k}" class="${k === p ? "on" : ""}" style="--w:${v.w}" onclick="event.preventDefault();event.stopPropagation();_ekwSetPredS('${id}','${k}')">${_EKW_SINGKAT[k]}</button>`).join("")}</span>`;
}
function _ekwSetPredS(id, p) { EKW.predS = EKW.predS || {}; if (p === EKW.predikat) delete EKW.predS[id]; else EKW.predS[id] = p; _ekwGambarSantri(); }
function _ekwBacaPredLama() {
  EKW.predS = {}; if (!EKW.pilih || EKW.ctx?.mode !== "massal") return;
  EKW.ada.filter((a) => a.nama_ekstrakurikuler === EKW.pilih).forEach((a) => { const p = Object.keys(EKW_PREDIKAT).find((k) => (a.keterangan || "") === EKW_PREDIKAT[k].t(EKW.pilih)); if (p && p !== EKW.predikat) EKW.predS[a.siswa_id] = p; });
}
// Hapus satu ekskul dari santri yang dicentang (yang sudah tercatat saja)
async function _ekwHapusMassal() {
  const c = EKW.ctx, nama = EKW.pilih; if (!nama) return;
  const kena = EKW.ada.filter((a) => a.nama_ekstrakurikuler === nama && EKW.cek.has(a.siswa_id));
  if (!kena.length) { toast("Belum ada santri terpilih yang tercatat ikut " + nama, "err"); return; }
  if (!(await konfirmasiTema(`Hapus ekskul <b>${_ekwE(nama)}</b> dari <b>${kena.length} santri</b> yang dicentang?

Ekskul lain milik santri tidak ikut terhapus. Nama ekskul tetap ada di katalog.`, { ikon: "🗑️", judul: "Hapus Ekskul dari Santri", teksYa: "Hapus" }))) return;
  try {
    setGlobalLoading?.(true, "Menghapus…");
    for (const a of kena) await apiHapusEkstrakurikuler(a.id);
    EKW.ada = EKW.ada.filter((a) => !kena.includes(a));
    toast(`🗑️ ${nama} dihapus dari ${kena.length} santri`, "ok"); _ekwGambar();
    if (c.prefix === "rw") renderRaporWaliKelas(); else if (typeof onGantiKelasRapor === "function") onGantiKelasRapor(c.prefix);
  } catch (e) { toast("Gagal menghapus: " + e.message, "err"); }
  finally { setGlobalLoading?.(false); }
}
function _ekwPredikat(p) { EKW.predikat = p; EKW.ketManual = false; if (EKW.predS) Object.keys(EKW.predS).forEach((k) => { if (EKW.predS[k] === p) delete EKW.predS[k]; }); _ekwGambar(); }
async function _ekwTambah() {
  const n = (qs("ekw-baru")?.value || "").trim().replace(/\s+/g, " ");
  if (n.length < 3) { toast("Tulis nama ekskulnya dulu", "err"); return; }
  await _ekwMuatMaster();
  const sama = EKW.master.find((m) => _ekwKunci(m.nama_ekskul) === _ekwKunci(n)); if (sama) { EKW.pilih = sama.nama_ekskul; _ekwGambar(); return; }
  try { await apiSimpanEkskulMaster({ nama_ekskul: n }); await _ekwMuatMaster(); EKW.pilih = n; toast(`${_ekwIkon(n)} ${n} tersimpan di katalog ekskul`, "ok"); _ekwGambar(); }
  catch (e) { toast("Gagal menambah: " + e.message, "err"); }
}
async function _ekwHapusMaster(id) {
  const m = EKW.master.find((x) => x.id === id); if (!m) return;
  if (!(await konfirmasiTema(`Hapus <b>${_ekwE(m.nama_ekskul)}</b> dari katalog?\n\nEkskul yang sudah tercatat di rapor santri tidak ikut terhapus.`, { ikon: "🗑️", judul: "Hapus dari katalog", teksYa: "Hapus" }))) { _ekwGambar(); return; }
  try { await apiHapusEkskulMaster(id); await _ekwMuatMaster(); if (EKW.pilih === m.nama_ekskul) EKW.pilih = ""; _ekwGambar(); }
  catch (e) { toast("Gagal: " + e.message, "err"); _ekwGambar(); }
}
async function _ekwSimpan() {
  const c = EKW.ctx, nama = EKW.pilih, ket = (qs("ekw-ket")?.value || "").trim() || null;
  if (!nama) { toast("Pilih kegiatan dulu", "err"); return; }
  const tombol = document.querySelector(".ekw-simpan"); if (tombol) { tombol.disabled = true; tombol.textContent = "Menyimpan…"; }
  try {
    try { await _ekwPastikanDiKatalog(nama); } catch (e) {}
    if (c.mode === "satu") {
      await apiSimpanEkstrakurikuler({ id: c.rowId || undefined, siswa_id: c.siswaId, semester: c.semester, tahun_ajaran: c.tahun, nama_ekstrakurikuler: nama, keterangan: ket });
      closeModal(); toast(`${_ekwIkon(nama)} Ekskul tersimpan`, "ok"); renderRaporWaliKelas(); return;
    }
    const ids = EKW.siswa.filter((s) => EKW.cek.has(s.id)).map((s) => s.id);
    if (!ids.length) { toast("Pilih minimal satu santri", "err"); if (tombol) { tombol.disabled = false; tombol.textContent = "💾 Simpan"; } return; }
    let n = 0;
    for (const id of ids) {
      const lama = EKW.ada.find((a) => a.siswa_id === id && a.nama_ekstrakurikuler === nama);
      const pk = (EKW.predS || {})[id], ketS = pk && pk !== EKW.predikat ? EKW_PREDIKAT[pk].t(nama) : ket;
      await apiSimpanEkstrakurikuler({ id: lama?.id || undefined, siswa_id: id, semester: c.semester, tahun_ajaran: c.tahun, nama_ekstrakurikuler: nama, keterangan: ketS }); n++;
    }
    closeModal(); toast(`${_ekwIkon(nama)} ${nama} diisikan ke ${n} santri`, "ok");
    if (c.prefix === "rw") renderRaporWaliKelas(); else if (typeof onGantiKelasRapor === "function") onGantiKelasRapor(c.prefix);
  } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); if (tombol) { tombol.disabled = false; tombol.textContent = "💾 Simpan"; } }
}

// ── KELOLA KATALOG EKSKUL (khusus admin): ganti ikon, ganti nama, tambah, hapus, rapikan ganda ──
const EKK_IKON = ["⚡", "🌱", "🎨", "✒️", "🖥️", "💻", "⌨️", "🤖", "⛺", "🏹", "🥋", "🐎", "🏊", "⚽", "🏀", "🏸", "🏃", "🚴", "🧗", "🍳", "🧵", "🧶", "🛠️", "🔧", "🪚", "🧑‍🌾", "🐟", "🐐", "🔬", "🧪", "📐", "🧮", "💡", "📷", "🎬", "📖", "📚", "✍️", "🎤", "🗣️", "🕌", "🌍", "🎯", "♟️", "🏅"];
async function ekwKelola() {
  if (!isAdmin()) { toast("Hanya admin yang bisa mengelola katalog", "err"); return; }
  await _ekwMuatMaster(); EKW.kelolaIkon = ""; _ekkGambar();
}
function _ekkGambar() {
  const e = _ekwE, { unik, ganda } = _ekwUnik();
  const baris = unik.map((m) => { const k = _ekwKunci(m.nama_ekskul), sendiri = !!(EKW.ikon || {})[k];
    return `<div class="ekk-baris"><button type="button" class="ekk-ik" title="Ganti ikon" onclick="EKW.kelolaIkon=EKW.kelolaIkon==='${m.id}'?'':'${m.id}';_ekkGambar()">${_ekwIkon(m.nama_ekskul)}</button>
      <input class="input" id="ekk-n-${m.id}" value="${e(m.nama_ekskul)}" onkeydown="if(event.key==='Enter')_ekkSimpan('${m.id}')">
      <button type="button" class="btn btn-sm btn-accent" onclick="_ekkSimpan('${m.id}')">💾 Simpan</button>
      <button type="button" class="btn btn-sm btn-outline ekk-hapus" title="Hapus dari katalog" onclick="_ekkHapus('${m.id}')">🗑️</button></div>
      ${EKW.kelolaIkon === m.id ? `<div class="ekk-pilih-ikon">${EKK_IKON.map((i) => `<button type="button" onclick="_ekkIkon('${k.replace(/'/g, "\\'")}','${i}')">${i}</button>`).join("")}${sendiri ? `<button type="button" class="ekk-oto" onclick="_ekkIkon('${k.replace(/'/g, "\\'")}',null)">↺ Otomatis</button>` : ""}</div>` : ""}`; }).join("");
  const html = `<div class="ekw ekk">
    <div class="ekw-hero"><button type="button" class="ekw-kelola-b" onclick="_ekkKembali()">‹ Kembali</button><span class="ekw-pil">⚙️ Khusus Admin</span><h3>Kelola Katalog Ekskul</h3><p>Ketuk ikon untuk menggantinya. Ubah nama lalu Simpan. Katalog ini dipakai semua wali kelas.</p></div>
    ${ganda.length ? `<div class="ekk-ganda"><div><b>⚠️ Ada ${ganda.length} ekskul ganda</b><small>Terjadi karena beberapa wali kelas menyimpan pilihan awal yang sama di waktu bersamaan. Yang ganda sudah disembunyikan dari pilihan; tombol ini menghapusnya dari katalog. Ekskul yang sudah tercatat di rapor santri tidak berubah.</small></div><button type="button" class="btn btn-sm btn-accent" onclick="_ekkRapikan()">🧹 Rapikan Ganda</button></div>` : ""}
    <label class="ekk-ikut"><input type="checkbox" id="ekk-ikut" checked> Saat ganti nama, ganti juga nama &amp; keterangan di rapor santri yang sudah tercatat</label>
    <div class="ekk-daftar">${baris || '<div class="ekw-kecil">Katalog masih kosong.</div>'}</div>
    <div class="ekw-tambah"><input id="ekk-baru" class="input" placeholder="Nama ekskul baru, mis. Pramuka" onkeydown="if(event.key==='Enter'){event.preventDefault();_ekkTambah()}"><button class="btn btn-sm btn-accent" onclick="_ekkTambah()">＋ Tambah</button></div>
  </div>`;
  const lama = document.querySelector(".ekw");
  if (lama) { const w = lama.closest("#modal-panel") || lama.parentElement, g = w.scrollTop; lama.outerHTML = html; w.scrollTop = g; } else openModal(html, { lebar: true });
}
function _ekkKembali() { if (EKW.ctx) _ekwGambar(); else closeModal(); }
async function _ekkIkon(kunci, ikon) {
  try { await _kvGabung("ekskul:ikon", { [kunci]: ikon }); EKW.ikon = { ...(EKW.ikon || {}) }; if (ikon) EKW.ikon[kunci] = ikon; else delete EKW.ikon[kunci]; EKW.kelolaIkon = ""; _ekkGambar(); toast("Ikon tersimpan", "ok"); }
  catch (e) { toast("Gagal menyimpan ikon: " + (e.message || e), "err"); }
}
async function _ekkSimpan(id) {
  const m = EKW.master.find((x) => x.id === id); if (!m) return;
  const baru = (qs("ekk-n-" + id)?.value || "").trim().replace(/\s+/g, " ");
  if (baru.length < 3) { toast("Nama terlalu pendek", "err"); return; }
  if (baru === m.nama_ekskul) { toast("Nama tidak berubah", "ok"); return; }
  if (EKW.master.some((x) => x.id !== id && _ekwKunci(x.nama_ekskul) === _ekwKunci(baru))) { toast("Nama itu sudah ada di katalog", "err"); return; }
  const lama = m.nama_ekskul, ikut = qs("ekk-ikut")?.checked;
  try {
    const { error } = await supa.from("ekskul_master").update({ nama_ekskul: baru }).eq("id", id); if (error) throw error;
    await supa.from("ekskul_kelas").update({ nama_ekskul: baru }).eq("ekskul_master_id", id).then(() => {}, () => {});
    let n = 0;
    if (ikut) {
      const rows = (await supa.from("rapor_ekstrakurikuler").select("id,keterangan").eq("nama_ekstrakurikuler", lama)).data || [];
      for (let i = 0; i < rows.length; i += 10) await Promise.all(rows.slice(i, i + 10).map((r) => supa.from("rapor_ekstrakurikuler").update({ nama_ekstrakurikuler: baru, keterangan: r.keterangan ? r.keterangan.split(lama).join(baru) : r.keterangan }).eq("id", r.id)));
      n = rows.length;
    }
    const kl = _ekwKunci(lama), ik = (EKW.ikon || {})[kl]; if (ik) await _kvGabung("ekskul:ikon", { [kl]: null, [_ekwKunci(baru)]: ik }).catch(() => {});
    if (EKW.pilih === lama) EKW.pilih = baru;
    await _ekwMuatMaster(); _ekkGambar(); toast(`Nama diganti${n ? `, ${n} catatan rapor ikut diperbarui` : ""}`, "ok");
  } catch (e) { toast("Gagal mengganti nama: " + (e.message || e), "err"); }
}
async function _ekkHapus(id) {
  const m = EKW.master.find((x) => x.id === id); if (!m) return;
  if (!(await konfirmasiTema(`Hapus <b>${_ekwE(m.nama_ekskul)}</b> dari katalog?\n\nEkskul yang sudah tercatat di rapor santri tidak ikut terhapus.`, { ikon: "🗑️", judul: "Hapus dari Katalog", teksYa: "Hapus" }))) { _ekkGambar(); return; }
  try { await apiHapusEkskulMaster(id); await _ekwMuatMaster(); if (EKW.pilih === m.nama_ekskul) EKW.pilih = ""; _ekkGambar(); toast("Dihapus dari katalog", "ok"); }
  catch (e) { toast("Gagal: " + (e.message || e), "err"); _ekkGambar(); }
}
async function _ekkRapikan() {
  const { ganda } = _ekwUnik(); if (!ganda.length) return;
  if (!(await konfirmasiTema(`Hapus ${ganda.length} ekskul ganda dari katalog?\n\nYang tersisa satu untuk tiap nama. Rapor santri tidak berubah.`, { ikon: "🧹", judul: "Rapikan Ganda", teksYa: "Rapikan" }))) { _ekkGambar(); return; }
  let ok = 0;
  for (const g of ganda) {
    try { await supa.from("ekskul_kelas").update({ ekskul_master_id: g.ke }).eq("ekskul_master_id", g.id).then(() => {}, () => {}); await apiHapusEkskulMaster(g.id); ok++; } catch (e) { console.warn(e); }
  }
  await _ekwMuatMaster(); _ekkGambar(); toast(`${ok} ekskul ganda dirapikan${ok < ganda.length ? `, ${ganda.length - ok} gagal` : ""}`, ok ? "ok" : "err");
}
async function _ekkTambah() {
  const n = (qs("ekk-baru")?.value || "").trim().replace(/\s+/g, " ");
  if (n.length < 3) { toast("Tulis nama ekskulnya dulu", "err"); return; }
  try { await _ekwPastikanDiKatalog(n); _ekkGambar(); toast(`${_ekwIkon(n)} ${n} ada di katalog`, "ok"); } catch (e) { toast("Gagal menambah: " + (e.message || e), "err"); }
}

(function () {
  const css = `.ekw-hero{border-radius:18px;padding:16px 18px;margin:-4px 0 14px;color:#fff;background:radial-gradient(120% 140% at 0% 0%,#a78bfa 0%,#7c3aed 45%,#4c1d95 100%);box-shadow:0 10px 30px rgba(124,58,237,.25)}
  .ekw-hero h3{margin:6px 0 2px;color:#fff;font-size:19px}.ekw-hero p{margin:0;font-size:12px;opacity:.85}.ekw-pil{display:inline-block;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:2px 10px;font-size:11px;font-weight:700}
  .ekw-langkah{display:flex;align-items:center;gap:8px;margin:12px 0 8px;font-size:13.5px}.ekw-langkah span{width:22px;height:22px;border-radius:50%;background:#7c3aed;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:800}.ekw-langkah em{margin-left:auto;font-style:normal;font-size:11.5px;color:var(--text-secondary)}
  .ekw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
  .ekw-kartu{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:12px 8px;border-radius:16px;border:1.5px solid var(--border-soft,#e2e8f0);background:var(--card-bg,#fff);color:inherit;cursor:pointer;transition:.15s;text-align:center}
  .ekw-kartu:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(15,23,42,.08)}.ekw-kartu.on{border-color:#7c3aed;background:#f5f3ff;box-shadow:0 0 0 3px rgba(124,58,237,.18)}
  .ekw-ik{font-size:26px;line-height:1}.ekw-kartu b{font-size:12.5px;line-height:1.25}.ekw-kartu small{font-size:10px;color:var(--text-secondary)}
  .ekw-s{flex-wrap:wrap}.ekw-sp{display:flex;gap:3px;flex-basis:100%;margin:4px 0 0 30px}.ekw-sp button{border:1px solid var(--w);background:transparent;color:var(--w);border-radius:999px;font:inherit;font-size:10.5px;font-weight:800;padding:1px 8px;cursor:pointer;opacity:.55}.ekw-sp button.on{background:var(--w);color:#fff;opacity:1}.ekw-sp.khusus{outline:2px dashed #f59e0b;outline-offset:2px;border-radius:999px}
  .ekw-hapus-m{color:#dc2626!important;border-color:#fecaca!important;margin-right:auto}
  .ekw-hapus{position:absolute;top:4px;right:8px;font-style:normal;color:#94a3b8;font-size:15px;opacity:0;transition:.15s}.ekw-kartu:hover .ekw-hapus{opacity:1}.ekw-hapus:hover{color:#dc2626}
  .ekw-tambah{display:flex;gap:6px;margin-top:8px}.ekw-tambah input{flex:1}
  .ekw-pred{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.ekw-pred button{border:1.5px solid color-mix(in srgb,var(--w) 40%,transparent);background:transparent;color:var(--w);border-radius:999px;padding:6px 14px;font-weight:800;font-size:12.5px;cursor:pointer}
  .ekw-pred button.on{background:var(--w);color:#fff;box-shadow:0 4px 12px color-mix(in srgb,var(--w) 35%,transparent)}
  .ekw-ket{font-size:13px;line-height:1.5}.ekw-kecil{display:block;color:var(--text-secondary);font-size:11px;margin-top:4px}
  .ekw-alat{display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap}.ekw-alat input{flex:1;min-width:160px}
  .ekw-santri{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;max-height:300px;overflow:auto;padding:2px}
  .ekw-s{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:12px;border:1px solid var(--border-soft,#e2e8f0);cursor:pointer;background:var(--card-bg,#fff);font-size:12.5px}
  .ekw-s.on{border-color:#a78bfa;background:#f5f3ff}.ekw-s input{accent-color:#7c3aed}.ekw-av{width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#a78bfa,#7c3aed);color:#fff;display:grid;place-items:center;font-weight:800;font-size:12px;flex:none}
  .ekw-nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ekw-s em{font-style:normal;font-size:10.5px;color:#059669;font-weight:700}
  .ekw-kaki{display:flex;gap:8px;justify-content:flex-end;position:sticky;bottom:0;background:var(--surface,#fff);padding-top:12px;margin-top:12px}.ekw-kaki .btn-accent{min-width:200px}
  .ekw-hero{position:relative}.ekw-kelola-b{position:absolute;right:52px;top:12px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.16);color:#fff;border-radius:999px;padding:5px 12px;font-weight:800;font-size:11.5px;cursor:pointer}.ekw-kelola-b b{background:#FDE047;color:#713F12;border-radius:999px;padding:1px 7px;margin-left:4px}.ekk .ekw-kelola-b{left:14px;right:auto;top:12px}.ekk .ekw-hero{padding-top:44px}
  .ekk-ganda{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#FEF9C3;border:1px solid #FDE047;color:#713F12;border-radius:14px;padding:10px 12px;margin-bottom:10px}.ekk-ganda small{display:block;font-size:11.5px;margin-top:2px;max-width:520px}
  .ekk-ikut{display:flex;gap:8px;align-items:center;font-size:12px;color:var(--text-secondary);margin:4px 0 10px}.ekk-ikut input{accent-color:#7c3aed}
  .ekk-daftar{display:grid;gap:6px}.ekk-baris{display:flex;gap:6px;align-items:center}.ekk-baris input{flex:1;min-width:0}.ekk-ik{width:42px;height:42px;flex:none;border-radius:12px;border:1.5px solid #DDD6FE;background:#F5F3FF;font-size:22px;cursor:pointer}
  .ekk-pilih-ikon{display:flex;flex-wrap:wrap;gap:4px;padding:8px;background:#F5F3FF;border-radius:12px;margin:0 0 4px 48px}.ekk-pilih-ikon button{width:36px;height:36px;border-radius:10px;border:0;background:#fff;font-size:19px;cursor:pointer}.ekk-pilih-ikon button:hover{background:#EDE9FE}.ekk-pilih-ikon .ekk-oto{width:auto;padding:0 10px;font-size:12px;font-weight:700;color:#5B21B6}
  @media (max-width:600px){.ekk-baris{flex-wrap:wrap}.ekk-baris input{flex-basis:calc(100% - 50px)}.ekk-pilih-ikon{margin-left:0}.ekw-kelola-b{position:static;margin-bottom:6px}.ekk .ekw-hero{padding-top:16px}.ekw-grid{grid-template-columns:repeat(2,1fr)}.ekw-santri{grid-template-columns:1fr}.ekw-kaki .btn{flex:1}.ekw-kaki .btn-accent{min-width:0}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
