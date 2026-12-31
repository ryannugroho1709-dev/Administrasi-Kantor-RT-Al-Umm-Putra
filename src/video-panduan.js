// ============================================================
//  VIDEO PANDUAN — kumpulan video cara memakai aplikasi, untuk semua guru di semua ruang.
//  Videonya disimpan di YouTube (disarankan "Tidak publik"), diputar di dalam aplikasi: tidak memakan kuota Supabase.
//  Daftar: kv "bosp:video" (ruang "*") → { id: { judul, ket, yt, durasi, datar, u, hapus } }, ditambah Admin dari halaman ini
//    tanpa mengubah kode. (Awalan "bosp:" karena RPC kv_gabung_umum hanya menerima kunci itu.)
//  yt = 11 huruf ID YouTube, selalu diperiksa _vgId sebelum dipakai. Kosong = kartu "Segera tayang".
// ============================================================
[ // kunci, Indonesia, Inggris, Arab
  ["smM_video-panduan", "Video Panduan", "Video Guides", "فيديوهات إرشادية"],
  ["vgKet", "Cara memakai aplikasi, langkah demi langkah.", "How to use the app, step by step.", "طريقة استخدام التطبيق خطوة بخطوة."],
  ["vgTambah", "Tambah Video", "Add Video", "إضافة فيديو"], ["vgUbah", "Ubah Video", "Edit Video", "تعديل الفيديو"], ["vgUbahN", "Ubah {0}", "Edit {0}", "تعديل {0}"],
  ["vgSegera", "Segera tayang", "Coming soon", "قريبًا"], ["vgSegeraP", "Videonya segera tayang, insya Allah.", "This video is coming soon, insha Allah.", "سيُنشر الفيديو قريبًا إن شاء الله."], ["vgBelumTaut", "Tautan belum diisi", "Link not added yet", "لم يُضف الرابط بعد"],
  ["vgTonton", "Tonton", "Watch", "مشاهدة"], ["vgPutar", "Putar {0}", "Play {0}", "تشغيل {0}"], ["vgBuka", "Buka di YouTube", "Open in YouTube", "فتح في يوتيوب"], ["vgTutup", "Tutup", "Close", "إغلاق"],
  ["vgJudul", "Judul video", "Video title", "عنوان الفيديو"], ["vgKetI", "Keterangan singkat", "Short description", "وصف قصير"], ["vgTaut", "Tautan YouTube", "YouTube link", "رابط يوتيوب"], ["vgDurasi", "Durasi (menit:detik)", "Length (min:sec)", "المدة (دقيقة:ثانية)"],
  ["vgBentuk", "Bentuk video", "Video shape", "شكل الفيديو"], ["vgTegak", "Tegak (HP / Shorts)", "Portrait (phone / Shorts)", "عمودي (هاتف / Shorts)"], ["vgDatar", "Mendatar", "Landscape", "أفقي"],
  ["vgTautK", "Di YouTube pilih \"Tidak publik\", lalu tekan Bagikan dan salin tautannya ke sini.", "In YouTube choose \"Unlisted\", then press Share and paste the link here.", "اختر في يوتيوب «غير مدرج»، ثم اضغط مشاركة والصق الرابط هنا."],
  ["vgSimpan", "Simpan", "Save", "حفظ"], ["vgHapus", "Hapus", "Delete", "حذف"], ["vgHapusT", "Hapus video ini dari daftar? Videonya di YouTube tidak ikut terhapus.", "Remove this video from the list? The video on YouTube is not deleted.", "حذف هذا الفيديو من القائمة؟ لن يُحذف من يوتيوب."], ["vgHapusY", "Ya, hapus", "Yes, remove", "نعم، احذف"],
  ["vgOk", "Daftar video diperbarui", "Video list updated", "تم تحديث قائمة الفيديوهات"], ["vgGagal", "Gagal menyimpan: {0}", "Could not save: {0}", "تعذّر الحفظ: {0}"], ["vgIsiJ", "Judul video wajib diisi", "Video title is required", "عنوان الفيديو مطلوب"],
  ["vgSalahT", "Tautan YouTube tidak dikenali. Salin lewat tombol Bagikan di YouTube.", "YouTube link not recognised. Copy it from YouTube's Share button.", "رابط يوتيوب غير معروف. انسخه من زر المشاركة في يوتيوب."], ["vgSalahD", "Tulis durasi seperti 1:49", "Write the length like 1:49", "اكتب المدة مثل 1:49"],
  ["vgMuat", "Memuat video…", "Loading videos…", "جارٍ تحميل الفيديوهات…"], ["vgMuatG", "Daftar video gagal dimuat. Periksa internet Anda.", "The video list failed to load. Check your internet.", "تعذّر تحميل قائمة الفيديوهات. تحقق من الإنترنت."], ["vgCoba", "Coba lagi", "Try again", "إعادة المحاولة"],
  ["vgKosong", "Belum ada video", "No videos yet", "لا توجد فيديوهات بعد"], ["vgKosongK", "Video panduan yang ditambahkan Admin tampil di sini.", "Guide videos added by the Admin appear here.", "تظهر هنا الفيديوهات التي يضيفها المدير."],
  ["vgPeta", "Peta Mengajar dan Jurnal", "Teaching Map and Journal", "خريطة التدريس والسجل"], ["vgPetaK", "Memilih materi, menyusun kalender, lalu mengisi jurnal", "Choose topics, plan the calendar, then fill in the journal", "اختيار المواد وإعداد التقويم ثم ملء السجل"],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

const VG_KUNCI = "bosp:video", VG = { d: null, t: 0, bhs: "" };
// Video yang sudah disiapkan. Admin tinggal mengisi tautannya; judul bawaan ikut bahasa selama tidak diganti.
const VG_BAWAAN = { peta: { kJudul: "vgPeta", kKet: "vgPetaK", durasi: "1:49", gambar: "assets/panduan/peta-mengajar.webp", u: 1 } };
const _vgE = (s) => escapeHtml(String(s == null ? "" : s));
const _vgBolehAtur = () => isAdmin() && !STATE.modeLihat;
function _vgId(s) { const x = String(s || "").trim(); if (/^[\w-]{11}$/.test(x)) return x; const m = x.match(/^(?:https?:\/\/)?(?:[\w-]+\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|live\/|watch\?(?:.*&)?v=))([\w-]{11})(?![\w-])/i); return m ? m[1] : ""; }
function _vgDaftar() {
  const semua = { ...VG_BAWAAN }; Object.entries(VG.d || {}).forEach(([id, v]) => { if (v && typeof v === "object") semua[id] = { ...semua[id], ...v }; });
  return Object.entries(semua).filter(([, v]) => !v.hapus).map(([id, v]) => ({ ...v, id, yt: _vgId(v.yt), judul: v.judul || (v.kJudul ? t(v.kJudul) : ""), ket: v.ket || (v.kKet ? t(v.kKet) : "") })).sort((a, b) => (a.u || 0) - (b.u || 0));
}
async function _vgMuat() {
  if (VG.d && Date.now() - VG.t < 600000) return;
  const r = await supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", VG_KUNCI).eq("ruang_id", "*").maybeSingle();
  if (r.error) throw r.error;
  VG.d = (r.data && r.data.nilai) || {}; VG.t = Date.now();
}
// YouTube mengirim gambar abu-abu 120 piksel bila sampulnya tidak ada: ganti ke sampul biasa, atau lepas supaya motif kartu terlihat
function _vgGbr(g, yt, galat) { if (!galat && g.naturalWidth > 120) return; if (yt && !g.dataset.c) { g.dataset.c = 1; g.src = `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`; } else g.remove(); }
async function vgBuka() {
  if (!VG.d) _rgBukaHal("video-panduan", I18N.id["smM_video-panduan"], `<div class="bd"><section class="bd-kt3 bd-k12">${loadingHTML(t("vgMuat"))}</section></div>`);
  else { _rgBukaHal("video-panduan", I18N.id["smM_video-panduan"], ""); vgGambar(); }
  const lama = VG.t; let galat = false;
  try { await _vgMuat(); } catch (e) { console.warn("Video Panduan:", e); galat = true; }
  if (STATE.currentPage === "video-panduan" && (galat || VG.t !== lama)) vgGambar(galat);
}
const VG_MAIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" fill="currentColor"/></svg>';
function vgGambar(galat) {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "video-panduan") return;
  VG.bhs = STATE.lang; const L = _vgDaftar(), atur = _vgBolehAtur();
  const kartu = (v) => {
    const g = v.gambar || (v.yt ? `https://i.ytimg.com/vi/${v.yt}/${v.datar ? "hqdefault" : "oardefault"}.jpg` : "");
    return `<article class="vg-kt"><button type="button" class="vg-ptr${v.yt ? "" : " belum"}" onclick="vgPutar('${_vgE(v.id)}')" aria-label="${_vgE(v.yt ? brT("vgPutar", v.judul) : v.judul + ", " + t("vgSegera"))}">
      ${g ? `<img src="${_vgE(g)}" alt="" loading="lazy" onload="_vgGbr(this,'${v.yt}')" onerror="_vgGbr(this,'${v.yt}',1)">` : ""}
      ${v.yt ? `<i>${VG_MAIN}</i>${v.durasi ? `<em dir="ltr">${_vgE(v.durasi)}</em>` : ""}` : `<em>${t(atur ? "vgBelumTaut" : "vgSegera")}</em>`}</button>
      <div><b>${_vgE(v.judul)}</b>${v.ket ? `<small>${_vgE(v.ket)}</small>` : ""}${atur ? `<button type="button" class="btn btn-outline btn-sm" onclick="vgForm('${_vgE(v.id)}')" aria-label="${_vgE(brT("vgUbahN", v.judul))}">${t("vgUbah")}</button>` : ""}</div></article>`;
  };
  sec.innerHTML = `<div class="bd vg"><section class="bd-kt3 bd-k12"><div class="bd-hd"><h2>${t("vgKet")}</h2>${atur ? `<button type="button" class="btn btn-accent" onclick="vgForm()">${t("vgTambah")}</button>` : ""}</div>
    ${galat ? `<p class="vg-gl" role="alert">${t("vgMuatG")} <button type="button" class="btn btn-outline btn-sm" onclick="vgBuka()">${t("vgCoba")}</button></p>` : ""}
    ${L.length ? `<div class="vg-ks">${L.map(kartu).join("")}</div>` : galat ? "" : `<div class="ab-kosong"><b>${t("vgKosong")}</b><p>${t("vgKosongK")}</p></div>`}</section></div>`;
}
function vgPutar(id) {
  const v = _vgDaftar().find((x) => x.id === id); if (!v) return;
  if (!v.yt) { if (_vgBolehAtur()) vgForm(id); else toast(t("vgSegeraP"), "info"); return; }
  openModal(`<div class="vg-lyr${v.datar ? " datar" : ""}"><h3>${_vgE(v.judul)}</h3><div class="vg-bk"><iframe src="https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0&playsinline=1" title="${_vgE(v.judul)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
    <div class="vg-ak"><button type="button" class="btn btn-accent" onclick="closeModal()">${t("vgTutup")}</button><a class="btn btn-outline" href="https://www.youtube.com/${v.datar ? "watch?v=" : "shorts/"}${v.yt}" target="_blank" rel="noopener">${t("vgBuka")}</a></div></div>`, { lebar: !!v.datar });
}
function vgForm(id) {
  if (!_vgBolehAtur()) return;
  const v = (id && _vgDaftar().find((x) => x.id === id)) || {}, f = (k, n, isi) => `<div class="field"><label class="form-label" for="vg-${k}">${t(n)}</label>${isi}</div>`;
  openModal(`<div class="vg-fm"><h3>${t(id ? "vgUbah" : "vgTambah")}</h3>
    ${f("taut", "vgTaut", `<input id="vg-taut" class="input" type="url" dir="ltr" value="${v.yt ? "https://youtu.be/" + v.yt : ""}" oninput="if(/shorts\\//.test(this.value))qs('vg-bentuk').value=''"><small>${t("vgTautK")}</small>`)}
    ${f("judul", "vgJudul", `<input id="vg-judul" class="input" maxlength="80" value="${_vgE(v.judul)}">`)}
    ${f("ket", "vgKetI", `<input id="vg-ket" class="input" maxlength="140" value="${_vgE(v.ket)}">`)}
    <div class="vg-2">${f("durasi", "vgDurasi", `<input id="vg-durasi" class="input" dir="ltr" inputmode="text" placeholder="1:49" maxlength="7" value="${_vgE(v.durasi)}">`)}${f("bentuk", "vgBentuk", `<select id="vg-bentuk" class="input"><option value="">${t("vgTegak")}</option><option value="1" ${v.datar ? "selected" : ""}>${t("vgDatar")}</option></select>`)}</div>
    <div class="vg-ak"><button type="button" class="btn btn-accent" onclick="vgSimpan('${_vgE(id || "")}',this)">${t("vgSimpan")}</button>${id ? `<button type="button" class="btn btn-ghost" onclick="vgHapus('${_vgE(id)}')">${t("vgHapus")}</button>` : ""}</div></div>`);
}
async function _vgKirim(pot) { const n = await _bspGabungUmum(VG_KUNCI, pot); VG.d = n && typeof n === "object" && !Array.isArray(n) && Object.keys(n).length ? n : { ...(VG.d || {}), ...pot }; VG.t = Date.now(); vgGambar(); toast(t("vgOk"), "ok"); }
async function vgSimpan(id, btn) {
  if (!_vgBolehAtur()) return;
  const n = (k) => qs("vg-" + k).value.trim(), taut = n("taut"), yt = _vgId(taut), judul = n("judul"), ket = n("ket"), durasi = n("durasi"), b = VG_BAWAAN[id];
  if (!judul) return toast(t("vgIsiJ"), "warn");
  if (taut && !yt) return toast(t("vgSalahT"), "warn");
  if (durasi && !/^\d{1,3}(:[0-5]\d){1,2}$/.test(durasi)) return toast(t("vgSalahD"), "warn");
  // judul bawaan yang tidak diganti disimpan kosong supaya tetap ikut bahasa
  const isi = { yt, durasi, datar: !!n("bentuk"), judul: b && judul === t(b.kJudul) ? "" : judul, ket: b && ket === t(b.kKet) ? "" : ket, u: ((VG.d || {})[id] || b || {}).u || Date.now() };
  btn.disabled = true;
  try { await _vgKirim({ [id || "v" + Date.now().toString(36)]: isi }); closeModal(); } catch (e) { btn.disabled = false; toast(brT("vgGagal", e.message || e), "err"); }
}
async function vgHapus(id) {
  if (!_vgBolehAtur() || !(await konfirmasiTema(t("vgHapusT"), { judul: t("vgHapus"), teksYa: t("vgHapusY") }))) return;
  try { await _vgKirim({ [id]: VG_BAWAAN[id] ? { hapus: true } : null }); if (!VG_BAWAAN[id] && VG.d) { delete VG.d[id]; vgGambar(); } closeModal(); } catch (e) { toast(brT("vgGagal", e.message || e), "err"); }
}

(function () {
  if (typeof RG_IKON !== "undefined") RG_IKON["video-panduan"] = '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>';
  if (typeof CF_FITUR !== "undefined" && Array.isArray(CF_FITUR)) CF_FITUR.push({ get j() { return t("smM_video-panduan"); }, i: "🎬", get l() { return t("smM_video-panduan"); }, k: "video panduan tutorial cara memakai aplikasi belajar bantuan peta mengajar jurnal youtube guide", a: () => vgBuka(), s: () => true });
  const tutup = closeModal; closeModal = function () { document.querySelectorAll(".vg-bk iframe").forEach((x) => x.remove()); return tutup.apply(this, arguments); }; // eslint-disable-line no-global-assign -- suara berhenti seketika
  const asli = renderSidebar;
  renderSidebar = function () { // eslint-disable-line no-global-assign
    const h = asli.apply(this, arguments);
    try {
      const nav = qs("nav-list"); if (typeof RG === "undefined" || !RG.siap || !STATE.ruang || !STATE.guruId || !nav || nav.querySelector('[data-key="video-panduan"]')) return h;
      const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === "video-panduan" ? " active" : ""); el.dataset.key = "video-panduan"; el.innerHTML = `${rgSvg("video-panduan")}<span>${I18N.id["smM_video-panduan"]}</span>`; el.onclick = () => vgBuka();
      const balik = nav.querySelector(".rg-balik"); if (balik) balik.before(el); else nav.appendChild(el);
    } catch (e) { console.warn("Menu Video Panduan:", e); }
    return h;
  };
  const segar = refreshCurrentPage;
  refreshCurrentPage = function () { // eslint-disable-line no-global-assign
    const h = segar.apply(this, arguments);
    if (STATE.currentPage === "video-panduan" && VG.d && VG.bhs !== STATE.lang) { qs("topbar-title").textContent = t("smM_video-panduan"); vgGambar(); }
    return h;
  };
})();
