// ============================================================
//  BERANDA — sambutan bergaya: foto lembaga (per ruang, diganti admin), salam sesuai waktu,
//  nama lembaga & jenjang, dan mutiara hikmah harian (ayat/hadits pendek, bergilir tiap hari).
//  Foto disimpan di kuliah_pengaturan kunci "beranda" per ruang → { foto, oleh, t }.
// ============================================================
const BR_HIKMAH = [
  ["Sebaik-baik kalian adalah orang yang mempelajari Al-Qur'an dan mengajarkannya.", "HR. Bukhari"],
  ["Barangsiapa menempuh jalan untuk mencari ilmu, Allah mudahkan baginya jalan menuju surga.", "HR. Muslim"],
  ["Allah akan mengangkat orang-orang yang beriman di antaramu dan orang-orang yang diberi ilmu beberapa derajat.", "QS. Al-Mujadilah: 11"],
  ["Bacalah dengan (menyebut) nama Tuhanmu yang menciptakan.", "QS. Al-'Alaq: 1"],
  ["Dan katakanlah: Ya Tuhanku, tambahkanlah kepadaku ilmu.", "QS. Thaha: 114"],
  ["Apabila manusia meninggal, terputuslah amalnya kecuali tiga: sedekah jariyah, ilmu yang bermanfaat, dan anak saleh yang mendoakannya.", "HR. Muslim"],
  ["Sesungguhnya bersama kesulitan ada kemudahan.", "QS. Al-Insyirah: 6"],
  ["Barangsiapa menunjukkan kepada kebaikan, maka ia mendapat pahala seperti pahala orang yang mengerjakannya.", "HR. Muslim"],
  ["Sesungguhnya Allah menyukai apabila salah seorang di antara kalian mengerjakan suatu pekerjaan, ia mengerjakannya dengan itqan (sungguh-sungguh).", "HR. Thabrani"],
  ["Maka apabila engkau telah selesai (dari suatu urusan), tetaplah bekerja keras (untuk urusan yang lain).", "QS. Al-Insyirah: 7"],
];
// urutannya harus sama dengan BR_HIKMAH
const BR_HIKMAH_LAIN = {
  en: [
    ["The best of you are those who learn the Qur'an and teach it.", "Bukhari"],
    ["Whoever follows a path seeking knowledge, Allah will make easy for him a path to Paradise.", "Muslim"],
    ["Allah will raise in rank those of you who believe and those who have been given knowledge.", "Al-Mujadilah 58:11"],
    ["Read in the name of your Lord who created.", "Al-'Alaq 96:1"],
    ["And say: My Lord, increase me in knowledge.", "Ta-Ha 20:114"],
    ["When a person dies, his deeds end except three: ongoing charity, beneficial knowledge, and a righteous child who prays for him.", "Muslim"],
    ["Surely with hardship comes ease.", "Ash-Sharh 94:6"],
    ["Whoever guides someone to goodness will have a reward like the one who does it.", "Muslim"],
    ["Allah loves that when one of you does a task, he does it with excellence.", "At-Tabarani"],
    ["So when you have finished, strive on.", "Ash-Sharh 94:7"],
  ],
  ar: [
    ["خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", "رواه البخاري"],
    ["مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ", "رواه مسلم"],
    ["يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ", "المجادلة: 11"],
    ["اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ", "العلق: 1"],
    ["وَقُل رَّبِّ زِدْنِي عِلْمًا", "طه: 114"],
    ["إِذَا مَاتَ الْإِنْسَانُ انْقَطَعَ عَنْهُ عَمَلُهُ إِلَّا مِنْ ثَلَاثَةٍ: إِلَّا مِنْ صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ", "رواه مسلم"],
    ["إِنَّ مَعَ الْعُسْرِ يُسْرًا", "الشرح: 6"],
    ["مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ", "رواه مسلم"],
    ["إِنَّ اللَّهَ يُحِبُّ إِذَا عَمِلَ أَحَدُكُمْ عَمَلًا أَنْ يُتْقِنَهُ", "رواه الطبراني"],
    ["فَإِذَا فَرَغْتَ فَانصَبْ", "الشرح: 7"],
  ],
};
const BR = { data: null };

function _brSalamWaktu() {
  const j = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", hour12: false }).format(typeof realNow === "function" ? realNow() : new Date()));
  return t(j < 4 ? "brMalam" : j < 11 ? "brPagi" : j < 15 ? "brSiang" : j < 18 ? "brSore" : "brMalam");
}
function _brHikmahHariIni() {
  const d = new Date(), n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000));
  const i = n % BR_HIKMAH.length; return (BR_HIKMAH_LAIN[STATE.lang] || BR_HIKMAH)[i];
}

async function _brHias() {
  const hero = document.querySelector("#page-dashboard .dash-hero"); if (!hero) return;
  if (!BR.data) BR.data = await (typeof _kvAmbil === "function" ? _kvAmbil("beranda", {}) : Promise.resolve({})).catch(() => ({}));
  const foto = BR.data && BR.data.foto;
  hero.querySelector(".dash-hero-deco")?.remove(); // hiasan buram di pojok
  const lbl = qs("dash-nama-hari-ini")?.parentElement; if (lbl) lbl.style.display = "none"; // "Jadwal Mengajar Saya Hari Ini · hari"
  const lc = qs("dash-notif-btn"); if (lc && !lc.dataset.br) { lc.dataset.br = "1"; lc.setAttribute("onclick", "brLonceng()"); } if (lc) { lc.title = t("brLonceng"); lc.setAttribute("aria-label", lc.title); }
  _brKelasBerikutnya();
  hero.classList.add("br-hero"); hero.classList.toggle("br-ada-foto", !!foto);
  hero.style.setProperty("--br-foto", foto ? `url("${String(foto).replace(/"/g, "%22")}")` : "none");
  // baris lembaga (logo + nama + jenjang) di paling atas
  if (hero.dataset.brBhs !== brLokal()) { hero.querySelector(".br-lembaga")?.remove(); hero.dataset.brBhs = brLokal(); } // bahasa diganti → ditulis ulang
  if (!hero.querySelector(".br-lembaga")) {
    const p = STATE.pengaturan || {}, logo = window.LOGO_PKBM_DEFAULT || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : ""); // logo PKBM (bukan logo Rumah Tahfizh)
    const ruang = typeof rgNamaPendek === "function" ? brRuang("Ruang", STATE.ruang, rgNamaPendek(STATE.ruang)) : "";
    const ket = (typeof RG_INFO !== "undefined" && RG_INFO[STATE.ruang] && brRuang("Setara", STATE.ruang, RG_INFO[STATE.ruang].setara)) || "";
    const el = document.createElement("div"); el.className = "br-lembaga";
    el.innerHTML = `${logo ? `<img src="${escapeHtml(logo)}" alt="">` : ""}<div><b>PKBM Al-Umm Barabai</b><span>${escapeHtml([ruang, ket].filter(Boolean).join(" · "))}</span></div>
      ${typeof isAdmin === "function" && isAdmin() ? `<label class="br-ganti" title="${t("brFotoKet")}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span>${t("brFoto")}</span><input type="file" accept="image/*" hidden onchange="brGantiFoto(this)"></label>` : ""}`;
    hero.insertBefore(el, hero.querySelector(".dash-hero-top"));
  }
  // salam
  // nama lengkap persis seperti di Data Guru (termasuk gelar, mis. "Ryan Nugroho, S.H., M.A")
  const gData = [...(LOOKUP.guruAll || []), ...(STATE.daftarGuru || [])].find((x) => x && x.id === STATE.guruId);
  const nama = String((gData && gData.nama) || STATE.guruNama || "").trim();
  const g = qs("dash-greeting");
  if (g) g.innerHTML = `<small class="br-salam">${t("brSalam")} · ${_brSalamWaktu()}</small>${nama ? `<bdi>${escapeHtml(nama)}</bdi>` : t("brBapakIbu")}`;
  // mutiara hikmah
  let h = hero.querySelector(".br-hikmah");
  if (!h) { h = document.createElement("div"); h.className = "br-hikmah"; hero.appendChild(h); }
  const [teks, sumber] = _brHikmahHariIni();
  h.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z"/><path d="M12 6.5V19"/></svg><p>“${escapeHtml(teks)}” <cite>— ${escapeHtml(sumber)}</cite></p>`;
}

async function brGantiFoto(input) {
  const f = input.files && input.files[0]; input.value = ""; if (!f) return;
  if (!(typeof isAdmin === "function" && isAdmin())) { toast("Hanya admin yang bisa mengganti foto lembaga", "err"); return; }
  try {
    if (typeof setGlobalLoading === "function") setGlobalLoading(true, "Mengunggah foto lembaga…");
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(f); });
    const sk = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.8));
    const url = await apiUploadFoto(new File([blob], "beranda.jpg", { type: "image/jpeg" }), "lembaga/beranda");
    BR.data = await _kvGabung("beranda", { foto: url, oleh: STATE.guruNama || "", t: Date.now() });
    toast("Foto lembaga di Beranda diperbarui ✓", "ok");
    _brHias();
  } catch (e) { toast("Gagal mengunggah foto: " + (e.message || e), "err"); }
  finally { if (typeof setGlobalLoading === "function") setGlobalLoading(false); }
}

// ── Lonceng: menyalakan notifikasi di HP / laptop ini ──
async function brLonceng() {
  if (!("Notification" in window)) { toast("Peramban ini belum mendukung notifikasi. Di iPhone: buka lewat Safari, Bagikan → Tambah ke Layar Utama, lalu buka dari ikon itu.", "err"); return; }
  const izin = Notification.permission;
  if (izin === "default") { if (typeof aktifkanNotifikasi === "function") await aktifkanNotifikasi(); else await Notification.requestPermission(); if (typeof _updateNotifDot === "function") _updateNotifDot(); return; }
  if (izin === "denied") {
    openModal(`<h3>Notifikasi Diblokir</h3><p style="font-size:12.5px;line-height:1.6">Notifikasi untuk aplikasi ini pernah ditolak, jadi aplikasi tidak bisa memintanya lagi. Cara membukanya:</p>
      <ol style="font-size:12.5px;line-height:1.7;padding-left:18px"><li>Ketuk ikon gembok / ⓘ di sebelah alamat situs.</li><li>Pilih <b>Izin</b> atau <b>Setelan Situs</b> → <b>Notifikasi</b> → <b>Izinkan</b>.</li><li>Muat ulang aplikasi, lalu ketuk lonceng lagi.</li></ol>`); return;
  }
  // sudah aktif: pastikan langganan push terdaftar, lalu kirim notifikasi uji
  try { if (typeof _subscribePush === "function") await _subscribePush(); } catch (e) { console.warn(e); }
  openModal(`<h3>Notifikasi Aktif ✓</h3><p style="font-size:12.5px;line-height:1.6">HP / laptop ini akan menerima pengingat jadwal mengajar, absen, dan pemberitahuan dari admin.</p>
    <button class="btn btn-accent" style="width:100%" onclick="brUjiNotif()">Kirim Notifikasi Uji</button>
    <button class="btn btn-ghost" style="width:100%;margin-top:6px" onclick="closeModal();bukaModalNotifikasi()">Pengaturan Lainnya</button>`);
}
async function brUjiNotif() {
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    const isi = { body: "Notifikasi sudah berfungsi di perangkat ini.", icon: window.LOGO_PKBM_DEFAULT, tag: "uji-notif" };
    if (reg) await reg.showNotification("PKBM Al-Umm Barabai", isi); else new Notification("PKBM Al-Umm Barabai", isi);
    toast("Notifikasi uji dikirim — lihat di bagian atas layar", "ok");
  } catch (e) { toast("Gagal menampilkan notifikasi: " + (e.message || e), "err"); }
}

// ── Kelas Berikutnya: mengikuti jadwal hari ini, diperbarui tiap menit ──
let _brIvKelas = null;
function _brMenit(j) { const [h, m] = String(j || "").split(":").map(Number); return (h || 0) * 60 + (m || 0); }
function _brKelasBerikutnya() {
  const el = qs("dash-kelas-berikutnya"); if (!el) return;
  if (!_brIvKelas) _brIvKelas = setInterval(() => { if (STATE.currentPage === "dashboard") _brKelasBerikutnya(); }, 60000);
  const lbl = el.previousElementSibling, pill = el.closest(".dash-hero-pill");
  const setLabel = (x) => { if (lbl) lbl.textContent = x; };
  if (typeof _liburKbmHariIni === "function" && _liburKbmHariIni()) { setLabel(t("brKelasNanti")); el.textContent = t("brKbmLibur") + " · " + String(_liburKbmHariIni().judul || "").split(" — ")[0]; return; }
  const jadwal = (STATE.jadwalHariIni || []).filter((j) => j.jam_mulai).slice().sort((a, b) => String(a.jam_mulai).localeCompare(String(b.jam_mulai)));
  if (!STATE.guruId) { setLabel(t("brKelasNanti")); el.textContent = t("brMasukDulu"); return; }
  if (!jadwal.length) { setLabel(t("brKelasNanti")); el.textContent = t("brTakAdaJadwal"); return; }
  const jam = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit", hour12: false }).format(typeof realNow === "function" ? realNow() : new Date());
  const now = _brMenit(jam), nama = (j) => `${j.mapel?.nama_mapel || "-"} · ${brKelasNama(j.kelas?.nama_kelas)}`;
  const jalan = jadwal.find((j) => _brMenit(j.jam_mulai) <= now && now < _brMenit(j.jam_selesai || j.jam_mulai) );
  const nanti = jadwal.find((j) => _brMenit(j.jam_mulai) > now);
  if (jalan) {
    const sesi = (STATE.sesiHariIni || []).find((s) => s.jadwal_id === jalan.id);
    setLabel(sesi && sesi.jam_masuk ? t("brKelasIni") : t("brKelasBelum"));
    el.textContent = `${nama(jalan)} (${String(jalan.jam_mulai).slice(0, 5)}–${String(jalan.jam_selesai || "").slice(0, 5)})`;
  } else if (nanti) {
    const sisa = _brMenit(nanti.jam_mulai) - now;
    setLabel(sisa <= 60 ? t("brKelasNanti") + " · " + brMenitLagi(sisa) : t("brKelasNanti"));
    el.textContent = `${nama(nanti)} (${String(nanti.jam_mulai).slice(0, 5)})`;
  } else { setLabel(t("brKelasNanti")); el.textContent = t("brKelasHabis"); }
  if (pill) pill.title = t("brBukaAbsen");
  if (pill && !pill.dataset.br) { pill.dataset.br = "1"; pill.style.cursor = "pointer";
    pill.addEventListener("click", (e) => { if (e.target.closest("button")) return; if (typeof showPage === "function") showPage("absensi-guru", "page-absensi-guru", "menuAbsensiGuru"); }); }
}

(function () {
  if (typeof renderDashboard !== "function") return;
  const asli = renderDashboard;
  window.renderDashboard = async function () {
    const r = asli.apply(this, arguments);
    try { await _brHias(); } catch (e) { console.warn("Beranda:", e); }
    return r;
  };
})();
