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
          ${aksiTile({ icon: "🏠", label: "Absen Pulang", sub: subPulang, color: "#F59E0B", bg: "rgba(245,158,11,.12)", onclick: `juPulangMengawas('${x.j.id}','${x.kunci}')`, disabled: !hadir || !jr || !!hadir?.pulang || jendela !== "buka", done: !!hadir?.pulang })}
        </div>
        ${hadir && !jr ? `<div style="margin-top:8px;font-size:11px;color:var(--warn);font-weight:700;">⚠️ Isi Jurnal Mengawas dulu sebelum Absen Pulang.</div>` : ""}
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
  openModal(`<h3>✍️ Catat Manual Absen Mengawas</h3><div style="font-size:11.5px;color:var(--text-secondary);margin:-8px 0 10px;">${_juEsc(j.judul)} · pengawas yang belum absen masuk / pulang. Centang lalu simpan — tercatat sebagai <b>dicatat admin</b>. Jurnal mengawas tetap diisi guru sendiri.</div>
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
      patch[`${b.k}|${b.g}`] = { ...(b.h || { t: mulai }), pulang: (b.h && b.h.pulang) || selesai, oleh: (b.h && b.h.oleh) || oleh, manual: oleh, manualAt: new Date().toISOString() };
    });
    (JU._hadir = JU._hadir || {})[jadwalId] = await _kvGabung("ujian:hadir:" + jadwalId, patch); // digabung, tidak menimpa data lain
    toast(`✓ ${pilih.length} absen mengawas dicatat. Ingatkan guru mengisi Jurnal Mengawas agar dihitung lengkap.`, "ok");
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

// ── Riwayat Absen: bagian "Riwayat Mengawas Ujian" di bawah tabel (guru & bulan mengikuti filter halaman) ──
async function amRiwayatMengawas() {
  const target = qs("riwayat-absen-table"); if (!target) return;
  target.parentNode.querySelector("#am-riwayat")?.remove();
  const guruId = isAdmin() ? (qs("ra-guru")?.value || null) : (STATE.guruId || null);
  const bulan = qs("ra-bulan")?.value || bulanIniISO();
  if (!JU.daftar.length) JU.daftar = (await _kvAmbil(_JU_KUNCI, []).catch(() => [])) || [];
  const jadwal = JU.daftar.filter((j) => (j.hari || []).some((t) => t.startsWith(bulan)));
  if (!jadwal.length) return;
  const ids = jadwal.map((j) => j.id);
  await _juMuatHadir(ids); if (typeof _jmMuat === "function") await _jmMuat(ids);
  const hariIni = tanggalISO(), baris = [];
  jadwal.forEach((j) => Object.entries(j.slot || {}).forEach(([k, s]) => {
    const [t, sid, kelasId] = k.split("|");
    if (!t.startsWith(bulan) || !j.hari.includes(t) || t > hariIni || !_juLabelSlot(s)) return;
    const sesi = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid)), ke = j.sesi.findIndex((x) => x.id === sid) + 1;
    (s.p || []).forEach((g) => {
      if (guruId && g !== guruId) return;
      const h = JU._hadir?.[j.id]?.[`${k}|${g}`] || null, jr = JU._jurnal?.[j.id]?.[`${k}|${g}`] || null;
      baris.push({ t, ke, sesi, kelasId, g, s, h, jr });
    });
  }));
  if (!baris.length) return;
  baris.sort((a, b) => b.t.localeCompare(a.t) || a.ke - b.ke || _juNamaGuru(a.g).localeCompare(_juNamaGuru(b.g), "id"));
  const jam = (iso) => (iso ? new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" }) : "--:--");
  const status = (b) => {
    const lengkap = b.h && b.h.pulang && b.jr;
    if (lengkap && (b.h.manual || b.h.bersyarat || b.h.disetujui)) return '<span class="badge" style="background:#fef3c7;color:#92400e">▲ Hadir Bersyarat</span>';
    if (lengkap) return '<span class="badge badge-green">✓ Selesai</span>';
    if (b.h && !b.jr) return '<span class="badge badge-gray">Belum Jurnal</span>';
    if (b.h) return '<span class="badge badge-gray">Belum Pulang</span>';
    return b.t < hariIni || (b.t === hariIni && _juMenit(_juJamWita()) > _juMenit(b.sesi.selesai)) ? '<span class="badge badge-red">✕ Tidak Absen</span>' : '<span class="badge badge-gray">Akan Datang</span>';
  };
  const nLengkap = baris.filter((b) => b.h && b.h.pulang && b.jr).length;
  const div = document.createElement("div");
  div.id = "am-riwayat"; div.className = "card"; div.style.marginTop = "14px";
  div.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <div><b>📝 Riwayat Mengawas Ujian</b><div style="font-size:11px;color:var(--text-secondary)">${baris.length} sesi · <b>${nLengkap} lengkap</b> (absen masuk + jurnal + absen pulang) — yang lengkap dihitung insentif sebagai JP mengawas</div></div></div>
    <div style="overflow-x:auto"><table class="simple-table" style="width:100%;font-size:12px"><thead><tr><th>#</th><th>Tanggal</th>${guruId ? "" : "<th>Guru</th>"}<th>Mengawas</th><th>Kelas</th><th>Sesi</th><th>Masuk</th><th>Pulang</th><th>Status</th></tr></thead><tbody>
    ${baris.map((b, i) => `<tr><td>${i + 1}</td><td><b>${_juEsc(_juHariPendek(b.t))}</b></td>${guruId ? "" : `<td>${_juEsc(_juNamaGuru(b.g))}</td>`}<td>${_juEsc(_juLabelSlot(b.s))}</td><td>Kelas ${_juEsc(_juAngkaKelas(b.kelasId))}</td><td>Sesi ${b.ke} <small>(${_juEsc(b.sesi.mulai)}–${_juEsc(b.sesi.selesai)})</small></td><td>${jam(b.h?.t)}</td><td>${jam(b.h?.pulang)}</td><td>${status(b)}</td></tr>`).join("")}
    </tbody></table></div>`;
  target.after(div);
}
(function () {
  const pasang = () => {
    if (typeof window.renderRiwayatAbsen !== "function" || window.renderRiwayatAbsen._am) return;
    const asli = window.renderRiwayatAbsen;
    window.renderRiwayatAbsen = async function () { const r = await asli.apply(this, arguments); try { await amRiwayatMengawas(); } catch (e) { console.warn("Riwayat mengawas:", e); } return r; };
    window.renderRiwayatAbsen._am = true;
  };
  pasang(); setTimeout(pasang, 1000);
})();
