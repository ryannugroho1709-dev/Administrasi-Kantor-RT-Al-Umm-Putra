// ============================================================
//  AL-UMM OF CHAMPIONS (AOC) — panel panitia & MC di aplikasi guru (menu Kepegawaian → Al-Umm Of Champions)
//  Server: /api/champions (functions/_champions.js). Layar proyektor & HP peserta: champions.html
// ============================================================
const CH = { lomba: {}, lid: "", tab: "peserta", d: null, live: null, timer: null, quran: {}, surah: null, bank: null };
const CH_SASARAN = { "A:A": "Paket A", "Pa:B": "Paket B Putra", "Pi:B": "Paket B Putri", "Pa:C": "Paket C Putra", "Pi:C": "Paket C Putri" };
const CH_PRESET = [["Paket B Putra & Putri", ["Pa:B", "Pi:B"]], ["Paket C Putra & Putri", ["Pa:C", "Pi:C"]], ["B & C Putra", ["Pa:B", "Pa:C"]], ["B & C Putri", ["Pi:B", "Pi:C"]], ["B & C Putra & Putri", ["Pa:B", "Pi:B", "Pa:C", "Pi:C"]], ["Semua Jenjang", Object.keys(CH_SASARAN)]];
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
  chGaya();
  el.innerHTML = `<div class="ch-kepala"><div><div class="ch-sub">LOMBA TAHFIZH & BAHASA ARAB</div><h2>🏆 Al-Umm Of Champions <span style="opacity:.7">(AOC)</span></h2><p>Buka pendaftaran per jenjang atau gabungan, santri mendapat pemberitahuan di Portal Santri, lalu lomba berjalan langsung di layar dan HP peserta.</p></div></div><div id="ch-isi">${loadingHTML()}</div>`;
  try { const d = await chApi("GET", "b=admin"); CH.lomba = d.lomba; CH.lid && CH.lomba[CH.lid] ? chBukaLomba(CH.lid) : chDaftar(); }
  catch (e) { qs("ch-isi").innerHTML = `<div class="card">${chE(e.message)}</div>`; }
}
function chDaftar() {
  clearInterval(CH.timer); CH.lid = "";
  const daftar = Object.entries(CH.lomba).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
  qs("ch-isi").innerHTML = `<div style="display:flex;justify-content:flex-end;margin-bottom:12px"><button class="btn btn-accent" onclick="chForm()">➕ Buat Lomba</button></div>
    ${daftar.length ? `<div class="ch-grid">${daftar.map(([lid, l]) => { const st = CH_STATUS[l.status] || CH_STATUS.draf; return `<button class="card ch-kartu" onclick="chBukaLomba('${lid}')"><span class="ch-st" style="background:${st[1]}">${st[0]}</span><b>${chE(chJudul(l))}</b>${l.uji ? `<small style="color:#d97706;font-weight:800">UJI COBA · tidak tampil di Portal Santri, hasil tidak disimpan</small>` : ""}<small>${l.kat === "arab" ? "Bahasa Arab" : "Tahfizh Al-Qur'an"} · ${(l.sasaran || []).map((s) => CH_SASARAN[s]).join(", ")}</small><small>Mulai: ${chTgl(l.mulai)}${l.luar ? " · terbuka untuk sekolah lain" : ""}</small></button>`; }).join("")}</div>`
      : `<div class="card" style="text-align:center;color:var(--text-secondary)">Belum ada lomba. Tekan Buat Lomba untuk memulai.</div>`}`;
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
    <div class="ch-juz-bawah"><button type="button" class="btn btn-outline btn-sm" onclick="chJuzCepat('30')">Juz 30 Saja</button><button type="button" class="btn btn-outline btn-sm" onclick="chJuzCepat('2830')">Juz 28–30</button><button type="button" class="btn btn-outline btn-sm" onclick="chJuzCepat('semua')">Semua 30 Juz</button><button type="button" class="btn btn-outline btn-sm" onclick="chJuzCepat('kosong')">Kosongkan</button></div>
    <div class="ch-juz-bawah"><label>Sebaran Soal<select class="input" id="chf-sebaran" onchange="chFormBaca();chFormGambar()"><option value="rata" ${f.sebaran !== "dominan" ? "selected" : ""}>Bagi Rata ke semua juz terpilih</option><option value="dominan" ${f.sebaran === "dominan" ? "selected" : ""}>Dominan di juz unggulan ⭐</option></select></label>
    ${f.sebaran === "dominan" ? `<label>Porsi Juz Unggulan<select class="input" id="chf-persen" onchange="chFormBaca();chFormGambar()">${[50, 60, 70, 80, 90].map((p) => `<option value="${p}" ${(+f.persenDominan || 70) === p ? "selected" : ""}>${p}% soal</option>`).join("")}</select></label>` : ""}</div>
    <small class="ch-juz-ket">${pilih.length ? `Contoh pembagian 20 soal: ${Object.entries(hit).sort((a, b) => a[0] - b[0]).map(([j, n]) => `Juz ${j}: ${n}`).join(" · ")}` : "Belum ada juz dipilih."}${f.sebaran === "dominan" && !dom.length ? " · Tandai juz unggulan ⭐ dengan klik dua kali." : ""}</small></div>`;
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
function chJuzCepat(k) {
  chFormBaca(); const f = CH.form;
  f.juzPilih = k === "30" ? [30] : k === "2830" ? [28, 29, 30] : k === "semua" ? Array.from({ length: 30 }, (_, i) => i + 1) : []; f.juzDominan = []; f.sebaran = "rata";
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
  openModal(`<h3>${lid ? "✏️ Ubah Lomba" : "➕ Buat Lomba"}</h3><div id="ch-form"></div>`, { lebar: true });
  chFormGambar();
}
function chFormGambar() {
  const f = CH.form, el = qs("ch-form"); if (!el) return;
  el.innerHTML = `<div class="ch-f">
    <label class="lebar">Judul Lomba<input class="input" id="chf-judul" maxlength="80" value="${chE(f.judul || "")}" placeholder="Misalnya: Tahfizh Juz 30"></label>
    <label>Angkatan AOC<input class="input" id="chf-angkatan" inputmode="numeric" value="${f.angkatan || ""}" placeholder="Misalnya: 1"></label>
    <label>Gelombang Pendaftaran<select class="input" id="chf-gelombang">${[1, 2, 3, 4, 5].map((g) => `<option value="${g}" ${(+f.gelombang || 1) === g ? "selected" : ""}>Gelombang ${g}</option>`).join("")}</select></label>
    <label>Kategori<select class="input" id="chf-kat" onchange="chFormBaca();CH.form.aturan=CH_ATURAN[CH.form.kat];chFormGambar()"><option value="tahfizh" ${f.kat === "tahfizh" ? "selected" : ""}>Tahfizh Al-Qur'an</option><option value="arab" ${f.kat === "arab" ? "selected" : ""}>Bahasa Arab</option></select></label>
    <label>Status<select class="input" id="chf-status">${["draf", "buka", "tutup"].concat(["berlangsung", "selesai"].includes(f.status) ? [f.status] : []).map((s) => `<option value="${s}" ${f.status === s ? "selected" : ""}>${CH_STATUS[s][0]}</option>`).join("")}</select></label>
    <div class="lebar"><span class="ch-lbl">Peserta</span><div class="ch-chips">${CH_PRESET.map(([n, v]) => `<button type="button" class="ch-chip ${v.length === (f.sasaran || []).length && v.every((x) => f.sasaran.includes(x)) ? "on" : ""}" onclick="chFormBaca();CH.form.sasaran=${chE(JSON.stringify(v))};chFormGambar()">${n}</button>`).join("")}</div>
      <div class="ch-cek">${Object.entries(CH_SASARAN).map(([k, n]) => `<label><input type="checkbox" class="chf-sas" value="${k}" ${(f.sasaran || []).includes(k) ? "checked" : ""}> ${n}</label>`).join("")}<label><input type="checkbox" id="chf-luar" ${f.luar ? "checked" : ""}> Terbuka untuk sekolah lain</label></div></div>
    <label>Pendaftaran Mulai<input class="input" type="date" id="chf-regMulai" value="${f.regMulai || ""}"></label>
    <label>Pendaftaran Sampai<input class="input" type="date" id="chf-regSelesai" value="${f.regSelesai || ""}"></label>
    <label>Waktu Lomba<input class="input" type="datetime-local" id="chf-mulai" value="${f.mulai || ""}"></label>
    <label>Tempat<input class="input" id="chf-tempat" maxlength="80" value="${chE(f.tempat || "")}" placeholder="Misalnya: Aula PKBM Al Umm"></label>
    ${f.kat === "tahfizh" ? chFormJuz(f) : ""}
    <div class="lebar"><span class="ch-lbl">Babak</span><div class="ch-babak"><div class="ch-bk-k"><span>Nama Babak</span><span>Jumlah Soal</span><span>Detik per Soal</span><span>Peserta Lolos</span><span>Level</span><span>Mode Babak</span><span></span></div>
      ${(f.babak || []).map((b, i) => `<div class="ch-bk"><input class="input chb-nama" maxlength="40" value="${chE(b.nama)}"><input class="input chb-n" inputmode="numeric" value="${b.n}"><input class="input chb-waktu" inputmode="numeric" value="${b.waktu}"><input class="input chb-lolos" inputmode="numeric" value="${i === f.babak.length - 1 ? "" : b.lolos}" ${i === f.babak.length - 1 ? 'placeholder="Juara" disabled' : ""}><select class="input chb-lv">${CH_LEVEL.map((n, k) => `<option value="${k}" ${(+b.lv || 0) === k ? "selected" : ""}>${n}</option>`).join("")}</select><select class="input chb-mode" title="Biasa: benar 100 + bonus cepat. Poin Ganda: nilai benar dikali dua. Bertahan: tiap peserta punya 3 nyawa, salah atau tidak menjawab = nyawa berkurang; nyawa habis = berhenti menjawab di babak itu.">${Object.entries(CH_MODE).map(([k, [n]]) => `<option value="${k}" ${chModeBabak(b) === k ? "selected" : ""}>${n}</option>`).join("")}</select><button type="button" class="btn btn-outline btn-sm" onclick="chFormBaca();CH.form.babak.splice(${i},1);chFormGambar()" ${f.babak.length < 2 ? "disabled" : ""}>Hapus</button></div>`).join("")}
      ${(f.babak || []).length < 6 ? `<button type="button" class="btn btn-outline btn-sm" onclick="chFormBaca();CH.form.babak.push({nama:'Babak '+(CH.form.babak.length+1),n:10,waktu:20,lolos:3,lv:0});chFormGambar()">➕ Tambah Babak</button>` : ""}</div></div>
    ${f.kat === "tahfizh" ? `<div class="lebar"><span class="ch-lbl">Jenis Soal Tahfizh <small style="font-weight:500;color:var(--text-secondary)">(kosongkan semua = semua jenis; tiap babak memakai jenis yang sesuai levelnya)</small></span><div class="ch-cek ch-jenis">${Object.entries(CH_JENIS).map(([k, [n, a, b, ket]]) => `<label title="${chE(ket)}"><input type="checkbox" class="chf-jenis" value="${k}" ${(f.jenis || []).includes(k) ? "checked" : ""}> ${n} <small>${CH_LEVEL[a]}${b > a ? "–" + CH_LEVEL[b] : ""}</small></label>`).join("")}</div></div>` : ""}
    <label class="lebar">Aturan Lomba (tampil untuk peserta yang sudah mendaftar)<textarea class="input" id="chf-aturan" rows="8">${chE(f.aturan || "")}</textarea></label>
  </div><div style="display:flex;gap:10px;margin-top:12px">${f.lid ? `<button class="btn btn-outline" style="color:#dc2626" onclick="chHapusLomba('${f.lid}')">Hapus Lomba</button>` : ""}<button class="btn btn-accent" style="margin-left:auto" onclick="chSimpanLomba()">💾 Simpan</button></div>`;
}
function chFormBaca() {
  const f = CH.form, v = (id) => (qs(id) ? qs(id).value : "");
  f.judul = v("chf-judul"); f.angkatan = +v("chf-angkatan") || 0; f.gelombang = +v("chf-gelombang") || 1; if (document.querySelector(".chf-jenis")) f.jenis = [...document.querySelectorAll(".chf-jenis:checked")].map((x) => x.value); f.kat = v("chf-kat") || f.kat; f.status = v("chf-status") || f.status;
  f.sasaran = [...document.querySelectorAll(".chf-sas:checked")].map((x) => x.value); f.luar = !!(qs("chf-luar") && qs("chf-luar").checked);
  ["regMulai", "regSelesai", "mulai", "tempat", "aturan"].forEach((k) => { if (qs("chf-" + k)) f[k] = v("chf-" + k); });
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
  const l = CH.lomba[CH.lid], st = CH_STATUS[l.status] || CH_STATUS.draf, n = Object.values(CH.d.peserta || {}).filter(Boolean).length;
  qs("ch-isi").innerHTML = `<div class="card ch-info"><button class="btn btn-outline btn-sm" onclick="chDaftar()">‹ Semua Lomba</button>
      <div class="ch-info-j"><span class="ch-st" style="background:${st[1]}">${st[0]}</span><h3>${chE(chJudul(l))}</h3>${l.uji ? `<p style="color:#d97706;font-weight:800">🧪 UJI COBA dengan 8 peserta bot (menjawab acak saat MC menekan Tampilkan Jawaban). Tidak tampil di Portal Santri dan hasilnya tidak disimpan. Panitia boleh ikut masuk dari HP dengan menambah peserta manual.</p>` : ""}<p>${l.kat === "arab" ? "Bahasa Arab" : `Tahfizh Al-Qur'an Juz ${l.juz[0]}${l.juz[1] !== l.juz[0] ? "–" + l.juz[1] : ""}`} · ${(l.sasaran || []).map((s) => CH_SASARAN[s]).join(", ")}${l.luar ? " · terbuka untuk sekolah lain" : ""}</p>
      <p>${l.gelombang ? `Gelombang ${l.gelombang} · ` : ""}Pendaftaran ${l.regMulai && l.regSelesai ? chTgl(l.regMulai) + " sampai " + chTgl(l.regSelesai) : l.regSelesai ? "sampai " + chTgl(l.regSelesai) : "sampai lomba dimulai"} · Lomba ${chTgl(l.mulai)}${l.tempat ? " · " + chE(l.tempat) : ""}</p></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${l.uji ? `<button class="btn btn-outline btn-sm" style="color:#dc2626" onclick="chHapusLomba('${CH.lid}')">Hapus Uji Coba</button>` : `<button class="btn btn-outline btn-sm" onclick="chUjiCoba()">🧪 Uji Coba</button>`}<button class="btn btn-outline btn-sm" onclick="chForm('${CH.lid}')">✏️ Ubah</button></div></div>
    <div class="ch-tab">${[["peserta", `👥 Peserta (${n})`], ["soal", "📝 Soal"], ["panggung", "🎤 Panggung MC"], ["bagikan", "🔗 Bagikan"]].map(([k, t]) => `<button class="${CH.tab === k ? "on" : ""}" onclick="CH.tab='${k}';chDetail()">${t}</button>`).join("")}</div>
    <div id="ch-tab-isi"></div>`;
  clearInterval(CH.timer);
  ({ peserta: chPeserta, soal: chSoal, panggung: chPanggung, bagikan: chBagikan })[CH.tab]();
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
    ${l.luar ? `<div><b>🏫 Pendaftaran Sekolah Lain</b><small>Kode lomba: <code>${chE(l.kodeLuar)}</code>. Kirim pesan ini ke sekolah yang diundang.</small><textarea class="input" rows="9" readonly>${chE(pesanLuar)}</textarea><div><button class="btn btn-accent btn-sm" onclick="navigator.clipboard.writeText(CH._pesan);toast('Pesan disalin','success')">Salin Pesan</button> <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(pesanLuar)}">Kirim WA</a></div></div>` : `<div><b>🏫 Sekolah Lain</b><small>Lomba ini hanya untuk santri Al Umm. Centang "Terbuka untuk sekolah lain" di Ubah bila ingin mengundang sekolah lain.</small></div>`}
  </div>`;
}

// ── soal ──
function chSoal() {
  const l = CH.lomba[CH.lid], s = CH.d.soal || {};
  qs("ch-tab-isi").innerHTML = `<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>Soal Per Babak</b><small style="color:var(--text-secondary)">${l.kat === "arab" ? "Diambil acak dari bank soal Bahasa Arab sesuai jenjang, makin sulit di babak akhir." : `Disusun otomatis dari ayat Juz ${l.juz[0]}${l.juz[1] !== l.juz[0] ? "–" + l.juz[1] : ""} dengan ${Object.keys(CH_JENIS).length} jenis soal (sambung, kata hilang, memori kilat, susun urutan, ayat mirip, kata ditukar, posisi halaman, dan lainnya), makin sulit sesuai level babak.`} Soal tidak terlihat peserta sebelum ditampilkan MC.</small><button class="btn btn-accent btn-sm" style="margin-left:auto" onclick="chSiapkanSemua()">⚙️ Siapkan Semua Soal</button></div></div>
    ${l.babak.map((b, bi) => `<div class="card"><div style="display:flex;align-items:center;gap:8px"><b>${chE(b.nama)}</b><small style="color:var(--text-secondary)">${b.n} soal · ${b.waktu} detik · Level ${CH_LEVEL[l.kat === "tahfizh" ? chLvBabak(l, bi) : +b.lv || 0]}${chModeBabak(b) !== "biasa" ? " · " + CH_MODE[chModeBabak(b)][0] : ""}</small><button class="btn btn-outline btn-sm" style="margin-left:auto" onclick="chSiapkanBabak(${bi})">Acak Ulang</button></div>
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
async function chBankArab(l) {
  if (!CH.bank) CH.bank = await (await fetch("assets/champions/bank-arab.json")).json();
  const lv = new Set((l.sasaran || []).map((s) => (s.endsWith(":C") ? "C" : "B")));
  return CH.bank.filter((x) => lv.has(x.lv) || (lv.size === 0));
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
  for (const [bi, k] of daftarBabak) { const s = ay ? chBuatTahfizh(ay, pakai, chLvBabak(l, bi), l.jenis, jatah[bi + "-" + k]) : chBuatArab(bank, pakai, bi, l.babak.length, +(l.babak[bi] || {}).lv || 0); if (s) isi[bi + "-" + k] = s; }
  return isi;
}
async function chSimpanSoal(isi, pesan) {
  try { await chApi("POST", { aksi: "simpanSoal", l: CH.lid, soal: isi }); CH.d.soal = { ...(CH.d.soal || {}), ...isi }; toast(pesan, "success"); chSoal(); } catch (e) { toast(e.message, "error"); }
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
function chPanggung() {
  chPanggungGambar();
  CH.timer = setInterval(async () => {
    if (CH.tab !== "panggung" || !qs("ch-mc")) return clearInterval(CH.timer);
    try { const r = await fetch(`/api/champions?b=live&l=${CH.lid}&_=${Date.now()}`); const d = await r.json(); if (d.ok) { CH.live = d.live; CH.now = d.now; chPanggungGambar(true); } } catch (e) {}
  }, 1500);
}
function chUrut(live) { return (live.aktif || []).slice().sort((a, b) => ((live.skor || {})[b] || 0) - ((live.skor || {})[a] || 0) || ((live.wkt || {})[a] || 0) - ((live.wkt || {})[b] || 0)); }
function chPanggungGambar(halus) {
  const l = CH.lomba[CH.lid], v = CH.live || {}, bab = l.babak, b = bab[v.b] || bab[0], soalAda = (bi, k) => !!(CH.d.soal || {})[bi + "-" + k];
  const nama = (pid) => ((v.nama || {})[pid] || ["?"])[0], fase = v.fase || "";
  const urut = chUrut(v), sisa = v.fase === "soal" ? Math.max(0, Math.ceil((v.t0 + v.dur * 1000 - (CH.now || Date.now())) / 1000)) : 0;
  let tombol = "";
  if (!fase || fase === "juara") tombol = `<button class="btn btn-accent" onclick="chLangkah('lobi')">🚪 Buka Lobi (Peserta Masuk)</button>`;
  else if (fase === "lobi") tombol = `<button class="btn btn-accent" onclick="chLangkah('babak',{b:0})">▶️ Mulai ${chE(bab[0].nama)}</button>`;
  else if (fase === "babak" || fase === "klasemen" && v.k < b.n - 1 || fase === "jawaban" && v.k < b.n - 1) tombol = `<button class="btn btn-accent" onclick="chLangkah('soal',{k:${v.k + 1}})" ${soalAda(v.b, v.k + 1) ? "" : "disabled"}>❓ Tampilkan Soal ${v.k + 2} dari ${b.n}</button>${fase === "jawaban" ? `<button class="btn btn-outline" onclick="chLangkah('klasemen')">📊 Klasemen Sementara</button>` : ""}${soalAda(v.b, v.k + 1) ? "" : `<small style="color:#dc2626">Soal belum disiapkan. Buka tab Soal.</small>`}`;
  else if (fase === "soal") tombol = `<button class="btn btn-accent" onclick="chLangkah('nilai')">✅ Tutup & Tampilkan Jawaban</button><small>${sisa > 0 ? `Sisa ${sisa} detik` : "Waktu habis"} · ${v.nJawab || 0} dari ${(v.aktif || []).length} sudah menjawab</small>`;
  else if ((fase === "jawaban" || fase === "klasemen") && v.k >= b.n - 1) tombol = (fase === "jawaban" ? `<button class="btn btn-outline" onclick="chLangkah('klasemen')">📊 Klasemen Babak</button>` : "") + (v.b < bab.length - 1 ? `<button class="btn btn-accent" onclick="chLangkah('gugur')">🎯 Umumkan ${b.lolos} Peserta Lolos</button>` : `<button class="btn btn-accent" onclick="chLangkah('juara')">🏆 Umumkan Juara</button>`);
  else if (fase === "gugur") tombol = v.b < bab.length - 1 ? `<button class="btn btn-accent" onclick="chLangkah('babak',{b:${v.b + 1}})">▶️ Mulai ${chE(bab[v.b + 1].nama)}</button>` : "";
  const html = `<div class="card" id="ch-mc"><div class="ch-mc-kepala"><div><small>FASE</small><b>${({ "": "Belum dimulai", lobi: "Lobi: peserta masuk", babak: "Pembukaan " + b.nama, soal: `${b.nama} · Soal ${v.k + 1}`, jawaban: `${b.nama} · Jawaban soal ${v.k + 1}`, klasemen: `${b.nama} · Klasemen`, gugur: `${b.nama} · Pengumuman lolos`, juara: "Juara diumumkan" })[fase]}</b></div>
      <div><small>PESERTA AKTIF</small><b>${fase === "lobi" ? `${v.nHadir || 0} online dari ${(v.aktif || []).length}` : (v.aktif || []).length || Object.values(CH.d.peserta || {}).filter(Boolean).length}</b></div>
      <a class="btn btn-outline btn-sm" href="/champions?l=${CH.lid}&layar=1" target="_blank" rel="noopener">📺 Buka Layar</a></div>
    <div class="ch-mc-tombol">${tombol}</div>
    ${fase === "soal" || fase === "jawaban" ? (() => { const q = (CH.d.soal || {})[v.b + "-" + v.k] || {}; return `<div class="ch-soal"><div class="ch-soal-k"><b>${v.k + 1}.</b> ${chE(q.tanya || "")}</div>${q.teks ? `<div class="${chAR(q.teks) ? "ch-ar" : "ch-teks"}" dir="auto">${chE(q.teks)}</div>` : ""}<div class="ch-opsi">${(q.opsi || []).map((o, i) => `<span class="${i === q.benar ? "benar" : ""}"><b>${"ABCDEF"[i]}</b><i class="${chAR(o) ? "ar" : ""}" dir="auto">${chE(o)}</i>${v.stat ? `<small>${v.stat[i] || 0} orang</small>` : ""}</span>`).join("")}</div><small>Kunci: ${"ABCDEF"[q.benar]} · ${chE(q.info || "")}</small></div>`; })() : ""}
    ${urut.length && fase !== "lobi" ? `<div class="ch-tabel"><table><thead><tr><th>#</th><th>Nama</th><th>Nilai Babak</th><th>Nilai Total</th></tr></thead><tbody>${urut.slice(0, 30).map((pid, i) => `<tr><td>${i + 1}</td><td>${chE(nama(pid))}</td><td><b>${(v.skor || {})[pid] || 0}</b></td><td>${((v.total || {})[pid] || 0) + ((v.skor || {})[pid] || 0)}</td></tr>`).join("")}</tbody></table></div>` : ""}
    ${fase === "lobi" && (v.hadirNama || []).length ? `<div class="ch-chips">${v.hadirNama.map((n) => `<span class="ch-chip on">${chE(n)}</span>`).join("")}</div>` : ""}
  </div>`;
  const el = qs("ch-tab-isi"); if (!el) return;
  if (halus && el.dataset.h === html) return; el.dataset.h = html; el.innerHTML = html;
}
async function chLangkah(langkah, tambah = {}) {
  if (langkah === "lobi" && CH.live && CH.live.fase && CH.live.fase !== "juara" && !(await konfirmasiTema("Lomba sedang berjalan. Membuka lobi lagi akan mengulang semua nilai dari nol.", { judul: "Ulang Lomba", ikon: "⚠️", teksYa: "Ya, Ulang" }))) return;
  if (langkah === "lobi" && CH.live && CH.live.fase === "juara" && !(await konfirmasiTema("Lomba sudah selesai. Membuka lobi lagi akan memulai lomba baru dari nol.", { judul: "Mulai Lagi", ikon: "⚠️", teksYa: "Ya, Mulai Lagi" }))) return;
  try { const d = await chApi("POST", { aksi: "panggung", l: CH.lid, langkah, ...tambah }); CH.live = d.live; CH.now = Date.now(); chPanggungGambar(); }
  catch (e) { toast(e.message, "error"); }
}

function chGaya() {
  if (document.getElementById("ch-gaya")) return;
  const s = document.createElement("style"); s.id = "ch-gaya";
  s.textContent = `.ch-kepala{border-radius:20px;padding:22px;margin-bottom:14px;color:#fff;background:radial-gradient(120% 90% at 90% 0%,rgba(251,191,36,.35),transparent 55%),linear-gradient(135deg,#0f172a,#1e3a8a 60%,#7c2d12);box-shadow:0 14px 30px -14px rgba(30,58,138,.6)}.ch-kepala h2{margin:4px 0;font-size:24px}.ch-kepala p{margin:0;opacity:.85;font-size:13.5px;line-height:1.6}.ch-sub{font-size:11px;letter-spacing:.14em;font-weight:800;color:#fcd34d}
  .ch-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}.ch-kartu{text-align:left;display:flex;flex-direction:column;gap:6px;border:1px solid var(--border,#e2e8f0);cursor:pointer;font:inherit}.ch-kartu b{font-size:16px}.ch-kartu small{color:var(--text-secondary);line-height:1.5}
  .ch-st{align-self:flex-start;display:inline-block;padding:3px 10px;border-radius:99px;color:#fff;font-size:11.5px;font-weight:700}
  .ch-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.ch-f label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:600}.ch-f .lebar{grid-column:1/-1}.ch-lbl{font-size:12.5px;font-weight:600;display:block;margin-bottom:6px}
  .ch-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.ch-chip{border:1px solid var(--border,#cbd5e1);background:var(--card,#fff);border-radius:99px;padding:5px 12px;font:inherit;font-size:12.5px;cursor:pointer}.ch-chip.on{background:#1e3a8a;color:#fff;border-color:#1e3a8a}
  .ch-cek{display:flex;flex-wrap:wrap;gap:6px 16px}.ch-cek label{flex-direction:row;align-items:center;font-weight:500;gap:6px}
  .ch-babak{display:flex;flex-direction:column;gap:6px}.ch-bk,.ch-bk-k{display:grid;grid-template-columns:2fr .8fr .8fr .8fr 1.2fr auto auto;gap:6px;align-items:center}.ch-juz{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin:6px 0}.ch-juz button{border:1px solid var(--border);background:var(--card-bg,#fff);border-radius:9px;padding:7px 0;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;color:var(--text-secondary)}.ch-juz button.on{background:#0f766e;color:#fff;border-color:#0f766e}.ch-juz button.dom{background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border-color:#d97706}.ch-juz-bawah{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin:6px 0}.ch-juz-ket{display:block;color:var(--text-secondary);font-size:12px}.chb-tr-l{display:flex;gap:4px;align-items:center;font-size:12.5px;white-space:nowrap}.ch-jn{display:inline-block;background:#ede9fe;color:#5b21b6;border-radius:99px;padding:1px 8px;font-size:11px;font-weight:700}.ch-jenis label small{color:var(--text-secondary);font-size:10.5px}.ch-ar{white-space:pre-line}.ch-bk-k{font-size:11.5px;color:var(--text-secondary);font-weight:600}
  .ch-info{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.ch-info-j{flex:1;min-width:220px}.ch-info h3{margin:6px 0 4px}.ch-info p{margin:2px 0;font-size:13px;color:var(--text-secondary);line-height:1.5}
  .ch-tab{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}.ch-tab button{border:1px solid var(--border,#cbd5e1);background:var(--card,#fff);border-radius:12px;padding:8px 14px;font:inherit;font-weight:600;cursor:pointer}.ch-tab button.on{background:#1e3a8a;color:#fff;border-color:#1e3a8a}
  .ch-tabel{overflow-x:auto;margin-top:10px}.ch-tabel table{width:100%;border-collapse:collapse;font-size:13px}.ch-tabel th,.ch-tabel td{padding:8px;border-bottom:1px solid var(--border,#e2e8f0);text-align:left;white-space:nowrap}.ch-tabel th{font-size:12px;color:var(--text-secondary)}
  .ch-soal{border-top:1px dashed var(--border,#e2e8f0);padding:10px 0}.ch-soal-k{font-size:13.5px}.ch-ar{font-family:'Amiri Quran','Amiri',serif;font-size:22px;line-height:2;margin:4px 0}.ch-teks{font-size:14.5px;font-weight:600;margin:4px 0}.ch-opsi{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px;margin:6px 0 8px}.ch-opsi span{display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--border,#e2e8f0);border-radius:10px;font-size:13.5px}.ch-opsi b{flex:0 0 22px;height:22px;border-radius:6px;display:grid;place-items:center;background:var(--bg,#f1f5f9);font-size:12px}.ch-opsi i{flex:1;font-style:normal;min-width:0}.ch-opsi i.ar{font-family:'Amiri Quran','Amiri',serif;font-size:18px;line-height:1.9}.ch-opsi small{color:var(--text-secondary);white-space:nowrap}.ch-opsi span.benar{border-color:#059669;background:rgba(5,150,105,.08)}.ch-opsi span.benar b{background:#059669;color:#fff}
  .ch-bagi{display:grid;gap:16px}.ch-bagi>div{display:flex;flex-direction:column;gap:6px}.ch-bagi small{color:var(--text-secondary);line-height:1.5}.ch-bagi code{word-break:break-all;background:var(--bg,#f1f5f9);padding:6px 8px;border-radius:8px;font-size:12px}
  .ch-mc-kepala{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.ch-mc-kepala div{display:flex;flex-direction:column}.ch-mc-kepala small{font-size:10.5px;letter-spacing:.1em;color:var(--text-secondary);font-weight:700}.ch-mc-kepala b{font-size:16px}.ch-mc-kepala a{margin-left:auto}
  .ch-mc-tombol{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0;padding:12px;border-radius:14px;background:var(--bg,#f1f5f9)}.ch-mc-tombol .btn{font-size:15px;padding:10px 16px}
  @media(max-width:600px){.ch-bk,.ch-bk-k{grid-template-columns:1fr 1fr}.ch-bk-k{display:none}}`;
  document.head.appendChild(s);
}

// ── UJI COBA: salinan lomba dengan 8 peserta bot, tidak tampil di Portal Santri, hasil tidak disimpan ──
async function chUjiCoba() {
  if (!(await konfirmasiTema("Membuat salinan lomba ini untuk latihan panitia & MC dengan 8 peserta bot. Soal yang sudah disiapkan ikut disalin. Santri tidak melihat lomba uji coba dan hasilnya tidak disimpan.", { judul: "Uji Coba Lomba", ikon: "🧪", teksYa: "Buat Uji Coba" }))) return;
  try { const d = await chApi("POST", { aksi: "ujiCoba", l: CH.lid }); toast("Uji coba siap. Buka Panggung MC untuk mulai.", "success"); CH.tab = "panggung"; await chBukaLomba(d.lid); } catch (e) { toast(e.message, "error"); }
}
