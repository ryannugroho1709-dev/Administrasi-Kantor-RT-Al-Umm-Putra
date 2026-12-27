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
      const l = typeof _liburKbmHariIni === "function" ? _liburKbmHariIni() : null;
      if (!(l && l.ujian) || /tahfi|hafal|qur/i.test(l.judul || "")) { wadah.remove(); return; } // bukan hari ujian, atau ujian tahfizh (tanpa pengawas): tidak perlu keterangan apa pun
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
      const wrap = qs("absensi-guru-list"); // siapa pun yang terjadwal mengawas hari ini mendapat kartunya, walau Kaldik belum menulis ujian
      if (wrap && STATE.guruId && !qs("am-wadah")) { wrap.insertAdjacentHTML("beforeend", `<div id="am-wadah"></div>`); amIsiAbsensi(); }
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
setInterval(() => { if (!document.hidden && qs("am-wadah") && !document.querySelector("#modal-overlay.open")) amIsiAbsensi(); }, 20000);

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
    if (typeof PMW !== "undefined") await Promise.all(ids.map(async (id) => { PMW.ganti[id] = (await _kvAmbil("ujian:ganti:" + id, {}).catch(() => ({}))) || {}; }));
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
          _ganti: (typeof PMW !== "undefined" && PMW.ganti[j.id]?.[kl]) || null,
        });
      });
    }));
    // baris guru PENGGANTI (tidak terjadwal, tapi tercatat hadir menggantikan) → ikut tampil & dihitung insentif
    jadwal.forEach((j) => Object.entries(JU._hadir?.[j.id] || {}).forEach(([kl, h]) => {
      if (!h || !h.gantiDari) return;
      const [t, sid, kelasId, g] = kl.split("|"), k = `${t}|${sid}|${kelasId}`, sl = j.slot?.[k];
      if (!sl || (sl.p || []).includes(g) || t < dari || t > sampai || (guruId && g !== guruId)) return;
      const sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid)); if (!sesi) return;
      const jr = JU._jurnal?.[j.id]?.[kl] || null, guru = (LOOKUP.guruAll || []).find((x) => x.id === g), kelas = (LOOKUP.kelas || []).find((x) => x.id === kelasId);
      tambah.push({ _awas: true, _virtual: true, _pengganti: h.gantiDari, id: `awas|${j.id}|${kl}`, _jadwalUjian: j.id, _kunci: k, tanggal: t, guru_id: g, guru: { nama: guru?.nama || _juNamaGuru(g) }, kelas_id: kelasId,
        kelas: { nama_kelas: kelas?.nama_kelas || "Kelas " + _juAngkaKelas(kelasId) }, mapel: { nama_mapel: "📝 Mengawas " + _juLabelSlot(sl) + " (Pengganti)" },
        jadwal_pelajaran: { jam_mulai: sesi.mulai, jam_selesai: sesi.selesai }, jam_masuk: h.t || null, jam_pulang: h.pulang || null, jurnal_id: jr ? "awas" : null, hadir_bersyarat: true, status_kehadiran: "hadir" });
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
  if (r._ganti) badge += ` <span class="badge badge-ganti" title="${escapeHtml(r._ganti.ket || "")}">🔄 Digantikan ${escapeHtml(r._ganti.pengganti ? _juNamaGuru(r._ganti.pengganti) : r._ganti.nama || "Admin")}</span>`;
  if (r._pengganti) return `<span class="badge badge-ganti">🔄 Menggantikan ${escapeHtml(_juNamaGuru(r._pengganti))}</span> ` + badge;
  let aksi = "";
  const aju = r._aju;
  if (aju && aju.status === "menunggu") {
    aksi += isAdmin() || (typeof _mpBolehPutus === "function" && _mpBolehPutus())
      ? ` <button class="btn btn-accent" style="padding:2px 8px;font-size:11px" title="${escapeHtml(aju.alasan || "")}" onclick="mpPutuskan('${r._jadwalUjian}','${r._kunci}|${r.guru_id}',true).then(()=>renderRiwayatAbsen())">✓ ACC</button> <button class="btn btn-outline" style="padding:2px 8px;font-size:11px" onclick="mpPutuskan('${r._jadwalUjian}','${r._kunci}|${r.guru_id}',false).then(()=>renderRiwayatAbsen())">Tolak</button>`
      : ` <span class="wa-tanda">⏳ Pengajuan menunggu ACC</span>`;
  } else if (!lengkap && lewat) {
    if (isAdmin() && r._ganti) aksi += ` <button class="btn btn-outline" style="padding:2px 7px;font-size:13px;line-height:1;" title="Ubah pengganti" onclick="amPerbaikiSatu(${arg})">✏️</button>`;
    else if (isAdmin()) aksi += ` <button class="btn btn-outline" style="padding:2px 7px;font-size:13px;line-height:1;" title="Perbaiki: catat hadir mengawas (Hadir Bersyarat)" onclick="amPerbaikiSatu(${arg})">🛠️</button>`;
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
  const [t, sid, kelasId] = kunci.split("|"), sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid)), ke = j.sesi.findIndex((x) => x.id === sid) + 1;
  const h = (JU._hadir?.[jadwalId] || {})[`${kunci}|${guruId}`] || null, ganti = (typeof PMW !== "undefined" && PMW.ganti[jadwalId]?.[`${kunci}|${guruId}`]) || null;
  const guru = (LOOKUP.guruAll || []).filter((g) => g.id !== guruId && g.aktif !== false).sort((a, b) => String(a.nama).localeCompare(String(b.nama), "id"));
  const awal = ganti ? "ganti" : "hadir", e = _juEsc;
  openModal(`<div class="amp">
    <div class="amp-kepala"><span class="amp-ikon">🛠️</span><div><b>Perbaiki Absen Mengawas</b><small>${e(_juNamaGuru(guruId))}</small></div></div>
    <div class="amp-info">
      <div><span>Mapel</span><b>${e(_juLabelSlot(j.slot[kunci]))}</b></div><div><span>Kelas</span><b>${e(_juAngkaKelas(kelasId))}</b></div>
      <div><span>Hari</span><b>${e(_juHariPanjang(t))}</b></div><div><span>Jam Ujian</span><b>Sesi ${ke} · ${e(sesi.mulai)}–${e(sesi.selesai)}</b></div>
      <div><span>Absen Masuk</span><b>${h && h.t ? new Date(h.t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "Belum"}</b></div><div><span>Absen Pulang</span><b>${h && h.pulang ? new Date(h.pulang).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "Belum"}</b></div>
    </div>
    <div class="amp-pilih">
      <label class="amp-opsi"><input type="radio" name="amp-jenis" value="hadir" ${awal === "hadir" ? "checked" : ""} onchange="_ampUbah()"><span><b>✅ Hadir Sendiri</b><small>Dicatat Hadir Bersyarat (oleh admin). Jurnal diisi otomatis bila belum ada. Insentif untuk guru ini.</small></span></label>
      <label class="amp-opsi"><input type="radio" name="amp-jenis" value="ganti" ${awal === "ganti" ? "checked" : ""} onchange="_ampUbah()"><span><b>🔄 Digantikan Ustadz Lain</b><small>Guru ini tetap Alpha. <b>Insentif untuk pengganti.</b></small></span></label>
    </div>
    <div id="amp-ganti" style="${awal === "ganti" ? "" : "display:none"}">
      <div class="field"><label class="form-label">Digantikan Oleh</label><select id="amp-oleh" class="input"><option value="">Pilih Ustadz…</option>${guru.map((g) => `<option value="${g.id}" ${ganti?.pengganti === g.id ? "selected" : ""}>${e(g.nama)}</option>`).join("")}</select></div>
      <div class="field"><label class="form-label">Keterangan (boleh kosong)</label><input id="amp-ket" class="input" autocomplete="off" value="${e(ganti?.ket || "")}" placeholder="mis. sakit mendadak"></div>
    </div>
    <div class="amp-kaki">${ganti ? `<button class="btn btn-ghost" onclick="_ampSimpan('${jadwalId}','${kunci}','${guruId}',true)">🗑️ Hapus Pengganti</button>` : ""}<button class="btn btn-accent" style="flex:1" onclick="_ampSimpan('${jadwalId}','${kunci}','${guruId}')">💾 Simpan</button></div></div>`);
}
function _ampUbah() { const g = document.querySelector('input[name="amp-jenis"]:checked')?.value; qs("amp-ganti").style.display = g === "ganti" ? "" : "none"; }
async function _ampSimpan(jadwalId, kunci, guruId, hapusGanti) {
  const jenis = document.querySelector('input[name="amp-jenis"]:checked')?.value;
  try {
    setGlobalLoading(true, "Mencatat…");
    if (hapusGanti) { await pmwCatatGanti(jadwalId, kunci, guruId, null); toast("Pengganti dihapus", "ok"); }
    else if (jenis === "ganti") {
      const p = qs("amp-oleh").value; if (!p) { toast("Pilih ustadz penggantinya dulu", "err"); return; }
      await pmwCatatGanti(jadwalId, kunci, guruId, { pengganti: p, nama: "", ket: qs("amp-ket").value.trim() });
      toast(`✓ Dicatat digantikan ${_juNamaGuru(p)} · insentif mengawas untuk pengganti`, "ok");
    } else {
      const j = JU.daftar.find((x) => x.id === jadwalId), [t, sid] = kunci.split("|"), sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid));
      if (typeof PMW !== "undefined" && PMW.ganti[jadwalId]?.[`${kunci}|${guruId}`]) await pmwCatatGanti(jadwalId, kunci, guruId, null);
      await _amCatatHadir(jadwalId, kunci, guruId, sesi, t);
      toast("✓ Hadir mengawas dicatat (Hadir Bersyarat)", "ok");
    }
    closeModal(); renderRiwayatAbsen();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}
async function _amCatatHadir(jadwalId, kunci, guruId, sesi, t) {
  const oleh = "Admin: " + (STATE.guruNama || ""), lama = (JU._hadir?.[jadwalId] || {})[`${kunci}|${guruId}`] || null;
  const isi = { ...(lama || { t: new Date(`${t}T${sesi.mulai}:00+08:00`).toISOString() }), pulang: lama?.pulang || new Date(`${t}T${sesi.selesai}:00+08:00`).toISOString(), oleh: lama?.oleh || oleh, manual: oleh, bersyarat: true, manualAt: new Date().toISOString() };
  (JU._hadir = JU._hadir || {})[jadwalId] = await _kvGabung("ujian:hadir:" + jadwalId, { [`${kunci}|${guruId}`]: isi });
  await amJurnalOtomatis(jadwalId, kunci, guruId);
}
// Sekaligus: pengawas yang SUDAH absen masuk tapi lupa jurnal / absen pulang → dibantu semua (Hadir Bersyarat)
function _amLupaDaftar() { return (typeof RIWAYAT_ABSEN_CACHE !== "undefined" ? RIWAYAT_ABSEN_CACHE : []).filter((r) => r._awas && !r._pengganti && r.jam_masuk && !(r.jam_pulang && r.jurnal_id) && _sesiSudahLewat(r.tanggal, r.jadwal_pelajaran?.jam_selesai)); }
function amBantuLupaSekaligus() {
  const L = _amLupaDaftar(); if (!L.length) { toast("Tidak ada pengawas yang lupa jurnal / absen pulang", "info"); return; }
  openModal(`<div class="amp"><div class="amp-kepala"><span class="amp-ikon">⚡</span><div><b>Bantu Lupa Jurnal / Pulang Mengawas</b><small>Sudah absen masuk, tapi lupa jurnal atau absen pulang</small></div></div>
    <label class="amp-semua"><input type="checkbox" checked onchange="qsa('.amp-cek').forEach(c=>c.checked=this.checked);_ampHitung()"> Pilih Semua (${L.length})</label>
    <div class="amp-daftar">${L.map((r, i) => `<label class="amp-baris"><input type="checkbox" class="amp-cek" data-i="${i}" checked onchange="_ampHitung()">
      <span><b>${_juEsc(r.guru?.nama || "")}</b><small>${_juEsc(_juHariPendek(r.tanggal))} · ${_juEsc(r.jadwal_pelajaran.jam_mulai)}–${_juEsc(r.jadwal_pelajaran.jam_selesai)} · ${_juEsc(r.mapel.nama_mapel.replace("📝 ", ""))} · ${_juEsc(r.kelas.nama_kelas)}</small></span>
      <em>${r.jurnal_id ? "Lupa Pulang" : r.jam_pulang ? "Lupa Jurnal" : "Lupa Jurnal & Pulang"}</em></label>`).join("")}</div>
    <div class="amp-kaki"><button class="btn btn-accent" id="amp-mulai" style="flex:1" onclick="_ampSekaligus()">⚡ Catat Hadir ${L.length} Sesi Sekaligus</button></div></div>`);
  JU._ampL = L;
}
function _ampHitung() { const b = qs("amp-mulai"); if (b) b.textContent = `⚡ Catat Hadir ${qsa(".amp-cek").filter((c) => c.checked).length} Sesi Sekaligus`; }
async function _ampSekaligus() {
  const pilih = qsa(".amp-cek").filter((c) => c.checked).map((c) => JU._ampL[+c.dataset.i]); if (!pilih.length) { toast("Centang minimal satu", "err"); return; }
  try {
    setGlobalLoading(true, `Mencatat ${pilih.length} sesi…`);
    for (const r of pilih) { const j = JU.daftar.find((x) => x.id === r._jadwalUjian), [t, sid] = r._kunci.split("|"); await _amCatatHadir(r._jadwalUjian, r._kunci, r.guru_id, _juSesiPada(j, t, j.sesi.find((x) => x.id === sid)), t); }
    toast(`✓ ${pilih.length} sesi mengawas dicatat hadir (jurnal terisi otomatis)`, "ok"); closeModal(); renderRiwayatAbsen();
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
    materi: `Mengawas ${String(nama || "ujian").replace(/\s*\([^)]*\)\s*/g, " ").trim()} · ${mapel} Kelas ${kelas}, Sesi ${ke}`,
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

// ── Gaya: dialog perbaiki mengawas + Riwayat Absen lebih modern ──
(function () {
  const css = `
.amp-kepala{display:flex;align-items:center;gap:12px;margin:-4px 0 14px}.amp-ikon{width:48px;height:48px;border-radius:14px;display:grid;place-content:center;font-size:24px;background:linear-gradient(135deg,#FDE68A,#F59E0B);box-shadow:0 8px 18px -8px rgba(217,119,6,.8)}
.amp-kepala b{display:block;font-size:16px}.amp-kepala small{color:var(--text-secondary);font-size:12.5px}
.amp-info{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.amp-info>div{background:var(--surface-2,#F1F5F9);border-radius:12px;padding:8px 10px}.amp-info span{display:block;font-size:10.5px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.4px;font-weight:700}.amp-info b{font-size:13px}
.amp-pilih{display:grid;gap:8px;margin-bottom:10px}.amp-opsi{display:flex;gap:10px;align-items:flex-start;border:2px solid var(--border-soft,#E2E8F0);border-radius:14px;padding:10px 12px;cursor:pointer;transition:.15s}.amp-opsi:has(input:checked){border-color:#2563EB;background:color-mix(in srgb,#2563EB 7%,transparent)}
.amp-opsi input{margin-top:3px;accent-color:#2563EB}.amp-opsi b{display:block;font-size:13.5px}.amp-opsi small{font-size:11.5px;color:var(--text-secondary);line-height:1.4}
.amp-kaki{display:flex;gap:8px;margin-top:12px}.amp-semua{display:flex;align-items:center;gap:8px;font-weight:700;font-size:12.5px;margin-bottom:8px}
.amp-daftar{max-height:50vh;overflow:auto;display:grid;gap:6px}.amp-baris{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;background:var(--surface-2,#F8FAFC);border:1px solid var(--border-soft,#EEF2F7);cursor:pointer}
.amp-baris span{flex:1;min-width:0}.amp-baris b{display:block;font-size:13px}.amp-baris small{font-size:11px;color:var(--text-secondary)}.amp-baris em{font-style:normal;font-size:10.5px;font-weight:700;color:#B45309;background:#FEF3C7;border-radius:999px;padding:2px 8px;white-space:nowrap}
.badge-ganti{background:#EDE9FE;color:#5B21B6;border:1px solid #DDD6FE}
.ra-jam-sesi{display:block;font-size:10.5px;color:var(--text-secondary);font-weight:600;margin-top:2px}
#riwayat-absen-table .card{border-radius:18px;box-shadow:0 10px 30px -18px rgba(15,23,42,.35)}
#riwayat-absen-table .simple-table{border-collapse:separate;border-spacing:0}
#riwayat-absen-table .simple-table thead th{background:linear-gradient(180deg,#F8FAFC,#EEF2F7);font-size:11px;text-transform:uppercase;letter-spacing:.4px;color:#475569;position:sticky;top:0;z-index:2;border-bottom:1px solid #E2E8F0}
#riwayat-absen-table .simple-table tbody tr{transition:background .15s}#riwayat-absen-table .simple-table tbody tr:hover td{background:color-mix(in srgb,#2563EB 5%,var(--bg,#fff))}
#riwayat-absen-table .simple-table td{border-bottom:1px solid color-mix(in srgb,#94A3B8 18%,transparent);padding-top:9px;padding-bottom:9px;vertical-align:middle}
#riwayat-absen-table .badge{border-radius:999px;font-weight:700;padding:3px 9px}
#riwayat-absen-table .chip-filter button,.chip-filter button{border-radius:999px}
#riwayat-absen-table .ra-kartu{border-radius:16px;box-shadow:0 8px 20px -14px rgba(15,23,42,.4)}

.rkx{border-radius:18px;padding:0;overflow:hidden;box-shadow:0 12px 32px -20px rgba(15,23,42,.45);margin-bottom:14px}
.rkx-kepala{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:16px 18px;background:linear-gradient(135deg,#0B3B2E,#0F766E 60%,#B7791F 140%);color:#fff}
.rkx-kepala>div:first-child{flex:1;min-width:240px}.rkx-kepala b{font-size:15px}.rkx-kepala small{display:block;font-size:11px;opacity:.85;margin-top:4px;line-height:1.45;max-width:520px}
.rkx-stat{display:flex;gap:8px;flex-wrap:wrap}.rkx-stat>div{background:rgba(255,255,255,.95);color:#0F172A;border-radius:14px;padding:8px 12px;min-width:92px;box-shadow:0 6px 16px -10px rgba(0,0,0,.5);border-top:3px solid var(--w)}
.rkx-stat b{display:block;font-size:19px;color:var(--w);line-height:1.1}.rkx-stat span{font-size:10.5px;color:#64748B;font-weight:700}
.rkx-tabel{width:100%;border-collapse:separate;border-spacing:0;font-size:12.5px;min-width:820px}
.rkx-tabel th{position:sticky;top:0;background:#F8FAFC;color:#475569;font-size:10.5px;text-transform:uppercase;letter-spacing:.4px;padding:9px 8px;text-align:center;border-bottom:1px solid #E2E8F0;white-space:nowrap}
.rkx-tabel th.b{background:#FEF9C3;color:#854D0E}.rkx-tabel th.c{background:#EDE9FE;color:#5B21B6}.rkx-tabel .kiri{text-align:left}
.rkx-tabel td{padding:8px;text-align:center;border-bottom:1px solid color-mix(in srgb,#94A3B8 16%,transparent)}.rkx-tabel tbody tr:hover td{background:color-mix(in srgb,#0F766E 5%,var(--bg,#fff))}
.rkx-guru{display:flex;align-items:center;gap:9px}.rkx-guru b{font-size:12.5px}
.rkx-av{width:30px;height:30px;border-radius:10px;flex-shrink:0;display:grid;place-content:center;color:#fff;font-weight:800;font-size:11px;background:linear-gradient(135deg,hsl(var(--h),62%,48%),hsl(calc(var(--h) + 40),68%,36%))}
.rkx-n{display:inline-block;min-width:30px;padding:3px 8px;border-radius:999px;font-weight:800;font-size:12px}.rkx-n.nol{opacity:.35}
.rkx-n.h{background:#DCFCE7;color:#15803D}.rkx-n.b{background:#FEF08A;color:#78350F}.rkx-n.c{background:#DDD6FE;color:#4C1D95}.rkx-n.i{background:#DBEAFE;color:#1D4ED8}.rkx-n.s{background:#F3E8FF;color:#7E22CE}.rkx-n.a{background:#FEE2E2;color:#B91C1C}
.rkx-persen{display:flex;align-items:center;gap:8px;min-width:150px}.rkx-bar{flex:1;height:8px;border-radius:999px;background:#E2E8F0;overflow:hidden}.rkx-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--w),color-mix(in srgb,var(--w) 55%,#fff))}.rkx-persen b{font-size:12.5px;min-width:38px;text-align:right}
@media(max-width:520px){.amp-info{grid-template-columns:1fr 1fr}.amp-info b{font-size:12px}}
/* ── Kotak Pilih Guru & Bulan ── */
.raf{position:relative;overflow:hidden;border-radius:22px;padding:16px 18px;margin-bottom:14px;color:#fff;display:flex;gap:16px;align-items:center;flex-wrap:wrap;
  background:radial-gradient(120% 140% at 0% 0%,#14B8A6 0%,transparent 45%),radial-gradient(90% 120% at 100% 100%,#D4A017 0%,transparent 50%),linear-gradient(135deg,#052E25,#0B3B2E 45%,#123F5A);
  box-shadow:0 18px 40px -22px rgba(5,46,37,.9),inset 0 1px 0 rgba(255,255,255,.18)}
.raf::before{content:"";position:absolute;width:220px;height:220px;right:-60px;top:-110px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.22),transparent 65%);pointer-events:none}
.raf-judul{display:flex;align-items:center;gap:12px;flex:1 1 220px;min-width:0}
.raf-ikon{width:48px;height:48px;border-radius:16px;display:grid;place-content:center;font-size:24px;flex-shrink:0;background:linear-gradient(145deg,rgba(255,255,255,.35),rgba(255,255,255,.08));border:1px solid rgba(255,255,255,.35);box-shadow:0 10px 20px -10px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.5)}
.raf-judul b{display:block;font-size:17px;letter-spacing:.2px}.raf-judul small{font-size:11.5px;opacity:.8}
.raf-isi{display:flex;gap:12px;flex-wrap:wrap;flex:2 1 420px}
.raf-kolom{flex:1 1 200px;min-width:0}.raf-kolom>label{display:block;font-size:10.5px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;opacity:.8;margin:0 0 5px 4px}
.raf-pil,.raf-bulan{display:flex;align-items:center;gap:8px;height:52px;padding:0 8px;border-radius:16px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 8px 18px -12px rgba(0,0,0,.6);transition:.15s;position:relative}
.raf-pil:hover,.raf-bulan:hover{background:rgba(255,255,255,.18)}.raf-pil:focus-within{border-color:#FDE68A;box-shadow:0 0 0 3px rgba(253,230,138,.3)}
.raf-av{width:36px;height:36px;border-radius:12px;flex-shrink:0;display:grid;place-content:center;font-weight:800;font-size:12px;color:#fff;background:linear-gradient(135deg,hsl(var(--h,45),70%,52%),hsl(calc(var(--h,45) + 40),70%,36%));box-shadow:0 6px 12px -6px rgba(0,0,0,.6)}
.raf-pil select{flex:1;min-width:0;height:100%;appearance:none;-webkit-appearance:none;background:transparent;border:0;outline:0;color:#fff;font:700 14px inherit;font-family:inherit;cursor:pointer;padding-right:22px}
.raf-pil select option{color:#0F172A}.raf-pil select:disabled{cursor:default;opacity:1}
.raf-panah{position:absolute;right:14px;pointer-events:none;opacity:.8}.raf-pil:has(select:disabled) .raf-panah{display:none}
.raf-geser{width:36px;height:36px;border-radius:12px;border:0;flex-shrink:0;cursor:pointer;font-size:22px;line-height:1;color:#0B3B2E;font-weight:800;background:linear-gradient(180deg,#FFFFFF,#E2E8F0);box-shadow:0 4px 0 #94A3B8,0 8px 14px -6px rgba(0,0,0,.6);transition:transform .1s,box-shadow .1s}
.raf-geser:active{transform:translateY(3px);box-shadow:0 1px 0 #94A3B8}
.raf-bln{flex:1;min-width:0;text-align:center;cursor:pointer;position:relative;line-height:1.15}.raf-bln b{display:block;font-size:15px}.raf-bln small{font-size:10.5px;opacity:.75}
.raf-bln input{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;border:0}
/* ── Daftar sesi ── */
.chip-filter{gap:8px;padding-bottom:12px}
.chip-filter button{padding:8px 14px;border-radius:14px;background:var(--surface);box-shadow:0 6px 14px -12px rgba(15,23,42,.6);border:1px solid var(--border-soft)}
.chip-filter button.aktif{background:linear-gradient(135deg,#0F766E,#0B3B2E);border-color:transparent;box-shadow:0 10px 18px -10px rgba(15,118,110,.9)}
.rat{padding:0!important;overflow:hidden}.rat>div:nth-child(2){padding:8px 12px 0;margin-bottom:4px!important}.rat>table{margin:0}
.rat-kepala{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:13px 16px;background:linear-gradient(135deg,#0B3B2E,#0F766E 70%,#B7791F 150%);color:#fff}
.rat-kepala b{font-size:14px}.rat-kepala small{display:block;font-size:11px;opacity:.82;margin-top:2px}
.rat-legenda{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10.5px;font-weight:700;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);padding:5px 10px;border-radius:999px}
.rat-legenda i{width:9px;height:9px;border-radius:3px;display:inline-block;margin-left:6px}.rat-legenda i:first-child{margin-left:0}
.rat-legenda i.selesai{background:#22C55E}.rat-legenda i.lupa{background:#F59E0B}.rat-legenda i.alpha{background:#EF4444}.rat-legenda i.izin{background:#8B5CF6}.rat-legenda i.bersyarat{background:#EAB308}
#riwayat-absen-table .rat tbody tr td:first-child{box-shadow:inset 4px 0 0 var(--st,#CBD5E1)}
.rat-st-selesai{--st:#22C55E}.rat-st-lupa,.rat-st-proses{--st:#F59E0B}.rat-st-alpha{--st:#EF4444}.rat-st-izin{--st:#8B5CF6}.rat-st-bersyarat{--st:#EAB308}
#riwayat-absen-table .rat tr.rat-st-alpha td{background:color-mix(in srgb,#EF4444 4%,var(--surface,#fff))}
.rat-tgl{font-size:12.5px}.rat-guru{display:flex;align-items:center;gap:8px;min-width:0}.rat-guru span{overflow:hidden;text-overflow:ellipsis;font-weight:600}
.rat-mapel{font-size:12.5px}.rat-kelas{display:inline-block;padding:3px 9px;border-radius:9px;font-size:11px;font-weight:800;background:#E0F2FE;color:#075985}
.rat-jam{display:inline-block;padding:3px 8px;border-radius:9px;font-size:11.5px;font-weight:800;font-variant-numeric:tabular-nums}
.rat-jam.masuk{background:#DCFCE7;color:#166534}.rat-jam.pulang{background:#E0E7FF;color:#3730A3}.rat-jam.kosong{color:#94A3B8;background:#F1F5F9}
/* kartu HP */
.ra-kartu-tgl{display:flex;align-items:center;gap:8px}.ra-kartu-tgl::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 40%,transparent),transparent)}
#riwayat-absen-table .ra-kartu{border-left-width:5px;border-radius:18px;padding:12px 14px;box-shadow:0 12px 24px -18px rgba(15,23,42,.55)}
.ra-kartu-waktu{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.ra-kartu-waktu span{background:var(--surface-2,#F1F5F9);border-radius:11px;padding:6px 8px;display:flex;flex-direction:column;font-size:10px;text-transform:uppercase;letter-spacing:.4px;font-weight:700}
.ra-kartu-waktu span b{font-size:13.5px;letter-spacing:0;text-transform:none}
@media(max-width:640px){.raf{padding:14px;border-radius:20px;gap:12px}.raf-isi{flex-basis:100%}.raf-kolom{flex-basis:100%}.raf-judul small{display:none}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

// ── Kotak Pilih Guru & Bulan (Riwayat Absen): nama bulan besar, tombol ‹ ›, avatar guru ──
const _RAF_BLN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
function _rafSegarkan() {
  const inp = document.getElementById("ra-bulan"), sel = document.getElementById("ra-guru");
  if (inp && inp.value) {
    const [y, m] = inp.value.split("-").map(Number), kini = new Date(), selisih = (y - kini.getFullYear()) * 12 + (m - 1 - kini.getMonth());
    const t = document.getElementById("raf-bln-teks"), k = document.getElementById("raf-bln-ket");
    if (t) t.textContent = `${_RAF_BLN[m - 1]} ${y}`;
    if (k) k.textContent = selisih === 0 ? "Bulan ini" : selisih === -1 ? "Bulan lalu" : selisih < 0 ? `${-selisih} bulan lalu` : "Bulan depan";
  }
  const av = document.getElementById("raf-av");
  if (av && sel) {
    const nama = sel.value ? (sel.options[sel.selectedIndex]?.text || "") : "";
    if (!nama) { av.textContent = "👥"; av.style.setProperty("--h", 160); return; }
    av.textContent = nama.trim().split(/\s+/).slice(0, 2).map((x) => x[0] || "").join("").toUpperCase();
    av.style.setProperty("--h", [...nama].reduce((q, c) => q + c.charCodeAt(0), 0) % 360);
  }
}
function _rafGeser(n) {
  const inp = document.getElementById("ra-bulan"); if (!inp || !inp.value) return;
  const [y, m] = inp.value.split("-").map(Number), d = new Date(y, m - 1 + n, 1);
  inp.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  _rafSegarkan(); if (typeof renderRiwayatAbsen === "function") renderRiwayatAbsen();
}
