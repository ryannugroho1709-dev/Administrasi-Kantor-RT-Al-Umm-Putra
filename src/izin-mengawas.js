// ============================================================
//  IZIN & TUKAR MENGAWAS — guru mengajukan, admin / kepala sekolah menyetujui
//   • Izin / Sakit      : tidak bisa mengawas (tercatat Izin/Sakit, tidak Alpha). Admin menunjuk pengganti di Jadwal Ujian.
//   • Tukar Pengawas    : guru mengusulkan guru lain menggantikannya di sesi itu.
//   • Tukar Jadwal      : guru bertukar tugas mengawas dengan pengawas di sesi lain.
//  Data pengajuan: kuliah_pengaturan "ujian:izin:<idJadwal>" → { "<tgl|sesi|kelas>|<guruId>": {...} } (digabung, tidak menimpa)
//  Saat disetujui (tukar): jadwal "ujian:jadwal" diperbarui dari VERSI SERVER TERBARU lalu disimpan.
// ============================================================
const IZM = { data: {} };
const _izmKv = (id) => "ujian:izin:" + id;
const _izmJenis = { izin: ["🙋", "Izin"], sakit: ["🤒", "Sakit"], tukar_pengawas: ["🔄", "Tukar Pengawas"], tukar_jadwal: ["🔁", "Tukar Jadwal"] };
const _izmBolehPutus = () => (typeof isAdmin === "function" && isAdmin()) || (typeof isKepsekOrTU === "function" && isKepsekOrTU());

async function izmMuat(ids) { await Promise.all(ids.map(async (id) => { IZM.data[id] = (await _kvAmbil(_izmKv(id), {}).catch(() => ({}))) || {}; })); }
const izmData = (jadwalId, kunci, guruId) => IZM.data?.[jadwalId]?.[`${kunci}|${guruId || STATE.guruId}`] || null;

// ── Guru: formulir pengajuan ──
function izmForm(jadwalId, kunci) {
  const j = JU.daftar.find((x) => x.id === jadwalId); if (!j) return;
  const [t, sid, kelasId] = kunci.split("|"), sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid));
  // calon pengganti: guru lain yang tidak sedang mengawas di sesi yang sama
  const guruLain = (LOOKUP.guruAll || []).filter((g) => g.id !== STATE.guruId && !(j.slot?.[kunci]?.p || []).includes(g.id) && !_juBentrok(j, t, sid, kelasId, g.id).length)
    .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  // calon tukar jadwal: tugas pengawas lain (sesi berbeda) yang bisa saling ditukar tanpa bentrok
  const tukar = [];
  Object.entries(j.slot || {}).forEach(([k2, s2]) => {
    const [t2, sid2, kelas2] = k2.split("|"); if (!j.hari.includes(t2) || !_juLabelSlot(s2) || (t2 === t && sid2 === sid)) return;
    (s2.p || []).forEach((g2) => {
      if (g2 === STATE.guruId) return;
      const bebasSaya = !_juBentrok(j, t2, sid2, kelas2, STATE.guruId).length, bebasDia = !_juBentrok(j, t, sid, kelasId, g2).length;
      if (bebasSaya && bebasDia && t2 >= tanggalISO()) tukar.push({ k2, g2, t2, sesi2: _juSesiPada(j, t2, j.sesi.find((x) => x.id === sid2)), kelas2, s2 });
    });
  });
  tukar.sort((a, b) => a.t2.localeCompare(b.t2) || a.sesi2.mulai.localeCompare(b.sesi2.mulai));
  const pil = (v, ik, label, ket) => `<label class="izm-pil"><input type="radio" name="izm-jenis" value="${v}" onchange="izmGantiJenis()"><span>${ik}</span><div><b>${label}</b><small>${ket}</small></div></label>`;
  openModal(`<h3>🙋 Izin / Tukar Mengawas</h3>
    <div style="font-size:12px;color:var(--text-secondary);margin:-6px 0 12px">${_juEsc(_juLabelSlot(j.slot[kunci]))} · Kelas ${_juEsc(_juAngkaKelas(kelasId))} · ${_juEsc(_juHariPendek(t))} Sesi ${sesi.mulai}–${sesi.selesai}</div>
    <div class="izm-daftar">
      ${pil("izin", "🙋", "Izin", "Ada keperluan, tidak bisa mengawas")}
      ${pil("sakit", "🤒", "Sakit", "Tidak bisa mengawas karena sakit")}
      ${pil("tukar_pengawas", "🔄", "Tukar Pengawas", "Minta guru lain menggantikan di sesi ini")}
      ${pil("tukar_jadwal", "🔁", "Tukar Jadwal", "Bertukar sesi mengawas dengan pengawas lain")}
    </div>
    <div id="izm-pengganti" class="field" style="display:none"><label class="form-label">Guru pengganti</label>
      <select id="izm-guru" class="input"><option value="">— pilih guru —</option>${guruLain.map((g) => `<option value="${g.id}">${_juEsc(g.nama)}</option>`).join("")}</select>
      <small style="color:var(--text-secondary)">Hanya guru yang tidak sedang mengawas di sesi ini. Sebaiknya sudah dihubungi dulu.</small></div>
    <div id="izm-tukar" class="field" style="display:none"><label class="form-label">Tukar dengan</label>
      <select id="izm-slot" class="input"><option value="">— pilih sesi —</option>${tukar.map((x, i) => `<option value="${i}">${_juEsc(_juHariPendek(x.t2))} ${x.sesi2.mulai}–${x.sesi2.selesai} · ${_juEsc(_juLabelSlot(x.s2))} Kelas ${_juEsc(_juAngkaKelas(x.kelas2))} · ${_juEsc(_juNamaGuru(x.g2))}</option>`).join("")}</select>
      ${tukar.length ? "" : `<small style="color:var(--bad)">Belum ada sesi yang bisa ditukar tanpa bentrok.</small>`}</div>
    <div class="field"><label class="form-label">Alasan</label><textarea id="izm-alasan" class="input" rows="2" placeholder="Mis. ada keperluan keluarga · sudah sepakat dengan Ustadz …"></textarea></div>
    <div style="display:flex;gap:10px;margin-top:6px"><button class="btn btn-outline" style="flex:1" onclick="closeModal()">Batal</button><button class="btn btn-accent" style="flex:1" onclick="izmKirim('${jadwalId}','${kunci}')">📤 Kirim Pengajuan</button></div>
    <style>.izm-daftar{display:grid;gap:8px;margin-bottom:12px}.izm-pil{display:flex;gap:10px;align-items:center;padding:10px 12px;border:1.5px solid var(--border-soft);border-radius:12px;cursor:pointer}.izm-pil:has(input:checked){border-color:var(--accent);background:var(--accent-soft)}.izm-pil input{display:none}.izm-pil>span{font-size:22px}.izm-pil small{display:block;color:var(--text-secondary);font-size:11px}</style>`);
  IZM.tukar = tukar;
}
function izmGantiJenis() {
  const v = document.querySelector('input[name="izm-jenis"]:checked')?.value;
  qs("izm-pengganti").style.display = v === "tukar_pengawas" ? "" : "none";
  qs("izm-tukar").style.display = v === "tukar_jadwal" ? "" : "none";
}
async function izmKirim(jadwalId, kunci) {
  const jenis = document.querySelector('input[name="izm-jenis"]:checked')?.value;
  if (!jenis) { toast("Pilih jenis pengajuan dulu", "err"); return; }
  const alasan = (qs("izm-alasan")?.value || "").trim();
  if (alasan.replace(/[^a-z0-9]/gi, "").length < 4) { toast("Tulis alasannya", "err"); qs("izm-alasan")?.focus(); return; }
  const isi = { jenis, alasan, status: "menunggu", guru: STATE.guruNama || "", t: new Date().toISOString() };
  if (jenis === "tukar_pengawas") { isi.pengganti = qs("izm-guru")?.value || ""; if (!isi.pengganti) { toast("Pilih guru pengganti", "err"); return; } }
  if (jenis === "tukar_jadwal") { const x = IZM.tukar?.[+qs("izm-slot")?.value]; if (!x) { toast("Pilih sesi yang mau ditukar", "err"); return; } isi.tukarKunci = x.k2; isi.tukarGuru = x.g2; }
  try {
    setGlobalLoading(true, "Mengirim pengajuan…");
    IZM.data[jadwalId] = await _kvGabung(_izmKv(jadwalId), { [`${kunci}|${STATE.guruId}`]: isi });
    closeModal(); toast("📤 Pengajuan terkirim — menunggu persetujuan admin / kepala sekolah", "ok");
    izmSegarkan();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}

// ── Admin / kepala sekolah: setujui / tolak ──
async function izmPutuskan(jadwalId, kunciLengkap, setuju) {
  if (!_izmBolehPutus()) { toast("Hanya admin / kepala sekolah", "err"); return; }
  try {
    setGlobalLoading(true, "Menyimpan keputusan…");
    const semua = (await _kvAmbil(_izmKv(jadwalId), {})) || {}, a = semua[kunciLengkap];
    if (!a || a.status !== "menunggu") { toast("Pengajuan sudah diputuskan", "info"); return; }
    const [t, sid, kelasId, guruId] = kunciLengkap.split("|"), kunci = `${t}|${sid}|${kelasId}`;
    if (setuju && (a.jenis === "tukar_pengawas" || a.jenis === "tukar_jadwal")) {
      // ubah jadwal dari versi server terbaru (admin lain mungkin sedang menyimpan jadwal lain)
      const terbaru = (await _kvAmbil(_JU_KUNCI, [])) || [], j = terbaru.find((x) => x.id === jadwalId);
      if (!j || !j.slot?.[kunci]) throw new Error("Jadwal tidak ditemukan");
      const ganti = (k, dari, ke) => { const s = j.slot[k]; if (!s) throw new Error("Sesi tujuan tidak ditemukan"); s.p = (s.p || []).map((g) => (g === dari ? ke : g)); if (!s.p.includes(ke)) s.p.push(ke); };
      if (a.jenis === "tukar_pengawas") ganti(kunci, guruId, a.pengganti);
      else { ganti(kunci, guruId, a.tukarGuru); ganti(a.tukarKunci, a.tukarGuru, guruId); }
      await _kvSimpan(_JU_KUNCI, terbaru); JU.daftar = terbaru;
    }
    const putus = { ...a, status: setuju ? "disetujui" : "ditolak", oleh: STATE.guruNama || "Admin", diputus: new Date().toISOString() };
    IZM.data[jadwalId] = await _kvGabung(_izmKv(jadwalId), { [kunciLengkap]: putus });
    toast(setuju ? `✅ Disetujui — ${_izmJenis[a.jenis][1]}${a.jenis.startsWith("tukar") ? " · jadwal pengawas sudah diperbarui" : " · tunjuk pengganti di Jadwal Ujian bila perlu"}` : "Pengajuan ditolak", setuju ? "ok" : "info");
    izmSegarkan();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}

// ── Kartu "Pengajuan Izin / Tukar Mengawas" untuk admin (Dasbor & Jadwal Ujian) ──
async function izmKartuAdmin(wadah, sebelum) {
  if (!_izmBolehPutus() || !wadah) return;
  if (!JU.daftar.length) JU.daftar = (await _kvAmbil(_JU_KUNCI, []).catch(() => [])) || [];
  const ids = JU.daftar.filter((j) => (j.hari || []).some((t) => t >= tanggalISO(new Date(Date.now() - 14 * 86400000)))).map((j) => j.id);
  if (!ids.length) return;
  await izmMuat(ids);
  const baris = [];
  ids.forEach((id) => Object.entries(IZM.data[id] || {}).forEach(([kl, a]) => { if (a.status === "menunggu") baris.push({ id, kl, a }); }));
  wadah.querySelector("#izm-admin")?.remove();
  if (!baris.length) return;
  const wa = (gid, teks) => { const g = (LOOKUP.guruAll || []).find((x) => x.id === gid), n = typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(g?.no_wa) : null; return n?.valid ? ` <a class="btn btn-sm btn-ghost" target="_blank" rel="noopener" href="https://wa.me/${n.nomor}?text=${encodeURIComponent(typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks)}">💬 ${_juEsc(_juNamaGuru(gid).split(" ")[0])}</a>` : ""; };
  const div = document.createElement("div");
  div.id = "izm-admin"; div.className = "card"; div.style.marginBottom = "12px";
  div.innerHTML = `<div class="ju-sub">🙋 Pengajuan Izin / Tukar Mengawas <span class="badge badge-red">${baris.length}</span></div>` + baris.map(({ id, kl, a }) => {
    const j = JU.daftar.find((x) => x.id === id), [t, sid, kelasId, g] = kl.split("|"), k = `${t}|${sid}|${kelasId}`, s = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid));
    const [ik, nm] = _izmJenis[a.jenis] || ["❔", a.jenis];
    let detil = "";
    if (a.jenis === "tukar_pengawas") detil = ` → diganti <b>${_juEsc(_juNamaGuru(a.pengganti))}</b>`;
    if (a.jenis === "tukar_jadwal") { const [t2, sid2, kl2] = a.tukarKunci.split("|"), s2 = _juSesiPada(j, t2, j.sesi.find((x) => x.id === sid2)); detil = ` ⇄ <b>${_juEsc(_juNamaGuru(a.tukarGuru))}</b> (${_juEsc(_juHariPendek(t2))} ${s2?.mulai} · Kelas ${_juEsc(_juAngkaKelas(kl2))})`; }
    const teksWa = `Assalamu'alaikum. Ada pengajuan ${nm} mengawas dari ${_juNamaGuru(g)}: ${_juLabelSlot(j.slot[k] || {})} Kelas ${_juAngkaKelas(kelasId)}, ${_juHariPendek(t)} ${s?.mulai}-${s?.selesai}.`;
    return `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:9px 0;border-top:1px solid var(--border-soft)"><span style="font-size:20px">${ik}</span>
      <div style="flex:1;min-width:200px;font-size:12px"><b>${_juEsc(_juNamaGuru(g))}</b> · ${nm}${detil}<br><small style="color:var(--text-secondary)">${_juEsc(_juLabelSlot(j.slot[k] || {}))} Kelas ${_juEsc(_juAngkaKelas(kelasId))} · ${_juEsc(_juHariPendek(t))} ${s?.mulai}–${s?.selesai} · "${_juEsc(a.alasan)}"</small></div>
      ${a.pengganti ? wa(a.pengganti, teksWa) : a.tukarGuru ? wa(a.tukarGuru, teksWa) : ""}
      <button class="btn btn-sm btn-outline" onclick="izmPutuskan('${id}','${kl}',false)">Tolak</button><button class="btn btn-sm btn-accent" onclick="izmPutuskan('${id}','${kl}',true)">✓ Setujui</button></div>`;
  }).join("");
  if (sebelum) sebelum.before(div); else wadah.prepend(div);
}
function izmSegarkan() {
  if (qs("am-wadah") && typeof amIsiAbsensi === "function") amIsiAbsensi();
  if (STATE.currentPage === "dashboard" && typeof _juSisipkanKartuDasbor === "function") _juSisipkanKartuDasbor();
  else if (qs("ju-wadah") && typeof _juGambarDaftar === "function" && !JU.edit) _juGambarDaftar();
  if (qs("riwayat-absen-table") && STATE.currentPage === "riwayat-absen" && typeof renderRiwayatAbsen === "function") renderRiwayatAbsen();
}

// ── Pasang ke tampilan yang sudah ada ──
(function () {
  const bungkus = (nama, sesudah) => {
    const asli = window[nama]; if (typeof asli !== "function" || asli._izm) return;
    window[nama] = async function () { const r = await asli.apply(this, arguments); try { await sesudah(); } catch (e) { console.warn("izin mengawas:", e); } return r; };
    window[nama]._izm = true;
  };
  const pasang = () => {
    // kartu Absen Mengawas (halaman Absensi): tombol Izin / Tukar + status pengajuan
    bungkus("amIsiAbsensi", async () => {
      const wadah = qs("am-wadah"); if (!wadah) return;
      const ids = [...new Set(_juTugasGuru(STATE.guruId, tanggalISO(), tanggalISO()).map((x) => x.j.id))]; await izmMuat(ids);
      const sudah = new Set();
      _juTugasGuru(STATE.guruId, tanggalISO(), tanggalISO()).forEach((x) => {
        const kartu = [...wadah.querySelectorAll(".card")].find((c) => c.innerHTML.includes(`'${x.kunci}'`)); if (!kartu || sudah.has(kartu)) return; sudah.add(kartu);
        const a = izmData(x.j.id, x.kunci), hadir = JU._hadir?.[x.j.id]?.[`${x.kunci}|${STATE.guruId}`];
        if (a) kartu.insertAdjacentHTML("beforeend", `<div style="margin-top:8px;font-size:11.5px;font-weight:700;color:${a.status === "disetujui" ? "var(--good,#16a34a)" : a.status === "ditolak" ? "var(--bad,#dc2626)" : "var(--text-secondary)"}">${(_izmJenis[a.jenis] || ["", ""])[0]} ${(_izmJenis[a.jenis] || ["", a.jenis])[1]}: ${a.status === "menunggu" ? "⏳ menunggu persetujuan" : a.status === "disetujui" ? "✓ disetujui" : "✕ ditolak"}</div>`);
        else if (!hadir && _juMenit(_juJamWita()) <= _juMenit(x.sesi.selesai)) kartu.insertAdjacentHTML("beforeend", `<button class="btn btn-sm btn-ghost" style="margin-top:8px" onclick="izmForm('${x.j.id}','${x.kunci}')">🙋 Izin / Tukar Jadwal / Tukar Pengawas</button>`);
      });
    });
    // daftar tugas mengawas (Dasbor & Jadwal Ujian): tombol Izin / Tukar untuk tugas yang akan datang
    const asliHtml = window._juHtmlTugas;
    if (typeof asliHtml === "function" && !asliHtml._izm) {
      window._juHtmlTugas = function (tugas, denganTombol) {
        const html = asliHtml.apply(this, arguments); if (!denganTombol) return html;
        const w = document.createElement("div"); w.innerHTML = html; const baris = w.querySelectorAll(".ju-tugas-baris"), hariIni = tanggalISO(), jam = _juMenit(_juJamWita());
        tugas.forEach((x, i) => {
          const el = baris[i]; if (!el || JU._hadir?.[x.j.id]?.[`${x.kunci}|${STATE.guruId}`]) return;
          if (x.t < hariIni || (x.t === hariIni && jam > _juMenit(x.sesi.selesai))) return;
          const a = izmData(x.j.id, x.kunci);
          el.insertAdjacentHTML("beforeend", a ? `<span class="badge ${a.status === "disetujui" ? "badge-green" : a.status === "ditolak" ? "badge-red" : "badge-gray"}" style="margin-left:6px">${(_izmJenis[a.jenis] || ["", ""])[0]} ${a.status === "menunggu" ? "Menunggu" : a.status === "disetujui" ? "Disetujui" : "Ditolak"}</span>`
            : `<button class="btn btn-sm btn-ghost" style="margin-left:6px" title="Izin / tukar jadwal / tukar pengawas" onclick="izmForm('${x.j.id}','${x.kunci}')">🙋 Izin/Tukar</button>`);
        });
        return w.innerHTML;
      };
      window._juHtmlTugas._izm = true;
    }
    // kartu admin di Dasbor & halaman Jadwal Ujian
    bungkus("_juSisipkanKartuDasbor", async () => {
      const page = qs("page-dashboard"); if (!page) return;
      const tugas = JU.daftar.length ? [...new Set(_juTugasGuru(STATE.guruId, tanggalISO(), tanggalISO(new Date(Date.now() + 7 * 86400000))).map((x) => x.j.id))] : [];
      if (tugas.length) { await izmMuat(tugas); }
      await izmKartuAdmin(page, page.querySelector("#ju-dasbor"));
    });
    bungkus("_juGambarDaftar", async () => { const w = qs("ju-wadah"); if (w) await izmKartuAdmin(w, w.firstElementChild); });
  };
  setTimeout(pasang, 1500); setTimeout(pasang, 3500);
})();

// Riwayat Absen: sesi mengawas yang izin/sakit disetujui → tampil Izin/Sakit (bukan Alpha); yang sudah ditukar hilang dengan sendirinya
(function () {
  const pasang = () => {
    const asli = window.amGabungRiwayat; if (typeof asli !== "function" || asli._izm) return;
    window.amGabungRiwayat = async function (rows, dari, sampai, guruId) {
      const hasil = await asli.apply(this, arguments);
      const ids = [...new Set(hasil.filter((r) => r._awas).map((r) => r._jadwalUjian))]; if (!ids.length) return hasil;
      await izmMuat(ids);
      hasil.forEach((r) => {
        if (!r._awas || r.jam_masuk) return;
        const a = izmData(r._jadwalUjian, r._kunci, r.guru_id);
        if (a && a.status === "disetujui" && (a.jenis === "izin" || a.jenis === "sakit")) { r.status_kehadiran = a.jenis; r._izm = a; }
      });
      return hasil;
    };
    window.amGabungRiwayat._izm = true;
    const asliAksi = window.amAksiBaris;
    if (typeof asliAksi === "function" && !asliAksi._izm) {
      window.amAksiBaris = function (r) { return r._izm ? `<span class="badge badge-yellow" title="${_juEsc(r._izm.alasan || "")}">${_izmJenis[r._izm.jenis][0]} ${_izmJenis[r._izm.jenis][1]}</span>` : asliAksi.apply(this, arguments); };
      window.amAksiBaris._izm = true;
    }
  };
  setTimeout(pasang, 1500); setTimeout(pasang, 3500);
})();
