// ============================================================
//  PANTAU MENGAWAS — Kepala Sekolah / Admin / TU melihat pengawas yang BELUM mengawas (dari absen mengawas)
//  • Alpha        : sesi sudah selesai, tidak ada absen masuk (dan tidak ada izin/sakit yang disetujui)
//  • Tidak Lengkap: sudah absen masuk tapi jurnal / absen pulang belum
//  • Digantikan   : tetap Alpha, tapi dicatat siapa yang menggantikan (admin atau guru lain)
//  Data pengganti: kuliah_pengaturan "ujian:ganti:<idJadwal>" → { "<tgl|sesi|kelas>|<guruId>": { pengganti, ket, oleh, at } }
//  (digabung lewat _kvGabung, tidak menimpa). Pengganti yang GURU dicatat hadir lengkap (ujian:hadir + jurnal otomatis)
//  sehingga mendapat insentif mengawas; guru yang digantikan tetap Alpha.
// ============================================================
const PMW = { ganti: {}, filter: "alpha", id: "" };
const _pmwKv = (id) => "ujian:ganti:" + id;

async function pmwBuka(id) {
  const j = JU.daftar.find((x) => x.id === id); if (!j) return;
  PMW.id = id;
  openModal(`<h3>🚨 Pengawas Belum Mengawas</h3><div style="padding:20px;text-align:center;color:var(--text-secondary)">⏳ Memeriksa absen mengawas…</div>`, { lebar: true });
  try {
    await Promise.all([_juMuatHadir([id]), typeof _jmMuat === "function" ? _jmMuat([id]) : null, typeof izmMuat === "function" ? izmMuat([id]) : null,
      _kvAmbil(_pmwKv(id), {}).then((v) => { PMW.ganti[id] = v || {}; })]);
    _pmwGambar();
  } catch (e) { toast("Gagal memuat: " + (e.message || e), "err"); closeModal(); }
}
// Satu baris per guru per sesi (mengawas gabungan beberapa kelas = satu baris)
function _pmwBaris(j) {
  const hariIni = tanggalISO(), jam = _juMenit(_juJamWita()), hadir = JU._hadir?.[j.id] || {}, grup = {};
  Object.entries(j.slot || {}).forEach(([k, s]) => {
    const [t, sid, kelasId] = k.split("|"); if (!j.hari.includes(t) || t > hariIni || !_juLabelSlot(s)) return;
    const sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid)); if (!sesi) return;
    if (t === hariIni && jam <= _juMenit(sesi.selesai)) return; // sesi belum selesai
    (s.p || []).forEach((g) => { const gk = `${t}|${sid}|${g}`; (grup[gk] = grup[gk] || { t, sid, g, sesi, ke: j.sesi.findIndex((x) => x.id === sid) + 1, kunci: [], kelas: [] }); grup[gk].kunci.push(k); grup[gk].kelas.push(kelasId); });
  });
  return Object.values(grup).map((b) => {
    const k0 = b.kunci[0], h = b.kunci.map((k) => hadir[`${k}|${b.g}`]).find(Boolean);
    const lengkap = b.kunci.some((k) => (typeof _jmLengkap === "function" ? _jmLengkap(j.id, k, b.g) : !!hadir[`${k}|${b.g}`]));
    const izin = typeof izmData === "function" ? b.kunci.map((k) => izmData(j.id, k, b.g)).find((a) => a && a.status === "disetujui" && (a.jenis === "izin" || a.jenis === "sakit")) : null;
    const ganti = b.kunci.map((k) => PMW.ganti[j.id]?.[`${k}|${b.g}`]).find(Boolean) || null;
    const st = lengkap ? "hadir" : izin ? "izin" : h && h.t ? "kurang" : "alpha";
    return { ...b, k0, st, izin, ganti };
  }).filter((b) => b.st !== "hadir").sort((a, b) => b.t.localeCompare(a.t) || a.ke - b.ke || _juNamaGuru(a.g).localeCompare(_juNamaGuru(b.g), "id"));
}
function _pmwGambar() {
  const j = JU.daftar.find((x) => x.id === PMW.id); if (!j) return;
  const semua = _pmwBaris(j), e = _juEsc;
  const n = { alpha: semua.filter((b) => b.st === "alpha").length, kurang: semua.filter((b) => b.st === "kurang").length, izin: semua.filter((b) => b.st === "izin").length, ganti: semua.filter((b) => b.ganti).length };
  const L = semua.filter((b) => PMW.filter === "semua" || (PMW.filter === "ganti" ? b.ganti : b.st === PMW.filter));
  const tab = (k, t) => `<button class="btn btn-sm ${PMW.filter === k ? "btn-accent" : "btn-ghost"}" onclick="PMW.filter='${k}';_pmwGambar()">${t}</button>`;
  const lencana = (b) => b.st === "alpha" ? `<span class="badge badge-red">✕ Alpha</span>` : b.st === "kurang" ? `<span class="badge badge-gray">Belum Jurnal / Pulang</span>` : `<span class="badge badge-yellow">${b.izin.jenis === "sakit" ? "🤒 Sakit" : "🙋 Izin"}</span>`;
  const rekap = {}; semua.filter((b) => b.st === "alpha").forEach((b) => { rekap[b.g] = (rekap[b.g] || 0) + 1; });
  const rekapHtml = Object.entries(rekap).sort((a, b) => b[1] - a[1]).map(([g, x]) => `<span class="badge badge-red" style="margin:2px">${e(_juNamaGuru(g))}: ${x}×</span>`).join("");
  openModal(`<h3>🚨 Pengawas Belum Mengawas</h3>
    <div style="font-size:11.5px;color:var(--text-secondary);margin:-8px 0 10px">${e(j.judul)} · dihitung dari absen mengawas, hanya sesi yang sudah selesai. Alpha yang sudah digantikan tetap tercatat Alpha, dengan keterangan siapa penggantinya.</div>
    ${rekapHtml ? `<div style="margin-bottom:8px"><b style="font-size:12px">Jumlah Alpha per Guru:</b><br>${rekapHtml}</div>` : ""}
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${tab("alpha", `✕ Alpha (${n.alpha})`)}${tab("kurang", `⏳ Tidak Lengkap (${n.kurang})`)}${tab("izin", `🙋 Izin / Sakit (${n.izin})`)}${tab("ganti", `🔄 Digantikan (${n.ganti})`)}${tab("semua", "Semua")}</div>
    <div style="max-height:52vh;overflow:auto"><table class="simple-table" style="width:100%;font-size:12px"><thead><tr><th>Hari · Sesi</th><th>Pengawas</th><th>Kelas</th><th>Status</th><th>Pengganti</th></tr></thead><tbody>
    ${L.map((b) => `<tr><td>${e(_juHariPendek(b.t))} · Sesi ${b.ke}<br><small>${e(b.sesi.mulai)}–${e(b.sesi.selesai)}</small></td><td><b>${e(_juNamaGuru(b.g))}</b></td><td>${b.kelas.map((k) => e(_juAngkaKelas(k))).join(", ")}</td><td>${lencana(b)}</td>
      <td>${b.ganti ? `🔄 <b>${e(b.ganti.pengganti ? _juNamaGuru(b.ganti.pengganti) : b.ganti.nama || "Admin")}</b>${b.ganti.ket ? `<br><small>${e(b.ganti.ket)}</small>` : ""}<br><a href="#" onclick="pmwFormGanti('${b.k0}','${b.g}');return false">Ubah</a>` : b.st === "kurang" ? "-" : `<button class="btn btn-sm btn-outline" onclick="pmwFormGanti('${b.k0}','${b.g}')">🔄 Digantikan</button>`}</td></tr>`).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary)">Tidak ada. ✓</td></tr>`}
    </tbody></table></div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${typeof isAdmin === "function" && isAdmin() ? `<button class="btn btn-outline" style="flex:1" onclick="amCatatManual('${j.id}')">✍️ Catat Manual (Lupa Absen)</button>` : ""}<button class="btn btn-outline" style="flex:1" onclick="pmwSalinWa()">📋 Salin Untuk WhatsApp</button></div>`, { lebar: true });
}
function pmwFormGanti(kunci, guruId) {
  const j = JU.daftar.find((x) => x.id === PMW.id), x = PMW.ganti[PMW.id]?.[`${kunci}|${guruId}`] || {};
  const guru = (LOOKUP.guruAll || []).filter((g) => g.id !== guruId && g.aktif !== false).sort((a, b) => String(a.nama).localeCompare(String(b.nama), "id"));
  const [t, sid] = kunci.split("|"), ke = j.sesi.findIndex((s) => s.id === sid) + 1;
  openModal(`<h3>🔄 Catat Pengganti</h3>
    <div style="font-size:12px;color:var(--text-secondary);margin:-6px 0 10px"><b>${_juEsc(_juNamaGuru(guruId))}</b> · ${_juEsc(_juHariPendek(t))} · Sesi ${ke}. Status guru ini tetap <b>Alpha</b>. Pengganti dari daftar guru otomatis dicatat hadir dan <b>mendapat insentif mengawas</b> sesi ini.</div>
    <div class="field"><label class="form-label">Digantikan Oleh</label><select id="pmw-oleh" class="input"><option value="">Admin / Petugas (isi nama di bawah)</option>${guru.map((g) => `<option value="${g.id}" ${x.pengganti === g.id ? "selected" : ""}>${_juEsc(g.nama)}</option>`).join("")}</select></div>
    <div class="field"><label class="form-label">Nama Admin / Petugas (jika bukan guru di daftar)</label><input id="pmw-nama" class="input" autocomplete="off" value="${_juEsc(x.nama || (x.pengganti ? "" : STATE.guruNama || ""))}"></div>
    <div class="field"><label class="form-label">Keterangan</label><input id="pmw-ket" class="input" autocomplete="off" value="${_juEsc(x.ket || "")}" placeholder="mis. tidak datang tanpa kabar"></div>
    <div style="display:flex;gap:8px;margin-top:12px">${x.at ? `<button class="btn btn-ghost" onclick="pmwSimpanGanti('${kunci}','${guruId}',true)">🗑️ Hapus</button>` : ""}<button class="btn btn-outline" onclick="_pmwGambar()">Kembali</button><button class="btn btn-accent" style="flex:1" onclick="pmwSimpanGanti('${kunci}','${guruId}')">💾 Simpan</button></div>`);
}
async function pmwSimpanGanti(kunci, guruId, hapus) {
  const row = hapus ? null : { pengganti: qs("pmw-oleh").value, nama: qs("pmw-oleh").value ? "" : qs("pmw-nama").value.trim() || "Admin", ket: qs("pmw-ket").value.trim() };
  try { setGlobalLoading(true, "Menyimpan pengganti…"); await pmwCatatGanti(PMW.id, kunci, guruId, row);
    toast(hapus ? "Catatan pengganti dihapus" : row.pengganti ? "Pengganti dicatat · ikut dihitung insentif mengawas" : "Pengganti dicatat", "ok"); _pmwGambar(); }
  catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}
// Inti catat pengganti (dipakai di jendela Belum Mengawas & 🛠️ Perbaiki di Riwayat Absen).
// row = { pengganti: guruId|"", nama, ket } atau null (hapus). Pengganti GURU dicatat hadir lengkap
// (absen masuk-pulang + jurnal otomatis) → dapat insentif mengawas; guru yang digantikan tetap Alpha.
async function pmwCatatGanti(jadwalId, kunci, guruId, row) {
  const key = `${kunci}|${guruId}`, j = JU.daftar.find((x) => x.id === jadwalId); if (!j) throw new Error("Jadwal ujian tidak ditemukan");
  if (!PMW.ganti[jadwalId]) PMW.ganti[jadwalId] = (await _kvAmbil(_pmwKv(jadwalId), {}).catch(() => ({}))) || {};
  const lama = PMW.ganti[jadwalId][key] || null;
  if (row) row = { ...row, oleh: STATE.guruNama || "", at: new Date().toISOString() };
  const [t, sid] = kunci.split("|");
  // semua kelas di sesi itu yang diawasi guru ini (mengawas gabungan) ikut digantikan
  const semuaK = Object.keys(j.slot || {}).filter((k) => k.startsWith(`${t}|${sid}|`) && (j.slot[k].p || []).includes(guruId)); if (!semuaK.includes(kunci)) semuaK.push(kunci);
  PMW.ganti[jadwalId] = await _kvGabung(_pmwKv(jadwalId), { [key]: row });
  const hadir = await _kvAmbil("ujian:hadir:" + jadwalId, {}), patch = {};
  if (lama && lama.pengganti && (!row || row.pengganti !== lama.pengganti))
    semuaK.forEach((k) => { const h = hadir[`${k}|${lama.pengganti}`]; if (h && h.gantiDari === guruId) patch[`${k}|${lama.pengganti}`] = null; });
  if (row && row.pengganti) {
    const sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid));
    const mulai = new Date(`${t}T${sesi.mulai}:00+08:00`).toISOString(), selesai = new Date(`${t}T${sesi.selesai}:00+08:00`).toISOString();
    semuaK.forEach((k) => { const kk = `${k}|${row.pengganti}`; if (!hadir[kk]) patch[kk] = { t: mulai, pulang: selesai, oleh: "Pengganti: " + (STATE.guruNama || ""), manual: "Pengganti " + _juNamaGuru(guruId), gantiDari: guruId, bersyarat: true, manualAt: new Date().toISOString() }; });
  }
  if (Object.keys(patch).length) (JU._hadir = JU._hadir || {})[jadwalId] = await _kvGabung("ujian:hadir:" + jadwalId, patch);
  if (row && row.pengganti && typeof amJurnalOtomatis === "function") for (const k of semuaK) await amJurnalOtomatis(jadwalId, k, row.pengganti);
  return PMW.ganti[jadwalId];
}
function pmwSalinWa() {
  const j = JU.daftar.find((x) => x.id === PMW.id), L = _pmwBaris(j).filter((b) => b.st === "alpha");
  const teks = [`*Pengawas Belum Mengawas - ${j.judul}*`, "", ...L.map((b, i) => `${i + 1}. ${_juNamaGelar(b.g)} - ${_juHariPendek(b.t)}, sesi ${b.ke}, kelas ${b.kelas.map(_juAngkaKelas).join("+")}${b.ganti ? ` (digantikan ${b.ganti.pengganti ? _juNamaGelar(b.ganti.pengganti) : b.ganti.nama || "Admin"})` : ""}`)].join("\n");
  const t = typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks;
  navigator.clipboard.writeText(L.length ? t : `*${j.judul}*\nSemua pengawas sudah mengawas.`).then(() => toast("Tersalin, tinggal tempel di WhatsApp", "ok"), () => toast("Gagal menyalin", "err"));
}
// Tombol di jendela Kehadiran Pengawas
(function () {
  const pasang = () => {
    if (typeof window.juRekapHadir !== "function" || window.juRekapHadir._pmw) return;
    const asli = window.juRekapHadir;
    window.juRekapHadir = async function (id) {
      const r = await asli.apply(this, arguments);
      const h = document.querySelector("#modal-panel h3");
      if (h && /Kehadiran Pengawas/.test(h.textContent)) h.insertAdjacentHTML("afterend", `<button class="btn btn-sm btn-danger" style="margin:0 6px 10px 0;background:#B91C1C;color:#fff" onclick="pmwBuka('${id}')">🚨 Lihat yang Belum Mengawas</button>`);
      return r;
    };
    window.juRekapHadir._pmw = true;
  };
  setTimeout(pasang, 1200); setTimeout(pasang, 3000);
})();
