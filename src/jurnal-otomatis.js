// ============================================================
//  ⚡ JURNAL OTOMATIS — satu klik mengisi form Jurnal Kelas (guru tetap memeriksa lalu Simpan)
//  Materi  : ujian/latihan hari ini + presentasi Modul Ajar hari ini → penanda pertemuan berikutnya
//            di buku Modul Ajar → "Lanjutan: <materi jurnal terakhir>".
//  Metode  : kebiasaan guru di kelas & mapel ini (10 jurnal terakhir), + Ulangan/Penugasan kalau
//            hari ini ada ujian/latihan.
//  Absensi : semua Hadir, kecuali santri yang sudah tercatat izin/sakit di jurnal jam sebelumnya
//            pada kelas yang sama hari ini.
// ============================================================
function _pasangTombolJurnalOtomatis(ctx, modeEdit) {
  ctx = { ...ctx, modeEdit: !!modeEdit };
  const info = qs("modal-panel")?.querySelector("h3")?.nextElementSibling;
  if (!info || qs("btn-jurnal-otomatis")) return;
  const btn = document.createElement("button");
  btn.type = "button"; btn.id = "btn-jurnal-otomatis"; btn.className = "btn btn-outline";
  btn.textContent = t(modeEdit ? "ijOtoUbah" : "ijOto");
  btn.onclick = () => isiJurnalOtomatis(ctx, btn);
  const ket = document.createElement("div");
  ket.id = "jurnal-otomatis-ket";
  ket.textContent = t(modeEdit ? "ijOtoUbahKet" : "ijOtoKet");
  info.insertAdjacentElement("afterend", btn);
  btn.insertAdjacentElement("afterend", ket);
  // absen santri yang sudah diisi saat presentasi → langsung dipasang ke tabel absensi
  const cepat = !modeEdit && typeof _paStatusAbsenCepat === "function" ? _paStatusAbsenCepat(ctx.jadwalId, ctx.tanggal || tanggalISO()) : null;
  if (cepat) {
    let tdk = 0;
    Object.entries(cepat).forEach(([id, st]) => { const r = document.querySelector(`input[name="st-${id}"][value="${st}"]`); if (r) { r.checked = true; if (st !== "hadir") tdk++; } });
    ket.textContent = brT("ijCepat", tdk);
  }
}

const _joAman = (p) => Promise.resolve(p).then((r) => (r && !r.error ? r.data || [] : []), () => []);
const _joNorm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

// Ajukan Hadir: alasan diisi bukti mengajar dari log presentasi (kalau guru belum menulis alasan sendiri)
function _joBuktiPresentasi(p) {
  const ta = qs("aju-alasan"); if (!ta || ta.value.trim()) return;
  const jam = (t) => new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit" }).format(new Date(t));
  ta.value = `Lupa absen masuk. Bukti mengajar: presentasi Modul Ajar "${p.judul}"${p.mulai ? ` pukul ${jam(p.mulai)}–${jam(p.t)} WITA` : ` selesai pukul ${jam(p.t)} WITA`}${p.halaman ? `, ${p.halaman} halaman ditampilkan` : ""}.`;
  qsa(".aju-alasan-chip button").forEach((b) => b.classList.toggle("aktif", /lupa absen masuk/i.test(b.dataset.v || "")));
}
// Teks materi dari presentasi hari ini (kelas & mapel sama). Urutan: materi yang sudah dikonfirmasi guru
// → judul halaman yang lama dibuka → penanda/halaman. Beberapa presentasi di hari yang sama digabung (urut waktu).
function _joLogPresentasi(kelasId, mapelId, tgl) {
  try { return JSON.parse(localStorage.getItem("maPresentasi") || "[]").filter((x) => x.kelas_id === kelasId && x.mapel_id === mapelId && tanggalISO(new Date(x.t)) === tgl).sort((a, b) => a.t - b.t); }
  catch (e) { return []; }
}
function _joTeksPresentasi(p) {
  if (p.materi) return p.materi;
  if (p.materiOtomatis) return p.materiOtomatis; // bab & poin dari peta isi buku (modul-peta.js)
  const hal = p.sampai > 1 ? ` (hal. ${p.dari}${p.sampai !== p.dari ? "–" + p.sampai : ""})` : "";
  if (p.tanda) return `${p.buku || p.judul}: ${p.tanda}${hal}`;
  if ((p.judulHal || []).length) return `${p.buku || p.judul}: ${p.judulHal.slice(0, 3).join(", ")}${hal}`;
  return `${p.judul}${hal}`;
}
async function isiJurnalOtomatis(ctx, btn) {
  const { sesiId, kelasId, mapelId } = ctx;
  const tgl = ctx.tanggal || tanggalISO();
  btn.disabled = true; btn.textContent = t("ijSusun");
  const [riwayat, hariIni, ujianHariIni, modul] = await Promise.all([
    _joAman(supa.from("jurnal_kelas").select("materi_pokok,metode_mengajar,tanggal,kelas_id,mapel_id,sesi_id").eq("guru_id", STATE.guruId).lte("tanggal", tgl).order("tanggal", { ascending: false }).limit(40)),
    _joAman(supa.from("jurnal_kelas").select("sesi_id,absensi_siswa(siswa_id,status)").eq("kelas_id", kelasId).eq("tanggal", tgl)),
    _joAman(supa.from("ujian_sesi").select("id,mode,created_at,bank:ujian_bank(judul,bab,mapel_id)").eq("kelas_id", kelasId).gte("created_at", `${tgl}T00:00:00+08:00`).lte("created_at", `${tgl}T23:59:59+08:00`)),
    _joAman(supa.from("modul_ajar").select("judul,file_url").eq("kelas_id", kelasId).eq("mapel_id", mapelId)),
  ]);
  if (!qs("jurnal-materi")) return; // form sudah ditutup
  const lalu = riwayat.filter((j) => j.kelas_id === kelasId && j.mapel_id === mapelId && j.sesi_id !== sesiId);
  const sumber = [];

  // ── Materi ──
  const bagian = [];
  // Latihan/ujian hanya dihitung bila dibuka di sekitar jam pelajaran ini DAN ada santri yang mengerjakan
  let jadwal = (STATE.jadwalHariIni || []).find((x) => x.id === ctx.jadwalId);
  if (!jadwal && ctx.jadwalId) jadwal = (await _joAman(supa.from("jadwal_pelajaran").select("jam_mulai,jam_selesai").eq("id", ctx.jadwalId).limit(1)))[0];
  const keMenit = (iso) => { const d = new Date(iso); const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit", hour12: false }).format(d).split(":").map(Number); return h * 60 + m; };
  const jamMenit = (j) => { const [h, m] = String(j || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
  const ujian = [];
  for (const u of ujianHariIni.filter((x) => x.bank && x.bank.mapel_id === mapelId)) {
    if (jadwal && jadwal.jam_mulai) { const t = keMenit(u.created_at); if (t < jamMenit(jadwal.jam_mulai) - 30 || t > jamMenit(jadwal.jam_selesai) + 15) continue; }
    let peserta = 0;
    try { const r = await supa.rpc("ujian_status_kelas", { p_sesi: u.id }); peserta = Object.keys(r.data || {}).length; } catch (e) {}
    if (peserta > 0) ujian.push(u);
  }
  // satu baris per bank soal; kalau hari ini ada ujian & latihan dari bank yang sama, cukup "Ujian"
  const bagianUjian = [...new Set(ujian.map((u) => u.bank.judul))].map((judul) => `${ujian.some((u) => u.bank.judul === judul && u.mode === "ujian") ? "Ujian" : "Latihan soal"} ${judul}`);
  if (ujian.length) sumber.push(t("ijSUjian"));

  let inti = "";
  try {
    const logs = _joLogPresentasi(kelasId, mapelId, tgl);
    if (logs.length) _joBuktiPresentasi(logs[logs.length - 1]);
    if (logs.length) { inti = [...new Set(logs.map(_joTeksPresentasi))].join("; "); sumber.push(t(logs.some((x) => x.materi) ? "ijSYakin" : "ijSHal")); }
  } catch (e) {}
  if (!inti && modul.length && typeof _maMuatMeta === "function") {
    // penanda pertemuan pertama di buku yang belum pernah muncul di jurnal kelas & mapel ini
    for (const m of modul) {
      const meta = await _maMuatMeta(m.file_url);
      const tanda = (meta && meta.tanda) || [];
      const belum = tanda.find((t) => t.judul && !lalu.some((j) => _joNorm(j.materi_pokok).includes(_joNorm(t.judul))));
      if (belum) { inti = belum.judul; sumber.push(brT("ijSTanda", m.judul)); break; }
    }
  }
  // lanjutan dari jurnal terakhir yang berisi materi (jurnal ujian/ulangan dilewati)
  const materiLalu = lalu.find((j) => j.materi_pokok && !/^(ujian|ulangan|latihan soal|uh|uts|uas|pts|pas)\b/i.test(j.materi_pokok.replace(/^lanjutan:\s*/i, "")));
  if (!inti && !bagianUjian.length && materiLalu) {
    inti = (/^lanjutan/i.test(materiLalu.materi_pokok) ? "" : "Lanjutan: ") + materiLalu.materi_pokok;
    sumber.push(brT("ijSLanjut", _abTgl(String(materiLalu.tanggal).slice(0, 10), { day: "numeric", month: "short" })));
  }
  if (inti) bagian.push(inti);
  bagian.push(...bagianUjian); // latihan/ujian ditulis SETELAH materi
  const ta = qs("jurnal-materi");
  let materiDiisi = false;
  // materi kosong atau terlalu singkat (mis. "a") diganti; materi yang sudah ditulis guru dibiarkan
  if (bagian.length && ta.value.replace(/[^\p{L}\p{N}]/gu, "").length < 4) { ta.value = bagian.join("; "); materiDiisi = true; }
  else if (bagian.length && ta.value.trim() !== bagian.join("; ")) {
    qs("jo-usul")?.remove();
    const u = document.createElement("button"); u.type = "button"; u.id = "jo-usul"; u.className = "ij-usul";
    u.textContent = brT("ijUsul", bagian.join("; ").slice(0, 140));
    u.onclick = () => { ta.value = bagian.join("; "); u.remove(); ta.focus(); };
    ta.insertAdjacentElement("afterend", u);
  }

  // ── Metode ──
  const contoh = (lalu.length >= 2 ? lalu : riwayat).slice(0, 10);
  const hitung = {};
  contoh.forEach((j) => [...new Set((j.metode_mengajar || []).map(_bersihkanLabelMetode))].forEach((m) => { hitung[m] = (hitung[m] || 0) + 1; }));
  let metode = Object.entries(hitung).filter(([m]) => DAFTAR_METODE.includes(m)).sort((a, b) => b[1] - a[1])
    .filter(([, n], i) => i === 0 || n >= Math.max(2, contoh.length * 0.4)).slice(0, 3).map(([m]) => m);
  if (metode.length) sumber.push(t("ijSMetode"));
  else metode = ["Ceramah", "Tanya Jawab"].filter((m) => DAFTAR_METODE.includes(m));
  if (ujian.some((u) => u.mode === "ujian") && DAFTAR_METODE.includes("Ulangan")) metode.push("Ulangan");
  if (ujian.some((u) => u.mode === "latihan") && DAFTAR_METODE.includes("Penugasan")) metode.push("Penugasan");
  let metodeBaru = 0;
  [...new Set(metode)].forEach((m) => {
    const cb = qsa("#metode-panel input").find((x) => x.value === m);
    if (cb && !cb.checked) { cb.checked = true; onToggleMetode(m, true); metodeBaru++; }
  });

  // ── Absensi (saat mengedit jurnal lama, absensi tidak diubah) ──
  const status = {};
  if (ctx.modeEdit) hariIni.length = 0;
  const cepat = typeof _paStatusAbsenCepat === "function" ? _paStatusAbsenCepat(ctx.jadwalId, tgl) : null;
  hariIni.filter((j) => j.sesi_id !== sesiId).forEach((j) => (j.absensi_siswa || []).forEach((a) => {
    if (a.status === "izin" || a.status === "sakit") status[a.siswa_id] = a.status;
  }));
  let ditandai = 0;
  if (!ctx.modeEdit) (JURNAL_CTX?.siswa || []).forEach((s) => {
    const st = (cepat && cepat[s.id]) || status[s.id] || "hadir";
    const r = document.querySelector(`input[name="st-${s.id}"][value="${st}"]`);
    if (r) { r.checked = true; if (st !== "hadir") ditandai++; }
  });
  if (cepat) sumber.push(t("ijSAbsen"));
  else if (ditandai) sumber.push(brT("ijSIzin", ditandai));

  btn.disabled = false; btn.textContent = t("ijJadi");
  const ket = qs("jurnal-otomatis-ket");
  if (ket) ket.innerHTML = `${brT("ijDari", sumber.length ? sumber.map(escapeHtml).join(t("ijKoma")) : t("ijBawaan"))}${!materiDiisi && ta.value.trim() ? " " + t("ijTetap") : ""}${!bagian.length ? ` <b>${t("ijTakKetemu")}</b>` : ""}`;
  qsa(".ij-usul", qs("modal-panel")).filter((b) => b.id !== "jo-usul").forEach((b) => { if (materiDiisi) b.remove(); });
  if (!bagian.length) ta.focus();
}
