// ============================================================
//  PORTAL SANTRI (admin) → tab "Coba OBA 3D": siapa santri & guru yang sudah mencoba latihan OBA Dunia 3D.
//  Sumber: kv "portal:oba:rekap" ruang aktif — d3 = pertama kali mencoba, d3n = berapa kali, m = jumlah latihan OBA (3D maupun biasa),
//  dicatat server saat hasil latihan terkirim (functions/_oba.js). Kesiapan soal per jenjang: /api/portal?b=obaSiap.
// ============================================================
const PSC = { lihat: "belum", siapa: "santri", rekap: {}, guru: [], siap: null };
const PSC_JJ = { A: "Paket A", B: "Paket B", C: "Paket C" };
const PSC_LV = { 1: "Dasar", 2: "Madya", 3: "Mahir", 4: "Juara" };
const _pscTgl = (t) => (t ? new Date(t).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");
async function psaObaIsi() {
  const el = qs("psa-oba"); if (!el) return; const r = _psaRuang();
  try {
    const [rekap, guru, siap] = await Promise.all([_psaKv("portal:oba:rekap"), supa.from("guru").select("id,nama").eq("status_aktif", true).order("nama"), fetch("/api/portal?b=obaSiap").then((x) => x.json()).catch(() => null)]);
    if (guru.error) throw new Error(guru.error.message);
    if (r !== _psaRuang()) return;
    const ada = new Set(), g = (guru.data || []).map((x) => { ada.add("guru-" + x.id); return { id: "guru-" + x.id, nama: x.nama, kelas: "Guru" }; });
    Object.entries(rekap).forEach(([id, v]) => { if (id.startsWith("guru-") && !ada.has(id) && v && v.d3) g.push({ id, nama: v.nm || "Guru jenjang lain", kelas: "Guru" }); }); // guru dari jenjang lain yang mencoba di jenjang ini
    Object.assign(PSC, { rekap, guru: g, siap: siap && siap.ok ? siap.siap : null }); psaObaGambar();
  } catch (e) { el.innerHTML = `<div class="card">Gagal memuat: ${_psaE(e.message)}</div>`; }
}
const _pscSudah = (x) => !!(PSC.rekap[x.id] && PSC.rekap[x.id].d3);
const _pscKelas = (l) => (PSC.siapa === "santri" && PSA.kelas ? l.filter((x) => x.kelas === PSA.kelas) : l);
function psaObaGambar() {
  const el = qs("psa-oba"); if (!el) return;
  const santri = PSA.siswa, nS = santri.filter(_pscSudah).length, nG = PSC.guru.filter(_pscSudah).length;
  const semua = _pscKelas(PSC.siapa === "guru" ? PSC.guru : santri), sudah = semua.filter(_pscSudah).sort((a, b) => PSC.rekap[b.id].d3 - PSC.rekap[a.id].d3), belum = semua.filter((x) => !_pscSudah(x)), daftar = PSC.lihat === "sudah" ? sudah : belum;
  const kelasList = [...new Set(santri.map((x) => x.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
  const kartu = (n, a, b, i, w) => `<div class="card psa-stat"><span class="psa-i3d" style="${w}">${i}</span><div style="flex:1;min-width:0"><div class="psa-kecil">${n}</div><div class="psa-angka">${a}<span> / ${b}</span></div><div class="psa-pita"><i style="width:${b ? Math.round((a / b) * 100) : 0}%;background:linear-gradient(90deg,var(--b),var(--a))"></i></div></div></div>`;
  const tb = (on, isi, klik, w) => `<button class="${on ? "on" : ""}" style="${on ? "background:" + (w || "var(--accent,#1546a8)") : ""}" onclick="${klik}">${isi}</button>`;
  const jjSini = _psaRuang() === "A" ? ["A"] : ["B", "C"];
  const siap = PSC.siap ? jjSini.map((j) => { const l = PSC.siap[j] || {}, n = Object.values(l).reduce((a, c) => a + c, 0), ok = n >= 3; return `<div style="flex:1;min-width:210px;border-radius:16px;padding:12px;background:${ok ? "rgba(5,150,105,.1)" : "rgba(220,38,38,.1)"};border:1px solid ${ok ? "rgba(5,150,105,.22)" : "rgba(220,38,38,.22)"}"><b style="color:${ok ? "#047857" : "#b91c1c"}">${ok ? "✅" : "⚠️"} ${PSC_JJ[j]}: ${ok ? n.toLocaleString("id-ID") + " soal siap" : "soal belum ada"}</b><small style="display:block;margin-top:3px;color:var(--text-secondary)">${ok ? Object.entries(l).map(([k, v]) => `${PSC_LV[k]} ${v}`).join(" · ") : "Ajakan mencoba tidak muncul sampai soal diunggah di Bank Soal."}</small></div>`; }).join("") : `<small style="color:var(--text-secondary)">Jumlah soal belum bisa dimuat.</small>`;
  el.innerHTML = `<div class="card"><h3 style="margin:0 0 10px">📚 Kesiapan Soal ${_psaE(_psaNamaRuang())}</h3><div style="display:flex;gap:10px;flex-wrap:wrap">${siap}</div></div>
    <div class="psa-stat-grid">${kartu("Santri Sudah Mencoba", nS, santri.length, "🏮", "--a:#fde68a;--b:#ea580c;--c:#7c2d12")}${kartu("Guru Sudah Mencoba", nG, PSC.guru.length, "👳", "--a:#c7d2fe;--b:#6366f1;--c:#312e81")}</div>
    <div class="card"><div class="psa-kls">${tb(PSC.siapa === "santri", "🎓 Santri", "PSC.siapa='santri';psaObaGambar()")}${tb(PSC.siapa === "guru", "👳 Guru", "PSC.siapa='guru';psaObaGambar()", "#6366f1")}</div>
      ${PSC.siapa === "santri" ? `<div class="psa-kls">${tb(!PSA.kelas, "Semua Kelas", "PSA.kelas='';psaObaGambar()")}${kelasList.map((k) => tb(PSA.kelas === k, _psaE(k), `PSA.kelas='${_psaE(k)}';psaObaGambar()`, _psaWk(k))).join("")}</div>` : ""}
      <div class="psa-kls">${tb(PSC.lihat === "belum", `⏳ Belum Mencoba · ${belum.length}`, "PSC.lihat='belum';psaObaGambar()", "#dc2626")}${tb(PSC.lihat === "sudah", `✅ Sudah Mencoba · ${sudah.length}`, "PSC.lihat='sudah';psaObaGambar()", "#059669")}</div>
      <div class="psa-alat"><button class="btn btn-outline" onclick="psaObaSalin()">📋 Salin Daftar Ini</button><button class="btn btn-accent" onclick="psaObaWa()">💬 ${PSC.siapa === "guru" ? "Kirim Ajakan ke Grup Guru" : "Kirim Ajakan ke Grup WA"}</button></div>
      ${daftar.length ? daftar.map((x) => { const v = PSC.rekap[x.id] || {}, w = x.kelas === "Guru" ? "#6366f1" : _psaWk(x.kelas); return `<div class="psa-row"><div class="psa-av" style="--w:${w}">${_psaE(x.nama.trim()[0] || "?")}</div>
        <div class="psa-nm"><b title="${_psaE(x.nama)}">${_psaE(x.nama)}</b><small><span class="psa-chip" style="background:${w}1a;color:${w}">${_psaE(x.kelas)}</span>${v.d3 ? `<span class="psa-chip ok">Pertama ${_pscTgl(v.d3)}</span>` : v.m ? '<span class="psa-chip hp">Baru tampilan biasa</span>' : x.kelas !== "Guru" && !(PSA.akun[x.id] || {}).h ? '<span class="psa-chip no">Belum masuk portal</span>' : '<span class="psa-chip no">Belum mencoba</span>'}</small></div>
        ${v.m ? `<div class="psa-st"><span><b>${v.d3n || 0}x</b><small>Main 3D</small></span><span><b>${v.n ? Math.round((v.b / v.n) * 100) + "%" : "–"}</b><small>Benar</small></span><span><b>${Number(v.p || 0).toLocaleString("id-ID")}</b><small>Poin OBA</small></span></div>` : ""}</div>`; }).join("") : `<div class="empty-state" style="padding:20px;text-align:center;color:var(--text-secondary)">${PSC.lihat === "sudah" ? "Belum ada yang mencoba." : "Semua sudah mencoba. Alhamdulillah."}</div>`}</div>`;
}
function _pscSalin(teks, pesan) { navigator.clipboard.writeText(teks).then(() => toast(pesan, "success")).catch(() => toast("Gagal menyalin", "error")); }
function psaObaSalin() {
  const d = _pscKelas(PSC.siapa === "guru" ? PSC.guru : PSA.siswa).filter((x) => _pscSudah(x) === (PSC.lihat === "sudah"));
  _pscSalin(`${PSC.siapa === "guru" ? "Guru" : "Santri"} ${_psaNamaRuang()}${PSC.siapa === "santri" && PSA.kelas ? " · " + PSA.kelas : ""} yang ${PSC.lihat} mencoba OBA Dunia 3D (${_psaHari()}):\n` + d.map((x, i) => `${i + 1}. ${x.nama}${x.kelas === "Guru" ? "" : ` (${x.kelas})`}`).join("\n"), `${d.length} nama disalin`);
}
function psaObaTeksWa() {
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nAnak-anak ${_psaNamaRuang()}, sekarang latihan *Olimpiade Bahasa Arab (OBA)* bisa dikerjakan sambil bermain di *Dunia 3D Penjaga Lentera* 🏮\n\nKalian berjalan dari pulau ke pulau. Setiap soal yang dijawab menyalakan lentera.\n\n*Cara mencoba:*\n1. Buka ${_psaLink()}\n2. Masuk dengan nama dan PIN masing-masing\n3. Tekan *Coba Sekarang* pada ajakan yang muncul\n4. Jawab 10 soal sampai selesai\n\nKalau ajakannya tidak muncul: buka *Akademik*, pilih *OBA*, pilih level, lalu *Dunia 3D*.\nKalau HP terasa berat, pilih gambar *Hemat* atau *Tampilan Biasa*.\n\nSetiap santri dimohon mencoba minimal satu kali ya. Yang sudah mencoba akan tercatat.\n\nJazakumullahu khairan.`;
}
function psaObaTeksGuru() {
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nUstadz dan ustadzah, latihan *Olimpiade Bahasa Arab (OBA)* di Portal Santri sekarang punya tampilan *Dunia 3D Penjaga Lentera* 🏮 Kami mohon antum ikut mencoba supaya bisa membimbing santri.\n\n*Cara mencoba:*\n1. Masuk ke aplikasi guru dengan akun (email)\n2. Buka menu *Murojaah Guru*\n3. Di bagian *Bahasa Arab*, tekan *Latihan OBA*\n4. Pilih level, lalu *Dunia 3D*\n\nGuru yang sudah mencoba akan tercatat, dan poinnya terpisah dari santri. Saran atau kendala silakan disampaikan ke admin.\n\nJazakumullahu khairan.`;
}
function psaObaWa() { window.open("https://wa.me/?text=" + encodeURIComponent(PSC.siapa === "guru" ? psaObaTeksGuru() : psaObaTeksWa()), "_blank"); }
