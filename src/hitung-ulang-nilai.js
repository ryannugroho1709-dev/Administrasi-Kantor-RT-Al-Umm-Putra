// ============================================================
//  KEHADIRAN PER SEMESTER: memperlihatkan nilai akhir yang berubah, lalu (bila Admin setuju) memperbarui kehadiran.
//  Yang ditulis hanya kolom nilai_kehadiran di nilai_rapor semester itu; nilai yang diketik guru tidak disentuh.
//  Awalan: hu. Dibuka dari Input Nilai / Rapor Wali Kelas › Kelola. Rumus: hitungNilaiAkhir (src/api.js), _lama = cara lama.
// ============================================================
[
  ["huJdl", "Kehadiran per semester", "Attendance per semester", "الحضور حسب الفصل الدراسي"], ["huJdlK", "Lihat nilai yang berubah, lalu perbarui.", "See which grades change, then update.", "اعرض الدرجات التي ستتغير ثم حدّثها."],
  ["huMuat", "Menghitung {0} dari {1} kelas", "Calculating {0} of {1} classes", "جارٍ حساب {0} من {1} من الصفوف"], ["huGagal", "Belum bisa menghitung", "Could not calculate", "تعذّر الحساب"], ["huGagalK", "Periksa internet, lalu coba lagi. Tidak ada yang berubah.", "Check your connection and try again. Nothing was changed.", "تحقق من الاتصال ثم أعد المحاولة. لم يتغير شيء."],
  ["huRentang", "Kehadiran dihitung dari {0} sampai {1}.", "Attendance is counted from {0} to {1}.", "يُحسب الحضور من {0} إلى {1}."], ["huBelumMulai", "Semester ini belum dimulai.", "This semester has not started.", "لم يبدأ هذا الفصل بعد."],
  ["huSemua", "Semua", "All", "الكل"], ["huKkm", "KKM berubah", "Passing changed", "تغيّر النجاح"], ["huTanpa", "Tanpa nilai", "No grades", "بلا درجات"], ["huNilai", "Nilai berubah", "Grades changed", "درجات متغيرة"], ["huTurun", "Jadi di bawah KKM", "Now below passing", "أصبحت دون النجاح"], ["huNaik", "Jadi tuntas", "Now passing", "أصبحت ناجحة"],
  ["huHadir", "Hadir {0} menjadi {1}", "Attendance {0} becomes {1}", "الحضور {0} يصبح {1}"], ["huTanpaK", "Belum ada nilai. Dulu tampil {0} dari kehadiran saja.", "No grades yet. It used to show {0} from attendance alone.", "لا درجات بعد. كانت تظهر {0} من الحضور وحده."], ["huSiswa", "{0} siswa", "{0} students", "عدد الطلاب: {0}"],
  ["huKet", "Nilai yang diketik guru tidak diubah. Nilai dari kehadiran saja sudah tidak dipakai lagi. Kehadiran baru berubah setelah Anda menekan Perbarui.", "Grades typed by teachers are not changed. Grades from attendance alone are no longer used. Attendance changes only after you press Update.", "لا تتغير الدرجات التي أدخلها المعلمون. ولم تعد الدرجة تُحسب من الحضور وحده. ولا يتغير الحضور إلا بعد الضغط على «تحديث»."],
  ["huKosong", "Tidak ada di kelompok ini", "Nothing in this group", "لا شيء في هذه المجموعة"], ["huBeres", "Kehadiran sudah sesuai semester", "Attendance already matches the semester", "الحضور مطابق للفصل الدراسي"], ["huBeresK", "Tidak ada nilai yang perlu diperbarui.", "No grades need updating.", "لا درجات تحتاج إلى تحديث."],
  ["huUnduh", "Unduh Excel", "Download Excel", "تنزيل Excel"], ["huTerap", "Perbarui {0} siswa", "Update {0} students", "تحديث {0} من الطلاب"], ["huTanya", "Kehadiran {0} siswa di semester {1} akan diperbarui, sehingga {2} nilai akhir berubah. Kehadiran yang lama tidak bisa dikembalikan otomatis. Unduh dulu daftarnya bila perlu catatan.", "Attendance for {0} students in semester {1} will be updated, changing {2} final grades. The old attendance cannot be restored automatically. Download the list first if you need a record.", "سيُحدَّث حضور {0} من الطلاب في الفصل {1}، فتتغير {2} من الدرجات النهائية. ولا يمكن استرجاع الحضور القديم تلقائيًا. نزّل القائمة أولًا إن احتجت إلى سجل."],
  ["huTanyaJ", "Perbarui kehadiran?", "Update attendance?", "تحديث الحضور؟"], ["huYa", "Ya, perbarui", "Yes, update", "نعم، حدّث"], ["huJalan", "Memperbarui {0}/{1}", "Updating {0}/{1}", "جارٍ التحديث {0}/{1}"], ["huOk", "Kehadiran {0} siswa diperbarui", "Attendance updated for {0} students", "تم تحديث حضور {0} من الطلاب"], ["huSebagian", "{0} siswa diperbarui, {1} gagal. Coba lagi untuk sisanya.", "{0} students updated, {1} failed. Try again for the rest.", "تم تحديث {0} وتعذّر {1}. أعد المحاولة للباقي."],
  ["huSebelum", "Sebelum", "Before", "قبل"], ["huSesudah", "Sesudah", "After", "بعد"],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

const HU = { no: 0, tab: "semua", d: null };
const _huTgl = (s) => new Date(s + "T12:00:00").toLocaleDateString(brLokal(), { day: "numeric", month: "long", year: "numeric" });
const _huAda = () => !!qs("hu-isi");
async function _huSemua(buat) { const L = []; for (let i = 0; ; i += 1000) { const r = unwrap(await buat().range(i, i + 999)); L.push(...r); if (r.length < 1000) return L; } }
async function _huBareng(L, n, kerja) { let i = 0; await Promise.all(Array.from({ length: Math.min(n, L.length) }, async () => { while (i < L.length) await kerja(L[i++]); })); }

function huBuka(semester, tahun) {
  if (!isAdmin()) return; HU.sem = semester; HU.th = tahun; HU.tab = "semua"; HU.d = null;
  openModal(`<div class="bd hu"><h3>${t("huJdl")}</h3><p class="hr-ket"><bdi>${escapeHtml(t(semester === "Genap" ? "nhGenap" : "nhGanjil"))} ${escapeHtml(tahun)}</bdi></p><div id="hu-isi" role="status">${loadingHTML()}</div></div>`, { lebar: true }); huMuat();
}
async function huMuat() {
  const no = ++HU.no, sem = HU.sem, th = HU.th, r = rentangHadirSemester(sem, th), el = qs("hu-isi");
  if (r.dari > r.sampai) return void (el.innerHTML = `<div class="empty-state">${t("huBelumMulai")}</div>`);
  try {
    await ensureLookups(); if (typeof ktrMuat === "function") await ktrMuat();
    const kelas = LOOKUP.kelas || [], D = { r, siswa: [], hadirBaru: {} }; let n = 0;
    const maju = () => { if (no === HU.no && _huAda() && !HU.d) qs("hu-isi").innerHTML = `<p class="hr-ket">${brT("huMuat", n, kelas.length)}</p><div class="bd-tr"><i style="width:${kelas.length ? (n / kelas.length) * 100 : 0}%"></i></div>`; }; maju();
    await _huBareng(kelas, 3, async (k) => {
      if (no !== HU.no) return; const S = await apiGetSiswaByKelas(k.id), ids = S.map((s) => s.id);
      if (ids.length) {
        const nilai = await _huSemua(() => supa.from("nilai_rapor").select("id,siswa_id,mapel_id,kelas_id,semester,tahun_ajaran,ulangan_harian,tugas,uts,uas,ada_uts,nilai_kehadiran").in("siswa_id", ids).eq("semester", sem).eq("tahun_ajaran", th).order("id")), pu = new Set(nilai.map((x) => x.siswa_id));
        const hadir = pu.size ? await _huSemua(() => supa.from("rekap_kehadiran_harian_siswa").select("siswa_id,tanggal,status_harian").in("siswa_id", [...pu]).gte("tanggal", r.dari).lte("tanggal", r.sampai).order("tanggal").order("siswa_id")) : [];
        S.filter((s) => pu.has(s.id)).forEach((s) => D.siswa.push(_huSiswa(s, k, nilai.filter((x) => x.siswa_id === s.id), hadir.filter((x) => x.siswa_id === s.id))));
      } n++; maju();
    });
    if (no !== HU.no || !_huAda()) return; const u = new Map(kelas.map((k, i) => [k.id, i])); D.siswa.sort((a, b) => u.get(a.k.id) - u.get(b.k.id)); HU.d = D; _huGambar();
  } catch (e) { console.error(e); if (no === HU.no && _huAda()) qs("hu-isi").innerHTML = `<div class="empty-state"><b>${t("huGagal")}</b><p>${t("huGagalK")}</p><button type="button" class="btn btn-accent" onclick="huMuat()">${t("nhUlang")}</button></div>`; }
}
// Satu siswa: kehadiran semester ini, lalu nilai akhir tiap mapel dengan cara lama dan cara baru
function _huSiswa(s, k, nilai, hadir) {
  const ada = hadir.filter((x) => x.status_harian === "hadir" || x.status_harian === "hadir_bersyarat").length, h = hadir.length ? Math.round((ada / hadir.length) * 1000) / 10 : null, M = [], lama = new Set(); let perlu = false;
  nilai.forEach((r) => {
    const m = (LOOKUP.mapel || []).find((x) => x.id === r.mapel_id), a = hitungNilaiAkhir({ ...r, _lama: true })?.nilaiAkhir || null, b = hitungNilaiAkhir({ ...r, nilai_kehadiran: h })?.nilaiAkhir || null;
    if ((r.nilai_kehadiran ?? null) !== h) perlu = true; if (polaNilai(r.mapel_id).pakai.kehadiran && r.nilai_kehadiran != null) lama.add(r.nilai_kehadiran);
    if (a === b) return; const kkm = Number(kkmMapel(m || r.mapel_id, r.kelas_id || k.id)) || 0; M.push({ nama: m?.nama_mapel || "-", a, b, kosong: a != null && b == null, arah: a == null || b == null || !kkm ? 0 : a >= kkm && b < kkm ? -1 : a < kkm && b >= kkm ? 1 : 0 });
  });
  M.sort((x, y) => x.nama.localeCompare(y.nama, "id")); return { s, k, h, lama: [...lama].sort((x, y) => x - y), perlu, M };
}
const _huSaring = (M) => (HU.tab === "kkm" ? M.filter((x) => x.arah) : HU.tab === "tanpa" ? M.filter((x) => x.kosong) : M);
function _huGambar() {
  const D = HU.d, el = qs("hu-isi"); if (!el || !D) return; const M = D.siswa.flatMap((x) => x.M), P = D.siswa.filter((x) => x.perlu), n = (f) => M.filter(f).length;
  if (!M.length && !P.length) return void (el.innerHTML = `<div class="empty-state"><b>${t("huBeres")}</b><p>${t("huBeresK")}</p></div>`);
  const tab = [["semua", "huSemua", M.length], ["kkm", "huKkm", n((x) => x.arah)], ["tanpa", "huTanpa", n((x) => x.kosong)]];
  el.innerHTML = `<p class="hr-ket">${brT("huRentang", `<bdi>${_huTgl(D.r.dari)}</bdi>`, `<bdi>${_huTgl(D.r.sampai)}</bdi>`)} ${t("huKet")}</p>
    <dl class="hu-rk">${[["huNilai", M.length], ["huTurun", n((x) => x.arah < 0)], ["huNaik", n((x) => x.arah > 0)]].map(([k, v]) => `<div><dt>${t(k)}</dt><dd class="bd-a"><b>${v}</b></dd></div>`).join("")}</dl>
    <div class="bd-pl hu-tab" data-gk-isi="#hu-daftar">${tab.map(([k, l, v]) => `<button type="button" aria-pressed="${HU.tab === k}" onclick="huTab('${k}',this)">${t(l)} <small>${v}</small></button>`).join("")}</div>
    <div id="hu-daftar">${_huDaftar()}</div>
    <div class="hu-kaki"><button type="button" class="btn btn-outline" onclick="huUnduh()">${t("huUnduh")}</button>${P.length ? `<button type="button" class="btn btn-accent" id="hu-ok" onclick="huTerapkan()">${brT("huTerap", P.length)}</button>` : ""}</div>`;
}
function huTab(k, b) { HU.tab = k; b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); qs("hu-daftar").innerHTML = _huDaftar(); }
function _huDaftar() {
  const G = new Map(); HU.d.siswa.forEach((x) => { const M = _huSaring(x.M); if (M.length) G.has(x.k.id) ? G.get(x.k.id).push([x, M]) : G.set(x.k.id, [[x, M]]); }); if (!G.size) return `<div class="empty-state">${t("huKosong")}</div>`;
  return [...G.values()].map((L, i) => `<details class="hu-kls"${i ? "" : " open"}><summary><b>${escapeHtml(brKelasNama(L[0][0].k.nama_kelas))}</b><span class="bd-cp">${brT("huSiswa", L.length)}</span></summary>${L.map(([x, M]) => { const isi = M.filter((m) => !m.kosong), ks = M.filter((m) => m.kosong);
    return `<div class="hu-sw"><p><b><bdi>${escapeHtml(x.s.nama)}</bdi></b>${isi.length && x.lama.length ? `<small>${brT("huHadir", x.lama.length > 1 ? `${x.lama[0]}–${x.lama[x.lama.length - 1]}` : x.lama[0], x.h ?? "–")}</small>` : ""}</p>${isi.length ? `<ul>${isi.map((m) => `<li class="${m.arah < 0 ? "turun" : m.arah > 0 ? "naik" : ""}"><span><bdi>${escapeHtml(m.nama)}</bdi></span><s dir="ltr" aria-label="${t("huSebelum")} ${m.a ?? "-"}">${m.a ?? "–"}</s><b dir="ltr" aria-label="${t("huSesudah")} ${m.b}">${m.b}</b>${m.arah ? `<em>${t(m.arah < 0 ? "huTurun" : "huNaik")}</em>` : ""}</li>`).join("")}</ul>` : ""}${ks.length ? `<ul>${ks.map((m) => `<li class="ks"><span><bdi>${escapeHtml(m.nama)}</bdi></span><em>${brT("huTanpaK", m.a)}</em></li>`).join("")}</ul>` : ""}</div>`; }).join("")}</details>`).join("");
}
function huUnduh() {
  const D = HU.d, R = D.siswa.flatMap((x) => (x.M.length ? x.M : x.perlu ? [{ nama: "", a: null, b: null }] : []).map((m) => ({ Kelas: x.k.nama_kelas, NIS: x.s.nis || "", Nama: x.s.nama, "Hadir sebelum": x.lama.join(" / "), "Hadir semester ini": x.h ?? "", Mapel: m.nama, "Nilai sebelum": m.a ?? "", "Nilai sesudah": m.b ?? "", Keterangan: m.kosong ? "Belum ada nilai" : m.arah < 0 ? "Jadi di bawah KKM" : m.arah > 0 ? "Jadi tuntas" : "" })));
  eksporArraySebagaiExcel(R, `Perubahan_Nilai_${HU.sem}_${HU.th.replace("/", "-")}_${tanggalISO()}`, "Perubahan");
}
async function huTerapkan() {
  const D = HU.d, P = D.siswa.filter((x) => x.perlu), n = D.siswa.flatMap((x) => (x.perlu ? x.M : [])).filter((m) => !m.kosong).length, sem = HU.sem, th = HU.th; if (HU.sibuk || !isAdmin()) return;
  const ya = await konfirmasiTema(brT("huTanya", P.length, `${escapeHtml(t(sem === "Genap" ? "nhGenap" : "nhGanjil"))} ${escapeHtml(th)}`, n), { judul: t("huTanyaJ"), teksYa: t("huYa"), ikon: "📅" });
  if (!ya || HU.d !== D) return; HU.sibuk = true; let ok = 0, i = 0; const tanda = () => { const b = qs("hu-ok"); if (b) { b.disabled = true; b.textContent = brT("huJalan", i, P.length); } }; tanda();
  try {
    await _huBareng(P, 5, async (x) => { try { const r = unwrap(await supa.from("nilai_rapor").update({ nilai_kehadiran: x.h }).eq("siswa_id", x.s.id).eq("semester", sem).eq("tahun_ajaran", th).select("id")); if (r?.length) ok++; } catch (e) { console.error(e); } i++; tanda(); });
  } finally { HU.sibuk = false; }
  toast(ok === P.length ? brT("huOk", ok) : brT("huSebagian", ok, P.length - ok), ok === P.length ? "ok" : "warn"); HU.d = null; if (_huAda()) huMuat();
}
