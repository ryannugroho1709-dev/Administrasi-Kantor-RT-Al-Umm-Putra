// ============================================================
//  AL-UMM OF CHAMPIONS (AOC) — panel panitia & MC di aplikasi guru (menu Kepegawaian → Al-Umm Of Champions)
//  Server: /api/champions (functions/_champions.js). Layar proyektor & HP peserta: champions.html
// ============================================================
const CH = { lomba: {}, lid: "", tab: "peserta", d: null, live: null, timer: null, quran: {}, surah: null, bank: null };
const CH_SASARAN = { "A:A": "Paket A", "Pa:B": "Paket B Putra", "Pi:B": "Paket B Putri", "Pa:C": "Paket C Putra", "Pi:C": "Paket C Putri" };
const CH_PRESET = [["Paket B Putra & Putri", ["Pa:B", "Pi:B"]], ["Paket C Putra & Putri", ["Pa:C", "Pi:C"]], ["B & C Putra", ["Pa:B", "Pa:C"]], ["B & C Putri", ["Pi:B", "Pi:C"]], ["B & C Putra & Putri", ["Pa:B", "Pi:B", "Pa:C", "Pi:C"]], ["Semua Jenjang", Object.keys(CH_SASARAN)]];
// tema tampilan layar proyektor & HP peserta
const CH_TEMA = { emas: ["Panggung Emas", "Biru malam, lampu sorot, aksen emas"], tosca: ["Tosca Arena", "Arang gelap & tosca, seperti Lisan Champions"] };
const CH_STATUS = { draf: ["Draf", "#64748b"], buka: ["Pendaftaran Dibuka", "#059669"], tutup: ["Pendaftaran Ditutup", "#d97706"], berlangsung: ["Sedang Berlangsung", "#dc2626"], selesai: ["Selesai", "#334155"] };
const CH_ATURAN = {
  tahfizh: "1. Peserta menjawab dari HP/tablet masing-masing setelah masuk dengan kode 6 angka.\n2. Soal tampil di layar dan di HP. Pilih satu jawaban sebelum waktu habis.\n3. Jawaban benar bernilai 100 ditambah bonus kecepatan sampai 50. Di babak Poin Ganda nilainya dikali dua. Di babak Bertahan, tiap peserta punya 3 nyawa: salah atau tidak menjawab mengurangi satu nyawa.\n4. Jawaban tidak bisa diubah setelah dikirim.\n5. Di akhir babak, peserta dengan nilai tertinggi lolos ke babak berikutnya. Nilai sama diurutkan dari waktu menjawab tercepat.\n6. Dilarang membuka mushaf, bertanya kepada teman, atau memakai alat bantu lain.\n7. Keputusan dewan juri tidak dapat diganggu gugat.",
  arab: "1. Peserta menjawab dari HP/tablet masing-masing setelah masuk dengan kode 6 angka.\n2. Soal tampil di layar dan di HP. Pilih satu jawaban sebelum waktu habis.\n3. Jawaban benar bernilai 100 ditambah bonus kecepatan sampai 50. Di babak Poin Ganda nilainya dikali dua. Di babak Bertahan, tiap peserta punya 3 nyawa: salah atau tidak menjawab mengurangi satu nyawa.\n4. Jawaban tidak bisa diubah setelah dikirim.\n5. Di akhir babak, peserta dengan nilai tertinggi lolos ke babak berikutnya. Nilai sama diurutkan dari waktu menjawab tercepat.\n6. Dilarang membuka kamus, bertanya kepada teman, atau memakai alat bantu lain.\n7. Keputusan dewan juri tidak dapat diganggu gugat."
};
const chJudul = (l) => (l.uji ? "🧪 " : "") + (l.angkatan ? `AOC Angkatan ${l.angkatan} · ` : "") + (l.judul || "");
const chE = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const chTgl = (t) => { if (!t) return "-"; const d = new Date(t.length > 10 ? t : t + "T00:00"); const B = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]; return `${d.getDate()} ${B[d.getMonth()]} ${d.getFullYear()}` + (t.length > 10 ? ` pukul ${t.slice(11, 16)}` : ""); };
async function chApi(cara, isi) {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  const r = cara === "GET" ? await fetch("/api/champions?" + isi, { headers: { Authorization: "Bearer " + tok } })
    : await fetch("/api/champions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify(isi) });
  if (!(r.headers.get("content-type") || "").includes("json")) throw new Error("Al-Umm Of Champions hanya berjalan di situs online");
  const j = await r.json(); if (!j.ok) throw new Error(j.galat || "Gagal"); return j;
}
const chEl = () => qs("champions-root");

async function renderChampionsInit() {
  const el = chEl(); if (!el) return;
  chGaya(); el.classList.add("ch-arena");
  el.innerHTML = `<div class="lc-home"><div class="lc-led"></div><div class="lc-hero"><img class="lc-emb" src="assets/aoc/logo-rt.png" alt="Rumah Tahfizh Al Umm"><div class="lc-title">AL-UMM OF CHAMPIONS</div><div class="lc-ar">أَبْطَالُ الْأُمِّ</div><div class="lc-sub">Lomba Tahfizh & Bahasa Arab · PKBM Al Umm Barabai</div></div>
    <div class="lc-grid">${[["01", "✚", "Buat Lomba", "Atur jenjang peserta, juz, babak, jenis soal dan jadwal. Santri mendapat pemberitahuan di Portal Santri.", "chForm()", ""], ["02", "🧪", "Uji Coba Bot", "Lomba contoh dengan 8 peserta bot. Cocok untuk latihan MC dan operator sendirian.", "chUjiCepat()", "amb"], ["03", "🤝", "Try Out Bersama", "Coba sungguhan bersama santri dan ustadz/ustadzah dari HP masing-masing. Hasil tidak disimpan.", "chUjiCepat(true)", "hij"], ["04", "🔊", "Suara AI", "Suara laki-laki yang membacakan nama penjawab tercepat dan poinnya. Uji dulu sebelum dipakai.", "chSuaraAi()", "red"]].map(([no, ic, j, k, f, w]) => `<button class="lc-card ${w}" onclick="${f}"><span class="lc-num">${no}</span><span class="lc-ico">${ic}</span><h2>${j}</h2><p>${k}</p><span class="lc-go">Buka →</span></button>`).join("")}</div>
    <div class="lc-judul">Daftar Lomba</div></div><div id="ch-isi">${loadingHTML()}</div>`;
  try { const d = await chApi("GET", "b=admin"); CH.lomba = d.lomba; CH.lid && CH.lomba[CH.lid] ? chBukaLomba(CH.lid) : chDaftar(); }
  catch (e) { qs("ch-isi").innerHTML = `<div class="card">${chE(e.message)}</div>`; }
}
function chDaftar() {
  clearInterval(CH.timer); CH.lid = "";
  const daftar = Object.entries(CH.lomba).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
  qs("ch-isi").innerHTML = `
    ${daftar.length ? `<div class="lc-grid lc-grid-l">${daftar.map(([lid, l], i) => { const st = CH_STATUS[l.status] || CH_STATUS.draf; return `<button class="lc-card lc-lomba ${l.tryout ? "hij" : l.uji ? "amb" : ""}" onclick="chBukaLomba('${lid}')"><span class="lc-num">${String(daftar.length - i).padStart(2, "0")}</span><div class="lc-row"><span class="lc-ico">${l.tryout ? "🤝" : l.uji ? "🧪" : l.kat === "arab" ? "ض" : "📖"}</span><span class="lc-pil" style="--w:${st[1]}">${st[0]}</span>${l.uji ? `<span class="lc-pil lc-uji">${l.tryout ? "Try Out" : "Uji Coba"}</span>` : ""}</div><h2>${chE(String(chJudul(l)).replace(/🧪\s*/u, "").replace(/(Uji Coba|Try Out) · /, ""))}</h2><p>${l.kat === "arab" ? "Bahasa Arab" : "Tahfizh Al-Qur'an"} · ${(l.sasaran || []).length >= 5 ? "Semua jenjang" : (l.sasaran || []).map((s) => CH_SASARAN[s]).join(", ")}<br>${l.mulai ? "Mulai " + chTgl(l.mulai) : "Jadwal belum diatur"}${l.uji ? " · hasil tidak disimpan" : l.luar ? " · terbuka untuk sekolah lain" : ""}</p><span class="lc-go">Kelola →</span></button>`; }).join("")}</div>`
      : `<div class="lc-kosong">Belum ada lomba. Pilih <b>Buat Lomba</b> di atas untuk memulai.</div>`}`;
}

// ── mode babak (pengganti taruhan): Biasa · Poin Ganda · Bertahan 3 Nyawa ──
const CH_MODE = { biasa: ["Biasa", "Benar 100 + bonus cepat sampai 50"], ganda: ["Poin Ganda ×2", "Nilai jawaban benar dikali dua, cocok untuk babak final"], nyawa: ["Bertahan 3 Nyawa", "Salah atau tidak menjawab mengurangi satu nyawa; nyawa habis = berhenti menjawab di babak itu"] };
const chModeBabak = (b) => (b && CH_MODE[b.mode] ? b.mode : b && b.taruhan ? "ganda" : "biasa");
// ── juz yang diujikan: klik kotak juz → dipilih → unggulan (⭐) → batal ──
const chJuzList = (l) => (Array.isArray(l.juzPilih) ? l.juzPilih.map(Number) : Array.from({ length: Math.abs((l.juz || [30, 30])[1] - (l.juz || [30, 30])[0]) + 1 }, (_, i) => Math.min(...(l.juz || [30, 30])) + i));
function chFormJuz(f) {
  const pilih = chJuzList(f), dom = f.sebaran === "dominan" ? (f.juzDominan || []).map(Number) : [];
  const jatah = chJatahJuz(f, 20), hit = {}; jatah.forEach((j) => (hit[j] = (hit[j] || 0) + 1));
  return `<div class="lebar"><span class="ch-lbl">Juz yang Diujikan <small style="font-weight:500;color:var(--text-secondary)">(klik sekali = dipilih, klik lagi = unggulan ⭐ untuk sebaran Dominan, klik ketiga = batal)</small></span>
    <div class="ch-juz">${Array.from({ length: 30 }, (_, i) => i + 1).map((j) => `<button type="button" class="${dom.includes(j) ? "dom" : pilih.includes(j) ? "on" : ""}" onclick="chJuzKlik(${j})">${dom.includes(j) ? "⭐" : ""}${j}</button>`).join("")}</div>
    <div class="ch-juz-bawah"><label>Sesuai Hafalan (urutan kurikulum)<select class="input" onchange="chJuzCepat(this.value)"><option value="">Pilih jumlah juz hafalan</option>${Array.from({ length: 30 }, (_, i) => i + 1).map((n) => `<option value="${n}">Hafalan ${n} Juz (${chTeksJuz(CH_URUT_HAFALAN.slice(0, n))})</option>`).join("")}</select></label><button type="button" class="btn btn-outline btn-sm" onclick="chJuzCepat('kosong')">Kosongkan</button></div>
    <div class="ch-juz-bawah"><label>Sebaran Soal<select class="input" id="chf-sebaran" onchange="chFormBaca();chFormGambar()"><option value="rata" ${f.sebaran !== "dominan" ? "selected" : ""}>Bagi Rata ke semua juz terpilih</option><option value="dominan" ${f.sebaran === "dominan" ? "selected" : ""}>Dominan di juz unggulan ⭐</option></select></label>
    ${f.sebaran === "dominan" ? `<label>Porsi Juz Unggulan<select class="input" id="chf-persen" onchange="chFormBaca();chFormGambar()">${[50, 60, 70, 80, 90].map((p) => `<option value="${p}" ${(+f.persenDominan || 70) === p ? "selected" : ""}>${p}% soal</option>`).join("")}</select></label>` : ""}</div>
    <small class="ch-juz-ket">${pilih.length ? `Contoh pembagian 20 soal: ${Object.entries(hit).sort((a, b) => CH_URUT_HAFALAN.indexOf(+a[0]) - CH_URUT_HAFALAN.indexOf(+b[0])).map(([j, n]) => `Juz ${j}: ${n}`).join(" · ")}` : "Belum ada juz dipilih."}${f.sebaran === "dominan" && !dom.length ? " · Tandai juz unggulan ⭐ dengan klik dua kali." : ""}</small></div>`;
}
function chJuzKlik(j) {
  chFormBaca(); const f = CH.form, pilih = chJuzList(f), dom = (f.juzDominan || []).map(Number);
  if (!pilih.includes(j)) { f.juzPilih = [...pilih, j].sort((a, b) => a - b); }
  else if (!dom.includes(j)) { f.juzDominan = [...dom, j]; if (f.sebaran !== "dominan") f.sebaran = "dominan"; f.juzPilih = pilih; }
  else { f.juzPilih = pilih.filter((x) => x !== j); f.juzDominan = dom.filter((x) => x !== j); }
  if (!(f.juzDominan || []).length && f.sebaran === "dominan") f.sebaran = "rata";
  if (f.juzPilih.length) f.juz = [f.juzPilih[0], f.juzPilih[f.juzPilih.length - 1]];
  chFormGambar();
}
// urutan hafalan kurikulum Al Umm: Juz 30–26 lalu Juz 1–25 (hafal 10 juz = 30–26 + 1–5)
const CH_URUT_HAFALAN = [30, 29, 28, 27, 26, ...Array.from({ length: 25 }, (_, i) => i + 1)];
const chTeksJuz = (rg) => { const urut = CH_URUT_HAFALAN.filter((j) => rg.includes(j)), run = []; urut.forEach((j) => { const r = run[run.length - 1], ak = r && r[r.length - 1]; if (r && CH_URUT_HAFALAN.indexOf(j) === CH_URUT_HAFALAN.indexOf(ak) + 1 && Math.abs(j - ak) === 1) r.push(j); else run.push([j]); }); return run.map((r) => (r.length > 1 ? r[0] + "–" + r[r.length - 1] : String(r[0]))).join(", "); };
function chJuzCepat(k) {
  if (k === "") return;
  chFormBaca(); const f = CH.form;
  f.juzPilih = k === "kosong" ? [] : CH_URUT_HAFALAN.slice(0, +k).sort((a, b) => a - b); f.juzDominan = []; f.sebaran = "rata";
  if (f.juzPilih.length) f.juz = [f.juzPilih[0], f.juzPilih[f.juzPilih.length - 1]];
  chFormGambar();
}
// pembagian juz untuk n soal: Bagi Rata (bergiliran) atau Dominan (persen tertentu dari juz unggulan), lalu diacak
function chJatahJuz(l, n) {
  const pilih = chJuzList(l); if (!pilih.length) return Array(n).fill(30);
  const dom = l.sebaran === "dominan" ? (l.juzDominan || []).map(Number).filter((j) => pilih.includes(j)) : [], lain = pilih.filter((j) => !dom.includes(j));
  const giliran = (arr, m) => { const a = chAcak(arr), out = []; for (let i = 0; i < m; i++) out.push(a[i % a.length]); return out; };
  if (!dom.length || !lain.length) return chAcak(giliran(pilih, n));
  const nDom = Math.round((n * (+l.persenDominan || 70)) / 100);
  return chAcak(giliran(dom, nDom).concat(giliran(lain, n - nDom)));
}

// ── formulir lomba ──
function chForm(lid) {
  const l = lid ? CH.lomba[lid] : { kat: "tahfizh", sasaran: ["Pa:B", "Pi:B"], juz: [30, 30], juzPilih: [30], sebaran: "rata", juzDominan: [], persenDominan: 70, angkatan: 1, gelombang: 1, babak: [{ nama: "Penyisihan", n: 10, waktu: 20, lolos: 10, lv: 1 }, { nama: "Semifinal", n: 8, waktu: 20, lolos: 3, lv: 3 }, { nama: "Final", n: 6, waktu: 15, lolos: 0, lv: 5, mode: "ganda" }], status: "draf", aturan: CH_ATURAN.tahfizh };
  CH.form = JSON.parse(JSON.stringify(l)); CH.form.lid = lid || "";
  openModal(`<div class="ch-mod"><div class="ch-mod-j"><small>AL-UMM OF CHAMPIONS</small><h3>${lid ? "Ubah Lomba" : "Buat Lomba Baru"}</h3></div><div id="ch-form"></div></div>`, { lebar: true });
  chFormGambar();
}
function chFormGambar() {
  const f = CH.form, el = qs("ch-form"); if (!el) return;
  const bag = (ikon, judul, isi, ket) => `<section class="ch-bag"><div class="ch-bag-j"><span>${ikon}</span><b>${judul}</b>${ket ? `<small>${ket}</small>` : ""}</div><div class="ch-f">${isi}</div></section>`;
  el.innerHTML = bag("🏆", "Identitas Lomba", `
    <label class="lebar">Judul Lomba<input class="input" id="chf-judul" maxlength="80" value="${chE(f.judul || "")}" placeholder="Misalnya: Tahfizh Juz 30"></label>
    <label>Angkatan AOC<input class="input" id="chf-angkatan" inputmode="numeric" value="${f.angkatan || ""}" placeholder="Misalnya: 1"></label>
    <label>Gelombang Pendaftaran<select class="input" id="chf-gelombang">${[1, 2, 3, 4, 5].map((g) => `<option value="${g}" ${(+f.gelombang || 1) === g ? "selected" : ""}>Gelombang ${g}</option>`).join("")}</select></label>
    <label>Kategori<select class="input" id="chf-kat" onchange="chFormBaca();CH.form.aturan=CH_ATURAN[CH.form.kat];chFormGambar()"><option value="tahfizh" ${f.kat === "tahfizh" ? "selected" : ""}>Tahfizh Al-Qur'an</option><option value="arab" ${f.kat === "arab" ? "selected" : ""}>Bahasa Arab</option></select></label>
    <label>Status<select class="input" id="chf-status">${["draf", "buka", "tutup"].concat(["berlangsung", "selesai"].includes(f.status) ? [f.status] : []).map((s) => `<option value="${s}" ${f.status === s ? "selected" : ""}>${CH_STATUS[s][0]}</option>`).join("")}</select></label>
    <label class="lebar">Tema Tampilan Layar & HP<div class="ch-tema">${Object.entries(CH_TEMA).map(([k, [n, ket]]) => `<button type="button" class="${(f.tema || "emas") === k ? "on" : ""} t-${k}" onclick="chFormBaca();CH.form.tema='${k}';chFormGambar()"><i></i><b>${n}</b><small>${ket}</small></button>`).join("")}</div></label>`)
  + bag("👥", "Peserta & Jadwal", `
    <div class="lebar"><div class="ch-chips">${CH_PRESET.map(([n, v]) => `<button type="button" class="ch-chip ${v.length === (f.sasaran || []).length && v.every((x) => f.sasaran.includes(x)) ? "on" : ""}" onclick="chFormBaca();CH.form.sasaran=${chE(JSON.stringify(v))};chFormGambar()">${n}</button>`).join("")}</div>
      <div class="ch-cek">${Object.entries(CH_SASARAN).map(([k, n]) => `<label><input type="checkbox" class="chf-sas" value="${k}" ${(f.sasaran || []).includes(k) ? "checked" : ""}> ${n}</label>`).join("")}<label><input type="checkbox" id="chf-luar" ${f.luar ? "checked" : ""}> Terbuka untuk sekolah lain</label></div></div>
    <label>Pendaftaran Mulai<input class="input" type="date" id="chf-regMulai" value="${f.regMulai || ""}"></label>
    <label>Pendaftaran Sampai<input class="input" type="date" id="chf-regSelesai" value="${f.regSelesai || ""}"></label>
    <label>Waktu Lomba<input class="input" type="datetime-local" id="chf-mulai" value="${f.mulai || ""}"></label>
    <label>Tempat<input class="input" id="chf-tempat" maxlength="80" value="${chE(f.tempat || "")}" placeholder="Misalnya: Aula PKBM Al Umm"></label>`)
  + (f.kat === "tahfizh" ? bag("📖", "Juz & Jenis Soal", `${chFormJuz(f)}
    <div class="lebar"><span class="ch-lbl">Jenis Soal Tahfizh <small>(kosongkan semua = semua jenis; tiap babak memakai jenis yang sesuai levelnya)</small></span><div class="ch-cek ch-jenis">${Object.entries(CH_JENIS).map(([k, [n, a, b, ket]]) => `<label title="${chE(ket)}"><input type="checkbox" class="chf-jenis" value="${k}" ${(f.jenis || []).includes(k) ? "checked" : ""}> ${n} <small>${CH_LEVEL[a]}${b > a ? "–" + CH_LEVEL[b] : ""}</small></label>`).join("")}</div></div>`) : "")
  + bag("🎬", "Susunan Babak", `<div class="lebar ch-babak">
      ${(f.babak || []).map((b, i) => `<div class="ch-bk"><div class="ch-bk-a"><span class="ch-bk-no">${i + 1}</span><input class="input chb-nama" maxlength="40" value="${chE(b.nama)}" aria-label="Nama babak"><button type="button" class="btn btn-outline btn-sm" onclick="chFormBaca();CH.form.babak.splice(${i},1);chFormGambar()" ${f.babak.length < 2 ? "disabled" : ""}>Hapus</button></div>
        <div class="ch-bk-b"><label>Jumlah Soal<input class="input chb-n" inputmode="numeric" value="${b.n}"></label><label>Detik per Soal<input class="input chb-waktu" inputmode="numeric" value="${b.waktu}"></label><label>Peserta Lolos<input class="input chb-lolos" inputmode="numeric" value="${i === f.babak.length - 1 ? "" : b.lolos}" ${i === f.babak.length - 1 ? 'placeholder="Juara" disabled' : ""}></label><label>Level<select class="input chb-lv">${CH_LEVEL.map((n, k) => `<option value="${k}" ${(+b.lv || 0) === k ? "selected" : ""}>${n}</option>`).join("")}</select></label><label>Mode Babak<select class="input chb-mode" title="${chE(Object.values(CH_MODE).map((m) => m[0] + ": " + m[1]).join(". "))}">${Object.entries(CH_MODE).map(([k, [n]]) => `<option value="${k}" ${chModeBabak(b) === k ? "selected" : ""}>${n}</option>`).join("")}</select></label></div></div>`).join("")}
      ${(f.babak || []).length < 6 ? `<button type="button" class="btn btn-outline btn-sm" onclick="chFormBaca();CH.form.babak.push({nama:'Babak '+(CH.form.babak.length+1),n:10,waktu:20,lolos:3,lv:0});chFormGambar()">➕ Tambah Babak</button>` : ""}</div>`, "Biasa: benar 100 + bonus cepat · Poin Ganda: nilai ×2 · Bertahan: 3 nyawa")
  + bag("🎬", "Kredit Penutup", `<label class="lebar">Panitia (satu baris satu orang, format <i>Peran: Nama</i>. Lebih mudah diatur di tab <b>🧑‍⚖️ Panitia</b>)<textarea class="input" id="chf-panitia" rows="5" placeholder="Ketua Panitia: Ustadz ...\nMC: Ustadz ...\nJuri: Ustadz ...">${chE(f.panitia || "")}</textarea></label>`, "Tampil di layar kredit setelah juara diumumkan, bersama semua nama peserta dan ucapan terima kasih.")
  + bag("📜", "Aturan Lomba", `<label class="lebar">Tampil untuk peserta yang sudah mendaftar<textarea class="input" id="chf-aturan" rows="8">${chE(f.aturan || "")}</textarea></label>`)
  + `<div class="ch-form-aksi">${f.lid ? `<button class="btn btn-outline" style="color:#f87171" onclick="chHapusLomba('${f.lid}')">Hapus Lomba</button>` : ""}<button class="btn btn-accent" style="margin-left:auto" onclick="chSimpanLomba()">💾 Simpan</button></div>`;
}
function chFormBaca() {
  const f = CH.form, v = (id) => (qs(id) ? qs(id).value : "");
  f.judul = v("chf-judul"); f.angkatan = +v("chf-angkatan") || 0; f.gelombang = +v("chf-gelombang") || 1; if (document.querySelector(".chf-jenis")) f.jenis = [...document.querySelectorAll(".chf-jenis:checked")].map((x) => x.value); f.kat = v("chf-kat") || f.kat; f.tema = f.tema || "emas"; f.status = v("chf-status") || f.status;
  f.sasaran = [...document.querySelectorAll(".chf-sas:checked")].map((x) => x.value); f.luar = !!(qs("chf-luar") && qs("chf-luar").checked);
  ["regMulai", "regSelesai", "mulai", "tempat", "aturan", "panitia"].forEach((k) => { if (qs("chf-" + k)) f[k] = v("chf-" + k); });
  if (qs("chf-sebaran")) { f.sebaran = v("chf-sebaran"); f.persenDominan = +v("chf-persen") || 70; }
  const bk = [...document.querySelectorAll(".ch-bk")]; if (bk.length) f.babak = bk.map((r) => ({ nama: r.querySelector(".chb-nama").value, n: +r.querySelector(".chb-n").value || 10, waktu: +r.querySelector(".chb-waktu").value || 20, lolos: +r.querySelector(".chb-lolos").value || 0, lv: +r.querySelector(".chb-lv").value || 0, mode: r.querySelector(".chb-mode").value }));
}
async function chSimpanLomba() {
  chFormBaca(); const f = CH.form;
  if (f.kat === "tahfizh" && !chJuzList(f).length) return toast("Pilih minimal satu juz yang diujikan", "error");
  for (let i = 0; i < f.babak.length - 1; i++) if (!(f.babak[i].lolos > 0)) return toast(`Isi jumlah peserta lolos di ${f.babak[i].nama}`, "error");
  try { const d = await chApi("POST", { aksi: "simpanLomba", lid: f.lid, lomba: f }); CH.lomba[d.lid] = d.lomba; closeModal(); toast(f.status === "buka" ? "Tersimpan. Santri yang sesuai jenjang mendapat pemberitahuan di Portal Santri" : "Lomba tersimpan", "success"); chBukaLomba(d.lid); }
  catch (e) { toast(e.message, "error"); }
}
async function chHapusLomba(lid) {
  if (!(await konfirmasiTema("Lomba ini akan disembunyikan dari santri dan panitia. Data peserta tetap tersimpan.", { judul: "Hapus Lomba", ikon: "🗑️", teksYa: "Ya, Hapus" }))) return;
  try { await chApi("POST", { aksi: "hapusLomba", l: lid }); delete CH.lomba[lid]; toast("Lomba dihapus", "success"); chDaftar(); } catch (e) { toast(e.message, "error"); }
}

// ── detail lomba ──
async function chBukaLomba(lid) {
  CH.lid = lid; clearInterval(CH.timer);
  qs("ch-isi").innerHTML = loadingHTML();
  try { CH.d = await chApi("GET", "b=admin&l=" + lid); CH.lomba = CH.d.lomba; CH.live = CH.d.live; chDetail(); }
  catch (e) { qs("ch-isi").innerHTML = `<div class="card">${chE(e.message)}</div>`; }
}
function chDetail() {
  if (CH.tab !== "panggung") document.body.style.overflow = "";
  const l = CH.lomba[CH.lid], st = CH_STATUS[l.status] || CH_STATUS.draf, n = Object.values(CH.d.peserta || {}).filter(Boolean).length;
  qs("ch-isi").innerHTML = `<div class="card ch-info"><button class="btn btn-outline btn-sm" onclick="chDaftar()">‹ Semua Lomba</button>
      <div class="ch-info-j"><span class="ch-st" style="background:${st[1]}">${st[0]}</span><h3>${chE(chJudul(l))}</h3>${l.uji ? `<p style="color:#d97706;font-weight:800">🧪 UJI COBA dengan 8 peserta bot (menjawab acak saat MC menekan Tampilkan Jawaban). Tidak tampil di Portal Santri dan hasilnya tidak disimpan. Panitia boleh ikut masuk dari HP dengan menambah peserta manual.</p>` : ""}<p>${l.kat === "arab" ? "Bahasa Arab" : `Tahfizh Al-Qur'an Juz ${chTeksJuz(chJuzList(l))}`} · ${(l.sasaran || []).map((s) => CH_SASARAN[s]).join(", ")}${l.luar ? " · terbuka untuk sekolah lain" : ""}</p>
      <p>${l.gelombang ? `Gelombang ${l.gelombang} · ` : ""}Pendaftaran ${l.regMulai && l.regSelesai ? chTgl(l.regMulai) + " sampai " + chTgl(l.regSelesai) : l.regSelesai ? "sampai " + chTgl(l.regSelesai) : "sampai lomba dimulai"} · Lomba ${chTgl(l.mulai)}${l.tempat ? " · " + chE(l.tempat) : ""}</p></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${l.uji ? `<button class="btn btn-accent btn-sm" onclick="chIkutUji()">📱 Ikut Menjawab dari HP Saya</button><button class="btn btn-outline btn-sm" onclick="chLihatPeserta()">👁 Lihat Tampilan Peserta</button><button class="btn btn-outline btn-sm" style="color:#f87171" onclick="chHapusLomba('${CH.lid}')">Hapus Uji Coba</button>` : `<button class="btn btn-outline btn-sm" onclick="chUjiCoba()">🧪 Uji Coba</button>`}<button class="btn btn-outline btn-sm" onclick="chForm('${CH.lid}')">✏️ Ubah</button></div></div>
    <div class="ch-tab">${[["peserta", `👥 Peserta (${n})`], ["soal", "📝 Bank Soal"], ["panitia", "🧑‍⚖️ Panitia"], ["panggung", "🎤 Panggung MC"], ["hasil", "🏆 Hasil & Piagam"], ["bagikan", "🔗 Bagikan"]].map(([k, t]) => `<button class="${CH.tab === k ? "on" : ""}" onclick="document.body.style.overflow='';CH.tab='${k}';chDetail()">${t}</button>`).join("")}</div>
    <div id="ch-tab-isi"></div>`;
  clearInterval(CH.timer);
  ({ peserta: chPeserta, soal: chSoal, panitia: chPanitia, panggung: chPanggung, hasil: chHasil, bagikan: chBagikan })[CH.tab]();
}
function chPeserta() {
  const p = Object.entries(CH.d.peserta || {}).filter(([, x]) => x).sort((a, b) => a[1].nama.localeCompare(b[1].nama)), h = CH.d.hadir || {}, now = CH.d.now || Date.now();
  qs("ch-tab-isi").innerHTML = `<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>Daftar Peserta</b><small style="color:var(--text-secondary)">Santri mendaftar dari Portal Santri. Sekolah lain mendaftar dari tautan pendaftaran. Kode 6 angka dipakai untuk masuk dari HP atau tablet mana pun.</small><button class="btn btn-outline btn-sm" style="margin-left:auto" onclick="chTambahPeserta()">➕ Daftarkan Manual</button></div>
    ${p.length ? `<div class="ch-tabel"><table><thead><tr><th>No</th><th>Nama</th><th>Asal / Kelas</th><th>Gel.</th><th>Kode Masuk</th><th>Hadir</th><th></th></tr></thead><tbody>${p.map(([pid, x], i) => `<tr><td>${i + 1}</td><td><b>${chE(x.nama)}</b></td><td>${chE(x.asal === "PKBM Al Umm Barabai" ? (CH_SASARAN[x.r + ":" + (parseInt(String(x.kelas).replace(/\D/g, "")) >= 10 ? "C" : "B")] || "") + " · " + x.kelas : x.asal + (x.kelas ? " · " + x.kelas : ""))}</td><td>${x.g || 1}</td><td><code>${x.kode}</code></td><td>${h[pid] && now - h[pid].t < 3 * 60e3 ? "🟢 Online" : h[pid] ? "Pernah masuk" : "-"}</td><td><button class="btn btn-outline btn-sm" onclick="chHapusPeserta('${pid}')">Hapus</button></td></tr>`).join("")}</tbody></table></div>` : `<p style="color:var(--text-secondary);text-align:center">Belum ada peserta.</p>`}</div>`;
}
function chTambahPeserta() {
  openModal(`<h3>➕ Daftarkan Peserta</h3><div class="ch-f"><label class="lebar">Nama Lengkap<input class="input" id="chp-nama" maxlength="60"></label><label class="lebar">Asal Sekolah<input class="input" id="chp-asal" maxlength="80" value="PKBM Al Umm Barabai"></label><label class="lebar">Kelas<input class="input" id="chp-kelas" maxlength="30"></label></div><div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn btn-accent" onclick="chTambahSimpan()">Simpan</button></div>`);
}
async function chTambahSimpan() {
  try { const d = await chApi("POST", { aksi: "tambahPeserta", l: CH.lid, nama: qs("chp-nama").value, asal: qs("chp-asal").value, kelas: qs("chp-kelas").value }); closeModal(); toast("Peserta terdaftar. Kode masuk: " + d.kode, "success"); chBukaLomba(CH.lid); }
  catch (e) { toast(e.message, "error"); }
}
async function chHapusPeserta(pid) {
  const x = CH.d.peserta[pid]; if (!(await konfirmasiTema(`Hapus ${x.nama} dari daftar peserta?`, { judul: "Hapus Peserta", ikon: "🗑️", teksYa: "Ya, Hapus" }))) return;
  try { await chApi("POST", { aksi: "hapusPeserta", l: CH.lid, pid }); toast("Peserta dihapus", "success"); chBukaLomba(CH.lid); } catch (e) { toast(e.message, "error"); }
}
function chBagikan() {
  const l = CH.lomba[CH.lid], o = location.origin, tPeserta = `${o}/champions?l=${CH.lid}`, tLayar = `${o}/champions?l=${CH.lid}&layar=1`, tDaftar = `${o}/champions?daftar=${CH.lid}`;
  const pesanLuar = `Assalamu'alaikum warahmatullah.\n\nPKBM Al Umm Barabai mengundang santri/siswa untuk mengikuti *${l.judul}* (${l.kat === "arab" ? "Bahasa Arab" : "Tahfizh Al-Qur'an"}).\n\nPeserta: ${(l.sasaran || []).map((s) => CH_SASARAN[s].replace("Putra", "Putra (laki-laki)").replace("Putri", "Putri (perempuan)")).join(", ")}\nPendaftaran: ${l.regMulai && l.regSelesai ? chTgl(l.regMulai) + " sampai " + chTgl(l.regSelesai) : l.regSelesai ? "sampai " + chTgl(l.regSelesai) : "sampai lomba dimulai"}\nLomba: ${chTgl(l.mulai)}${l.tempat ? "\nTempat: " + l.tempat : ""}\n\nDaftar di: ${tDaftar}\nKode lomba: ${l.kodeLuar}\n\nSetelah mendaftar, peserta mendapat kode 6 angka untuk masuk saat lomba dari HP atau tablet.\n\nJazakumullahu khairan.`;
  CH._pesan = pesanLuar;
  qs("ch-tab-isi").innerHTML = `<div class="card ch-bagi">
    <div><b>📺 Layar Proyektor</b><small>Buka di laptop yang tersambung ke proyektor. Menampilkan soal, waktu, klasemen dan juara.</small><code>${chE(tLayar)}</code><div><a class="btn btn-accent btn-sm" href="${tLayar}" target="_blank" rel="noopener">Buka Layar</a> <button class="btn btn-outline btn-sm" onclick="navigator.clipboard.writeText('${tLayar}');toast('Tautan disalin','success')">Salin</button></div></div>
    <div><b>📱 Tautan Peserta</b><small>Peserta membuka tautan ini lalu memasukkan kode 6 angka. Santri Al Umm juga bisa masuk langsung dari Portal Santri.</small><code>${chE(tPeserta)}</code><div><button class="btn btn-outline btn-sm" onclick="navigator.clipboard.writeText('${tPeserta}');toast('Tautan disalin','success')">Salin</button></div></div>
    ${l.tryout ? `<div><b>🤝 Undangan Try Out</b><small>Peserta (santri, ustadz, ustadzah) membuka tautan, mengisi nama, lalu memasukkan kode lomba <code>${chE(l.kodeLuar)}</code>. Setelah daftar mereka mendapat kode masuk 6 angka.</small><textarea class="input" rows="7" readonly id="ch-to-pesan">${chE(`Assalamu'alaikum.\n\nYuk ikut Try Out Al-Umm Of Champions (uji coba, nilai tidak disimpan).\n\n1. Buka: ${tDaftar}\n2. Isi nama dan asal (PKBM Al Umm Barabai)\n3. Kode lomba: ${l.kodeLuar}\n4. Simpan kode masuk 6 angka yang muncul\n\nLomba dimulai saat MC membuka lobi. Jazakumullahu khairan.`)}</textarea><div><button class="btn btn-accent btn-sm" onclick="navigator.clipboard.writeText(qs('ch-to-pesan').value);toast('Pesan disalin','success')">Salin Pesan</button></div></div>` : l.luar ? `<div><b>🏫 Pendaftaran Sekolah Lain</b><small>Kode lomba: <code>${chE(l.kodeLuar)}</code>. Kirim pesan ini ke sekolah yang diundang.</small><textarea class="input" rows="9" readonly>${chE(pesanLuar)}</textarea><div><button class="btn btn-accent btn-sm" onclick="navigator.clipboard.writeText(CH._pesan);toast('Pesan disalin','success')">Salin Pesan</button> <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(pesanLuar)}">Kirim WA</a></div></div>` : `<div><b>🏫 Sekolah Lain</b><small>Lomba ini hanya untuk santri Al Umm. Centang "Terbuka untuk sekolah lain" di Ubah bila ingin mengundang sekolah lain.</small></div>`}
  </div>`;
}

// ── soal ──
function chSoal() {
  const l = CH.lomba[CH.lid], s = CH.d.soal || {};
  qs("ch-tab-isi").innerHTML = `<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>Soal Per Babak</b><small style="color:var(--text-secondary)">${l.kat === "arab" ? "Diambil acak dari bank soal Bahasa Arab sesuai jenjang, makin sulit di babak akhir." : `Disusun otomatis dari ayat Juz ${chTeksJuz(chJuzList(l))} dengan ${Object.keys(CH_JENIS).length} jenis soal (sambung, kata hilang, memori kilat, susun urutan, ayat mirip, kata ditukar, posisi halaman, dan lainnya), makin sulit sesuai level babak.`} Soal tidak terlihat peserta sebelum ditampilkan MC.</small><button class="btn btn-accent btn-sm" style="margin-left:auto" onclick="chSiapkanSemua()">⚙️ Siapkan Semua Soal</button></div></div>
    ${chHtmlAturJenis(l)}${l.babak.map((b, bi) => `<div class="card"><div style="display:flex;align-items:center;gap:8px"><b>${chE(b.nama)}</b><small style="color:var(--text-secondary)">${b.n} soal · ${b.waktu} detik · Level ${CH_LEVEL[l.kat === "tahfizh" ? chLvBabak(l, bi) : +b.lv || 0]}${chModeBabak(b) !== "biasa" ? " · " + CH_MODE[chModeBabak(b)][0] : ""}</small><button class="btn btn-outline btn-sm" style="margin-left:auto" onclick="chSiapkanBabak(${bi})">Acak Ulang</button></div>
      ${Array.from({ length: b.n }, (_, k) => { const q = s[bi + "-" + k]; return `<div class="ch-soal">${q ? `<div class="ch-soal-k"><b>${k + 1}.</b> ${q.infoUmum && q.jenis !== "arab" ? `<span class="ch-jn">${chE(q.infoUmum)}${q.kilat ? " · " + q.kilat + " detik" : ""}</span> ` : ""}${chE(q.tanya)}${q.gambar ? " " + q.gambar : ""}</div>${q.teks ? `<div class="${chAR(q.teks) ? "ch-ar" : "ch-teks"}" dir="auto">${chE(q.teks)}</div>` : ""}<div class="ch-opsi">${q.opsi.map((o, i) => `<span class="${i === q.benar ? "benar" : ""}"><b>${"ABCDEF"[i]}</b><i class="${chAR(o) ? "ar" : ""}" dir="auto">${chE(o)}</i></span>`).join("")}</div><button class="btn btn-outline btn-sm" onclick="chGantiSoal(${bi},${k})">Ganti Soal Ini</button>` : `<small style="color:#d97706">${k + 1}. Belum disiapkan</small>`}</div>`; }).join("")}</div>`).join("")}`;
}
async function chMuatQuran(l) {
  if (!CH.surah) CH.surah = await (await fetch("assets/quran/surah.json")).json();
  const ay = [];
  for (const j of chJuzList(l)) { if (!CH.quran[j]) CH.quran[j] = await (await fetch(`assets/quran/juz-${j}.json`)).json(); ay.push(...CH.quran[j].map((r) => [r[0], r[1], r[2], r[3], r[4], j])); }
  return ay;
}
const chAR = (s) => { s = String(s || ""); const ar = (s.match(/[\u0621-\u064A]/g) || []).length, la = (s.match(/[A-Za-z]/g) || []).length; return ar > 0 && ar >= la; };
const chAcak = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const chPotong = (t, n = 7) => { const w = String(t).split(/\s+/); return w.slice(0, n).join(" "); };
const chNmSurah = (no) => { const s = (CH.surah || {})[no]; return s ? s[1] : "Surah " + no; };
// ── JENIS SOAL TAHFIZH ala Clash of Champions: [nama, level minimal, level maksimal, keterangan] ──
const CH_LEVEL = ["Otomatis", "Mudah", "Sedang", "Sulit", "Sangat Sulit", "Expert", "Master"];
const CH_JENIS = {
  sambung: ["Sambung Ayat", 1, 6, "Lanjutkan ayat yang tampil"],
  awalSurah: ["Awal Surah", 1, 3, "Surah apa yang diawali ayat ini"],
  surah: ["Tebak Surah", 1, 4, "Ayat ini ada di surah apa"],
  kataHilang: ["Kata Hilang", 1, 4, "Lengkapi kata yang dikosongkan"],
  sebelum: ["Ayat Sebelumnya", 2, 6, "Ayat sebelum ayat yang tampil"],
  kilat: ["Memori Kilat", 2, 6, "Ayat tampil beberapa detik lalu hilang, tebak yang tidak tampil"],
  hitung: ["Hitung Cepat", 2, 5, "Jumlah ayat, urutan surah, juz"],
  loncat: ["Loncat Ayat", 3, 6, "Dua ayat setelah ayat yang tampil"],
  nomor: ["Nomor Ayat", 3, 6, "Ayat ke berapa dalam surahnya"],
  urutan: ["Susun Urutan", 3, 6, "Urutkan empat ayat yang diacak"],
  akhirSurah: ["Akhir Surah", 3, 6, "Ayat penutup sebuah surah"],
  mundur: ["Sambung Mundur", 4, 6, "Dua ayat sebelum ayat yang tampil"],
  kataTukar: ["Kata Ditukar", 4, 6, "Temukan satu kata yang salah"],
  mutasyabihat: ["Ayat Mirip", 4, 6, "Bedakan lanjutan ayat yang awalnya mirip"],
  halaman: ["Posisi Halaman", 5, 6, "Halaman Mushaf Madinah tempat ayat ini"],
  potongan: ["Tebak Potongan", 5, 6, "Dua tiga kata: surah & ayat berapa"],
};
const chLvBabak = (l, bi) => +(l.babak[bi] || {}).lv || (l.babak.length > 1 ? 1 + Math.round((bi / (l.babak.length - 1)) * 4) : 2);
const chNorm = (t) => String(t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي");
const chW = (t) => String(t).split(/\s+/).filter(Boolean);
const chKilatDetik = (lv) => [0, 10, 8, 6, 5, 4, 3][lv] || 6;
function chBuatTahfizh(ay, pakai, lv = 2, boleh, fokusJuz) {
  const idxFokus = fokusJuz ? ay.map((x, k) => (x[5] === fokusJuz ? k : -1)).filter((k) => k >= 0) : null;
  lv = Math.max(1, Math.min(6, lv || 2));
  const jenisAda = Object.keys(CH_JENIS).filter((k) => CH_JENIS[k][1] <= lv && CH_JENIS[k][2] >= lv && (!boleh || !boleh.length || boleh.includes(k)));
  const pilihan = jenisAda.length ? jenisAda : ["sambung"];
  const semuaSurah = Object.keys(CH.surah || {}).map(Number), dekat = lv >= 3;
  const sama = (a, b) => a && b && a[1] === b[1];
  for (let t = 0; t < 120; t++) {
    const jenis = chAcak(pilihan)[0], i = idxFokus && idxFokus.length && t < 100 ? idxFokus[Math.floor(Math.random() * idxFokus.length)] : Math.floor(Math.random() * ay.length), a = ay[i];
    if (pakai.has(a[0] + jenis)) continue;
    // pengecoh: tingkat sulit diambil dari surah yang sama (lebih mirip)
    const lain = (f, n = 3) => chAcak(ay.filter((x) => x[0] !== a[0] && f(x) && (!dekat || x[1] === a[1] || ay.filter((y) => y[1] === a[1]).length < 8))).slice(0, n);
    const pot = (x, n = lv >= 4 ? 5 : 6) => chPotong(x[3], n);
    let s = null, aPakai = a;
    if (jenis === "sambung") { const n = ay[i + 1]; if (!sama(a, n)) continue; const tampil = lv >= 4 ? "… " + chW(a[3]).slice(-3).join(" ") : a[3]; s = { tanya: lv >= 4 ? "Lanjutkan ayat (hanya ujungnya yang tampil)" : "Lanjutkan ayat berikut", teks: tampil, kunci: pot(n), o: lain((x) => x[0] !== n[0]).map((x) => pot(x)), info: `${chNmSurah(a[1])} ${a[2]}–${a[2] + 1}` }; }
    else if (jenis === "sebelum" || jenis === "mundur") { const p = ay[i - (jenis === "mundur" ? 2 : 1)]; if (!sama(a, p)) continue; s = { tanya: jenis === "mundur" ? "Dua ayat SEBELUM ayat ini adalah" : "Ayat sebelum ayat ini adalah", teks: chPotong(a[3], 12), kunci: pot(p), o: lain((x) => x[0] !== p[0]).map((x) => pot(x)), info: `${chNmSurah(a[1])} ayat ${p[2]} (sebelum ayat ${a[2]})` }; }
    else if (jenis === "loncat") { const n = ay[i + 2]; if (!sama(a, n)) continue; s = { tanya: "Dua ayat SETELAH ayat ini adalah", teks: chPotong(a[3], 12), kunci: pot(n), o: lain((x) => x[0] !== n[0] && x[0] !== a[0] + 1).map((x) => pot(x)), info: `${chNmSurah(a[1])} ayat ${n[2]}` }; }
    else if (jenis === "surah" || jenis === "awalSurah") {
      if (jenis === "awalSurah" && a[2] !== 1) { const awal = ay.filter((x) => x[2] === 1 && (!fokusJuz || x[5] === fokusJuz || !ay.some((y) => y[2] === 1 && y[5] === fokusJuz))); if (!awal.length) continue; const b = chAcak(awal)[0]; if (pakai.has(b[0] + jenis)) continue; const r0 = chSelesai(pakai, b, jenis, { tanya: "Surah apa yang diawali ayat ini?", teks: b[3], kunci: chNmSurah(b[1]), o: chAcak(semuaSurah.filter((x) => x !== b[1] && Math.abs(x - b[1]) <= (dekat ? 6 : 114))).slice(0, 3).map(chNmSurah), info: `${chNmSurah(b[1])} ayat 1` }); if (r0) { r0.lv = lv; return r0; } continue; }
      const nm = semuaSurah.filter((x) => x !== a[1] && (lv >= 3 ? Math.abs(x - a[1]) <= 4 : ay.some((y) => y[1] === x) || Math.abs(x - a[1]) <= 10));
      if (nm.length < 3) continue; s = { tanya: "Ayat ini terdapat dalam surah", teks: chPotong(a[3], 12), kunci: chNmSurah(a[1]), o: chAcak(nm).slice(0, 3).map(chNmSurah), info: `${chNmSurah(a[1])} ayat ${a[2]}` };
    }
    else if (jenis === "kataHilang" || jenis === "kataTukar") {
      const w = chW(a[3]); if (w.length < 4) continue;
      const calon = w.map((x, k) => k).filter((k) => chNorm(w[k]).length >= 3); if (!calon.length) continue;
      const k = chAcak(calon)[0], kataLain = chAcak([...new Set(ay.filter((x) => x[0] !== a[0] && (!dekat || x[1] === a[1])).flatMap((x) => chW(x[3])))].filter((x) => chNorm(x) !== chNorm(w[k]) && chNorm(x).length >= 3 && (lv < 3 || Math.abs(chNorm(x).length - chNorm(w[k]).length) <= 2)));
      if (kataLain.length < 3) continue;
      if (jenis === "kataHilang") s = { tanya: "Lengkapi kata yang hilang", teks: w.map((x, j) => (j === k ? "……" : x)).join(" "), kunci: w[k], o: kataLain.slice(0, 3), info: `${chNmSurah(a[1])} ayat ${a[2]}` };
      else { const ganti = kataLain[0], ubah = w.slice(); ubah[k] = ganti; const benarLain = chAcak(w.filter((x, j) => j !== k && chNorm(x).length >= 2 && chNorm(x) !== chNorm(ganti))).filter((x, j, arr) => arr.indexOf(x) === j).slice(0, 3); if (benarLain.length < 3) continue; s = { tanya: "Satu kata dalam ayat ini DITUKAR. Kata manakah yang salah?", teks: ubah.join(" "), kunci: ganti, o: benarLain, info: `Seharusnya: ${w[k]} (${chNmSurah(a[1])} ${a[2]})` }; }
    }
    else if (jenis === "nomor") { const n = (CH.surah[a[1]] || [])[2] || 286, gap = lv >= 5 ? 1 : 3, o = chAcak([-3, -2, -1, 1, 2, 3].map((d) => a[2] + d * gap).filter((x) => x >= 1 && x <= n)).slice(0, 3).map(String); if (o.length < 3) continue; s = { tanya: `Ayat ini adalah ayat ke berapa dalam Surah ${chNmSurah(a[1])}?`, teks: chPotong(a[3], 12), kunci: String(a[2]), o, info: `${chNmSurah(a[1])} ayat ${a[2]}` }; }
    else if (jenis === "halaman") { if (!a[4]) continue; s = { tanya: "Ayat ini ada di halaman berapa Mushaf Madinah?", teks: chPotong(a[3], 12), kunci: "Halaman " + a[4], o: chAcak([-2, -1, 1, 2].map((d) => a[4] + d).filter((x) => x >= 1 && x <= 604)).slice(0, 3).map((x) => "Halaman " + x), info: `${chNmSurah(a[1])} ayat ${a[2]}, halaman ${a[4]}` }; }
    else if (jenis === "potongan") { const w = chW(a[3]); if (w.length < 5) continue; const m = 1 + Math.floor(Math.random() * (w.length - 3)); const label = (x) => `${chNmSurah(x[1])} : ${x[2]}`; s = { tanya: "Potongan ini dari surah dan ayat berapa?", teks: "… " + w.slice(m, m + (lv >= 6 ? 2 : 3)).join(" ") + " …", kunci: label(a), o: [...lain(() => true, 2).map(label), `${chNmSurah(a[1])} : ${a[2] + (a[2] > 1 ? -1 : 1)}`], info: label(a) }; }
    else if (jenis === "urutan") { const g = [a, ay[i + 1], ay[i + 2], ay[i + 3]]; if (!g.every((x) => sama(a, x))) continue; const acak = chAcak([0, 1, 2, 3]); if (acak.join() === "0,1,2,3") continue; const no = (ord) => ord.map((x) => acak.indexOf(x) + 1).join(" → "), kunci = no([0, 1, 2, 3]), o = new Set(); while (o.size < 3) { const p = chAcak([0, 1, 2, 3]), t2 = no(p); if (t2 !== kunci) o.add(t2); } s = { tanya: "Urutkan ayat-ayat ini dengan benar", teks: acak.map((x, k) => `(${k + 1}) ${chPotong(g[x][3], lv >= 5 ? 4 : 6)}`).join("\n"), kunci, o: [...o], info: `${chNmSurah(a[1])} ayat ${a[2]}–${a[2] + 3}` }; }
    else if (jenis === "akhirSurah") { const s0 = a[1], n = (CH.surah[s0] || [])[2], akhir = ay.find((x) => x[1] === s0 && x[2] === n); if (!akhir || n < 5) continue; s = { tanya: `Ayat terakhir Surah ${chNmSurah(s0)} adalah`, teks: "", kunci: pot(akhir), o: chAcak(ay.filter((x) => x[1] === s0 && x[2] !== n && x[2] > n - 8)).slice(0, 3).map((x) => pot(x)), info: `${chNmSurah(s0)} ayat ${n}` }; aPakai = akhir; }
    else if (jenis === "mutasyabihat") {
      const awal = (x) => chW(chNorm(x[3])).slice(0, 2).join(" "), kunciA = awal(a), mirip = ay.filter((x) => x[0] !== a[0] && awal(x) === kunciA && chW(a[3]).length >= 4);
      if (!mirip.length) continue; const ujung = (x) => chW(x[3]).slice(2, 8).join(" "), kunci = ujung(a), o = [...new Set(mirip.map(ujung))].filter((x) => x !== kunci);
      if (!o.length) continue; while (o.length < 3) { const x = chAcak(ay.filter((y) => y[1] === a[1] && y[0] !== a[0]))[0]; if (!x) break; const u = ujung(x); if (u && u !== kunci && !o.includes(u)) o.push(u); else if (o.length < 3 && Math.random() < 0.05) break; }
      if (o.length < 3) continue; s = { tanya: `Lanjutan yang tepat untuk Surah ${chNmSurah(a[1])} ayat ${a[2]}`, teks: chW(a[3]).slice(0, 2).join(" ") + " …", kunci, o: o.slice(0, 3), info: `${chNmSurah(a[1])} ayat ${a[2]} (mirip: ${mirip.slice(0, 2).map((x) => chNmSurah(x[1]) + " " + x[2]).join(", ")})` };
    }
    else if (jenis === "kilat") { const g = [a, ay[i + 1], ay[i + 2]], tak = ay[i + 3]; if (![...g, tak].every((x) => sama(a, x))) continue; s = { tanya: "Hafalkan! Ayat-ayat ini akan hilang. Ayat mana yang TIDAK tampil tadi?", teks: g.map((x) => chPotong(x[3], 7)).join("\n"), kunci: chPotong(tak[3], 7), o: g.map((x) => chPotong(x[3], 7)), kilat: chKilatDetik(lv), info: `Yang tidak tampil: ${chNmSurah(a[1])} ayat ${tak[2]}` }; }
    else if (jenis === "hitung") {
      const sub = Math.floor(Math.random() * 3), n = (CH.surah[a[1]] || [])[2] || 0;
      if (sub === 0 && n) s = { tanya: `Berapa jumlah ayat Surah ${chNmSurah(a[1])}?`, teks: "", kunci: String(n), o: chAcak([-3, -2, -1, 1, 2, 3, 5].map((d) => n + d * (lv >= 4 ? 1 : 2)).filter((x) => x > 2)).slice(0, 3).map(String), info: `${chNmSurah(a[1])}: ${n} ayat` };
      else if (sub === 1) s = { tanya: `Surah ${chNmSurah(a[1])} adalah surah ke berapa dalam Al-Qur'an?`, teks: "", kunci: String(a[1]), o: chAcak([-3, -2, -1, 1, 2, 3].map((d) => a[1] + d).filter((x) => x >= 1 && x <= 114)).slice(0, 3).map(String), info: `Surah ke-${a[1]}` };
      else if (a[5]) s = { tanya: "Ayat ini terdapat di juz berapa?", teks: chPotong(a[3], 12), kunci: "Juz " + a[5], o: chAcak([-2, -1, 1, 2].map((d) => a[5] + d).filter((x) => x >= 1 && x <= 30)).slice(0, 3).map((x) => "Juz " + x), info: `${chNmSurah(a[1])} ${a[2]}, juz ${a[5]}` };
      else continue;
    }
    if (!s) continue;
    const r = chSelesai(pakai, aPakai, jenis, s); if (r) { r.lv = lv; return r; }
  }
  return null;
}
function chSelesai(pakai, a, jenis, s) {
  const opsi = chAcak([s.kunci, ...[...new Set(s.o)].filter((x) => x && x !== s.kunci)].slice(0, 4)); if (opsi.length < 4) return null;
  pakai.add(a[0] + jenis);
  return { jenis, tanya: s.tanya, teks: s.teks || "", opsi, benar: opsi.indexOf(s.kunci), kilat: s.kilat || 0, info: s.info || "", infoUmum: CH_JENIS[jenis] ? CH_JENIS[jenis][0] : "", _id: a[0] + jenis };
}
// Soal Bahasa Arab diambil dari Bank Soal Satu Pintu (src/bank-soal.js; soal bertanda 🏆 AOC). Bila bank belum terisi/gagal dimuat,
// memakai bank bawaan assets/champions/bank-arab.json seperti sebelumnya.
async function chBankArab(l) {
  if (!CH.bankSatu && typeof bsApi === "function") {
    try {
      const d = await bsApi("GET", "b=bank");
      CH.bankSatu = ["A", "B", "C"].flatMap((jj) => Object.values((d.bank || {})[jj] || {}).filter((s) => s && s.tanya && s.guna && s.guna.aoc && !s.jenis && /arab/i.test(s.mapel || "Bahasa Arab") && Array.isArray(s.opsi) && s.opsi[s.kunci] != null)
        .map((s) => ({ id: s.id, lv: jj, d: Math.min(5, Math.max(1, +s.lv || 3)), topik: s.topik, tanya: s.tanya, teks: s.teks || "", opsi: [s.opsi[s.kunci], ...s.opsi.filter((_, i) => i !== s.kunci)].slice(0, 4), info: s.bahas || "", gambar: s.gambar || "" })));
    } catch (e) { CH.bankSatu = []; }
  }
  const jj = new Set((l.sasaran || []).map((s) => (s.endsWith(":C") ? "C" : s.endsWith(":A") ? "A" : "B")));
  const pilih = (bank) => bank.filter((x) => jj.size === 0 || jj.has(x.lv));
  const dariSatu = pilih(CH.bankSatu || []);
  if (dariSatu.length >= 10) return dariSatu;
  if (!CH.bank) CH.bank = await (await fetch("assets/champions/bank-arab.json")).json();
  const bawaan = pilih(CH.bank);
  return bawaan.length ? bawaan : CH.bank.filter((x) => x.lv === "B"); // bank bawaan tidak punya soal Paket A: pakai Paket B
}
function chBuatArab(bank, pakai, bi, nb, lv) {
  const target = lv ? Math.min(4, lv) : nb > 1 ? 1 + Math.round((bi / (nb - 1)) * 3) : 2; // babak awal mudah, babak akhir sulit
  const calon = chAcak(bank.filter((x) => !pakai.has(x.id))).sort((a, b) => Math.abs(a.d - target) - Math.abs(b.d - target));
  const x = calon[0]; if (!x) return null; pakai.add(x.id);
  const opsi = chAcak(x.opsi);
  return { jenis: "arab", tanya: x.tanya, teks: x.teks, opsi, benar: opsi.indexOf(x.opsi[0]), info: x.info, infoUmum: x.topik, gambar: x.gambar, lv: lv || 0 };
}
async function chSusun(l, daftarBabak, soalLama) {
  const isi = {}, pakai = new Set(Object.values(soalLama || {}).filter(Boolean).map((s) => s._id));
  const ay = l.kat === "tahfizh" ? await chMuatQuran(l) : null, bank = l.kat === "arab" ? await chBankArab(l) : null;
  const jatah = {}; if (ay) [...new Set(daftarBabak.map((x) => x[0]))].forEach((bi) => { const ks = daftarBabak.filter((x) => x[0] === bi); const jz = chJatahJuz(l, ks.length); ks.forEach((x, i) => (jatah[bi + "-" + x[1]] = jz[i])); });
  for (const [bi, k] of daftarBabak) { const s = ay ? chBuatTahfizh(ay, pakai, chLvBabak(l, bi), (l.babak[bi].jenis || []).length ? l.babak[bi].jenis : l.jenis, jatah[bi + "-" + k]) : chBuatArab(bank, pakai, bi, l.babak.length, +(l.babak[bi] || {}).lv || 0); if (s) isi[bi + "-" + k] = s; }
  return isi;
}
async function chSimpanSoal(isi, pesan) {
  try { await chApi("POST", { aksi: "simpanSoal", l: CH.lid, soal: isi }); CH.d.soal = { ...(CH.d.soal || {}), ...isi }; toast(pesan, "success"); CH.tab === "panggung" ? chPanggungGambar() : chSoal(); } catch (e) { toast(e.message, "error"); }
}
async function chSiapkanSemua() {
  const l = CH.lomba[CH.lid], ada = Object.values(CH.d.soal || {}).filter(Boolean).length;
  if (ada && !(await konfirmasiTema("Semua soal yang sudah disiapkan akan diganti dengan soal baru.", { judul: "Siapkan Ulang Soal", ikon: "⚙️", teksYa: "Ya, Ganti Semua" }))) return;
  toast("Menyusun soal…");
  const isi = await chSusun(l, l.babak.flatMap((b, bi) => Array.from({ length: b.n }, (_, k) => [bi, k])), {});
  await chSimpanSoal(isi, `${Object.keys(isi).length} soal siap`);
}
async function chSiapkanBabak(bi) { const l = CH.lomba[CH.lid]; const isi = await chSusun(l, Array.from({ length: l.babak[bi].n }, (_, k) => [bi, k]), {}); await chSimpanSoal(isi, `Soal ${l.babak[bi].nama} diacak ulang`); }
async function chGantiSoal(bi, k) { const l = CH.lomba[CH.lid]; const isi = await chSusun(l, [[bi, k]], {}); await chSimpanSoal(isi, "Soal diganti"); }

// ── panggung MC ──
// semua peserta yang masih boleh menjawab sudah menjawab → kunci jawaban langsung dibuka (hemat waktu)
function chSemuaJawab(v) {
  if (!v || v.fase !== "soal" || v.jeda != null || Date.now() + (CH.selisihSrv || 0) < v.t0 + 1500) return false;
  const boleh = (v.aktif || []).filter((p) => !(v.mode === "nyawa" && v.nyawa && v.nyawa[p] === 0)), sdh = new Set(v.sdh || []);
  return boleh.length > 0 && boleh.every((p) => sdh.has(p));
}
async function chRevealOtomatis() {
  const v = CH.live || {}, kunci = v.b + "-" + v.k;
  if (!chSemuaJawab(v) || CH.revealOto === kunci || CH.auto) return;
  CH.revealOto = kunci; await new Promise((ok) => setTimeout(ok, 1200));
  if (!CH.live || CH.live.fase !== "soal" || CH.live.b + "-" + CH.live.k !== kunci) return;
  try { CH.tulisT = Date.now(); const d = await chApi("POST", { aksi: "panggung", l: CH.lid, langkah: "nilai" }); CH.tulisT = Date.now(); CH.live = d.live; CH.now = Date.now(); chPanggungGambar(); toast("Semua peserta sudah menjawab, kunci jawaban dibuka", "success"); } catch (e) {}
}
function chPanggung() {
  chPanggungGambar();
  CH.timer = setInterval(async () => {
    if (CH.tab !== "panggung" || !qs("ch-mc")) return clearInterval(CH.timer);
    try { const mulai = Date.now(), r = await fetch(`/api/champions?b=live&l=${CH.lid}&_=${Date.now()}`); const d = await r.json(); if (d.ok && mulai > (CH.tulisT || 0)) { CH.live = d.live; CH.now = d.now; CH.selisihSrv = d.now - Date.now(); chPanggungGambar(true); chRevealOtomatis(); } } catch (e) {}
  }, 1500);
}
function chUrut(live) { const h = (p) => (live.mode === "nyawa" && live.nyawa && live.nyawa[p] === 0 ? 0 : 1); return (live.aktif || []).slice().sort((a, b) => h(b) - h(a) || ((live.skor || {})[b] || 0) - ((live.skor || {})[a] || 0) || ((live.wkt || {})[a] || 0) - ((live.wkt || {})[b] || 0)); }
// ── OPERATOR (gaya panel kendali Lisan Champions): tombol LANJUT, grid kendali, pintasan keyboard ──
function chLanjut(l, v) { // langkah berikutnya yang wajar dari fase sekarang: [langkah, tambahan, label]
  const bab = l.babak, b = bab[v.b] || bab[0], f = v.fase || "";
  if (!f || f === "kredit") return ["lobi", {}, "Buka Lobi"];
  if (f === "lobi") return ["siap", { detik: 10 }, "Layar Siap-Siap"];
  if (f === "siap") return ["babak", { b: 0 }, "Mulai " + bab[0].nama];
  if (f === "babak" || (f === "jawaban" || f === "klasemen") && v.k < b.n - 1) return ["soal", { k: v.k + 1 }, "Tampilkan Soal " + (v.k + 2)];
  if (f === "soal") return ["nilai", {}, "Buka Jawaban (Reveal)"];
  if (f === "jawaban") return ["klasemen", {}, "Papan Skor " + b.nama];
  if (f === "klasemen") return v.b < bab.length - 1 ? ["gugur", {}, "Eliminasi " + b.nama] : ["juara", {}, "Podium Juara"];
  if (f === "gugur") return ["babak", { b: v.b + 1 }, "Mulai " + bab[v.b + 1].nama];
  if (f === "juara") return ["kredit", {}, "Kredit Penutup"];
  return null;
}
// ── OPERATOR (salinan tata letak panel kendali Lisan Champions): layar penuh, 3 kolom ──
const CH_PAL = [["#14B8B0", "#0A5F5A"], ["#C8102E", "#5E0716"], ["#F5B41A", "#9A5B05"], ["#3B82F6", "#1E3A8A"], ["#8B5CF6", "#4C1D95"], ["#22D39B", "#0B6B4C"], ["#EC4899", "#831843"], ["#06B6D4", "#164E63"], ["#F97316", "#7C2D12"], ["#64748B", "#1E293B"]];
function chAva(pid, nm, s) { let h = 0; for (const c of String(pid)) h = (h * 31 + c.charCodeAt(0)) >>> 0; const p = CH_PAL[h % CH_PAL.length], ini = String(nm || "?").replace(/^(ust(adz|adzah)?\.?|bot)\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(); return `<span class="ava" style="--s:${s || 28}px;--a1:${p[0]};--a2:${p[1]}">${chE(ini || "?")}</span>`; }
const chBintang = (lv) => { lv = Math.max(0, Math.min(5, +lv || 0)); return `<span class="stars">${"★".repeat(lv)}<span class="off">${"★".repeat(5 - lv)}</span></span>`; };
function chOpTeks(t, kelas) { return t ? `<div class="${kelas || "qx"}${chAR(t) ? "" : " en"}" dir="auto">${chE(t)}</div>` : ""; }
function chPanggungGambar(halus) {
  const l = CH.lomba[CH.lid], v0 = CH.live || {}, v = { ...v0, b: v0.b || 0, k: v0.k == null ? -1 : v0.k }, bab = l.babak, b = bab[v.b] || bab[0], f = v.fase || "", soalAda = (bi, k) => !!(CH.d.soal || {})[bi + "-" + k];
  const nama = (pid) => ((v.nama || {})[pid] || ["?"]), urut = chUrut(v), nyw = v.mode === "nyawa";
  const sisa = f === "soal" ? (v.jeda != null ? Math.ceil(v.jeda / 1000) : Math.max(0, Math.ceil((v.t0 + v.dur * 1000 - (CH.now || Date.now())) / 1000))) : null;
  const lj = chLanjut(l, v), adaSoalBerikut = !lj || lj[0] !== "soal" || soalAda(v.b, lj[1].k), akhirBabak = v.k >= b.n - 1, babakAkhir = v.b >= bab.length - 1;
  const fTeks = ({ "": "BELUM DIMULAI", lobi: "LOBI", babak: "INTRO BABAK", soal: v.jeda != null ? "DIJEDA" : "SOAL BERJALAN", jawaban: "JAWABAN DIBUKA", klasemen: "PAPAN SKOR", gugur: "ELIMINASI", juara: "JUARA", kredit: "KREDIT PENUTUP" })[f];
  const fKls = ({ soal: "question", jawaban: "reveal", klasemen: "scoreboard", juara: "champion", kredit: "champion" })[f] || "";
  const hati = (p) => (nyw ? `<span class="nyawa">${"❤️".repeat(Math.max(0, (v.nyawa || {})[p] ?? 3))}${"🖤".repeat(3 - Math.max(0, Math.min(3, (v.nyawa || {})[p] ?? 3)))}</span>` : "");
  const kd = (ikon, judul, ket, aksi, nyala, kelas) => `<button class="op-btn ${kelas || ""}" ${nyala ? "" : "disabled"} onclick="${aksi}"><b>${judul}</b><small>${ket}</small><span class="ico">${ikon}</span></button>`;
  // ── bilah atas
  const atas = `<div class="op-brand"><img src="assets/aoc/logo-rt.png" alt=""><div><b>OPERATOR</b><small>PANEL KENDALI ACARA</small></div></div>
    <span class="op-phase ${fKls}">${fTeks}</span>
    <span class="op-info">BABAK <b>${v.b + 1}/${bab.length}</b> · ${chE(b.nama)}${nyw ? " · <b style='color:#ff6b80'>3 NYAWA</b>" : v.mode === "ganda" ? " · <b style='color:var(--amber)'>POIN ×2</b>" : ""} · SOAL <b>${Math.max(0, v.k + 1)}/${b.n}</b> · AKTIF <b>${(v.aktif || []).length}</b>${f === "lobi" ? ` · HP MASUK <b>${v.nHadir || 0}</b>` : ""}</span>
    ${sisa != null ? `<span class="op-timer ${sisa <= 5 ? "warn" : ""}">${sisa}s</span>` : ""}<span class="grow"></span>
    ${l.uji ? `<button class="op-btn-kecil" onclick="chLihatPeserta()" title="Membuka layar HP peserta sebagai salah satu bot">👁 Tampilan Peserta</button>` : ""}${l.uji ? `<label class="switch"><input type="checkbox" ${CH.auto ? "checked" : ""} onchange="chAutopilot(this.checked)"><i></i>Autopilot</label>` : ""}
    <a class="btn sm" href="/champions?l=${CH.lid}&layar=1" target="_blank" rel="noopener">📺 Monitor ↗</a>
    <a class="btn sm" href="/champions?l=${CH.lid}" target="_blank" rel="noopener">📱 Tab Peserta ↗</a>
    <button class="btn sm" onclick="chOperatorTutup()">← Kembali</button>`;
  // ── kolom kiri: kendali + papan skor
  const kiri = `<div class="card"><h3>Kendali</h3>
      ${CH.auto ? `<div class="chip t" style="margin-bottom:10px">🤖 Autopilot: ${chE(CH.autoKet || "")}</div>` : ""}
      <button class="op-next" ${lj && adaSoalBerikut && !CH.auto ? "" : "disabled"} onclick="chTekanLanjut()"><span class="og-l">▶ LANJUT</span><b>${lj ? chE(lj[2]) : "Acara selesai"}</b><kbd>Spasi</kbd></button>
      ${lj && !adaSoalBerikut ? `<div class="chip r" style="margin-bottom:10px">Soal ${lj[1].k + 1} belum disiapkan (tab Soal)</div>` : ""}
      <div class="op-ctrl">
        ${kd("⏳", "Layar Siap-Siap", "Hitung mundur 10 detik", "chLangkah('siap',{detik:10})", f === "lobi")}
        ${kd("▶", "Mulai Babak", "Intro sinematik", `chLangkah('babak',{b:${f === "gugur" ? v.b + 1 : ["lobi", "siap"].includes(f) ? 0 : v.b}})`, f === "lobi" || f === "siap" || f === "gugur")}
        ${kd("❓", "Tampilkan Soal", `Soal ${Math.min(v.k + 2, b.n)} / ${b.n}`, `chLangkah('soal',{k:${v.k + 1}})`, (f === "babak" || (f === "jawaban" || f === "klasemen") && !akhirBabak) && soalAda(v.b, v.k + 1))}
        ${kd(v.jeda != null ? "▶" : "⏸", v.jeda != null ? "Lanjutkan" : "Jeda", v.jeda != null ? "Jalankan waktu" : "Hentikan waktu", "chLangkah('jeda')", f === "soal", v.jeda != null ? "hot" : "")}
        ${kd("⏱", "Tambah +10 dtk", "Perpanjang waktu", "chLangkah('tambah')", f === "soal")}
        ${kd("💡", "Reveal Paksa", "Buka kunci sekarang", "chLangkah('nilai')", f === "soal", f === "soal" ? "hot" : "")}
        ${kd("⏭", "Lewati Soal", "Tidak dihitung", `chLangkah('soal',{k:${v.k + 1},lewati:1})`, f === "soal" && !akhirBabak && soalAda(v.b, v.k + 1), "red")}
        ${kd("📊", "Papan Skor", "Tampilkan peringkat", "chLangkah('klasemen')", f === "jawaban" || f === "gugur")}
        ${kd("✂", "Eliminasi", `${(v.aktif || []).length} → ${b.lolos} lolos`, "chLangkah('gugur')", (f === "klasemen" || f === "jawaban") && akhirBabak && !babakAkhir, "red")}
        ${kd("⏩", "Babak Berikutnya", chE((bab[v.b + 1] || {}).nama || "Tidak ada"), `chLangkah('babak',{b:${v.b + 1}})`, f === "gugur" && !babakAkhir)}
        ${kd("🏆", "Podium Juara", "Layar juara", "chLangkah('juara')", (f === "klasemen" || f === "jawaban") && akhirBabak && babakAkhir)}
        ${kd("🎬", "Kredit Penutup", "Nasyid & terima kasih", "chLangkah('kredit')", f === "juara")}
        ${kd("🔄", "Sinkron Ulang", "Muat ulang status", "chPanggung()", true)}
        ${kd("🚪", "Buka Lobi", f && f !== "kredit" ? "Ulang dari nol" : "Peserta masuk", "chLangkah('lobi')", true, "full red")}
      </div>
      <div class="op-keys">Pintasan: <kbd>Spasi</kbd> lanjut · <kbd>P</kbd> jeda · <kbd>T</kbd> +10 dtk · <kbd>R</kbd> reveal · <kbd>S</kbd> papan skor${l.uji ? " · <kbd>A</kbd> autopilot" : ""}</div></div>
    ${urut.length && f !== "lobi" ? (() => { const semua = CH.papanSemua, tampil = semua ? urut : urut.slice(0, 15), qn = Math.min(urut.filter((p) => !(nyw && (v.nyawa || {})[p] === 0)).length, babakAkhir ? 3 : b.lolos || 0);
      return `<div class="card"><h3>Papan Skor</h3><div class="op-seg"><button class="btn sm ${semua ? "" : "on"}" onclick="CH.papanSemua=false;chPanggungGambar()">Top 15</button><button class="btn sm ${semua ? "on" : ""}" onclick="CH.papanSemua=true;chPanggungGambar()">Semua (${urut.length})</button></div>
      <div class="op-ptwrap" style="max-height:46vh"><table class="ptab"><thead><tr><th>#</th><th>Peserta</th><th>B${v.b + 1}</th><th>Total</th><th></th></tr></thead><tbody>${tampil.map((p, i) => `<tr class="${i >= qn ? "out" : ""}"><td>${i + 1}</td><td><div class="row" style="gap:8px">${chAva(p, nama(p)[0])}<div class="nm">${chE(nama(p)[0])}${hati(p)}</div></div></td><td class="r" style="color:var(--amber)">${(v.skor || {})[p] || 0}</td><td class="r">${((v.total || {})[p] || 0) + ((v.skor || {})[p] || 0)}</td><td><button class="btn sm ghost" title="Koreksi" onclick="chKoreksi('${p}')">✏️</button></td></tr>${i === qn - 1 && qn < tampil.length ? `<tr><td colspan="5" style="padding:0;border-bottom:2px dashed var(--tosca2)"></td></tr>` : ""}`).join("")}</tbody></table></div>
      <div class="riwayat">Garis putus-putus = batas ${babakAkhir ? "3 besar" : "zona lolos"}. Urutan: ${nyw ? "nyawa masih ada, lalu " : ""}nilai babak ini, lalu waktu tercepat.</div></div>`; })() : ""}`;
  // ── kolom tengah: soal aktif, koreksi, soal berikutnya
  const q = (CH.d.soal || {})[v.b + "-" + v.k] || {}, adaSoal = f === "soal" || f === "jawaban";
  const sdh = new Set(v.sdh || []), aktifN = (v.aktif || []).length, akhir = v.akhir || {};
  const nBenar = f === "jawaban" ? Object.values(akhir).filter((x) => x > 0).length : null, nJawab = f === "jawaban" ? (v.stat || []).reduce((a, x) => a + x, 0) : sdh.size;
  const tengah = `<div class="card"><h3>Soal Aktif${adaSoal ? ` · ${v.k + 1}/${b.n}` : ""}</h3>${adaSoal ? `<div class="op-q">
      <div class="row wrap" style="gap:6px"><span class="chip t">${chE((CH_JENIS[q.jenis] || [q.jenis || "Soal"])[0])}</span><span class="chip">${chE(b.nama)}</span>${chBintang(q.lv || b.lv)}${q.infoUmum && q.infoUmum !== (CH_JENIS[q.jenis] || [])[0] ? `<span class="chip">${chE(q.infoUmum)}</span>` : ""}</div>
      <div class="qt">${chE(q.tanya || "")}</div>${chOpTeks(q.teks)}
      <div class="op-opsi">${(q.opsi || []).map((o, i) => `<div class="${i === q.benar ? "benar" : ""}"><i>${"ABCDEF"[i]}</i><span class="${chAR(o) ? "ar" : ""}" dir="auto">${chE(o)}</span>${f === "jawaban" && v.stat ? `<small>${v.stat[i] || 0}</small>` : ""}</div>`).join("")}</div>
      <div class="op-key">🔑 Kunci: <b>${"ABCDEF"[q.benar]}</b> · <span class="${chAR((q.opsi || [])[q.benar]) ? "ar" : ""}" dir="auto">${chE((q.opsi || [])[q.benar] || "")}</span>${q.info ? `<br><small style="opacity:.8">${chE(q.info)}</small>` : ""}</div>
      <div class="op-stats"><div class="op-stat"><b>${nJawab}/${aktifN}</b><span>Menjawab</span></div><div class="op-stat"><b style="color:var(--green)">${nBenar ?? "–"}</b><span>Benar</span></div><div class="op-stat"><b style="color:#ff6b80">${nBenar == null ? "–" : nJawab - nBenar}</b><span>Salah</span></div><div class="op-stat"><b>${Math.max(0, aktifN - nJawab)}</b><span>Belum</span></div></div>
      ${f === "soal" ? `<div class="riwayat">Benar/Salah dihitung saat jawaban dibuka (reveal).</div>` : ""}</div>` : `<p class="op-empty">Belum ada soal yang ditampilkan. Tekan LANJUT.</p>`}</div>
    <div class="card"><h3>Koreksi Manual</h3><p class="op-empty">Setelah reveal, klik ✏️ di Papan Skor untuk menambah/mengurangi nilai${nyw ? " atau memulihkan nyawa" : ""} (misalnya jawaban lisan diterima juri). Nilai dan urutan dihitung ulang otomatis.</p>
      ${(v.koreksi || []).length ? `<div class="riwayat">${v.koreksi.slice(-6).reverse().map((x) => `<div class="corr-row"><span class="cv">${chE(nama(x.pid)[0])}</span><span class="cn">${x.ubah > 0 ? "+" : ""}${x.ubah || 0}${x.nyawa != null ? " · nyawa " + x.nyawa : ""}${x.ket ? " · " + chE(x.ket) : ""}</span></div>`).join("")}</div>` : ""}</div>
    ${(() => { const kB = f === "babak" || f === "lobi" || !f ? 0 : v.k + 1, bB = f === "gugur" ? v.b + 1 : kB >= b.n ? v.b + 1 : v.b, kb = f === "gugur" || kB >= b.n ? 0 : kB, qn = (CH.d.soal || {})[bB + "-" + kb];
      if (!qn || f === "juara" || f === "kredit" || f === "soal") return "";
      return `<div class="card"><h3>Soal Berikutnya (Rahasia)</h3><div class="op-q"><div class="row wrap" style="gap:6px"><span class="chip">${chE((bab[bB] || {}).nama || "")} · ${kb + 1}/${(bab[bB] || {}).n}</span><span class="chip t">${chE((CH_JENIS[qn.jenis] || [qn.jenis || "Soal"])[0])}</span>${chBintang(qn.lv || (bab[bB] || {}).lv)}</div><div class="qt">${chE(qn.tanya || "")}</div>${chOpTeks(qn.teks)}<div class="op-key">🔑 ${"ABCDEF"[qn.benar]}. <span class="${chAR(qn.opsi[qn.benar]) ? "ar" : ""}" dir="auto">${chE(qn.opsi[qn.benar])}</span></div><button class="btn sm" onclick="chGantiSoal(${bB},${kb})">🔀 Ganti Soal Ini</button></div></div>`; })()}`;
  // ── kolom kanan: peserta live
  const cari = (CH.opCari || "").toLowerCase(), saring = CH.opSaring || "semua", semuaP = Object.keys(v.nama || {}), aktifSet = new Set(v.aktif || []);
  const status = (p) => { if (!aktifSet.has(p)) return ["Gugur", "out"]; if (nyw && (v.nyawa || {})[p] === 0) return ["Nyawa Habis", "bad"]; if (f === "jawaban") return akhir[p] > 0 ? [`Benar ✓ +${akhir[p]}`, "ok"] : sdh.has(p) || akhir[p] != null ? ["Salah ✗", "bad"] : ["Tidak Menjawab", "wait"]; if (f === "soal") return sdh.has(p) ? ["Sudah ✓", "done"] : ["Belum", "wait"]; return ["Aktif", "ok"]; };
  const daftar = [...urut, ...semuaP.filter((p) => !aktifSet.has(p))].filter((p) => (!cari || String(nama(p)[0]).toLowerCase().includes(cari)) && (saring === "semua" || (saring === "sudah" ? f === "soal" && sdh.has(p) : saring === "belum" ? aktifSet.has(p) && !sdh.has(p) : !aktifSet.has(p))));
  const kananTabel = `<table class="ptab"><thead><tr><th>#</th><th>Peserta</th><th>Status</th><th>Nilai</th></tr></thead><tbody>${daftar.map((p, i) => { const st = status(p); return `<tr class="${st[1] === "out" ? "out" : ""}"><td>${i + 1}</td><td><div class="row" style="gap:8px"><span class="conn ${String(p).startsWith("bot") ? "bot" : sdh.has(p) || f !== "soal" ? "on" : ""}"></span>${chAva(p, nama(p)[0])}<div class="nm">${chE(nama(p)[0])}<small>${chE(nama(p)[1] || "")}</small>${hati(p)}</div></div></td><td><span class="st ${st[1]}">${st[0]}</span></td><td class="r">${(v.skor || {})[p] || 0}</td></tr>`; }).join("") || `<tr><td colspan="4" class="op-empty">Tidak ada peserta.</td></tr>`}</tbody></table>`;
  // ── pasang kerangka sekali, lalu perbarui bagian yang berubah saja (kolom cari tidak kehilangan fokus)
  let el = qs("ch-mc");
  if (!el) {
    if (!document.getElementById("ch-op-css")) { const c = document.createElement("link"); c.id = "ch-op-css"; c.rel = "stylesheet"; c.href = "assets/aoc/operator.css?v=2"; document.head.appendChild(c); }
    const wadah = qs("ch-tab-isi"); if (!wadah) return;
    wadah.innerHTML = `<div class="aoc-op op" id="ch-mc"><div class="op-top" id="op-atas"></div><div class="op-body"><div class="op-left" id="op-kiri"></div><div class="op-mid" id="op-tengah"></div><div class="op-right"><div class="card"><h3>Peserta Live</h3><div class="row" style="margin-bottom:10px"><input class="inp" placeholder="Cari nama" value="${chE(CH.opCari || "")}" oninput="CH.opCari=this.value;chPanggungGambar()"><select class="inp" style="max-width:130px" onchange="CH.opSaring=this.value;chPanggungGambar()">${[["semua", "Semua"], ["sudah", "Sudah"], ["belum", "Belum"], ["gugur", "Gugur"]].map(([k, t]) => `<option value="${k}" ${saring === k ? "selected" : ""}>${t}</option>`).join("")}</select></div><div class="op-ptwrap" id="op-kanan"></div></div></div></div></div>`;
    el = qs("ch-mc"); document.body.style.overflow = "hidden";
  }
  const pasang = (id, h) => { const x = qs(id); if (x && x.dataset.h !== h) { x.dataset.h = h; x.innerHTML = h; } };
  pasang("op-atas", atas); pasang("op-kiri", kiri); pasang("op-tengah", tengah); pasang("op-kanan", kananTabel);
}
function chOperatorTutup() { document.body.style.overflow = ""; CH.tab = "peserta"; chDetail(); }
function chTekanLanjut() { const l = CH.lomba[CH.lid], lj = chLanjut(l, CH.live || {}); if (lj) chLangkah(lj[0], lj[1]); }
document.addEventListener("keydown", (e) => {
  if (CH.tab !== "panggung" || !qs("ch-mc") || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "") || document.querySelector("#modal-panel.show,.modal.show")) return;
  const f = (CH.live || {}).fase, k = e.key.toLowerCase();
  if (e.code === "Space") { e.preventDefault(); if (!CH.auto) chTekanLanjut(); }
  else if (k === "p" && f === "soal") chLangkah("jeda");
  else if (k === "t" && f === "soal") chLangkah("tambah");
  else if (k === "r" && f === "soal") chLangkah("nilai");
  else if (k === "s" && (f === "jawaban" || f === "gugur")) chLangkah("klasemen");
  else if (k === "a" && CH.lomba[CH.lid] && CH.lomba[CH.lid].uji) chAutopilot(!CH.auto);
});
// ── AUTOPILOT (lomba uji coba): berjalan sendiri dari lobi sampai kredit; tiap layar ditahan sampai suara MC selesai ──
const CH_SUARA = { dur: null };
async function chMuatDurasiSuara() {
  if (CH_SUARA.dur) return; CH_SUARA.dur = {};
  try {
    const d = await (await fetch("assets/aoc-suara/daftar.json", { cache: "no-store" })).json();
    await Promise.all(Object.entries(d).flatMap(([k, n]) => Array.from({ length: +n || 0 }, (_, i) => new Promise((ok) => {
      const a = new Audio(); a.preload = "metadata"; a.onloadedmetadata = () => { const d = Number.isFinite(a.duration) ? a.duration : 6; CH_SUARA.dur[k] = Math.max(CH_SUARA.dur[k] || 0, d); ok(); }; a.onerror = () => ok(); a.src = "assets/aoc-suara/" + k + "-" + (i + 1) + ".mp3"; setTimeout(ok, 6000);
    }))));
  } catch (e) {}
}
const chDurSuara = (...k) => k.reduce((a, x) => { const t = (CH_SUARA.dur || {})[x]; return a + (Number.isFinite(t) && t > 0 ? t : 5) * 1000 + 300; }, 0);
async function chAutopilot(nyala) {
  clearTimeout(CH.autoT); CH.auto = !!nyala; CH.autoKet = "";
  if (nyala) {
    CH.autoKet = "menyiapkan suara MC…"; chPanggungGambar();
    await chMuatDurasiSuara(); if (!CH.auto) return;
    if (!CH.live || !CH.live.fase || ["juara", "kredit"].includes(CH.live.fase)) CH.autoMulai = true;
    window.open("/champions?l=" + CH.lid + "&layar=1", "_blank", "noopener");
    CH.autoT = setTimeout(chAutoLangkah, 4000); // beri waktu layar Monitor terbuka & menekan Mulai Siaran
  }
  chPanggungGambar();
}
async function chAutoLangkah() {
  if (!CH.auto || CH.tab !== "panggung") return (CH.auto = false);
  try { const d = await (await fetch(`/api/champions?b=live&l=${CH.lid}&_=${Date.now()}`)).json(); if (d.ok) { CH.live = d.live; CH.selisihSrv = d.now - Date.now(); } } catch (e) {} // selalu baca status terbaru
  if (!CH.auto) return;
  const l = CH.lomba[CH.lid], v = CH.live || {}, bab = l.babak, f = v.fase || "";
  if (f === "soal") { const sisa = v.jeda != null ? 3000 : v.t0 + v.dur * 1000 - (Date.now() + (CH.selisihSrv || 0)); if (sisa > -800 && !chSemuaJawab(v)) { CH.autoT = setTimeout(chAutoLangkah, Math.min(Math.max(sisa + 900, 300), 3000)); return; } }
  let lj = CH.autoMulai ? ["lobi", {}, "Buka Lobi"] : chLanjut(l, v); CH.autoMulai = false;
  if (!lj) { CH.auto = false; chPanggungGambar(); return; }
  const [langkah, tambah, ket] = lj, akhir = (tambah.b != null ? tambah.b : v.b) === bab.length - 1;
  // lama tahan tiap layar = suara MC di layar itu + waktu animasi
  const m = (bab[tambah.b != null ? tambah.b : v.b] || {}).mode || "biasa";
  const jeda = { lobi: Math.max(9000, chDurSuara("pembukaan") + 2500), siap: 12500,
    babak: Math.max(9000, chDurSuara(akhir ? "babak-final" : tambah.b === 0 ? "babak-pertama" : "babak-berikutnya", "aturan-" + m, "babak-siap") + 1500),
    soal: 0, nilai: Math.max(10000, chDurSuara("jawaban-dibuka", "jawaban-banyak-benar") + 5000), klasemen: Math.max(15000, chDurSuara("klasemen") + 9000),
    gugur: Math.max(12000, chDurSuara("pengumuman-lolos", "sisa-lolos-" + (v.aktif || []).length) + 9000), juara: Math.max(14000, chDurSuara("juara") + 8000), kredit: 0 }[langkah];
  CH.autoKet = ket; chPanggungGambar();
  try { CH.tulisT = Date.now(); const d = await chApi("POST", { aksi: "panggung", l: CH.lid, langkah, ...tambah }); CH.tulisT = Date.now(); CH.live = d.live; CH.now = Date.now(); }
  catch (e) { CH.auto = false; toast("Autopilot berhenti: " + e.message, "error"); chPanggungGambar(); return; }
  if (langkah === "kredit") { CH.auto = false; toast("Autopilot selesai. Kredit penutup tampil di Monitor.", "success"); chPanggungGambar(); return; }
  chPanggungGambar(); CH.autoT = setTimeout(chAutoLangkah, langkah === "soal" ? 1500 : Number.isFinite(jeda) ? jeda : 10000);
}
async function chLangkah(langkah, tambah = {}) {
  if (langkah === "lobi" && CH.live && CH.live.fase && !["juara", "kredit"].includes(CH.live.fase) && !(await konfirmasiTema("Lomba sedang berjalan. Membuka lobi lagi akan mengulang semua nilai dari nol.", { judul: "Ulang Lomba", ikon: "⚠️", teksYa: "Ya, Ulang" }))) return;
  if (langkah === "lobi" && CH.live && ["juara", "kredit"].includes(CH.live.fase) && !(await konfirmasiTema("Lomba sudah selesai. Membuka lobi lagi akan memulai lomba baru dari nol.", { judul: "Mulai Lagi", ikon: "⚠️", teksYa: "Ya, Mulai Lagi" }))) return;
  try { CH.tulisT = Date.now(); const d = await chApi("POST", { aksi: "panggung", l: CH.lid, langkah, ...tambah }); CH.tulisT = Date.now(); CH.live = d.live; CH.now = Date.now(); chPanggungGambar(); }
  catch (e) { toast(e.message, "error"); }
}

// ── fitur MC tambahan (seperti Lisan Champions): Peserta Live, Soal Berikutnya rahasia, Papan Skor 15 Besar/Semua, Koreksi ──
function chMcTambahan(l, v, urut, nama) {
  const fase = v.fase || "", b = l.babak[v.b] || l.babak[0], soal = CH.d.soal || {};
  let html = "";
  if (fase === "soal" && (v.aktif || []).length) {
    const sdh = new Set(v.sdh || []);
    html += `<div class="ch-mc-bag"><b>👥 Peserta Live</b><small>${sdh.size} dari ${(v.aktif || []).length} sudah menjawab. Hijau = sudah menjawab.</small><div class="ch-chips">${(v.aktif || []).map((p) => `<span class="ch-chip ${sdh.has(p) ? "on" : ""}">${chE(nama(p))}${v.mode === "nyawa" ? " " + "❤️".repeat(Math.max(0, (v.nyawa || {})[p] ?? 3)) : ""}</span>`).join("")}</div></div>`;
  }
  const kBerikut = fase === "babak" || fase === "lobi" ? 0 : v.k + 1, bBerikut = kBerikut >= b.n ? v.b + 1 : v.b, kb = kBerikut >= b.n ? 0 : kBerikut, qn = soal[bBerikut + "-" + kb];
  if (qn && fase && fase !== "soal" && fase !== "juara" && fase !== "gugur") {
    html += `<details class="ch-mc-bag"><summary><b>🔒 Soal Berikutnya (rahasia, hanya MC)</b> <small>${chE((l.babak[bBerikut] || {}).nama || "")} · Soal ${kb + 1}</small></summary><div class="ch-soal"><div class="ch-soal-k">${qn.infoUmum ? `<span class="ch-jn">${chE(qn.infoUmum)}</span> ` : ""}${chE(qn.tanya)}</div>${qn.teks ? `<div class="${chAR(qn.teks) ? "ch-ar" : "ch-teks"}" dir="auto">${chE(qn.teks)}</div>` : ""}<div class="ch-opsi">${qn.opsi.map((o, i) => `<span class="${i === qn.benar ? "benar" : ""}"><b>${"ABCDEF"[i]}</b><i class="${chAR(o) ? "ar" : ""}" dir="auto">${chE(o)}</i></span>`).join("")}</div><button class="btn btn-outline btn-sm" onclick="chGantiSoal(${bBerikut},${kb})">🔄 Ganti Soal Ini</button></div></details>`;
  }
  if (urut.length && fase !== "lobi") {
    const semua = CH.papanSemua, tampil = semua ? urut : urut.slice(0, 15);
    html += `<div class="ch-mc-bag"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b>🏅 Papan Skor</b><div class="ch-tab" style="margin:0 0 0 auto"><button class="${semua ? "" : "on"}" onclick="CH.papanSemua=false;chPanggungGambar()">15 Besar</button><button class="${semua ? "on" : ""}" onclick="CH.papanSemua=true;chPanggungGambar()">Semua (${urut.length})</button></div></div>
      <div class="ch-tabel"><table><thead><tr><th>#</th><th>Nama</th>${v.mode === "nyawa" ? "<th>Nyawa</th>" : ""}<th>Nilai Babak</th><th>Nilai Total</th><th></th></tr></thead><tbody>${tampil.map((pid, i) => `<tr><td>${i + 1}</td><td>${chE(nama(pid))}</td>${v.mode === "nyawa" ? `<td>${"❤️".repeat(Math.max(0, (v.nyawa || {})[pid] ?? 3)) || "–"}</td>` : ""}<td><b>${(v.skor || {})[pid] || 0}</b></td><td>${((v.total || {})[pid] || 0) + ((v.skor || {})[pid] || 0)}</td><td><button class="btn btn-outline btn-sm" onclick="chKoreksi('${pid}')">✏️ Koreksi</button></td></tr>`).join("")}</tbody></table></div>
      ${(v.koreksi || []).length ? `<small>Riwayat koreksi: ${v.koreksi.slice(-5).reverse().map((x) => `${chE(nama(x.pid))} ${x.ubah > 0 ? "+" : ""}${x.ubah || 0}${x.nyawa != null ? ", nyawa jadi " + x.nyawa : ""}${x.ket ? " (" + chE(x.ket) + ")" : ""}`).join(" · ")}</small>` : ""}</div>`;
  }
  return html;
}
function chKoreksi(pid) {
  const v = CH.live || {}, n = ((v.nama || {})[pid] || ["?"])[0];
  openModal(`<div class="ch-mod"><div class="ch-mod-j"><small>KOREKSI JURI</small><h3>${chE(n)}</h3></div><section class="ch-bag"><div class="ch-f">
    <label>Tambah / Kurangi Nilai Babak<input class="input" id="chk-ubah" inputmode="numeric" placeholder="Contoh: 100 atau -50"></label>
    ${v.mode === "nyawa" ? `<label>Nyawa<select class="input" id="chk-nyawa"><option value="">Tidak diubah</option>${[0, 1, 2, 3].map((x) => `<option value="${x}">${x} nyawa</option>`).join("")}</select></label>` : ""}
    <label class="lebar">Alasan (tampil di riwayat)<input class="input" id="chk-ket" maxlength="80" placeholder="Contoh: jawaban lisan diterima juri"></label></div>
    <div class="ch-chips" style="margin-top:8px">${[150, 100, 50, -50, -100].map((x) => `<button type="button" class="ch-chip" onclick="qs('chk-ubah').value='${x}'">${x > 0 ? "+" : ""}${x}</button>`).join("")}</div></section>
    <div class="ch-form-aksi"><button class="btn btn-accent" style="margin-left:auto" onclick="chKoreksiSimpan('${pid}')">Simpan Koreksi</button></div></div>`);
}
async function chKoreksiSimpan(pid) {
  const ubah = parseInt(String(qs("chk-ubah").value).replace(/[^\d-]/g, ""), 10) || 0, ny = qs("chk-nyawa") && qs("chk-nyawa").value !== "" ? +qs("chk-nyawa").value : null;
  try { const d = await chApi("POST", { aksi: "panggung", l: CH.lid, langkah: "koreksi", pid, ubah, nyawa: ny, ket: qs("chk-ket").value }); CH.live = d.live; closeModal(); toast("Koreksi tersimpan", "success"); chPanggungGambar(); }
  catch (e) { toast(e.message, "error"); }
}

// ── HASIL & PIAGAM: rekap peringkat, analisis butir soal, ekspor CSV, cetak piagam ──
function chRekap() {
  const v = CH.live || {}, nama = v.nama || {}, nilai = (p) => ((v.total || {})[p] || 0) + ((v.skor || {})[p] || 0);
  const podium = v.podium || [], sisa = Object.keys(nama).filter((p) => !podium.includes(p)).sort((a, b) => nilai(b) - nilai(a) || ((v.wkt || {})[a] || 0) - ((v.wkt || {})[b] || 0));
  return [...podium, ...sisa].map((pid, i) => ({ pid, no: i + 1, nama: (nama[pid] || ["?"])[0], asal: (nama[pid] || [])[1] || "", nilai: nilai(pid) }));
}
function chHasil() {
  const l = CH.lomba[CH.lid], v = CH.live || {}, rk = chRekap(), butir = Object.entries(v.butir || {}).sort((a, b) => { const [ba, ka] = a[0].split("-").map(Number), [bb, kb] = b[0].split("-").map(Number); return ba - bb || ka - kb; });
  qs("ch-tab-isi").innerHTML = !rk.length ? `<div class="card" style="text-align:center">Hasil muncul setelah lomba dimulai dari Panggung MC.</div>` : `
    <div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b style="font-size:18px">🏆 Rekap Peringkat</b><small>${["juara", "kredit"].includes(v.fase) ? "Lomba selesai." : "Lomba belum selesai, peringkat masih sementara."}</small>
      <div style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-outline btn-sm" onclick="chCsv()">📥 Ekspor CSV</button><button class="btn btn-accent btn-sm" onclick="chPiagam(3)">🎖️ Cetak Piagam Juara 1–3</button><button class="btn btn-outline btn-sm" onclick="chPiagam(0)">📜 Piagam Semua Peserta</button></div></div>
      <div class="ch-tabel"><table><thead><tr><th>#</th><th>Nama</th><th>Asal / Kelas</th><th>Nilai Akhir</th></tr></thead><tbody>${rk.map((x) => `<tr><td>${x.no <= 3 && ["juara", "kredit"].includes(v.fase) ? ["🥇", "🥈", "🥉"][x.no - 1] : x.no}</td><td><b>${chE(x.nama)}</b></td><td>${chE(x.asal)}</td><td><b>${x.nilai}</b></td></tr>`).join("")}</tbody></table></div></div>
    <div class="card"><b style="font-size:18px">📊 Analisis Butir Soal</b><small style="display:block;margin:4px 0 10px">Persentase peserta yang menjawab benar tiap soal. Merah = soal sulit (di bawah 40%), bahan murojaah bersama.</small>
      ${butir.length ? butir.map(([key, [benar, jawab, aktif, jenis, info]]) => { const [bi, k] = key.split("-").map(Number), p = aktif ? Math.round((benar / aktif) * 100) : 0; return `<div class="ch-butir"><small>${chE((l.babak[bi] || {}).nama || "")} ${k + 1}</small><div><i class="${p < 40 ? "sulit" : ""}" style="width:${p}%"></i></div><b>${p}%</b></div><small style="display:block;margin:-4px 0 6px 80px">${chE((CH_JENIS[jenis] || [jenis])[0] || "")}${info ? " · " + chE(info) : ""} · ${benar} benar dari ${aktif} peserta${jawab < aktif ? `, ${aktif - jawab} tidak menjawab` : ""}</small>`; }).join("") : `<small>Belum ada soal yang dinilai.</small>`}</div>`;
}
function chCsv() {
  const l = CH.lomba[CH.lid], baris = [["Peringkat", "Nama", "Asal / Kelas", "Nilai"], ...chRekap().map((x) => [x.no, x.nama, x.asal, x.nilai])];
  const isi = "\ufeff" + baris.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" })); a.download = `Hasil ${chJudul(l)}.csv`.replace(/[\\/:*?"<>|]/g, "-"); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function chPiagam(n) {
  const l = CH.lomba[CH.lid], v = CH.live || {}, rk = chRekap().slice(0, n || 999), juara = ["juara", "kredit"].includes(v.fase), tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const w = window.open("", "_blank"); if (!w) return toast("Izinkan jendela baru (pop-up) untuk mencetak piagam", "error");
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Piagam ${chE(chJudul(l))}</title><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Plus+Jakarta+Sans:wght@400;600;800&family=Amiri:wght@700&display=swap" rel="stylesheet"><style>
    @page{size:A4 landscape;margin:0}body{margin:0;font-family:'Plus Jakarta Sans',sans-serif;color:#1b2a41}
    .hal{width:297mm;height:210mm;box-sizing:border-box;padding:14mm;page-break-after:always;position:relative}
    .bingkai{height:100%;box-sizing:border-box;border:2.5mm double #1f5a3d;outline:.6mm solid #c9a227;outline-offset:-5mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12mm}
    .ar{font-family:'Amiri',serif;font-size:20pt;color:#1f5a3d}.lbg{letter-spacing:.3em;font-size:10pt;font-weight:800;color:#1f5a3d;margin-top:3mm}
    h1{font-family:'Cinzel',serif;font-weight:900;font-size:40pt;letter-spacing:.12em;margin:6mm 0 2mm;color:#1b2a41}.sub{font-size:11pt;color:#5b6470}
    .nama{font-family:'Cinzel',serif;font-size:30pt;font-weight:700;margin:6mm 0 1mm;border-bottom:.4mm solid #c9a227;padding:0 12mm 2mm}.asal{font-size:11pt;color:#5b6470}
    .sbg{font-size:16pt;font-weight:800;margin-top:6mm;color:#1f5a3d}.acara{font-size:12pt;margin-top:2mm}.tgl{margin-top:10mm;font-size:10.5pt;color:#5b6470}
    .ttd{margin-top:6mm;width:70mm;border-top:.3mm solid #1b2a41;padding-top:2mm;font-size:10pt}
  </style></head><body>${rk.map((x) => `<div class="hal"><div class="bingkai"><div class="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div><div class="lbg">PKBM AL UMM BARABAI</div><h1>PIAGAM</h1><div class="sub">diberikan kepada</div><div class="nama">${chE(x.nama)}</div><div class="asal">${chE(x.asal)}</div><div class="sbg">${juara && x.no <= 3 ? "JUARA " + ["I", "II", "III"][x.no - 1] : "PESERTA"}</div><div class="acara">${chE(chJudul(l))} · Al-Umm Of Champions</div><div class="tgl">Barabai, ${tgl}</div><div class="ttd">Ketua Panitia</div></div></div>`).join("")}<script>document.fonts.ready.then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);
  w.document.close();
}

function chGaya() {
  if (document.getElementById("ch-gaya")) return;
  const s = document.createElement("style"); s.id = "ch-gaya";
  s.textContent = "@import url('https://fonts.googleapis.com/css2?family=Russo+One&family=Chakra+Petch:wght@600;700&family=Reem+Kufi:wght@600&family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Cinzel:wght@700;800;900&family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800&family=Montserrat:wght@700;800;900&display=swap');\n#champions-root.ch-arena,.ch-mod{--k0:#0f1214;--k1:#16191c;--k2:#1e2226;--k3:#272c31;--gr:rgba(255,255,255,.08);--gr2:rgba(255,255,255,.14);--ts:#2ee6d6;--ts2:#14b8b0;--tsd:#0a6b66;--am:#f5b41a;--cr:#e11d48;--tx:#f5f7fa;--mu:#9aa3ad;--fj:'Cinzel',serif;--fa:'Barlow Condensed','Montserrat',sans-serif}\n#champions-root.ch-arena{color:var(--tx);background:radial-gradient(70% 50% at 50% -5%,rgba(46,230,214,.12),transparent 70%),linear-gradient(180deg,var(--k1),var(--k0));border-radius:22px;padding:16px;min-height:70vh;box-shadow:0 20px 40px -20px rgba(0,0,0,.6)}\n.ch-arena .card,.ch-mod .ch-bag{background:linear-gradient(165deg,var(--k2),var(--k1));border:1px solid var(--gr);color:var(--tx);border-radius:18px;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 14px 28px -18px #000}\n.ch-arena small,.ch-arena .ch-info p,.ch-mod small{color:var(--mu)!important}\n.ch-arena .input,.ch-mod .input{color-scheme:dark;background:var(--k0);border:1px solid var(--gr2);color:var(--tx);border-radius:12px}\n.ch-arena .input:focus,.ch-mod .input:focus{outline:2px solid var(--ts);outline-offset:0}\n.ch-arena select.input option,.ch-mod select.input option{background:var(--k1);color:var(--tx)}\n.ch-arena .btn-accent,.ch-mod .btn-accent{background:linear-gradient(180deg,var(--ts),var(--ts2));color:#04201e;border:0;font-weight:800;box-shadow:0 5px 0 var(--tsd),0 10px 22px -10px var(--ts)}\n.ch-arena .btn-accent:active,.ch-mod .btn-accent:active{transform:translateY(3px);box-shadow:0 2px 0 var(--tsd)}\n.ch-arena .btn-outline,.ch-mod .btn-outline{background:transparent;border:1px solid var(--gr2);color:var(--tx)}\n.ch-arena .btn-outline:hover,.ch-mod .btn-outline:hover{border-color:var(--ts);color:var(--ts)}\n.ch-arena .btn:disabled,.ch-mod .btn:disabled{opacity:.4}\n/* kepala */\n.ch-kepala{position:relative;overflow:hidden;border-radius:20px;padding:26px 22px;margin-bottom:14px;text-align:center;background:radial-gradient(60% 90% at 50% 0%,rgba(46,230,214,.22),transparent 70%),linear-gradient(180deg,#1b2023,#111416);border:1px solid var(--gr)}\n.ch-kepala::before{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 22px,rgba(255,255,255,.02) 22px 23px);pointer-events:none}\n.ch-logo{font-family:var(--fj);font-weight:900;font-size:clamp(34px,6vw,58px);letter-spacing:.08em;line-height:1;background:linear-gradient(180deg,#ffffff,#9ff8ef 45%,#2ee6d6);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(46,230,214,.35))}\n.ch-logo-s{font-family:var(--fj);font-weight:700;letter-spacing:.28em;font-size:12px;color:var(--am);margin-top:6px}\n.ch-kepala p{margin:10px auto 0;max-width:620px;color:var(--mu);font-size:13px;line-height:1.6}\n.ch-aksi-atas{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;position:relative}\n.ch-uji-btn{background:linear-gradient(180deg,#fcd34d,var(--am))!important;color:#2a1a00!important;box-shadow:0 5px 0 #a16207,0 10px 22px -10px var(--am)!important;border:0!important;font-weight:800}\n/* daftar lomba */\n.ch-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}\n.ch-kartu{position:relative;text-align:left;display:flex;flex-direction:column;gap:6px;cursor:pointer;font:inherit;transition:transform .15s,border-color .15s;overflow:hidden}\n.ch-kartu:hover{transform:translateY(-3px);border-color:rgba(46,230,214,.45)!important}\n.ch-kartu b{font-family:var(--fa);font-size:21px;font-weight:800;letter-spacing:.02em;text-transform:uppercase;color:#fff}\n.ch-kartu .ch-no{position:absolute;right:14px;top:8px;font-family:var(--fa);font-style:italic;font-weight:800;font-size:44px;color:rgba(255,255,255,.05)}\n.ch-st{align-self:flex-start;display:inline-block;padding:3px 11px;border-radius:99px;color:#fff;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}\n/* formulir */\n#modal-panel:has(.ch-mod){background:var(--k1,#16191c);border:1px solid rgba(46,230,214,.25);color:#f5f7fa}\n#modal-panel:has(.ch-mod) #modal-close-btn{background:#272c31;color:#f5f7fa}\n.ch-mod-j{margin-bottom:12px}.ch-mod-j small{font-family:var(--fj);letter-spacing:.24em;font-size:11px;color:var(--am)!important;font-weight:700}.ch-mod-j h3{margin:2px 0 0;font-family:var(--fj);font-weight:800;font-size:26px;color:#fff}\n.ch-bag{padding:14px 16px;margin-bottom:12px}\n.ch-bag-j{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}.ch-bag-j span{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:rgba(46,230,214,.12);border:1px solid rgba(46,230,214,.35)}.ch-bag-j b{font-family:var(--fa);font-size:19px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.ch-bag-j small{flex-basis:100%;margin-left:44px}\n.ch-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.ch-f label{display:flex;flex-direction:column;gap:5px;font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mu)}.ch-f .lebar{grid-column:1/-1}.ch-lbl{font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mu);display:block;margin-bottom:6px}\n.ch-f label .input{text-transform:none;letter-spacing:0;font-weight:500;font-size:14px}\n.ch-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.ch-chip{border:1px solid var(--gr2);background:var(--k0);color:var(--tx);border-radius:99px;padding:6px 13px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}.ch-chip.on{background:var(--ts);color:#04201e;border-color:var(--ts)}\n.ch-cek{display:flex;flex-wrap:wrap;gap:8px 16px}.ch-cek label{flex-direction:row!important;align-items:center;gap:6px;text-transform:none!important;letter-spacing:0!important;font-weight:500!important;font-size:13px!important;color:var(--tx)!important}\n.ch-cek input{accent-color:var(--ts)}\n.ch-tema{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.ch-tema button{display:grid;grid-template-columns:40px 1fr;grid-template-rows:auto auto;column-gap:10px;text-align:left;border:2px solid var(--gr2);border-radius:14px;padding:10px;background:var(--k0);color:var(--tx);cursor:pointer;font:inherit;text-transform:none;letter-spacing:0}.ch-tema button.on{border-color:var(--ts);box-shadow:0 0 0 3px rgba(46,230,214,.18)}.ch-tema i{grid-row:1/3;border-radius:10px}.ch-tema .t-emas i{background:linear-gradient(150deg,#1e3a8a,#0b1033 55%,#f59e0b)}.ch-tema .t-tosca i{background:linear-gradient(150deg,#2ee6d6,#141618 55%,#c8102e)}.ch-tema b{font-size:14px}.ch-tema small{font-size:11.5px}\n.ch-juz{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin:6px 0}.ch-juz button{border:1px solid var(--gr2);background:var(--k0);border-radius:9px;padding:8px 0;font-family:var(--fa);font-size:16px;font-weight:800;cursor:pointer;color:var(--mu)}.ch-juz button.on{background:var(--ts);color:#04201e;border-color:var(--ts)}.ch-juz button.dom{background:linear-gradient(135deg,#fcd34d,var(--am));color:#2a1a00;border-color:var(--am)}\n.ch-juz-bawah{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin:6px 0}.ch-juz-ket{display:block;font-size:12px}\n.ch-babak{display:flex;flex-direction:column;gap:10px}\n.ch-bk{border:1px solid var(--gr2);border-radius:14px;padding:10px;background:var(--k0)}.ch-bk-a{display:flex;gap:8px;align-items:center;margin-bottom:8px}.ch-bk-a .input{flex:1;font-family:var(--fa);font-size:18px;font-weight:800;letter-spacing:.04em}.ch-bk-no{width:34px;height:34px;flex:0 0 34px;border-radius:10px;display:grid;place-items:center;font-family:var(--fa);font-style:italic;font-weight:800;font-size:20px;background:linear-gradient(180deg,var(--ts),var(--ts2));color:#04201e}\n.ch-bk-b{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.ch-bk-b label{display:flex;flex-direction:column;gap:4px;font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--mu)}\n.ch-form-aksi{display:flex;gap:10px;margin-top:6px;position:sticky;bottom:-1px;padding:12px 0 2px;background:linear-gradient(180deg,transparent,var(--k1) 40%)}\n/* detail lomba */\n.ch-info{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.ch-info-j{flex:1;min-width:220px}.ch-info h3{margin:8px 0 4px;font-family:var(--fa);font-weight:800;font-size:26px;letter-spacing:.03em;text-transform:uppercase}.ch-info p{margin:2px 0;font-size:13px;line-height:1.5}\n.ch-tab{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}.ch-tab button{border:1px solid var(--gr2);background:var(--k2);color:var(--mu);border-radius:12px;padding:9px 15px;font-family:var(--fa);font-size:16px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;cursor:pointer}.ch-tab button.on{background:linear-gradient(180deg,var(--ts),var(--ts2));color:#04201e;border-color:transparent}\n.ch-tabel{overflow-x:auto;margin-top:10px}.ch-tabel table{width:100%;border-collapse:separate;border-spacing:0 4px;font-size:13px}.ch-tabel th{font-family:var(--fa);font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--mu);text-align:left;padding:4px 10px}.ch-tabel td{padding:9px 10px;background:linear-gradient(90deg,rgba(10,107,102,.35),rgba(10,107,102,.12));white-space:nowrap}.ch-tabel td:first-child{border-radius:10px 0 0 10px;font-family:var(--fa);font-weight:800;font-size:16px;color:var(--ts)}.ch-tabel td:last-child{border-radius:0 10px 10px 0}\n.ch-tabel code{background:var(--k0);color:var(--am);padding:2px 8px;border-radius:6px;font-family:var(--fa);font-size:16px;font-weight:800;letter-spacing:.12em}\n.ch-soal{border-top:1px dashed var(--gr2);padding:10px 0}.ch-soal-k{font-size:13.5px}.ch-ar{font-family:'Amiri Quran','Amiri',serif;font-size:22px;line-height:2;margin:4px 0}.ch-teks{font-size:14.5px;font-weight:600;margin:4px 0}.ch-opsi{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px;margin:6px 0 8px}.ch-opsi span{display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--gr2);border-radius:10px;font-size:13.5px;background:var(--k0)}.ch-opsi span.benar{border-color:var(--ts);background:rgba(46,230,214,.12)}.ch-opsi b{flex:0 0 24px;height:24px;border-radius:7px;display:grid;place-items:center;background:var(--k3);font-size:12px}.ch-opsi i{flex:1;font-style:normal;min-width:0}.ch-opsi i.ar{font-family:'Amiri Quran','Amiri',serif;font-size:19px;direction:rtl;text-align:right}.ch-jn{display:inline-block;font-size:11px;font-weight:800;border-radius:99px;padding:1px 8px;background:rgba(46,230,214,.15);color:var(--ts)}\n.ch-bagi{display:grid;gap:16px}.ch-bagi>div{display:flex;flex-direction:column;gap:6px}.ch-bagi code{word-break:break-all;background:var(--k0);padding:6px 8px;border-radius:8px;font-size:12px;color:var(--ts)}\n.ch-mc-kepala{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.ch-mc-kepala div{display:flex;flex-direction:column}.ch-mc-kepala small{font-size:10.5px;letter-spacing:.14em;font-weight:800}.ch-mc-kepala b{font-family:var(--fa);font-size:22px;font-weight:800;letter-spacing:.03em;text-transform:uppercase}.ch-mc-kepala a{margin-left:auto}\n.ch-mc-tombol{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0;padding:14px;border-radius:14px;background:var(--k0);border:1px solid rgba(46,230,214,.25)}.ch-mc-tombol .btn{font-family:var(--fa);font-size:18px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:10px 18px}\n.ch-mc-bag{margin-top:12px;padding:12px;border-radius:14px;background:var(--k0);border:1px solid var(--gr)}.ch-mc-bag>b,.ch-mc-bag summary b{font-family:var(--fa);font-size:18px;letter-spacing:.05em;text-transform:uppercase}.ch-mc-bag>small{display:block;margin:2px 0 6px}.ch-mc-bag summary{cursor:pointer}.ch-mc-bag .ch-tab button{padding:5px 11px;font-size:14px}.ch-butir{display:grid;grid-template-columns:70px 1fr 70px;gap:10px;align-items:center;margin:6px 0;font-size:13px}.ch-butir div{height:12px;border-radius:99px;background:var(--k0);overflow:hidden}.ch-butir i{display:block;height:100%;background:linear-gradient(90deg,var(--ts2),var(--ts))}.ch-butir i.sulit{background:linear-gradient(90deg,#be123c,var(--cr))}.ch-butir b{font-family:var(--fa);font-size:17px;text-align:right}\n@media(max-width:700px){.ch-bk-b{grid-template-columns:1fr 1fr}#champions-root.ch-arena{padding:10px;border-radius:16px}.ch-juz{grid-template-columns:repeat(6,1fr)}}\n";
  s.textContent += "\n#champions-root.ch-arena{--lt:#2EE6D6;--lt2:#14B8B0;--lam:#F5B41A;--lmu:#9AA3AD;--lline:rgba(255,255,255,.14);font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:radial-gradient(80% 40% at 50% 0%,rgba(46,230,214,.10),transparent 70%),#141618}\n.lc-home{position:relative;padding:6px 4px 4px}\n.lc-led{height:3px;margin:-10px -10px 18px;background:linear-gradient(90deg,transparent,var(--lt),transparent);box-shadow:0 0 18px var(--lt);opacity:.6;border-radius:3px}\n.lc-hero{text-align:center;margin-bottom:24px}\n.lc-emb{width:96px;height:96px;object-fit:contain;filter:drop-shadow(0 0 26px rgba(46,230,214,.35));margin-bottom:10px}\n.lc-title{font:400 clamp(28px,5.4vw,58px)/1 'Russo One','Chakra Petch',sans-serif;letter-spacing:.08em;background:linear-gradient(180deg,#fff 20%,#9ff7ef 60%,var(--lt2));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 24px rgba(46,230,214,.25))}\n.lc-ar{font:600 clamp(22px,3vw,30px) 'Reem Kufi','Amiri',sans-serif;color:var(--lam);margin-top:8px;direction:rtl}\n.lc-sub{font:600 clamp(10px,1.3vw,12.5px) 'Chakra Petch',sans-serif;letter-spacing:.34em;color:var(--lmu);text-transform:uppercase;margin-top:10px}\n.lc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}\n@media (max-width:1100px){.lc-grid{grid-template-columns:repeat(2,1fr)}}@media (max-width:560px){.lc-grid{grid-template-columns:1fr}}\n.lc-grid-l{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))!important}\n.lc-card{position:relative;display:flex;flex-direction:column;gap:9px;padding:20px 18px 18px;border-radius:18px;background:linear-gradient(160deg,rgba(46,230,214,.08),rgba(30,33,36,.92) 40%);border:1px solid var(--lline);cursor:pointer;color:#F5F7FA;overflow:hidden;text-align:left;font:inherit;min-height:200px;transition:transform .25s,border-color .25s,box-shadow .25s}\n.lc-card::after{content:\"\";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.09),transparent);transform:skewX(-20deg);transition:left .7s}\n.lc-card:hover{transform:translateY(-4px);border-color:var(--lt2);box-shadow:0 20px 50px -25px var(--lt)}.lc-card:hover::after{left:130%}\n.lc-ico{width:50px;height:50px;flex:0 0 50px;border-radius:14px;display:grid;place-items:center;font-size:23px;font-weight:800;color:var(--lt);background:rgba(46,230,214,.12);border:1px solid rgba(46,230,214,.35);box-shadow:0 0 22px -8px var(--lt)}\n.lc-card.amb .lc-ico{color:var(--lam);background:rgba(245,180,26,.12);border-color:rgba(245,180,26,.45);box-shadow:0 0 22px -8px var(--lam)}\n.lc-card.red .lc-ico{background:rgba(200,16,46,.18);border-color:rgba(200,16,46,.5);box-shadow:0 0 22px -8px #C8102E}\n.lc-card.hij .lc-ico{background:rgba(34,211,155,.14);border-color:rgba(34,211,155,.45);box-shadow:0 0 22px -8px #22D39B}\n.lc-card h2{margin:0;font:400 20px/1.2 'Russo One','Chakra Petch',sans-serif;letter-spacing:.06em;color:#F5F7FA}\n.lc-card p{margin:0;flex:1;color:var(--lmu);font-size:13px;line-height:1.55}\n.lc-go{font:700 12px 'Chakra Petch',sans-serif;letter-spacing:.2em;color:var(--lt);text-transform:uppercase}\n.lc-num{position:absolute;right:16px;top:10px;font:400 42px 'Russo One',sans-serif;color:rgba(255,255,255,.05)}\n.lc-judul{margin:26px 2px 12px;font:700 13px 'Chakra Petch',sans-serif;letter-spacing:.3em;color:var(--lmu);text-transform:uppercase;display:flex;align-items:center;gap:12px}.lc-judul::after{content:\"\";flex:1;height:1px;background:var(--lline)}\n.lc-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.lc-pil{padding:4px 10px;border-radius:99px;font:700 11px 'Chakra Petch',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:color-mix(in srgb,var(--w,#475569) 35%,transparent);border:1px solid color-mix(in srgb,var(--w,#475569) 70%,transparent)}\n.lc-uji{--w:#F5B41A;color:#fde68a}\n.lc-lomba{min-height:170px}\n.lc-kosong{padding:28px;text-align:center;border:1px dashed var(--lline);border-radius:18px;color:var(--lmu)}\n";
  document.head.appendChild(s);
}

// ── UJI COBA CEPAT: lomba contoh (Juz 30, 3 babak: Bertahan, Biasa, Poin Ganda) + 8 bot + soal otomatis, langsung ke Panggung MC ──
async function chUjiCepat(bersama) {
  if (!(await konfirmasiTema(bersama ? "Membuat Try Out Tahfizh Juz 30 (3 babak) untuk dicoba sungguhan bersama santri dan ustadz/ustadzah. Peserta mendaftar dari HP masing-masing dengan kode lomba, tanpa bot. Hasilnya tidak disimpan dan tidak diumumkan." : "Membuat lomba contoh Tahfizh Juz 30 dengan 3 babak (Bertahan 3 Nyawa, Biasa, Poin Ganda) dan 8 peserta bot. Soal disusun otomatis. Santri tidak melihat lomba ini dan hasilnya tidak disimpan.", { judul: bersama ? "Try Out Bersama" : "Uji Coba Cepat", ikon: bersama ? "🤝" : "🧪", teksYa: "Buat Sekarang" }))) return;
  toast("Menyiapkan lomba contoh…");
  let draf = null;
  try {
    const lomba = { judul: "Contoh AOC Tahfizh", kat: "tahfizh", sasaran: ["Pa:B", "Pi:B"], juzPilih: [30], sebaran: "rata", status: "draf", tema: "emas", aturan: CH_ATURAN.tahfizh, panitia: "Ketua Panitia: Nama Ketua (contoh)\nMC: Nama MC (contoh)\nJuri: Nama Juri (contoh)",
      babak: [{ nama: "Penyisihan", n: 5, waktu: 20, lolos: 5, lv: 1, mode: "nyawa" }, { nama: "Semifinal", n: 4, waktu: 20, lolos: 3, lv: 3, mode: "biasa" }, { nama: "Final", n: 3, waktu: 15, lolos: 0, lv: 5, mode: "ganda" }] };
    draf = (await chApi("POST", { aksi: "simpanLomba", lomba })).lid;
    const d = await chApi("POST", { aksi: "ujiCoba", l: draf, bersama: !!bersama });
    const l = { ...lomba, juz: [30, 30] }, isi = await chSusun(l, l.babak.flatMap((b, bi) => Array.from({ length: b.n }, (_, k) => [bi, k])), {});
    await chApi("POST", { aksi: "simpanSoal", l: d.lid, soal: isi });
    await chApi("POST", { aksi: "hapusLomba", l: draf });
    toast(bersama ? "Try Out siap. Bagikan tautan & kode lomba ke peserta." : "Uji coba siap. Tekan Buka Lobi lalu mulai.", "success");
    const ad = await chApi("GET", "b=admin"); CH.lomba = ad.lomba; CH.tab = bersama ? "bagikan" : "panggung"; await chBukaLomba(d.lid);
  } catch (e) { toast("Gagal membuat uji coba: " + e.message, "error"); if (draf) chApi("POST", { aksi: "hapusLomba", l: draf }).catch(() => {}); }
}
// admin melihat layar HP peserta di lomba uji coba (masuk sebagai bot yang masih bertahan; boleh ikut menjawab atas nama bot itu)
function chLihatPeserta() {
  const p = CH.d.peserta || {}, v = CH.live || {}, aktif = new Set(v.aktif || []);
  const bot = Object.keys(p).filter((k) => p[k] && p[k].bot && p[k].kode).sort((a, b) => (aktif.has(b) ? 1 : 0) - (aktif.has(a) ? 1 : 0) || a.localeCompare(b))[0];
  if (!bot) return toast("Belum ada peserta bot di lomba ini", "error");
  window.open(`/champions?l=${CH.lid}&kode=${p[bot].kode}`, "_blank");
  toast("Tampilan peserta dibuka sebagai " + p[bot].nama);
}
// panitia ikut menjawab dari HP sendiri di lomba uji coba
async function chIkutUji() {
  if (CH.live && CH.live.fase && !["lobi", "juara", "kredit"].includes(CH.live.fase)) toast("Lomba sudah berjalan, jadi Anda hanya menonton. Agar ikut menjawab, masuk sebelum babak pertama dimulai.");
  try { const d = await chApi("POST", { aksi: "tambahPeserta", l: CH.lid, nama: (STATE.guruNama || "Panitia").split(",")[0], asal: "Panitia AOC", kelas: "Uji Coba" }); window.open(`/champions?l=${CH.lid}&kode=${d.kode}`, "_blank"); chBukaLomba(CH.lid); }
  catch (e) { toast(e.message, "error"); }
}

// ── UJI COBA: salinan lomba dengan 8 peserta bot, tidak tampil di Portal Santri, hasil tidak disimpan ──
async function chUjiCoba() {
  if (!(await konfirmasiTema("Membuat salinan lomba ini untuk latihan panitia & MC dengan 8 peserta bot. Soal yang sudah disiapkan ikut disalin. Santri tidak melihat lomba uji coba dan hasilnya tidak disimpan.", { judul: "Uji Coba Lomba", ikon: "🧪", teksYa: "Buat Uji Coba" }))) return;
  try { const d = await chApi("POST", { aksi: "ujiCoba", l: CH.lid }); toast("Uji coba siap. Buka Panggung MC untuk mulai.", "success"); CH.tab = "panggung"; await chBukaLomba(d.lid); } catch (e) { toast(e.message, "error"); }
}

// gaya panel Operator (Kendali) ala Lisan Champions
(() => {
  if (document.getElementById("ch-op-gaya")) return; const s = document.createElement("style"); s.id = "ch-op-gaya";
  s.textContent = `@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Russo+One&display=swap');
.ch-op{background:#141618;border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:0 0 16px;color:#F5F7FA;overflow:hidden}
.ch-op-atas{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:12px 16px;background:#0f1112;border-bottom:1px solid rgba(255,255,255,.08)}
.ch-op-fase{background:#F5B41A;color:#141618;font:400 15px 'Russo One',sans-serif;letter-spacing:.14em;padding:6px 16px;clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);text-transform:uppercase}
.ch-op-info{font:600 12.5px 'Chakra Petch',sans-serif;letter-spacing:.14em;color:#9AA3AD;text-transform:uppercase}.ch-op-info b{color:#fff}
.ch-op-detik{font:400 24px 'Russo One',sans-serif;color:#2EE6D6}
.ch-op-sakl{display:flex;align-items:center;gap:8px;font:700 13px 'Chakra Petch',sans-serif;cursor:pointer}.ch-op-sakl input{display:none}
.ch-op-sakl i{width:42px;height:24px;border-radius:20px;background:#2F3439;position:relative;transition:.2s}.ch-op-sakl i::after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#9AA3AD;transition:.2s}
.ch-op-sakl input:checked+i{background:#14B8B0}.ch-op-sakl input:checked+i::after{left:21px;background:#fff}
.ch-op-auto{margin:10px 16px 0;padding:8px 12px;border-radius:10px;background:rgba(46,230,214,.1);border:1px solid rgba(46,230,214,.35);color:#2EE6D6;font:600 13px 'Chakra Petch',sans-serif;letter-spacing:.06em}
.ch-op-grid{display:grid;grid-template-columns:330px 1fr;gap:16px;padding:16px}@media(max-width:900px){.ch-op-grid{grid-template-columns:1fr}}
.ch-op-judul{font:700 13px 'Chakra Petch',sans-serif;letter-spacing:.24em;color:#2EE6D6;margin-bottom:10px}.ch-op-judul::before{content:"— "}
.ch-op-kiri,.ch-op-kotak{background:#1E2124;border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:16px}.ch-op-tengah{display:flex;flex-direction:column;gap:14px;min-width:0}
.ch-op-lanjut{width:100%;display:flex;align-items:center;gap:12px;padding:16px 18px;border:0;border-radius:14px;cursor:pointer;background:linear-gradient(90deg,#14B8B0,#2EE6D6);color:#041816;box-shadow:0 10px 30px -12px #2EE6D6;text-align:left;margin-bottom:12px}
.ch-op-lanjut small{font:700 12px 'Chakra Petch',sans-serif;letter-spacing:.2em}.ch-op-lanjut b{flex:1;font:800 17px 'Plus Jakarta Sans',sans-serif}.ch-op-lanjut kbd{background:rgba(0,0,0,.15);border-radius:6px;padding:2px 8px;font-size:11px}
.ch-op-lanjut:disabled{background:#2F3439;color:#6B747E;box-shadow:none;cursor:not-allowed}
.ch-kd-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ch-kd{display:flex;align-items:flex-start;gap:6px;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:#262A2E;color:#fff;cursor:pointer;min-height:62px;transition:.15s}
.ch-kd span{flex:1}.ch-kd b{display:block;font:700 13.5px 'Plus Jakarta Sans',sans-serif}.ch-kd small{display:block;font:600 10px 'Chakra Petch',sans-serif;letter-spacing:.12em;color:#9AA3AD;text-transform:uppercase;margin-top:2px}.ch-kd i{font-style:normal;font-size:18px}
.ch-kd:hover:not(:disabled){border-color:#2EE6D6;box-shadow:0 0 18px -8px #2EE6D6}.ch-kd:disabled{opacity:.32;cursor:not-allowed}
.ch-op-pintas{margin-top:12px;font-size:12px;color:#9AA3AD;line-height:2}.ch-op-pintas kbd{background:#2F3439;border:1px solid rgba(255,255,255,.15);border-radius:5px;padding:1px 6px;color:#fff;font-size:11px}
.ch-op-kosong{color:#9AA3AD;margin:0}`;
  document.head.appendChild(s);
})();

// ── PANITIA: tabel peran + nama (tersimpan di l.panitia "Peran: Nama" per baris, dipakai kredit penutup) ──
const CH_PERAN = ["Penanggung Jawab", "Ketua Panitia", "Wakil Ketua", "Sekretaris", "Bendahara", "MC", "Juri", "Operator Layar", "Pengawas", "Dokumentasi", "Konsumsi", "Perlengkapan", "Keamanan"];
function chPanitiaBaca(l) { return String(l.panitia || "").split(/\n+/).map((s) => s.trim()).filter(Boolean).map((s) => { const i = s.indexOf(":"); return i > 0 ? [s.slice(0, i).trim(), s.slice(i + 1).trim()] : ["", s]; }); }
function chPanitia() {
  const l = CH.lomba[CH.lid]; CH.pan = CH.pan && CH.pan.lid === CH.lid ? CH.pan : { lid: CH.lid, baris: chPanitiaBaca(l) };
  if (!CH.pan.baris.length) CH.pan.baris = [["Ketua Panitia", ""], ["MC", ""], ["Juri", ""], ["Operator Layar", ""]];
  const guru = (typeof LOOKUP !== "undefined" && LOOKUP.guruAll ? LOOKUP.guruAll : []).filter((g) => g.status_aktif !== false).map((g) => g.nama);
  qs("ch-tab-isi").innerHTML = `<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>👥 Panitia Lomba</b><small style="color:var(--text-secondary)">Tampil di layar Kredit Penutup setelah juara diumumkan. Urutan di sini = urutan di layar.</small></div>
    <datalist id="ch-dl-peran">${CH_PERAN.map((p) => `<option value="${chE(p)}">`).join("")}</datalist><datalist id="ch-dl-guru">${guru.map((n) => `<option value="${chE(n)}">`).join("")}</datalist>
    <div id="ch-pan" style="display:flex;flex-direction:column;gap:8px;margin:12px 0">${CH.pan.baris.map(([p, n], i) => `<div class="ch-pan-b" style="display:grid;grid-template-columns:minmax(120px,190px) minmax(0,1fr) auto auto auto;gap:6px;align-items:center">
      <input class="input chp-peran" list="ch-dl-peran" value="${chE(p)}" placeholder="Peran"><input class="input chp-nama" list="ch-dl-guru" value="${chE(n)}" placeholder="Nama (ketik atau pilih guru)">
      <button class="btn btn-outline btn-sm" title="Naik" onclick="chPanGeser(${i},-1)" ${i ? "" : "disabled"}>↑</button><button class="btn btn-outline btn-sm" title="Turun" onclick="chPanGeser(${i},1)" ${i < CH.pan.baris.length - 1 ? "" : "disabled"}>↓</button><button class="btn btn-outline btn-sm" style="color:#f87171" onclick="chPanHapus(${i})">Hapus</button></div>`).join("")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-outline" onclick="chPanTambah()">➕ Tambah Panitia</button><button class="btn btn-accent" style="margin-left:auto" onclick="chPanSimpan()">💾 Simpan Panitia</button></div></div>`;
}
function chPanAmbil() { CH.pan.baris = [...document.querySelectorAll(".ch-pan-b")].map((r) => [r.querySelector(".chp-peran").value.trim(), r.querySelector(".chp-nama").value.trim()]); }
function chPanTambah() { chPanAmbil(); CH.pan.baris.push(["", ""]); chPanitia(); }
function chPanHapus(i) { chPanAmbil(); CH.pan.baris.splice(i, 1); chPanitia(); }
function chPanGeser(i, a) { chPanAmbil(); const b = CH.pan.baris; [b[i], b[i + a]] = [b[i + a], b[i]]; chPanitia(); }
async function chPanSimpan() {
  chPanAmbil(); const l = CH.lomba[CH.lid], panitia = CH.pan.baris.filter(([, n]) => n).map(([p, n]) => (p ? p + ": " : "") + n).join("\n");
  try { const d = await chApi("POST", { aksi: "simpanLomba", lid: CH.lid, lomba: { ...l, panitia } }); CH.lomba[d.lid] = d.lomba; CH.pan = null; toast("Panitia tersimpan", "success"); chPanitia(); } catch (e) { toast(e.message, "error"); }
}
// ── BANK SOAL per babak: admin memilih jenis soal & tingkat kesulitan tiap babak, lalu soal disusun otomatis dari ayat Al-Qur'an ──
function chHtmlAturJenis(l) {
  if (l.kat !== "tahfizh") return "";
  return `<div class="card"><b>🎯 Jenis Soal & Kesulitan per Babak</b><p style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 10px">Soal disusun otomatis dari ayat Juz yang diujikan. Pilih jenis tantangan tiap babak (kosong = semua jenis yang cocok dengan levelnya). Makin tinggi level, makin banyak jenis sulit (★3–★6) seperti Sambung Mundur, Kata Ditukar, Ayat Mirip, Posisi Halaman.</p>
    ${l.babak.map((b, bi) => { const lv = chLvBabak(l, bi), pilih = b.jenis || []; return `<div class="ch-aj" data-b="${bi}" style="border:1px solid var(--border);border-radius:12px;padding:10px;margin-bottom:8px">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>${chE(b.nama)}</b><label style="font-size:12.5px">Level <select class="input cha-lv" style="width:auto;display:inline-block;padding:4px 8px" onchange="chAjLevel(this)">${CH_LEVEL.map((n, i) => `<option value="${i}" ${(+b.lv || 0) === i ? "selected" : ""}>${i ? "★" + i + " " + n : "Otomatis (★" + lv + ")"}</option>`).join("")}</select></label></div>
      <div class="ch-cek" style="margin-top:6px">${Object.entries(CH_JENIS).map(([k, [n, a, z, ket]]) => { const cocok = a <= lv && z >= lv; return `<label title="${chE(ket)}" style="${cocok ? "" : "opacity:.45"}"><input type="checkbox" class="cha-j" value="${k}" ${pilih.includes(k) ? "checked" : ""} ${cocok ? "" : "disabled"}> ${n} <small>★${a}${z > a ? "–" + z : ""}</small></label>`; }).join("")}</div></div>`; }).join("")}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-accent" onclick="chAjSimpan(true)">💾 Simpan & Susun Ulang Semua Soal</button><button class="btn btn-outline" onclick="chAjSimpan(false)">Simpan Saja</button></div></div>`;
}
function chAjLevel(sel) { const l = CH.lomba[CH.lid], bi = +sel.closest(".ch-aj").dataset.b; chAjBaca(); l.babak[bi].lv = +sel.value; chSoal(); }
function chAjBaca() { const l = CH.lomba[CH.lid]; document.querySelectorAll(".ch-aj").forEach((r) => { const b = l.babak[+r.dataset.b]; b.lv = +r.querySelector(".cha-lv").value || 0; b.jenis = [...r.querySelectorAll(".cha-j:checked")].map((x) => x.value); }); }
async function chAjSimpan(susun) {
  chAjBaca(); const l = CH.lomba[CH.lid];
  try { const d = await chApi("POST", { aksi: "simpanLomba", lid: CH.lid, lomba: l }); CH.lomba[d.lid] = d.lomba; toast("Pengaturan soal tersimpan", "success");
    if (susun) { const l2 = CH.lomba[CH.lid]; const isi = await chSusun(l2, l2.babak.flatMap((b, bi) => Array.from({ length: b.n }, (_, k) => [bi, k])), {}); await chSimpanSoal(isi, "Semua soal disusun ulang sesuai pilihan"); } else chSoal();
  } catch (e) { toast(e.message, "error"); }
}
// ── SUARA AI PEMBAWA ACARA: membacakan nama penjawab tercepat & poinnya di layar proyektor (default mati, uji dulu) ──
async function chSuaraAiApi(isi) {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null, h = { Authorization: "Bearer " + tok };
  return isi ? fetch("/api/suara-ai", { method: "POST", headers: { ...h, "Content-Type": "application/json" }, body: JSON.stringify(isi) }) : fetch("/api/suara-ai?atur=1", { headers: h });
}
async function chSuaraAi() {
  openModal(`<h3>🔊 Suara AI Pembawa Acara</h3><div id="ch-sai" style="padding:4px 2px">${loadingHTML()}</div>`);
  let d; try { const r = await chSuaraAiApi(); d = await r.json(); if (!d.ok) throw new Error(d.galat); } catch (e) { qs("ch-sai").innerHTML = `<div class="card">${chE(e.message || "Hanya berjalan di situs online")}</div>`; return; }
  CH.sai = d.atur;
  qs("ch-sai").innerHTML = `<p style="font-size:13px;color:var(--text-secondary);line-height:1.6;margin:0 0 12px">Membacakan <b>nama penjawab tercepat dan poinnya</b> di layar proyektor setiap kunci jawaban dibuka, setelah suara MC. Nama dan angka dibuat otomatis, tidak perlu rekam satu per satu.</p>
    <label class="ch-lbl">Sumber Suara</label><div class="ch-cek" style="margin-bottom:10px"><label><input type="radio" name="sai-peny" value="afri" ${CH.sai.penyedia === "afri" ? "checked" : ""} onchange="chSaiPeny()"> Afri (ElevenLabs) <small>sama dengan suara MC${d.siapAfri ? "" : " · ELEVEN_KUNCI belum terpasang"}</small></label><label><input type="radio" name="sai-peny" value="gemini" ${CH.sai.penyedia !== "afri" ? "checked" : ""} onchange="chSaiPeny()"> Gemini <small>suara laki-laki lain${d.siap ? "" : " · GEMINI_KEY belum terbaca"}</small></label></div>
    <div id="sai-afri" style="margin-bottom:10px"><label class="ch-lbl">Voice ID Afri <small>(di ElevenLabs: Voices → Afri → salin ID)</small></label><input class="input" id="sai-afri-id" maxlength="40" value="${chE(CH.sai.afriId || "")}" placeholder="Contoh: 21m00Tcm4TlvDq8ikWAM"></div>
    <div id="sai-gem"><label class="ch-lbl">Pilih Suara Gemini</label><div class="ch-cek" style="margin-bottom:10px">${Object.entries(d.pilihan).map(([k, ket]) => `<label><input type="radio" name="sai-suara" value="${k}" ${CH.sai.suara === k ? "checked" : ""}> ${k} <small>${chE(ket)}</small></label>`).join("")}</div></div>
    <label class="ch-lbl">Kalimat Uji Coba</label><input class="input" id="sai-teks" maxlength="200" value="Penjawab tercepat, Muhammad Rizki! Mendapat 140 poin. Masya Allah!">
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 14px"><button class="btn btn-accent" id="sai-coba" onclick="chSuaraAiCoba()">▶ Dengarkan</button><audio id="sai-audio" controls style="height:36px;flex:1;min-width:200px;display:none"></audio></div>
    <label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="sai-aktif" ${CH.sai.aktif ? "checked" : ""}> Pakai di lomba (layar proyektor)</label>
    <div style="display:flex;margin-top:12px"><button class="btn btn-accent" style="margin-left:auto" onclick="chSuaraAiSimpan()">💾 Simpan</button></div>`;
  chSaiPeny();
}
const chSaiPenyedia = () => (document.querySelector('input[name="sai-peny"]:checked') || {}).value || "gemini";
function chSaiPeny() { const a = chSaiPenyedia() === "afri"; if (qs("sai-afri")) qs("sai-afri").style.display = a ? "" : "none"; if (qs("sai-gem")) qs("sai-gem").style.display = a ? "none" : ""; }
const chSaiSuara = () => (document.querySelector('input[name="sai-suara"]:checked') || {}).value || "Charon";
async function chSuaraAiCoba() {
  const b = qs("sai-coba"), a = qs("sai-audio"); b.disabled = true; b.textContent = "Membuat suara…";
  try { const r = await chSuaraAiApi({ teks: qs("sai-teks").value, suara: chSaiSuara(), penyedia: chSaiPenyedia(), afriId: qs("sai-afri-id").value.trim() });
    if (!(r.headers.get("content-type") || "").includes("audio")) { const j = await r.json().catch(() => ({})); throw new Error(j.galat || "Gagal membuat suara"); }
    a.src = URL.createObjectURL(await r.blob()); a.style.display = ""; a.play().catch(() => {});
  } catch (e) { toast(e.message, "error"); }
  b.disabled = false; b.textContent = "▶ Dengarkan";
}
async function chSuaraAiSimpan() {
  try { const r = await chSuaraAiApi({ aksi: "atur", aktif: qs("sai-aktif").checked, suara: chSaiSuara(), penyedia: chSaiPenyedia(), afriId: qs("sai-afri-id").value.trim() }), j = await r.json(); if (!j.ok) throw new Error(j.galat);
    toast(j.atur.aktif ? "Suara AI dipakai di lomba (" + (j.atur.penyedia === "afri" ? "Afri" : "Gemini " + j.atur.suara) + ")" : "Pengaturan tersimpan. Suara AI belum dipakai di lomba", "success"); closeModal(); } catch (e) { toast(e.message, "error"); }
}
