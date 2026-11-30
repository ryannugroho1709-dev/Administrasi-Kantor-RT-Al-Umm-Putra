// ============================================================
//  ABSEN MENGAWAS DI HALAMAN ABSENSI — model sama dengan absen mengajar
//  Pada hari ujian (KBM libur), halaman Absensi menampilkan kartu tiap sesi mengawas guru:
//  [✅ Absen Masuk] → [📝 Jurnal Mengawas] → [🏠 Absen Pulang]  (memakai fungsi jadwal-ujian.js & jurnal-mengawas.js)
//  Admin: tombol "Catat Manual" di Rekap Kehadiran Pengawas untuk pengawas yang lupa absen.
// ============================================================

// ── Kartu mengawas di halaman Absensi ──
async function amIsiAbsensi() {
  const wadah = qs("am-wadah"); if (!wadah || !STATE.guruId) return;
  try {
    if (!JU.daftar.length) { JU.daftar = (await _kvAmbil(_JU_KUNCI, []).catch(() => [])) || []; if (typeof ensureLookups === "function") await ensureLookups(); }
    const hariIni = tanggalISO(), tugas = _juTugasGuru(STATE.guruId, hariIni, hariIni);
    if (!tugas.length) {
      wadah.innerHTML = `<div class="card" style="margin-top:12px;font-size:12px;color:var(--text-secondary)">📋 Antum tidak terjadwal mengawas hari ini. Bila seharusnya mengawas, hubungi admin agar nama antum dimasukkan sebagai pengawas di <b>Jadwal Ujian</b>.</div>`;
      return;
    }
    const ids = [...new Set(tugas.map((x) => x.j.id))];
    await _juMuatHadir(ids); if (typeof _jmMuat === "function") await _jmMuat(ids);
    // mengawas gabungan (beberapa kelas di sesi yang sama) → satu kartu
    const grup = {};
    tugas.forEach((x) => { const g = `${x.j.id}|${x.t}|${x.sesi.mulai}`; (grup[g] = grup[g] || []).push(x); });
    const jam = _juMenit(_juJamWita());
    wadah.innerHTML = `<div class="ju-sub" style="margin:14px 2px 8px;font-weight:800">✋ Absen Mengawas Hari Ini</div>` + Object.values(grup).map((xs) => {
      const x = xs[0], k = `${x.kunci}|${STATE.guruId}`, hadir = JU._hadir?.[x.j.id]?.[k] || null;
      const jr = typeof _jmData === "function" ? _jmData(x.j.id, x.kunci) : null;
      const bukaMasuk = jam >= _juMenit(x.sesi.mulai) - 30 && jam <= _juMenit(x.sesi.selesai);
      const lewatMasuk = jam > _juMenit(x.sesi.selesai);
      const jendela = typeof _jmJendelaPulang === "function" ? _jmJendelaPulang(x) : "buka";
      const kelas = xs.map((y) => `Kelas ${_juEsc(_juAngkaKelas(y.kelasId))}`).join(" + ");
      const mapel = [...new Set(xs.map((y) => _juLabelSlot(y.s)))].join(" / ");
      const jamTxt = (iso) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      const subMasuk = hadir ? `Tercatat ${jamTxt(hadir.t)}` : bukaMasuk ? "Tekan saat mulai mengawas" : lewatMasuk ? "⛔ Waktu habis — hubungi admin" : `🔒 Terbuka pukul ${_amJamMundur(x.sesi.mulai, 30)}`;
      const subPulang = hadir?.pulang ? `Tercatat ${jamTxt(hadir.pulang)}` : jendela === "belum" ? `🔒 Terbuka pukul ${_amJamMundur(x.sesi.selesai, 10)}` : jendela === "lewat" ? "⛔ Waktu habis — hubungi admin" : "Tekan setelah ujian selesai";
      return `<div class="card" style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div><div style="font-weight:800;font-size:13px;">📝 Mengawas ${_juEsc(mapel)} · ${kelas}</div>
            <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">Sesi ${x.ke} · ${_juEsc(x.sesi.mulai)} - ${_juEsc(x.sesi.selesai)}${x.s.ruang ? " · Ruang " + _juEsc(x.s.ruang) : ""}</div></div>
          ${hadir?.pulang && jr ? `<span class="badge badge-green">✓ Lengkap</span>` : hadir ? `<span class="badge badge-gray">Sedang Mengawas</span>` : ""}
        </div>
        <div class="aksi-grid">
          ${aksiTile({ icon: "✅", label: "Absen Masuk", sub: subMasuk, color: "#16A34A", bg: "rgba(22,163,74,.12)", onclick: `juAbsenMengawas('${x.j.id}','${x.kunci}')`, disabled: !!hadir || !bukaMasuk, done: !!hadir })}
          ${aksiTile({ icon: "📝", label: "Jurnal Mengawas", sub: jr ? "Sudah diisi · ketuk untuk ubah" : "Absensi santri & catatan ujian", color: "#3B82F6", bg: "rgba(59,130,246,.12)", onclick: `juJurnalMengawas('${x.j.id}','${x.kunci}')`, disabled: !hadir, done: !!jr })}
          ${aksiTile({ icon: "🏠", label: "Absen Pulang", sub: subPulang, color: "#F59E0B", bg: "rgba(245,158,11,.12)", onclick: `juPulangMengawas('${x.j.id}','${x.kunci}')`, disabled: !hadir || !!hadir?.pulang || jendela !== "buka", done: !!hadir?.pulang })}
        </div>
        ${hadir && !jr ? `<div style="margin-top:8px;font-size:11px;color:var(--text-secondary);">💡 Jurnal boleh diisi sendiri; bila terlewat, jurnal diisi otomatis saat Absen Pulang.</div>` : ""}
        ${xs.length > 1 ? `<div style="margin-top:6px;font-size:10.5px;color:var(--text-secondary);">🔗 Mengawas gabungan: sekali absen berlaku untuk ${xs.length} kelas.</div>` : ""}
      </div>`;
    }).join("");
  } catch (e) { console.warn("Absen mengawas:", e); wadah.innerHTML = ""; }
}
function _amJamMundur(hhmm, menit) { const m = Math.max(0, _juMenit(hhmm) - menit); return `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`; }

// Halaman Absensi saat KBM libur ujian → tambahkan kartu mengawas di bawah pemberitahuan
(function () {
  const pasang = () => {
    if (typeof window.renderAbsensiGuru !== "function" || window.renderAbsensiGuru._am) return;
    const asli = window.renderAbsensiGuru;
    window.renderAbsensiGuru = function () {
      const r = asli.apply(this, arguments);
      const l = typeof _liburKbmHariIni === "function" ? _liburKbmHariIni() : null, wrap = qs("absensi-guru-list");
      if (l && l.ujian && wrap && STATE.guruId && !qs("am-wadah")) { wrap.insertAdjacentHTML("beforeend", `<div id="am-wadah"></div>`); amIsiAbsensi(); }
      return r;
    };
    window.renderAbsensiGuru._am = true;
  };
  pasang(); setTimeout(pasang, 1000);
  // setelah absen masuk / jurnal / pulang → kartu di halaman Absensi ikut diperbarui
  ["juAbsenMengawas", "juPulangMengawas"].forEach((nama) => setTimeout(() => {
    const asli = window[nama]; if (typeof asli !== "function" || asli._am) return;
    window[nama] = async function () { const r = await asli.apply(this, arguments); if (qs("am-wadah")) amIsiAbsensi(); return r; };
    window[nama]._am = true;
  }, 1500));
})();

// ── Admin: catat manual absen mengawas yang terlewat (dari Rekap Kehadiran Pengawas) ──
async function amCatatManual(jadwalId) {
  const j = JU.daftar.find((x) => x.id === jadwalId); if (!j) return;
  await _juMuatHadir([jadwalId]); if (typeof _jmMuat === "function") await _jmMuat([jadwalId]);
  const hariIni = tanggalISO(), hadir = JU._hadir[jadwalId] || {}, baris = [];
  Object.entries(j.slot || {}).forEach(([k, s]) => {
    const [t, sid, kelasId] = k.split("|"); if (!j.hari.includes(t) || t > hariIni || !_juLabelSlot(s)) return;
    const sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid)), ke = j.sesi.findIndex((x) => x.id === sid) + 1;
    (s.p || []).forEach((g) => { const h = hadir[`${k}|${g}`]; if (!h || !h.pulang) baris.push({ k, g, t, ke, sesi, kelasId, s, h }); });
  });
  baris.sort((a, b) => a.t.localeCompare(b.t) || a.ke - b.ke || _juNamaGuru(a.g).localeCompare(_juNamaGuru(b.g), "id"));
  openModal(`<h3>✍️ Catat Manual Absen Mengawas</h3><div style="font-size:11.5px;color:var(--text-secondary);margin:-8px 0 10px;">${_juEsc(j.judul)} · pengawas yang belum absen masuk / pulang. Centang lalu simpan — tercatat sebagai <b>dicatat admin</b>. Jurnal mengawas yang kosong diisi otomatis.</div>
    ${baris.length ? `<div style="max-height:55vh;overflow:auto"><table class="simple-table" style="width:100%;font-size:12px;"><thead><tr><th></th><th>Guru</th><th>Hari · Sesi</th><th>Kelas</th><th>Status</th></tr></thead><tbody>
    ${baris.map((b, i) => `<tr><td><input type="checkbox" class="am-pilih" data-i="${i}"></td><td><b>${_juEsc(_juNamaGuru(b.g))}</b></td><td>${_juEsc(_juHariPendek(b.t))} · Sesi ${b.ke} (${_juEsc(b.sesi.mulai)}–${_juEsc(b.sesi.selesai)})</td><td>${_juEsc(_juAngkaKelas(b.kelasId))}</td><td>${b.h ? '<span class="badge badge-gray">Belum Pulang</span>' : '<span class="badge badge-red">Belum Masuk</span>'}</td></tr>`).join("")}
    </tbody></table></div>
    <div style="display:flex;gap:10px;margin-top:14px"><button class="btn btn-outline" style="flex:1" onclick="closeModal()">Batal</button><button class="btn btn-accent" style="flex:1" onclick="amSimpanManual('${jadwalId}')">Simpan Hadir (Masuk & Pulang)</button></div>`
    : `<p>Semua pengawas sudah absen lengkap. ✓</p>`}`, { lebar: true });
  JU._amBaris = baris;
}
async function amSimpanManual(jadwalId) {
  const pilih = [...document.querySelectorAll(".am-pilih:checked")].map((c) => JU._amBaris[+c.dataset.i]).filter(Boolean);
  if (!pilih.length) { toast("Centang dulu pengawas yang mau dicatat", "info"); return; }
  try {
    setGlobalLoading(true, "Mencatat kehadiran…");
    const oleh = "Admin: " + (STATE.guruNama || ""), j = JU.daftar.find((x) => x.id === jadwalId), patch = {};
    pilih.forEach((b) => {
      const mulai = new Date(`${b.t}T${b.sesi.mulai}:00+08:00`).toISOString(), selesai = new Date(`${b.t}T${b.sesi.selesai}:00+08:00`).toISOString();
      patch[`${b.k}|${b.g}`] = { ...(b.h || { t: mulai }), pulang: (b.h && b.h.pulang) || selesai, oleh: (b.h && b.h.oleh) || oleh, manual: oleh, bersyarat: true, manualAt: new Date().toISOString() };
    });
    (JU._hadir = JU._hadir || {})[jadwalId] = await _kvGabung("ujian:hadir:" + jadwalId, patch); // digabung, tidak menimpa data lain
    for (const b of pilih) await amJurnalOtomatis(jadwalId, b.k, b.g);
    toast(`✓ ${pilih.length} absen mengawas dicatat. Jurnal yang kosong diisi otomatis.`, "ok");
    closeModal(); if (j) juRekapHadir(jadwalId);
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}
// Tombol "Catat Manual" di Rekap Kehadiran Pengawas (khusus admin)
(function () {
  const pasang = () => {
    if (typeof window.juRekapHadir !== "function" || window.juRekapHadir._am) return;
    const asli = window.juRekapHadir;
    window.juRekapHadir = async function (id) {
      const r = await asli.apply(this, arguments);
      if (typeof isAdmin === "function" && isAdmin()) {
        const h = document.querySelector("#modal-panel h3");
        if (h && /Kehadiran Pengawas/.test(h.textContent)) h.insertAdjacentHTML("afterend", `<button class="btn btn-sm btn-accent" style="margin:0 0 10px" onclick="amCatatManual('${id}')">✍️ Catat Manual Absen yang Terlewat</button>`);
      }
      return r;
    };
    window.juRekapHadir._am = true;
  };
  pasang(); setTimeout(pasang, 1000);
})();
// kartu ikut segar (mis. setelah jurnal disimpan → Absen Pulang aktif), hanya saat halaman Absensi terbuka & tidak ada jendela
setInterval(() => { if (qs("am-wadah") && !document.querySelector("#modal-overlay.open")) amIsiAbsensi(); }, 20000);

// ── Riwayat Absen: sesi MENGAWAS ikut masuk tabel yang sama dengan mengajar ──
//    (status, 🛠️ perbaiki admin, 💬 konfirmasi WA, 📝 Ajukan Hadir guru, ACC pengajuan) — data tetap di kv ujian:hadir
async function amGabungRiwayat(rows, dari, sampai, guruId) {
  try {
    if (!JU.daftar.length) JU.daftar = (await _kvAmbil(_JU_KUNCI, []).catch(() => [])) || [];
    const jadwal = JU.daftar.filter((j) => (j.hari || []).some((t) => t >= dari && t <= sampai));
    if (!jadwal.length) return rows;
    const ids = jadwal.map((j) => j.id);
    await _juMuatHadir(ids); if (typeof _jmMuat === "function") await _jmMuat(ids);
    JU._aju = JU._aju || {};
    await Promise.all(ids.map(async (id) => { JU._aju[id] = (await _kvAmbil("ujian:pengajuan:" + id, {}).catch(() => ({}))) || {}; }));
    const hariIni = tanggalISO(), tambah = [];
    jadwal.forEach((j) => Object.entries(j.slot || {}).forEach(([k, sl]) => {
      const [t, sid, kelasId] = k.split("|");
      if (t < dari || t > sampai || t > hariIni || !j.hari.includes(t) || !_juLabelSlot(sl)) return;
      const sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid)); if (!sesi) return;
      (sl.p || []).forEach((g) => {
        if (guruId && g !== guruId) return;
        const kl = `${k}|${g}`, h = JU._hadir?.[j.id]?.[kl] || null, jr = JU._jurnal?.[j.id]?.[kl] || null;
        const guru = (LOOKUP.guruAll || []).find((x) => x.id === g);
        const kelas = (LOOKUP.kelas || []).find((x) => x.id === kelasId);
        tambah.push({
          _awas: true, _virtual: true, id: `awas|${j.id}|${kl}`, _jadwalUjian: j.id, _kunci: k, _aju: JU._aju[j.id]?.[kl] || null,
          tanggal: t, guru_id: g, guru: { nama: guru?.nama || _juNamaGuru(g) }, kelas_id: kelasId,
          kelas: { nama_kelas: kelas?.nama_kelas || "Kelas " + _juAngkaKelas(kelasId) },
          mapel: { nama_mapel: "📝 Mengawas " + _juLabelSlot(sl) },
          jadwal_pelajaran: { jam_mulai: sesi.mulai, jam_selesai: sesi.selesai },
          jam_masuk: h?.t || null, jam_pulang: h?.pulang || null, jurnal_id: jr ? "awas" : null,
          hadir_bersyarat: !!(h && (h.bersyarat || h.manual)), status_kehadiran: h ? "hadir" : null,
        });
      });
    }));
    return rows.concat(tambah);
  } catch (e) { console.warn("Riwayat mengawas:", e); return rows; }
}
function amAksiBaris(r) {
  const lewat = _sesiSudahLewat(r.tanggal, r.jadwal_pelajaran?.jam_selesai), lengkap = r.jam_masuk && r.jam_pulang && r.jurnal_id;
  const arg = `'${r._jadwalUjian}','${r._kunci}','${r.guru_id}'`;
  let badge;
  if (lengkap && r.hadir_bersyarat) badge = `<span class="badge badge-yellow badge-bersyarat">▲ Hadir Bersyarat</span>`;
  else if (lengkap) badge = `<span class="badge badge-green">✓ Selesai</span>`;
  else if (r.jam_masuk && !r.jurnal_id) badge = `<span class="badge badge-gray">Belum Jurnal</span>`;
  else if (r.jam_masuk) badge = `<span class="badge badge-gray">Belum Pulang</span>`;
  else badge = lewat ? `<span class="badge badge-red">✕ ${t("statusAlpha")}</span>` : `<span class="badge badge-gray">Akan Datang</span>`;
  let aksi = "";
  const aju = r._aju;
  if (aju && aju.status === "menunggu") {
    aksi += isAdmin() || (typeof _mpBolehPutus === "function" && _mpBolehPutus())
      ? ` <button class="btn btn-accent" style="padding:2px 8px;font-size:11px" title="${escapeHtml(aju.alasan || "")}" onclick="mpPutuskan('${r._jadwalUjian}','${r._kunci}|${r.guru_id}',true).then(()=>renderRiwayatAbsen())">✓ ACC</button> <button class="btn btn-outline" style="padding:2px 8px;font-size:11px" onclick="mpPutuskan('${r._jadwalUjian}','${r._kunci}|${r.guru_id}',false).then(()=>renderRiwayatAbsen())">Tolak</button>`
      : ` <span class="wa-tanda">⏳ Pengajuan menunggu ACC</span>`;
  } else if (!lengkap && lewat) {
    if (isAdmin()) aksi += ` <button class="btn btn-outline" style="padding:2px 7px;font-size:13px;line-height:1;" title="Perbaiki: catat hadir mengawas (Hadir Bersyarat)" onclick="amPerbaikiSatu(${arg})">🛠️</button>`;
    if (r.guru_id === STATE.guruId && typeof juAjukanMengawas === "function") aksi += ` <button class="btn btn-accent btn-ajukan" title="Lupa absen mengawas: ajukan hadir (isi jurnal & alasan)" onclick="juAjukanMengawas('${r._jadwalUjian}','${r._kunci}')">📝 Ajukan Hadir</button>`;
    if (isAdmin()) aksi += amTombolWa(r);
  }
  return badge + aksi;
}
function amTombolWa(r) {
  const g = (LOOKUP.guruAll || []).find((x) => x.id === r.guru_id), wa = typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(g?.no_wa) : null;
  if (!wa || !wa.valid) return ` <span class="badge badge-gray" title="No. WA belum ada / tidak valid — isi di Data Guru">No. WA ?</span>`;
  const jp = r.jadwal_pelajaran, jenis = r.jam_masuk ? "lupa" : "alpha";
  let pesan;
  try { pesan = _pesanWaKehadiran({ nama: g.nama, tanggal: r.tanggal, mapel: r.mapel.nama_mapel.replace("📝 ", ""), kelas: r.kelas.nama_kelas, jamMulai: jp.jam_mulai, jamSelesai: jp.jam_selesai, jamMasuk: r.jam_masuk, jenis }); }
  catch (e) { pesan = `Assalamu'alaikum ${g.nama}. Afwan, sesi ${r.mapel.nama_mapel.replace("📝 ", "")} ${r.kelas.nama_kelas} tanggal ${r.tanggal} (${jp.jam_mulai}-${jp.jam_selesai}) belum tercatat absen mengawasnya. Mohon konfirmasi, jazakallahu khairan.`; }
  if (typeof waAmanKomputer === "function") pesan = waAmanKomputer(pesan);
  return ` <a class="btn btn-wa" style="padding:2px 9px;font-size:11px" target="_blank" rel="noopener" href="https://wa.me/${wa.nomor}?text=${encodeURIComponent(pesan)}">💬 ${jenis === "lupa" ? "Ingatkan" : "Konfirmasi"}</a>`;
}
// Admin: perbaiki satu sesi mengawas langsung dari Riwayat Absen → Hadir Bersyarat (masuk & pulang sesuai jam sesi)
async function amPerbaikiSatu(jadwalId, kunci, guruId) {
  const j = JU.daftar.find((x) => x.id === jadwalId); if (!j) return;
  const [t, sid] = kunci.split("|"), sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid));
  if (!(await konfirmasiTema(`Catat ${_juNamaGuru(guruId)} HADIR mengawas ${_juLabelSlot(j.slot[kunci])} · ${_juHariPendek(t)} sesi ${sesi.mulai}–${sesi.selesai}?\n\nTercatat sebagai Hadir Bersyarat (dicatat admin). Jurnal mengawas diisi otomatis bila belum ada.`, { ikon: "🛠️", judul: "Perbaiki Absen Mengawas", teksYa: "Catat Hadir" }))) return;
  try {
    setGlobalLoading(true, "Mencatat…");
    const oleh = "Admin: " + (STATE.guruNama || ""), lama = (JU._hadir?.[jadwalId] || {})[`${kunci}|${guruId}`] || null;
    const isi = { ...(lama || { t: new Date(`${t}T${sesi.mulai}:00+08:00`).toISOString() }), pulang: lama?.pulang || new Date(`${t}T${sesi.selesai}:00+08:00`).toISOString(), oleh: lama?.oleh || oleh, manual: oleh, bersyarat: true, manualAt: new Date().toISOString() };
    (JU._hadir = JU._hadir || {})[jadwalId] = await _kvGabung("ujian:hadir:" + jadwalId, { [`${kunci}|${guruId}`]: isi });
    await amJurnalOtomatis(jadwalId, kunci, guruId);
    toast("✓ Hadir mengawas dicatat (Hadir Bersyarat)", "ok");
    renderRiwayatAbsen();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}

// ── Jurnal mengawas OTOMATIS: bila pengawas lupa / belum mengisi jurnal, sistem mengisinya sendiri
//    (dipakai saat Absen Pulang, 🛠️ perbaikan admin, dan Catat Manual) → sesi tetap lengkap & dihitung insentif
async function amJurnalOtomatis(jadwalId, kunci, guruId) {
  const g = guruId || STATE.guruId, kl = `${kunci}|${g}`;
  if (!JU._jurnal?.[jadwalId] && typeof _jmMuat === "function") await _jmMuat([jadwalId]);
  if (JU._jurnal?.[jadwalId]?.[kl]) return false; // sudah ada jurnal: tidak diubah
  const j = JU.daftar.find((x) => x.id === jadwalId); if (!j) return false;
  const [t, sid, kelasId] = kunci.split("|"), sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid)), ke = j.sesi.findIndex((x) => x.id === sid) + 1;
  const mapel = _juLabelSlot(j.slot?.[kunci] || {}), kelas = _juAngkaKelas(kelasId), nama = String(j.judul || "Ujian").split(" — ")[0];
  const isi = {
    materi: `Mengawas pelaksanaan ${nama} mapel ${mapel} Kelas ${kelas}, Sesi ${ke} (${sesi?.mulai}–${sesi?.selesai}): memeriksa kehadiran santri, membacakan tata tertib, membagikan soal, mengawasi jalannya ujian, serta mengumpulkan jawaban santri.`,
    catatan: "Ujian berjalan tertib dan lancar. (Jurnal diisi otomatis oleh sistem)",
    metode: [typeof _JM_METODE !== "undefined" ? _JM_METODE : "Ujian"], absensi: [], mapel, kelasId,
    guru: _juNamaGuru(g), otomatis: true, t: new Date().toISOString(),
  };
  (JU._jurnal = JU._jurnal || {})[jadwalId] = await _kvGabung("ujian:jurnal:" + jadwalId, { [kl]: isi }); // digabung, tidak menimpa jurnal lain
  return true;
}
// Absen Pulang mengawas tidak lagi ditolak karena jurnal kosong → jurnal diisi otomatis dulu
setTimeout(() => {
  const asli = window.juPulangMengawas; if (typeof asli !== "function" || asli._jo) return;
  window.juPulangMengawas = async function (jadwalId, kunci) {
    try { if (await amJurnalOtomatis(jadwalId, kunci)) toast("📋 Jurnal mengawas diisi otomatis (bisa diubah lewat tombol Jurnal)", "info"); } catch (e) { console.warn(e); }
    return asli.apply(this, arguments);
  };
  window.juPulangMengawas._jo = true;
}, 1200);

// ── Riwayat Absen: setelah memperbaiki (🛠️ / ACC / izin …) halaman TETAP di posisi terakhir, tidak lompat ke atas ──
(function () {
  const pasang = () => {
    if (typeof window.renderRiwayatAbsen !== "function" || window.renderRiwayatAbsen._gulir) return;
    const asli = window.renderRiwayatAbsen;
    window.renderRiwayatAbsen = async function () {
      const target = qs("riwayat-absen-table"), wadah = [document.scrollingElement || document.documentElement];
      for (let el = target?.parentElement; el; el = el.parentElement) { const oy = getComputedStyle(el).overflowY; if (/(auto|scroll)/.test(oy) && el.scrollHeight > el.clientHeight) wadah.push(el); }
      const posisi = wadah.map((el) => el.scrollTop), tinggi = target ? target.offsetHeight : 0;
      if (target && tinggi) target.style.minHeight = tinggi + "px"; // tahan tinggi selama "Memuat…" agar tidak terpotong
      try { return await asli.apply(this, arguments); }
      finally {
        if (target) target.style.minHeight = "";
        if (posisi.some((p) => p > 0)) requestAnimationFrame(() => wadah.forEach((el, i) => { el.scrollTop = posisi[i]; }));
      }
    };
    window.renderRiwayatAbsen._gulir = true;
  };
  setTimeout(pasang, 1300); setTimeout(pasang, 3000);
})();
