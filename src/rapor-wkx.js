// ============================================================
//  RAPOR WALI KELAS — tampilan baru (menggantikan _rwkGambar dari rapor-wk.js)
//  • Kepala bergambar (foto Bagi Rapot transparan) + cincin persen rapor lengkap + tombol berkelompok
//  • Barisan santri yang bisa digeser (cincin warna = kelengkapan)
//  • Kartu santri 4 bagian: Nilai · Ekskul · Catatan · Keputusan — geser ke samping di HP (animasi)
//  • Catatan: kalimat cepat, ✨ isi otomatis dari hasil belajar, tersimpan otomatis, penghitung huruf
//  • Isi Catatan Banyak Santri: semua santri dalam satu layar, tersimpan otomatis
// ============================================================
const RWX = { tab: 0, arah: 0, simpanT: {} };
const _rwxE = (s) => escapeHtml(String(s ?? ""));
const _rwxPutri = (s) => /^p/i.test(String(s?.jenis_kelamin || s?.jk || "")) || (typeof RUANG_AKTIF !== "undefined" && /putri/i.test(String(RUANG_AKTIF?.nama || RUANG_AKTIF || "")));
// Nama panggilan di strip santri: lewati nama depan umum (Muhammad, Ahmad, Abdul, M., …);
// bila masih kembar di kelas, tambah huruf awal kata berikutnya ("Fadhil N.")
const _RWX_DEPAN = /^(muhammad|muhamad|mohammad|mohamad|mohammed|muhammed|moh|mohd|muh|mhd|md|m|ahmad|achmad|ahmed|abdul|abd|al|nur|siti|sitti)\.?$/i;
function _rwxPanggilan(daftar) {
  const dasar = daftar.map((x) => { const k = String(x.nama || "").trim().split(/\s+/).filter(Boolean); let i = 0; while (i < k.length - 1 && _RWX_DEPAN.test(k[i])) i++; return { inti: k[i] || "", sisa: k.slice(i + 1) }; });
  return dasar.map((x) => { const kembar = dasar.filter((y) => y.inti.toLowerCase() === x.inti.toLowerCase()).length > 1; return kembar && x.sisa[0] ? `${x.inti} ${x.sisa[0][0].toUpperCase()}.` : x.inti; });
}
const _rwxAv = (n) => { const h = [...String(n)].reduce((q, c) => q + c.charCodeAt(0), 0) % 360, i = String(n).trim().split(/\s+/).slice(0, 2).map((x) => x[0] || "").join("").toUpperCase(); return { h, i }; };

// ── Nilai santri sesuai Susunan Rapor (dipakai tab Nilai & catatan otomatis) ──
function _rwxNilai(c, st, s) {
  const kkmDari = (id) => { const m = (LOOKUP.mapel || []).find((x) => x.id === id) || {}; return typeof kkmMapel === "function" ? kkmMapel(m, c.kelasId) : (m.kkm ?? 70); };
  if (c.susunan && typeof rsBaris === "function") {
    const b = rsBaris(c.susunan, st.nilai, s.id), src = c.susunan.baris;
    const kk = (i) => { const id = String((src[i].src || [])[0] || "").split("::")[0]; return id ? kkmDari(id) : null; };
    const iu = src.map((x, i) => i).filter((i) => src[i].g !== "p"), ip = src.map((x, i) => i).filter((i) => src[i].g === "p");
    const ubah = (L, idx, p) => L.map((x, j) => ({ nama: x.nama, v: x.na != null && x.na > 0 ? x.na : x.manual ? (c.susunan.manual?.[s.id]?.[x.nama]?.n ?? null) : null, kkm: kk(idx[j]), cp: x.manual ? (c.susunan.manual?.[s.id]?.[x.nama]?.cp || x.cp || "") : x.cp, manual: !!x.manual, dari: x.dari || [], i: idx[j], p }));
    return [...ubah(b.u, iu, false), ...ubah(b.p, ip, true)];
  }
  return st.nilai.filter((n) => !n.mapel?.tanpa_guru).sort((a, b) => String(a.mapel?.nama_mapel).localeCompare(String(b.mapel?.nama_mapel), "id"))
    .map((n) => ({ nama: n.mapel?.nama_mapel, v: hitungNilaiAkhir(n)?.nilaiAkhir ?? null, kkm: kkmDari(n.mapel_id), cp: (typeof cpTampil === "function" ? cpTampil(n.capaian_pembelajaran) : n.capaian_pembelajaran), manual: false, p: false }));
}

// Mapel diniyyah santri (untuk tab Nilai → Rapor Diniyyah)
function _rwxNilaiDiniyyah(c, st) {
  const kkm = (id) => (typeof kkmMapel === "function" ? kkmMapel(id, c.kelasId) : 70);
  return st.nilai.filter((n) => n.mapel?.masuk_diniyyah).sort((a, b) => String(a.mapel?.nama_mapel).localeCompare(String(b.mapel?.nama_mapel), "id"))
    .map((n) => { const na = hitungNilaiAkhir(n)?.nilaiAkhir; return { nama: n.mapel?.nama_mapel, ar: typeof _rcMapelAr === "function" ? _rcMapelAr({ id: n.mapel_id, nama_mapel: n.mapel?.nama_mapel }) : "", v: na > 0 ? na : null, kkm: kkm(n.mapel_id), cp: (typeof cpTampil === "function" ? cpTampil(n.capaian_pembelajaran) : n.capaian_pembelajaran), manual: false, p: false }; });
}

// ── Catatan otomatis dari hasil belajar ──
function rwxCatatanOtomatis(s, jenis) {
  const c = RAPOR_WK_CACHE, st = _rwkStatus(s), L = _rwxNilai(c, st, s).filter((x) => x.v != null);
  const ekskul = st.ekskul.map((e) => e.nama_ekstrakurikuler);
  const pi = _rwxPutri(s);
  if (!L.length) return jenis === "ar" ? "" : "";
  const rata = L.reduce((t, x) => t + Number(x.v), 0) / L.length;
  const urut = [...L].sort((a, b) => b.v - a.v), unggul = urut.filter((x) => x.kkm == null || x.v >= x.kkm).slice(0, 2).map((x) => x.nama);
  const kurang = L.filter((x) => x.kkm != null && x.v < x.kkm).sort((a, b) => a.v - b.v).slice(0, 2).map((x) => x.nama);
  const gab = (a) => a.length > 1 ? `${a.slice(0, -1).join(", ")} dan ${a[a.length - 1]}` : a[0];
  if (jenis === "ar") {
    const k = [rata >= 90 ? "ما شاء الله، نتائجك الدراسية ممتازة." : rata >= 80 ? "نتائجك الدراسية جيدة جدا." : rata >= 70 ? "نتائجك الدراسية جيدة." : (pi ? "ينبغي أن تجتهدي أكثر في دراستك." : "ينبغي أن تجتهد أكثر في دراستك.")];
    if (kurang.length) k.push(pi ? "وعليكِ أن تزيدي اهتمامكِ ببعض المواد." : "وعليك أن تزيد اهتمامك ببعض المواد.");
    k.push(pi ? "واصلي اجتهادكِ، وفقكِ الله." : "واصل اجتهادك، وفقك الله.");
    return k.join(" ");
  }
  const k = [rata >= 90 ? "Alhamdulillah, prestasi belajar Ananda sangat memuaskan." : rata >= 80 ? "Alhamdulillah, prestasi belajar Ananda baik." : rata >= 70 ? "Prestasi belajar Ananda cukup baik." : "Prestasi belajar Ananda masih perlu ditingkatkan."];
  if (unggul.length) k.push(`Capaian terbaik pada ${gab(unggul)}.`);
  k.push(kurang.length ? `Perlu lebih giat belajar pada ${gab(kurang)}.` : "Seluruh mapel telah mencapai KKM.");
  if (ekskul.length) k.push(`Aktif mengikuti kegiatan ${gab(ekskul.slice(0, 2))}.`);
  k.push("Teruslah semangat belajar dan menjaga adab.");
  return k.join(" ");
}
const RWX_CEPAT_ID = ["Ananda rajin dan aktif bertanya di kelas.", "Ananda disiplin dan tepat waktu mengikuti pelajaran.", "Adab Ananda kepada guru dan teman sangat baik.", "Hafalan Al-Qur'an Ananda terus meningkat, pertahankan.", "Ananda bertanggung jawab dan dapat dipercaya.", "Ananda mampu bekerja sama dengan baik bersama teman.", "Ananda menunjukkan kemajuan belajar yang baik semester ini.", "Perlu meningkatkan ketelitian dalam mengerjakan tugas.", "Perlu meningkatkan kehadiran dan kedisiplinan.", "Perlu lebih fokus dan tidak mudah terganggu saat belajar.", "Tingkatkan semangat murajaah hafalan setiap hari.", "Teruslah semangat belajar dan menjaga adab."];
const RWX_CEPAT_AR = (pi) => [pi ? "أنتِ مجتهدة ونشيطة في الفصل." : "أنت مجتهد ونشيط في الفصل.", "أخلاقك وأدبك مع المعلمين والزملاء حسنة.", pi ? "حفظكِ للقرآن في تحسن مستمر، حافظي عليه." : "حفظك للقرآن في تحسن مستمر، حافظ عليه.", pi ? "عليكِ أن تهتمي بالدقة في أداء الواجبات." : "عليك أن تهتم بالدقة في أداء الواجبات.", pi ? "عليكِ أن تحافظي على الحضور والانضباط." : "عليك أن تحافظ على الحضور والانضباط.", pi ? "واصلي مراجعة حفظكِ كل يوم." : "واصل مراجعة حفظك كل يوم.", pi ? "بارك الله فيكِ وزادكِ علما." : "بارك الله فيك وزادك علما."];
// ── Kata Mutiara, Nasihat & Hadits (dua bahasa) — Indonesia untuk catatan rapor umum, Arab untuk rapor diniyyah ──
const RWX_MUTIARA = [
  { k: "Hadits", ar: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", id: "Sebaik-baik kalian adalah orang yang mempelajari Al-Qur'an dan mengajarkannya.", sa: "رواه البخاري", si: "HR. Bukhari" },
  { k: "Hadits", ar: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ", id: "Barang siapa menempuh jalan untuk mencari ilmu, Allah mudahkan baginya jalan menuju surga.", sa: "رواه مسلم", si: "HR. Muslim" },
  { k: "Hadits", ar: "أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ", id: "Amalan yang paling dicintai Allah adalah yang paling terus-menerus walaupun sedikit.", sa: "متفق عليه", si: "HR. Bukhari dan Muslim" },
  { k: "Hadits", ar: "الْمُؤْمِنُ الْقَوِيُّ خَيْرٌ وَأَحَبُّ إِلَى اللَّهِ مِنَ الْمُؤْمِنِ الضَّعِيفِ، وَفِي كُلٍّ خَيْرٌ", id: "Mukmin yang kuat lebih baik dan lebih dicintai Allah daripada mukmin yang lemah, dan pada keduanya ada kebaikan.", sa: "رواه مسلم", si: "HR. Muslim" },
  { k: "Hadits", ar: "احْرِصْ عَلَى مَا يَنْفَعُكَ، وَاسْتَعِنْ بِاللَّهِ وَلَا تَعْجِزْ", id: "Bersemangatlah terhadap apa yang bermanfaat bagimu, mintalah pertolongan kepada Allah, dan jangan lemah.", sa: "رواه مسلم", si: "HR. Muslim" },
  { k: "Hadits", ar: "مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ", id: "Barang siapa dikehendaki kebaikan oleh Allah, Dia akan memahamkannya dalam urusan agama.", sa: "متفق عليه", si: "HR. Bukhari dan Muslim" },
  { k: "Hadits", ar: "إِنَّمَا بُعِثْتُ لِأُتَمِّمَ صَالِحَ الْأَخْلَاقِ", id: "Sesungguhnya aku diutus untuk menyempurnakan akhlak yang baik.", sa: "رواه أحمد", si: "HR. Ahmad" },
  { k: "Al-Qur'an", ar: "يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنْكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ", id: "Allah akan mengangkat orang-orang yang beriman di antara kalian dan orang-orang yang diberi ilmu beberapa derajat.", sa: "المجادلة: ١١", si: "QS. Al-Mujadilah: 11" },
  { k: "Al-Qur'an", ar: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", id: "Maka sesungguhnya bersama kesulitan ada kemudahan.", sa: "الشرح: ٥", si: "QS. Al-Insyirah: 5" },
  { k: "Al-Qur'an", ar: "وَقُلْ رَبِّ زِدْنِي عِلْمًا", id: "Dan katakanlah: Ya Tuhanku, tambahkanlah kepadaku ilmu.", sa: "طه: ١١٤", si: "QS. Thaha: 114" },
  { k: "Pepatah Arab", ar: "مَنْ جَدَّ وَجَدَ", id: "Barang siapa bersungguh-sungguh, ia akan berhasil.", sa: "محفوظات", si: "Pepatah Arab" },
  { k: "Pepatah Arab", ar: "مَنْ صَبَرَ ظَفِرَ", id: "Barang siapa bersabar, ia akan beruntung.", sa: "محفوظات", si: "Pepatah Arab" },
  { k: "Pepatah Arab", ar: "مَنْ سَارَ عَلَى الدَّرْبِ وَصَلَ", id: "Barang siapa berjalan di jalannya, ia akan sampai di tujuan.", sa: "محفوظات", si: "Pepatah Arab" },
  { k: "Pepatah Arab", ar: "الْعِلْمُ بِلَا عَمَلٍ كَالشَّجَرِ بِلَا ثَمَرٍ", id: "Ilmu tanpa amal bagaikan pohon tanpa buah.", sa: "محفوظات", si: "Pepatah Arab" },
  { k: "Pepatah Arab", ar: "الْأَدَبُ فَوْقَ الْعِلْمِ", id: "Adab lebih tinggi daripada ilmu.", sa: "محفوظات", si: "Pepatah Arab" },
  { k: "Pepatah Arab", ar: "الْوَقْتُ أَثْمَنُ مِنَ الذَّهَبِ", id: "Waktu lebih berharga daripada emas.", sa: "محفوظات", si: "Pepatah Arab" },
  { k: "Pepatah Arab", ar: "لَا تُؤَخِّرْ عَمَلَ الْيَوْمِ إِلَى الْغَدِ", id: "Jangan menunda pekerjaan hari ini sampai besok.", sa: "محفوظات", si: "Pepatah Arab" },
  { k: "Pepatah Arab", ar: "خَيْرُ جَلِيسٍ فِي الزَّمَانِ كِتَابٌ", id: "Sebaik-baik teman duduk sepanjang masa adalah buku.", sa: "المتنبي", si: "Syair Al-Mutanabbi" },
  { k: "Pepatah Arab", ar: "جَرِّبْ وَلَاحِظْ تَكُنْ عَارِفًا", id: "Cobalah dan perhatikanlah, niscaya engkau menjadi orang yang mengerti.", sa: "محفوظات", si: "Pepatah Arab" },
  { k: "Nasihat", ar: "اسْتَمِرَّ فِي الْجِدِّ وَالِاجْتِهَادِ، فَإِنَّ النَّجَاحَ لِمَنْ صَبَرَ", id: "Teruslah bersungguh-sungguh dan bekerja keras, karena keberhasilan milik orang yang sabar.", sa: "", si: "" },
  { k: "Nasihat", ar: "حَافِظْ عَلَى صَلَاتِكَ وَأَدَبِكَ، فَهُمَا زِينَةُ طَالِبِ الْعِلْمِ", id: "Jagalah shalat dan adabmu, karena keduanya adalah perhiasan penuntut ilmu.", sa: "", si: "" },
  { k: "Nasihat", ar: "رَاجِعْ دُرُوسَكَ كُلَّ يَوْمٍ وَلَوْ قَلِيلًا", id: "Ulangilah pelajaranmu setiap hari walaupun sedikit.", sa: "", si: "" },
];
const _rwxTeksMutiara = (x, ar) => (ar ? `«${x.ar}»${x.sa ? ` (${x.sa})` : ""}` : `"${x.id}"${x.si ? ` (${x.si})` : ""}`);
function rwxSisipMutiara(id, i, jenis) { const x = RWX_MUTIARA[i]; if (x) rwxSisip(id, _rwxTeksMutiara(x, jenis === "ar")); }
function _rwxMutiaraHtml(id, jenis) {
  const ar = jenis === "ar", kel = [...new Set(RWX_MUTIARA.map((x) => x.k))];
  const label = { Hadits: ar ? "الحديث" : "Hadits", "Al-Qur'an": ar ? "القرآن" : "Al-Qur'an", "Pepatah Arab": ar ? "المحفوظات" : "Pepatah Arab", Nasihat: ar ? "نصيحة" : "Nasihat" };
  return `<details class="rwx-mutiara"><summary>💎 ${ar ? "حكمة ونصيحة وحديث" : "Kata Mutiara, Nasihat & Hadits"}</summary>
    ${kel.map((k) => `<div class="rwx-mu-kel">${label[k] || k}</div>${RWX_MUTIARA.map((x, i) => (x.k !== k ? "" : `<button type="button" class="rwx-mu" onclick="rwxSisipMutiara('${id}',${i},'${jenis}')"><span class="ar" dir="rtl">${_rwxE(x.ar)}</span><span class="id" dir="ltr">${_rwxE(x.id)}${x.si ? ` <i>${_rwxE(x.si)}</i>` : ""}</span></button>`)).join("")}`).join("")}
    <small class="rwx-mu-ket">${ar ? "اضغط لإضافتها إلى الملاحظة." : "Ketuk untuk menambahkan ke catatan. Catatan rapor umum memakai terjemahan Indonesia; catatan diniyyah memakai teks Arab."}</small></details>`;
}
const RWX_BATAS = 350; // perkiraan panjang yang muat rapi di kotak catatan rapor

// ── Simpan otomatis catatan (jeda 900 ms setelah berhenti mengetik) ──
function rwxKetikCatatan(el, siswaId, jenis) {
  _rwxTinggi(el); _rwxHitung(el);
  const st = el.parentElement.querySelector(".rwx-simpan-st"); if (st) { st.textContent = "Mengetik…"; st.className = "rwx-simpan-st"; }
  clearTimeout(RWX.simpanT[siswaId + jenis]);
  RWX.simpanT[siswaId + jenis] = setTimeout(() => _rwxSimpanCatatan(siswaId, jenis, el.value, st), 900);
}
async function _rwxSimpanCatatan(siswaId, jenis, nilai, st) {
  const c = RAPOR_WK_CACHE; if (!c) return;
  const kol = jenis === "ar" ? "catatan_wali_kelas_ar" : "catatan_wali_kelas", isi = String(nilai || "").trim() || null;
  if (st) { st.textContent = "Menyimpan…"; st.className = "rwx-simpan-st"; }
  try {
    await apiSimpanCatatanSiswa({ siswa_id: siswaId, semester: c.semester, tahun_ajaran: c.tahun, [kol]: isi });
    let r = c.catatanSemua.find((x) => x.siswa_id === siswaId); if (!r) { r = { siswa_id: siswaId }; c.catatanSemua.push(r); } r[kol] = isi;
    if (st) { st.textContent = "✓ Tersimpan"; st.className = "rwx-simpan-st ok"; }
    _rwxSegarkanStatus();
  } catch (e) { if (st) { st.textContent = "⚠ Gagal menyimpan"; st.className = "rwx-simpan-st gagal"; } toast("Gagal menyimpan catatan: " + (e.message || e), "err"); }
}
function _rwxTinggi(el) { el.style.height = "auto"; el.style.height = Math.max(96, el.scrollHeight + 2) + "px"; }
function _rwxHitung(el) { const h = el.parentElement.querySelector(".rwx-hitung"); if (h) { const n = el.value.length; h.textContent = `${n}/${RWX_BATAS}`; h.classList.toggle("lebih", n > RWX_BATAS); } }
function rwxSisip(id, teks) {
  const el = qs(id); if (!el) return;
  const v = el.value.trim(); el.value = v ? `${v}${/[.!?،.]$/.test(v) ? "" : "."} ${teks}` : teks; el.dispatchEvent(new Event("input")); el.focus({ preventScroll: true });
}
function rwxOtomatis(id, siswaId, jenis) {
  const s = RAPOR_WK_CACHE.siswaList.find((x) => x.id === siswaId), el = qs(id); if (!s || !el) return;
  const t = rwxCatatanOtomatis(s, jenis); if (!t) { toast("Belum ada nilai untuk dibuatkan catatan", "err"); return; }
  el.value = t; el.dispatchEvent(new Event("input")); el.focus({ preventScroll: true }); toast("✨ Catatan dibuat dari hasil belajar — silakan disesuaikan", "ok");
}
function _rwxEditor(s, jenis, nilai, idPrefix) {
  const ar = jenis === "ar", id = `${idPrefix}-${jenis}-${s.id}`;
  const cepat = ar ? RWX_CEPAT_AR(_rwxPutri(s)) : RWX_CEPAT_ID;
  return `<div class="rwx-editor ${ar ? "ar" : ""}" ${ar ? 'dir="rtl"' : ""}>
    <div class="rwx-ed-kepala"><b>${ar ? "📝 ملاحظة مربي الفصل <small>(رابور الدينية)</small>" : "📝 Catatan Wali Kelas <small>(rapor umum)</small>"}</b>
      <button type="button" class="rwx-oto" onclick="rwxOtomatis('${id}','${s.id}','${jenis}')">✨ ${ar ? "تلقائي" : "Isi Otomatis"}</button></div>
    <textarea id="${id}" class="rwx-ta" ${ar ? 'dir="rtl"' : ""} placeholder="${ar ? "اكتب الملاحظة هنا…" : "Tulis catatan untuk Ananda, atau ketuk ✨ Isi Otomatis / kalimat cepat di bawah"}" oninput="rwxKetikCatatan(this,'${s.id}','${jenis}')">${_rwxE(nilai || "")}</textarea>
    <div class="rwx-ed-kaki"><span class="rwx-simpan-st">${nilai ? "✓ Tersimpan" : "Tersimpan otomatis"}</span><span class="rwx-hitung">${(nilai || "").length}/${RWX_BATAS}</span></div>
    <div class="rwx-cepat">${cepat.map((k) => `<button type="button" onclick="rwxSisip('${id}',this.textContent)">${_rwxE(k)}</button>`).join("")}</div>
    ${_rwxMutiaraHtml(id, jenis)}
  </div>`;
}

// ── Gambar halaman ──
_rwkGambar = function () {
  const c = RAPOR_WK_CACHE, target = qs("rapor-walikelas-content"); if (!c || !target) return;
  const { siswaList, semester, tahun, kelasId, kelasObj } = c;
  const wali = guruWaliKelasDari(kelasId);
  if (!siswaList.length) { target.innerHTML = `<div class="card empty-state">Belum ada santri di kelas ini.</div>`; return; }
  RWK.idx = Math.max(0, Math.min(siswaList.length - 1, RWK.idx));
  const s = siswaList[RWK.idx], st = _rwkStatus(s), e = _rwxE;
  const stSemua = siswaList.map((x) => _rwkStatus(x)), lengkap = stSemua.filter((x) => x.lengkap === 4).length, persen = Math.round((lengkap / siswaList.length) * 100);
  const bolehPantau = isAdmin() || (typeof isKepsek === "function" && isKepsek()) || (typeof isAdminKedua === "function" && isAdminKedua()) || (typeof _pkKelasWali === "function" && _pkKelasWali().length);
  const catatan = st.cat.catatan_wali_kelas !== undefined ? st.cat : { catatan_wali_kelas: "", catatan_wali_kelas_ar: "", keputusan: "Naik", kelas_tujuan: "" };
  const genap = semester === "Genap";
  const tabs = ["📚 Nilai", "🏃 Ekskul", "📝 Catatan", ...(genap ? ["🎓 Keputusan"] : [])];
  RWX.tab = Math.min(RWX.tab, tabs.length - 1);

  // Nilai
  const dini = RWX.jn === "d", N = dini ? _rwxNilaiDiniyyah(c, st) : _rwxNilai(c, st, s), terisi = N.filter((x) => x.v != null), rata = terisi.length ? (terisi.reduce((t, x) => t + Number(x.v), 0) / terisi.length) : null;
  const tuntas = terisi.filter((x) => x.kkm == null || x.v >= x.kkm).length;
  let sudahP = false;
  const kartuNilai = N.map((x) => {
    const pemisah = x.p && !sudahP ? ((sudahP = true), `<div class="rwx-pemisah">Muatan Pemberdayaan dan Keterampilan</div>`) : "";
    if (x.manual) { const id = `rsm-${x.i}-${s.id}`; return `${pemisah}<div class="rwx-mapel manual"><div class="rwx-m-atas"><b>${e(x.nama)}<small>${x.dari && x.dari.length ? "🔗 diambil dari " + e(x.dari.join(", ")) : "✍️ diisi wali kelas"}</small></b>
      <input type="text" inputmode="decimal" class="input rwx-m-input" id="${id}-n" value="${x.v ?? ""}" placeholder="Nilai"></div>
      <div class="rwx-m-cp"><input class="input" id="${id}-cp" value="${e(x.cp || "")}" placeholder="Capaian"><button class="btn btn-sm btn-accent" onclick="rwkSimpanManual('${s.id}',${x.i})">💾</button></div></div>`; }
    const kls = x.v == null ? "belum" : x.kkm != null && x.v < x.kkm ? "kurang" : "tuntas";
    return `${pemisah}<div class="rwx-mapel ${kls}"><div class="rwx-m-atas"><b>${e(x.nama)}${x.ar && x.ar !== x.nama ? `<small class="rwx-m-ar" dir="rtl">${e(x.ar)}</small>` : ""}</b><span class="rwx-m-nilai">${x.v == null ? "Belum" : e(x.v)}</span></div>
      <div class="rwx-bar"><i style="width:${x.v == null ? 0 : Math.min(100, x.v)}%"></i>${x.kkm != null ? `<em style="left:${x.kkm}%" title="KKM ${x.kkm}"></em>` : ""}</div>
      <div class="rwx-m-bawah"><small>KKM ${x.kkm ?? "-"}</small>${x.cp ? `<details><summary>Capaian</summary><p>${e(x.cp)}</p></details>` : ""}</div></div>`;
  }).join("") || `<div class="rwx-kosong">Belum ada nilai untuk semester ini.</div>`;
  const mapelTanpaGuru = (LOOKUP.mapel || []).filter((m) => m.tanpa_guru);
  const tanpaGuru = mapelTanpaGuru.length ? `<div class="rwx-pemisah">✍️ Mapel yang Diisi Wali Kelas</div>${mapelTanpaGuru.map((m) => { const ex = st.nilai.find((n) => n.mapel_id === m.id); const awal = ex ? (hitungNilaiAkhir(ex)?.nilaiAkhir ?? "") : "";
    return `<div class="rwx-mapel manual"><div class="rwx-m-atas"><b>${e(m.nama_mapel)}</b><input type="number" class="input rwx-m-input" id="wk-nilai-${m.id}-${s.id}" value="${awal}" placeholder="Nilai"></div>
      <div class="rwx-m-cp"><input class="input" id="wk-cp-${m.id}-${s.id}" value="${e(ex?.capaian_pembelajaran || "")}" placeholder="Capaian"><button class="btn btn-sm btn-accent" onclick="simpanNilaiTanpaGuru('${s.id}','${m.id}')">💾</button></div></div>`; }).join("")}` : "";

  const panelNilai = `<div class="rwx-jn"><button class="${dini ? "" : "on"}" onclick="RWX.jn='u';_rwkGambar()">📘 Rapor Umum</button><button class="${dini ? "on" : ""}" onclick="RWX.jn='d';_rwkGambar()">🕌 Rapor Diniyyah</button></div><div class="rwx-statnilai"><div><b>${rata == null ? "–" : rata.toFixed(1)}</b><span>Rata-Rata</span></div><div><b>${tuntas}/${terisi.length}</b><span>Tuntas</span></div><div class="${N.length - terisi.length ? "ada" : ""}"><b>${N.length - terisi.length}</b><span>Belum Dinilai</span></div></div>
    <div class="rwx-mapel-grid">${kartuNilai}${dini ? "" : tanpaGuru}</div><p class="rwx-ket">${dini ? "Mapel diniyyah (masuk Rapor Diniyyah) beserta nama Arabnya. Nilai diisi guru mapel di menu Input Nilai." : "Nilai diisi guru mapel di menu Input Nilai. Urutan mengikuti Susunan Rapor."}</p>`;
  const panelEkskul = `<div class="rwx-ekskul">${st.ekskul.map((x) => `<div class="rwx-ek"><span class="rwx-ek-ik">${typeof _ekwIkon === "function" ? _ekwIkon(x.nama_ekstrakurikuler) : "🏅"}</span><div><b>${e(x.nama_ekstrakurikuler)}</b><small>${e(x.keterangan || "")}</small></div>
      <button title="Ubah" onclick='bukaFormEkstrakurikulerWK(${JSON.stringify(x).replace(/'/g, "&#39;")},"${s.id}")'>✏️</button><button title="Hapus" onclick="hapusEkstrakurikulerWK('${x.id}')">✕</button></div>`).join("") || `<div class="rwx-kosong">Belum ada ekskul untuk santri ini.</div>`}</div>
    <div class="rwx-baris-b"><button class="btn btn-accent" onclick="bukaFormEkstrakurikulerWK(null,'${s.id}')">＋ Tambah Ekskul</button><button class="btn btn-outline" onclick="bukaEkskulMassal('rw')">👥 Isi untuk Banyak Santri</button></div>`;
  const panelCatatan = `<div class="rwx-catatan">${_rwxEditor(s, "id", catatan.catatan_wali_kelas, "wkx")}${_rwxEditor(s, "ar", catatan.catatan_wali_kelas_ar, "wkx")}</div>
    <div class="rwx-baris-b"><button class="btn btn-outline" onclick="rwxCatatanMassal()">📝 Isi Catatan Banyak Santri</button></div>`;
  const panelKeputusan = genap ? `<div class="rwx-keputusan"><label>Keputusan<select class="input" id="wk-keputusan-${s.id}"><option value="Naik" ${catatan.keputusan !== "Tinggal" ? "selected" : ""}>Naik Kelas</option><option value="Tinggal" ${catatan.keputusan === "Tinggal" ? "selected" : ""}>Tinggal Kelas</option></select></label>
    <label>Ke Kelas<input class="input" id="wk-kelas-tujuan-${s.id}" value="${e(catatan.kelas_tujuan || formatKelasLabel(_tebakKelasBerikutnya(kelasObj?.nama_kelas)))}"></label>
    <button class="btn btn-accent" onclick="simpanKeputusanWK('${s.id}')">💾 Simpan</button></div>` : "";
  const panels = [panelNilai, panelEkskul, panelCatatan, ...(genap ? [panelKeputusan] : [])];

  const cincin = (l) => `conic-gradient(${l === 4 ? "#10B981" : l >= 2 ? "#F59E0B" : "#EF4444"} ${l * 25}%,rgba(148,163,184,.25) 0)`;
  const panggil = _rwxPanggilan(siswaList);
  const strip = siswaList.map((x, i) => { const a = _rwxAv(x.nama), l = stSemua[i].lengkap;
    return `<button type="button" class="rwx-s ${i === RWK.idx ? "on" : ""}" onclick="rwxKeSantri(${i})" title="${e(x.nama)} — ${l}/4"><span class="rwx-s-cin" style="background:${cincin(l)}"><span class="rwx-s-av" style="--h:${a.h}">${e(a.i)}</span></span><small>${e(panggil[i])}</small></button>`; }).join("");
  const a = _rwxAv(s.nama), cek = (ok, l) => `<span class="rwx-cek ${ok ? "ok" : ""}">${ok ? "✓" : "○"} ${l}</span>`;

  target.innerHTML = `<div class="rwk rwx">
    <div class="rwx-hero">
      <div class="rwx-h-kiri">${htmlLogoSekolahEditable(40)}<div><span class="rwx-pil">📒 Rapor Wali Kelas</span><h2>${e(kelasObj?.nama_kelas || "")}</h2>
        <p>Semester ${e(semester)} ${e(tahun)} · Wali kelas: <b>${wali ? e(wali.nama) : `<span class="rwx-merah">${t("belumAdaWaliKelas")}</span>`}</b>${isAdmin() ? ` · <a href="#" onclick="bukaGantiWaliKelas('${kelasId}');return false;">ganti</a>` : ""}</p></div></div>
      <div class="rwx-ring" style="--p:${persen}"><div><b>${lengkap}<small>/${siswaList.length}</small></b><span>Rapor Lengkap</span></div></div>
      <div class="rwx-aksi">
        <div class="rwx-grup"><em>Isi Data</em><button class="utama-isi" onclick="bukaNilaiTambahan('rw')">✍️ Nilai Tambahan Rapor</button><button onclick="bukaEkskulMassal('rw')">👥 Ekskul Banyak Santri</button><button onclick="rwxCatatanMassal()">📝 Catatan Banyak Santri</button>${bolehPantau ? `<button onclick="bukaKelengkapanNilai('rw')">📋 Pantau Kelengkapan</button>` : ""}</div>
        <div class="rwx-grup"><em>Pengaturan</em>${_rwkBolehAtur() ? `<button onclick="bukaPengaturanPenilaian()">⚖️ Bobot &amp; KKM</button><button onclick="bukaSusunanRapor(_rsPaket('${e(kelasObj?.nama_kelas || "")}'))">🧾 Susunan Rapor</button>` : ""}<button onclick="openPengaturanRapor()">📍 Tempat &amp; Tanggal</button></div>
        <div class="rwx-grup"><em>Hasil</em><button onclick="bukaPeringkatKelas('rw')">🏆 Peringkat</button><button class="utama" onclick="bukaCetakRapor('rw')">🖨️ Cetak Rapor</button></div>
      </div>
    </div>
    <div class="rwx-strip" id="rwx-strip">${strip}</div>
    <div class="rwx-kartu ${RWX.arah > 0 ? "masuk-kanan" : RWX.arah < 0 ? "masuk-kiri" : ""}">
      <div class="rwx-santri">
        <button class="rwx-geser" onclick="rwxKeSantri(${RWK.idx - 1})" ${RWK.idx === 0 ? "disabled" : ""} aria-label="Santri sebelumnya">‹</button>
        <span class="rwx-av-besar" style="--h:${a.h}">${e(a.i)}</span>
        <div class="rwx-santri-info"><small>Santri ${RWK.idx + 1} dari ${siswaList.length}</small><b>${e(s.nama)}</b><span>NIS ${e(s.nis || "-")}</span>
          <div class="rwx-ceks">${cek(st.cek.nilai, "Nilai")}${cek(st.cek.catatan, "Catatan")}${cek(st.cek.catatanAr, "Catatan Arab")}${cek(st.cek.ekskul, "Ekskul")}</div></div>
        <button class="rwx-geser" onclick="rwxKeSantri(${RWK.idx + 1})" ${RWK.idx >= siswaList.length - 1 ? "disabled" : ""} aria-label="Santri berikutnya">›</button>
      </div>
      <div class="rwx-tabs" style="--n:${tabs.length};--i:${RWX.tab}">${tabs.map((tb, i) => `<button type="button" class="${i === RWX.tab ? "on" : ""}" onclick="rwxTab(${i})">${tb}</button>`).join("")}<i class="rwx-tab-garis"></i></div>
      <div class="rwx-jendela" id="rwx-jendela"><div class="rwx-rel" id="rwx-rel" style="transform:translateX(${-RWX.tab * 100}%)">${panels.map((p, i) => `<section class="rwx-panel" ${i === RWX.tab ? "" : 'aria-hidden="true"'}>${p}</section>`).join("")}</div></div>
    </div>
  </div>`;
  RWX.arah = 0;
  target.querySelectorAll(".rwx-ta").forEach((el) => _rwxTinggi(el));
  _rwxAturTinggiJendela();
  _rwxPasangGeser();
  const on = target.querySelector(".rwx-s.on"); if (on) on.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
};

function rwxKeSantri(i) {
  const c = RAPOR_WK_CACHE; if (!c || i < 0 || i >= c.siswaList.length || i === RWK.idx) return;
  RWX.arah = i > RWK.idx ? 1 : -1; RWK.idx = i; _rwkGambar();
}
function rwxTab(i) {
  RWX.tab = i; const jj = qs("rwx-jendela"); if (jj) jj.scrollLeft = 0;
  const rel = qs("rwx-rel"), tabs = document.querySelector(".rwx-tabs"); if (!rel || !tabs) { _rwkGambar(); return; }
  rel.style.transition = ""; rel.style.transform = `translateX(${-i * 100}%)`;
  tabs.style.setProperty("--i", i); tabs.querySelectorAll("button").forEach((b, j) => b.classList.toggle("on", j === i));
  rel.querySelectorAll(".rwx-panel").forEach((p, j) => (j === i ? p.removeAttribute("aria-hidden") : p.setAttribute("aria-hidden", "true")));
  _rwxAturTinggiJendela();
  rel.querySelectorAll(".rwx-panel")[i]?.querySelectorAll(".rwx-ta").forEach((el) => _rwxTinggi(el));
}
// Tinggi jendela mengikuti panel yang aktif (panel lain tidak membuat halaman memanjang)
function _rwxAturTinggiJendela() {
  const j = qs("rwx-jendela"), p = j?.querySelectorAll(".rwx-panel")[RWX.tab]; if (!j || !p) return;
  j.style.height = p.scrollHeight + "px";
  if (RWX.ro) RWX.ro.disconnect();
  if (typeof ResizeObserver === "function") { RWX.ro = new ResizeObserver(() => { if (p.isConnected) j.style.height = p.scrollHeight + "px"; }); RWX.ro.observe(p); }
}
// Geser jari: panel ikut jari, lepas → pindah bagian (animasi pegas)
function _rwxPasangGeser() {
  const j = qs("rwx-jendela"), rel = qs("rwx-rel"); if (!j || !rel || j.dataset.geser) return; j.dataset.geser = "1";
  let x0 = 0, y0 = 0, dx = 0, aktif = false, arahKunci = "";
  j.addEventListener("scroll", () => { if (j.scrollLeft) j.scrollLeft = 0; }); // fokus ke kotak isian di bagian lain tidak boleh menggeser jendela
  j.addEventListener("touchstart", (ev) => { if (ev.target.closest("textarea,input,select,details")) return; const t = ev.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; aktif = true; arahKunci = ""; rel.style.transition = "none"; }, { passive: true });
  j.addEventListener("touchmove", (ev) => {
    if (!aktif) return; const t = ev.touches[0], ddx = t.clientX - x0, ddy = t.clientY - y0;
    if (!arahKunci) { if (Math.abs(ddx) < 8 && Math.abs(ddy) < 8) return; arahKunci = Math.abs(ddx) > Math.abs(ddy) ? "x" : "y"; }
    if (arahKunci !== "x") return;
    const n = rel.children.length; dx = ddx; if ((RWX.tab === 0 && dx > 0) || (RWX.tab === n - 1 && dx < 0)) dx = dx / 3; // ujung: terasa menahan
    rel.style.transform = `translateX(calc(${-RWX.tab * 100}% + ${dx}px))`;
  }, { passive: true });
  j.addEventListener("touchend", () => {
    if (!aktif) return; aktif = false; rel.style.transition = "";
    const n = rel.children.length, batas = Math.min(90, j.clientWidth * 0.22);
    if (arahKunci === "x" && dx < -batas && RWX.tab < n - 1) rwxTab(RWX.tab + 1);
    else if (arahKunci === "x" && dx > batas && RWX.tab > 0) rwxTab(RWX.tab - 1);
    else rel.style.transform = `translateX(${-RWX.tab * 100}%)`;
  });
}
function _rwxSegarkanStatus() {
  const c = RAPOR_WK_CACHE; if (!c) return;
  const s = c.siswaList[RWK.idx], st = _rwkStatus(s), ceks = document.querySelectorAll(".rwx-santri .rwx-cek");
  [st.cek.nilai, st.cek.catatan, st.cek.catatanAr, st.cek.ekskul].forEach((ok, i) => { if (ceks[i]) { ceks[i].classList.toggle("ok", ok); ceks[i].textContent = `${ok ? "✓" : "○"} ${["Nilai", "Catatan", "Catatan Arab", "Ekskul"][i]}`; } });
  const l = st.lengkap, cin = document.querySelectorAll(".rwx-strip .rwx-s-cin")[RWK.idx];
  if (cin) cin.style.background = `conic-gradient(${l === 4 ? "#10B981" : l >= 2 ? "#F59E0B" : "#EF4444"} ${l * 25}%,rgba(148,163,184,.25) 0)`;
  const lengkap = c.siswaList.filter((x) => _rwkStatus(x).lengkap === 4).length, ring = document.querySelector(".rwx-ring");
  if (ring) { ring.style.setProperty("--p", Math.round((lengkap / c.siswaList.length) * 100)); ring.querySelector("b").innerHTML = `${lengkap}<small>/${c.siswaList.length}</small>`; }
}

// ── ISI CATATAN BANYAK SANTRI ──
function rwxCatatanMassal() {
  const c = RAPOR_WK_CACHE; if (!c) { toast("Pilih kelas dulu", "err"); return; }
  const e = _rwxE, kosong = c.siswaList.filter((s) => !((c.catatanSemua.find((x) => x.siswa_id === s.id) || {}).catatan_wali_kelas || "").trim()).length;
  const baris = c.siswaList.map((s, i) => { const cat = c.catatanSemua.find((x) => x.siswa_id === s.id) || {}, a = _rwxAv(s.nama), N = _rwxNilai(c, _rwkStatus(s), s).filter((x) => x.v != null);
    const rata = N.length ? (N.reduce((t, x) => t + Number(x.v), 0) / N.length).toFixed(1) : "–", kurang = N.filter((x) => x.kkm != null && x.v < x.kkm).length;
    return `<div class="rwx-mb" data-id="${s.id}"><div class="rwx-mb-kepala"><span class="rwx-s-av" style="--h:${a.h}">${e(a.i)}</span><div><b>${i + 1}. ${e(s.nama)}</b><small>Rata-rata ${rata}${kurang ? ` · <span class="rwx-merah">${kurang} mapel di bawah KKM</span>` : N.length ? " · semua tuntas" : ""}</small></div></div>
      <div class="rwx-catatan">${_rwxEditor(s, "id", cat.catatan_wali_kelas, "mb")}${_rwxEditor(s, "ar", cat.catatan_wali_kelas_ar, "mb")}</div></div>`; }).join("");
  openModal(`<div class="rwx-massal"><div class="rwx-hero kecil"><div class="rwx-h-kiri"><div><span class="rwx-pil">📝 Catatan Wali Kelas</span><h2>Isi Catatan Banyak Santri</h2><p>${e(c.kelasObj?.nama_kelas || "")} · Semester ${e(c.semester)} ${e(c.tahun)} · tersimpan otomatis saat berhenti mengetik</p></div></div></div>
    <div class="rwx-mb-alat"><button class="btn btn-accent" onclick="rwxOtomatisKosong()">✨ Isi Otomatis yang Masih Kosong (${kosong})</button><small>Catatan yang sudah ada tidak ditimpa. Hasil otomatis tetap bisa diubah.</small></div>
    <div class="rwx-mb-daftar">${baris}</div></div>`, { lebar: true });
  document.querySelectorAll(".rwx-massal .rwx-ta").forEach((el) => _rwxTinggi(el));
}
async function rwxOtomatisKosong() {
  const c = RAPOR_WK_CACHE; let n = 0;
  for (const s of c.siswaList) for (const j of ["id", "ar"]) {
    const el = qs(`mb-${j}-${s.id}`); if (!el || el.value.trim()) continue;
    const t = rwxCatatanOtomatis(s, j); if (!t) continue;
    el.value = t; _rwxTinggi(el); _rwxHitung(el); n++;
    await _rwxSimpanCatatan(s.id, j, t, el.parentElement.querySelector(".rwx-simpan-st"));
  }
  const tb = document.querySelector(".rwx-mb-alat .btn"); if (tb) tb.textContent = "✨ Isi Otomatis yang Masih Kosong (0)";
  toast(n ? `✨ ${n} catatan dibuat otomatis dan tersimpan` : "Tidak ada catatan kosong yang punya nilai", n ? "ok" : "err");
}
// saat kartu catatan massal ditutup, halaman ikut diperbarui
(function () {
  const asli = typeof closeModal === "function" ? closeModal : null; if (!asli) return;
  window.closeModal = function (...a) { const adaMassal = !!document.querySelector(".rwx-massal"); const r = asli.apply(this, a); if (adaMassal && RAPOR_WK_CACHE) _rwkGambar(); return r; };
})();

(function () {
  const FOTO = 'url("assets/foto/bagi-rapor.jpg")';
  const css = `
#page-rapor-walikelas>.card:first-child{border-radius:18px;background:linear-gradient(135deg,color-mix(in srgb,#4F46E5 6%,var(--surface,#fff)),var(--surface,#fff));box-shadow:0 10px 26px -20px rgba(30,27,75,.5)}
.rwx{--u:#4F46E5;--u2:#7C3AED;--c:#06B6D4}
.rwx-hero{position:relative;overflow:hidden;border-radius:24px;padding:20px 22px;color:#fff;display:grid;grid-template-columns:1fr auto;gap:16px 20px;align-items:center;margin-bottom:12px;
  background:linear-gradient(100deg,rgba(30,27,75,.97) 0%,rgba(49,46,129,.9) 40%,rgba(79,70,229,.6) 75%,rgba(6,182,212,.45) 100%),${FOTO} center 30%/cover no-repeat,#312E81;box-shadow:0 22px 44px -26px rgba(30,27,75,.9),inset 0 1px 0 rgba(255,255,255,.2)}
.rwx-hero::before{content:"";position:absolute;inset:0;background:${typeof ILUS !== "undefined" ? ILUS.motif : "none"} center/56px;opacity:.07;pointer-events:none}
.rwx-hero>*{position:relative}
.rwx-h-kiri{display:flex;gap:14px;align-items:center;min-width:0}.rwx-h-kiri img{border-radius:12px;background:#fff;padding:3px}
.rwx-pil{display:inline-block;font-size:10.5px;font-weight:800;letter-spacing:.4px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:3px 10px}
.rwx-hero h2{margin:6px 0 2px;font-size:24px;color:#fff;letter-spacing:.3px}.rwx-hero p{margin:0;font-size:12.5px;opacity:.88}.rwx-hero p a{color:#A5F3FC}
.rwx-merah{color:#FCA5A5}
.rwx-ring{--p:0;width:104px;height:104px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#22D3EE calc(var(--p)*1%),rgba(255,255,255,.14) 0);box-shadow:0 0 30px -6px rgba(34,211,238,.7)}
.rwx-ring>div{width:82px;height:82px;border-radius:50%;background:rgba(30,27,75,.88);display:grid;place-content:center;text-align:center;backdrop-filter:blur(6px)}
.rwx-ring b{font-size:24px;line-height:1}.rwx-ring b small{font-size:12px;opacity:.7}.rwx-ring span{font-size:9.5px;font-weight:700;opacity:.8;margin-top:3px}
.rwx-aksi{grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap}
.rwx-grup{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px;border-radius:16px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px)}
.rwx-grup em{font-style:normal;font-size:9.5px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;opacity:.7;padding:0 4px}
.rwx-grup button{border:0;border-radius:11px;padding:7px 11px;font:inherit;font-size:12px;font-weight:700;color:#fff;background:rgba(255,255,255,.12);cursor:pointer;transition:.15s;white-space:nowrap}
.rwx-grup button:hover{background:rgba(255,255,255,.24);transform:translateY(-1px)}
.rwx-grup button.utama{background:linear-gradient(135deg,#22D3EE,#06B6D4);color:#083344;box-shadow:0 6px 16px -6px rgba(6,182,212,.9)}
.rwx-grup button.utama-isi{background:linear-gradient(135deg,#FBBF24,#F59E0B);color:#451A03;box-shadow:0 6px 16px -6px rgba(245,158,11,.9)}
.rwx-strip{display:flex;gap:6px;overflow-x:auto;padding:6px 4px 10px;margin-bottom:6px;scroll-snap-type:x proximity;scrollbar-width:thin}
.rwx-s{flex:none;scroll-snap-align:center;border:0;background:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;width:68px;padding:4px 0;border-radius:14px;transition:.2s;font:inherit;color:inherit}
.rwx-jn{display:flex;gap:4px;background:var(--bg-soft,#f1f5f9);border-radius:12px;padding:4px;margin-bottom:10px}.rwx-jn button{flex:1;border:0;background:none;border-radius:9px;padding:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:var(--text-secondary)}.rwx-jn button.on{background:var(--surface,#fff);color:inherit;box-shadow:0 4px 12px -6px rgba(15,23,42,.35)}
.rwx-m-ar{display:block;font-family:Amiri,"Traditional Arabic",serif;font-size:14px;font-weight:600;color:var(--text-secondary);margin-top:2px}
.rwx-mutiara{margin-top:8px;border:1px solid var(--border-soft,#e2e8f0);border-radius:12px;padding:0 10px}.rwx-mutiara summary{cursor:pointer;padding:9px 0;font-weight:700;font-size:13px}
.rwx-mutiara[open]{max-height:360px;overflow:auto;padding-bottom:10px}.rwx-mu-kel{font-size:11px;font-weight:800;color:#059669;margin:8px 0 4px;letter-spacing:.3px}
.rwx-mu{display:block;width:100%;text-align:start;border:1px solid var(--border-soft,#e2e8f0);background:var(--surface,#fff);border-radius:10px;padding:7px 10px;margin-bottom:5px;cursor:pointer;font:inherit;color:inherit}.rwx-mu:hover{border-color:#059669;background:rgba(5,150,105,.06)}
.rwx-mu .ar{display:block;font-family:Amiri,"Traditional Arabic",serif;font-size:16px;line-height:1.7;text-align:right}.rwx-mu .id{display:block;font-size:12px;color:var(--text-secondary);text-align:left}.rwx-mu .id i{font-style:normal;font-weight:700;color:#059669}.rwx-mu-ket{display:block;font-size:11px;color:var(--text-secondary);margin-top:4px}
.rwx-s small{font-size:10.5px;font-weight:700;color:var(--text-secondary);max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(min-width:900px){.rwx-strip{gap:14px;padding:8px 8px 12px}.rwx-s{width:80px}.rwx-s small{max-width:78px;font-size:11.5px}}
.rwx-s-cin{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;transition:.2s}
.rwx-s-av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;font-size:12.5px;background:linear-gradient(135deg,hsl(var(--h),65%,55%),hsl(calc(var(--h) + 40),70%,38%));border:2px solid var(--surface,#fff)}
.rwx-s:hover .rwx-s-cin{transform:translateY(-2px)}.rwx-s.on{background:color-mix(in srgb,var(--u) 10%,transparent)}.rwx-s.on .rwx-s-cin{transform:scale(1.12);box-shadow:0 8px 18px -8px var(--u)}.rwx-s.on small{color:var(--u)}
.rwx-kartu{background:var(--surface,#fff);border-radius:24px;padding:16px;box-shadow:0 18px 40px -28px rgba(30,27,75,.55);border:1px solid color-mix(in srgb,var(--u) 10%,transparent)}
.rwx-kartu.masuk-kanan{animation:rwxKanan .38s cubic-bezier(.2,.8,.2,1)}.rwx-kartu.masuk-kiri{animation:rwxKiri .38s cubic-bezier(.2,.8,.2,1)}
@keyframes rwxKanan{from{opacity:.2;transform:translateX(40px)}to{opacity:1;transform:none}}@keyframes rwxKiri{from{opacity:.2;transform:translateX(-40px)}to{opacity:1;transform:none}}
.rwx-santri{display:flex;align-items:center;gap:12px}
.rwx-geser{width:40px;height:40px;flex:none;border-radius:14px;border:0;font-size:22px;font-weight:800;cursor:pointer;color:var(--u);background:color-mix(in srgb,var(--u) 10%,transparent);transition:.15s}.rwx-geser:hover:not(:disabled){background:var(--u);color:#fff}.rwx-geser:disabled{opacity:.3;cursor:default}
.rwx-av-besar{width:64px;height:64px;flex:none;border-radius:20px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:22px;background:linear-gradient(135deg,hsl(var(--h),65%,55%),hsl(calc(var(--h) + 40),70%,36%));box-shadow:0 12px 24px -12px hsl(var(--h),60%,40%)}
.rwx-santri-info{flex:1;min-width:0}.rwx-santri-info small{font-size:10.5px;font-weight:700;color:var(--u);text-transform:uppercase;letter-spacing:.5px}.rwx-santri-info b{display:block;font-size:19px;line-height:1.2}.rwx-santri-info>span{font-size:12px;color:var(--text-secondary)}
.rwx-ceks{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}.rwx-cek{font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(148,163,184,.14);color:var(--text-secondary)}.rwx-cek.ok{background:#D1FAE5;color:#047857}
.rwx-tabs{position:relative;display:grid;grid-template-columns:repeat(var(--n),1fr);margin:14px 0 12px;background:color-mix(in srgb,var(--u) 7%,transparent);border-radius:16px;padding:4px;position:sticky;top:0;z-index:4;backdrop-filter:blur(10px)}
.rwx-tabs button{position:relative;z-index:1;border:0;background:none;padding:10px 4px;font:inherit;font-size:13px;font-weight:800;color:var(--text-secondary);cursor:pointer;transition:color .25s;white-space:nowrap}.rwx-tabs button.on{color:#fff}
.rwx-tab-garis{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/var(--n));border-radius:12px;background:linear-gradient(135deg,var(--u),var(--u2));box-shadow:0 8px 18px -8px var(--u);transform:translateX(calc(var(--i)*100%));transition:transform .4s cubic-bezier(.3,1.3,.5,1)}
.rwx-jendela{overflow:hidden;transition:height .35s ease}
.rwx-rel{display:flex;transition:transform .42s cubic-bezier(.22,.9,.24,1);will-change:transform}
.rwx-panel{flex:0 0 100%;min-width:0;padding:2px 4px 6px;box-sizing:border-box}
.rwx-statnilai{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}.rwx-statnilai>div{border-radius:16px;padding:10px 12px;background:color-mix(in srgb,var(--u) 7%,transparent)}.rwx-statnilai>div.ada{background:#FEF3C7}
.rwx-statnilai b{display:block;font-size:20px;color:var(--u)}.rwx-statnilai .ada b{color:#B45309}.rwx-statnilai span{font-size:11px;font-weight:700;color:var(--text-secondary)}
.rwx-mapel-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:8px}
.rwx-pemisah{grid-column:1/-1;font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:var(--u);margin:8px 0 0;display:flex;align-items:center;gap:8px}.rwx-pemisah::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,color-mix(in srgb,var(--u) 35%,transparent),transparent)}
.rwx-mapel{border-radius:16px;padding:10px 12px;border:1px solid var(--border-soft,#E2E8F0);background:var(--surface,#fff);transition:.15s;border-left:4px solid var(--w,#CBD5E1)}
.rwx-mapel:hover{box-shadow:0 10px 22px -16px rgba(30,27,75,.6);transform:translateY(-1px)}
.rwx-mapel.tuntas{--w:#10B981}.rwx-mapel.kurang{--w:#EF4444;background:color-mix(in srgb,#EF4444 4%,var(--surface,#fff))}.rwx-mapel.belum{--w:#CBD5E1}.rwx-mapel.manual{--w:#F59E0B;background:color-mix(in srgb,#F59E0B 6%,var(--surface,#fff))}
.rwx-m-atas{display:flex;justify-content:space-between;align-items:center;gap:8px}.rwx-m-atas b{font-size:13px;line-height:1.3}.rwx-m-atas b small{display:block;font-size:10.5px;color:#92400E;font-weight:600}
.rwx-m-nilai{font-size:17px;font-weight:900;color:var(--w)}.rwx-mapel.belum .rwx-m-nilai{font-size:11px;font-weight:800;color:#64748B;background:#F1F5F9;border-radius:999px;padding:3px 10px}
.rwx-bar{position:relative;height:7px;border-radius:999px;background:rgba(148,163,184,.2);margin:8px 0 4px}.rwx-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--w) 60%,#fff),var(--w));transition:width .6s ease}
.rwx-bar em{position:absolute;top:-3px;width:2px;height:13px;background:#334155;border-radius:2px;opacity:.55}
.rwx-m-bawah{display:flex;gap:8px;align-items:flex-start}.rwx-m-bawah small{font-size:10.5px;color:var(--text-secondary);font-weight:700;white-space:nowrap;padding-top:1px}
.rwx-m-bawah details{flex:1;min-width:0}.rwx-m-bawah summary{font-size:11px;font-weight:700;color:var(--u);cursor:pointer;list-style:none}.rwx-m-bawah summary::before{content:"▸ "}.rwx-m-bawah details[open] summary::before{content:"▾ "}
.rwx-m-bawah p{margin:4px 0 0;font-size:11.5px;line-height:1.5;color:var(--text-secondary)}
.rwx-m-input{width:76px!important;text-align:center;font-weight:800;padding:6px!important}.rwx-m-cp{display:flex;gap:6px;margin-top:8px}.rwx-m-cp input{flex:1;padding:6px 8px!important}
.rwx-ket{font-size:11px;color:var(--text-secondary);margin:10px 2px 0}
.rwx-kosong{padding:16px;text-align:center;color:var(--text-secondary);font-size:12.5px;border:1.5px dashed var(--border-soft,#E2E8F0);border-radius:16px;grid-column:1/-1}
.rwx-ekskul{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}
.rwx-ek{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,#F5F3FF,var(--surface,#fff));border:1px solid #DDD6FE}
.rwx-ek-ik{width:42px;height:42px;flex:none;border-radius:14px;display:grid;place-items:center;font-size:22px;background:#fff;box-shadow:0 6px 14px -8px rgba(124,58,237,.6)}
.rwx-ek div{flex:1;min-width:0}.rwx-ek b{display:block;font-size:13px}.rwx-ek small{font-size:11px;color:var(--text-secondary);line-height:1.4;display:block}
.rwx-ek button{border:0;background:none;cursor:pointer;font-size:13px;opacity:.6}.rwx-ek button:hover{opacity:1}
.rwx-baris-b{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.rwx-catatan{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}.rwx-editor{min-width:0}
.rwx-editor{border-radius:18px;padding:12px;background:color-mix(in srgb,var(--u) 5%,var(--surface,#fff));border:1px solid color-mix(in srgb,var(--u) 14%,transparent)}
.rwx-editor.ar{background:color-mix(in srgb,#059669 5%,var(--surface,#fff));border-color:color-mix(in srgb,#059669 18%,transparent)}
.rwx-ed-kepala{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.rwx-ed-kepala b{font-size:13px}.rwx-ed-kepala small{font-weight:500;color:var(--text-secondary)}
.rwx-oto{border:0;border-radius:999px;padding:6px 12px;font:inherit;font-size:11.5px;font-weight:800;color:#fff;cursor:pointer;background:linear-gradient(135deg,#8B5CF6,#EC4899);box-shadow:0 6px 14px -6px rgba(139,92,246,.9);white-space:nowrap}
.rwx-ta{width:100%;min-height:96px;resize:none;border:1.5px solid var(--border-soft,#E2E8F0);border-radius:14px;padding:10px 12px;font:inherit;font-size:13.5px;line-height:1.6;background:var(--surface,#fff);color:inherit;box-sizing:border-box;overflow:hidden;transition:border-color .15s,box-shadow .15s}
.rwx-ta:focus{outline:0;border-color:var(--u);box-shadow:0 0 0 4px color-mix(in srgb,var(--u) 15%,transparent)}
.rwx-editor.ar .rwx-ta{font-family:"Amiri",serif;font-size:16.5px;line-height:1.7}
.rwx-ed-kaki{display:flex;justify-content:space-between;font-size:10.5px;font-weight:700;color:var(--text-secondary);margin:5px 2px 8px}
.rwx-simpan-st.ok{color:#059669}.rwx-simpan-st.gagal{color:#DC2626}.rwx-hitung.lebih{color:#DC2626}
.rwx-cepat{display:flex;gap:5px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}
.rwx-cepat button{flex:none;border:1px solid var(--border-soft,#E2E8F0);background:var(--surface,#fff);border-radius:999px;padding:5px 11px;font:inherit;font-size:11.5px;color:inherit;cursor:pointer;white-space:nowrap;transition:.15s}
.rwx-cepat button:hover{border-color:var(--u);color:var(--u);transform:translateY(-1px)}
.rwx-editor.ar .rwx-cepat button{font-family:"Amiri",serif;font-size:14px}
.rwx-keputusan{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.rwx-keputusan label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;font-weight:700;color:var(--text-secondary)}
.rwx-hero.kecil{grid-template-columns:1fr;padding:16px 18px;margin:-4px 0 12px}.rwx-hero.kecil h2{font-size:19px}
.rwx-mb-alat{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.rwx-mb-alat small{color:var(--text-secondary);font-size:11.5px}
.rwx-mb-daftar{display:grid;gap:12px}
.rwx-mb{border-radius:20px;padding:12px;border:1px solid var(--border-soft,#E2E8F0);background:var(--surface,#fff)}
.rwx-mb-kepala{display:flex;gap:10px;align-items:center;margin-bottom:10px}.rwx-mb-kepala b{display:block;font-size:13.5px}.rwx-mb-kepala small{font-size:11.5px;color:var(--text-secondary)}
@media(max-width:760px){
 .rwx-hero{grid-template-columns:1fr auto;padding:16px;border-radius:22px;background:linear-gradient(180deg,rgba(30,27,75,.55) 0%,rgba(49,46,129,.88) 45%,rgba(30,27,75,.97) 100%),${FOTO} center top/cover no-repeat,#312E81}
 .rwx-h-kiri img{display:none}.rwx-hero h2{font-size:20px}.rwx-ring{width:78px;height:78px}.rwx-ring>div{width:62px;height:62px}.rwx-ring b{font-size:18px}.rwx-ring span{font-size:8px}
 .rwx-aksi{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px;padding:0 16px 2px;scrollbar-width:none}.rwx-aksi::-webkit-scrollbar{display:none}.rwx-grup{flex-wrap:nowrap;flex:none}
 .rwx-strip{scrollbar-width:none}.rwx-strip::-webkit-scrollbar{display:none}.rwx-av-besar{display:none}
 .rwx-kartu{padding:12px;border-radius:22px}.rwx-av-besar{width:52px;height:52px;border-radius:16px;font-size:18px}.rwx-santri{gap:8px}.rwx-geser{width:34px;height:34px}.rwx-santri-info b{font-size:16px}
 .rwx-tabs button{font-size:11.5px;padding:9px 2px}.rwx-catatan{grid-template-columns:minmax(0,1fr)}.rwx-mapel-grid{grid-template-columns:1fr}.rwx-statnilai b{font-size:17px}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

// ── Akses: wali kelas hanya membuka kelas perwaliannya sendiri; Admin & Kepala Sekolah boleh semua kelas ──
function _rwxBolehSemua() { return (typeof isAdmin === "function" && isAdmin()) || (typeof isKepsek === "function" && isKepsek()) || (typeof isAdminKedua === "function" && isAdminKedua()); }
function _rwxKelasSaya() { return (LOOKUP.kelas || []).filter((k) => guruWaliKelasDari(k.id)?.id === STATE.guruId); }
(function () {
  const init = renderRaporWaliKelasInit, render = renderRaporWaliKelas;
  renderRaporWaliKelasInit = async function () {
    if (_rwxBolehSemua()) return init.apply(this, arguments);
    await ensureLookups();
    const saya = _rwxKelasSaya(), target = qs("rapor-walikelas-content");
    populateSelect("rw-kelas", saya, "id", "nama_kelas");
    if (!saya.length) {
      if (target) target.innerHTML = `<div class="card empty-state" style="padding:28px;text-align:center;line-height:1.7">🔒 <b>Halaman ini khusus wali kelas.</b><br>Anda belum tercatat sebagai wali kelas di kelas mana pun. Bila seharusnya iya, minta Admin mengatur wali kelas di data kelas.</div>`;
      return;
    }
    return init.apply(this, arguments);
  };
  renderRaporWaliKelas = async function () {
    if (!_rwxBolehSemua()) {
      const saya = _rwxKelasSaya(), sel = qs("rw-kelas");
      if (sel && [...sel.options].some((o) => !saya.some((k) => k.id === o.value))) populateSelect("rw-kelas", saya, "id", "nama_kelas");
      const id = sel?.value;
      if (!id || !saya.some((k) => k.id === id)) { const t = qs("rapor-walikelas-content"); if (t) t.innerHTML = `<div class="card empty-state" style="padding:28px;text-align:center">🔒 Halaman ini khusus wali kelas — Anda hanya bisa membuka kelas perwalian sendiri.</div>`; return; }
    }
    return render.apply(this, arguments);
  };
})();
