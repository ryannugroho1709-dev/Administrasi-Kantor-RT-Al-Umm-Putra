// ── Peringkat Kelas (khusus aplikasi): juara & nilai rata-rata untuk piala/hadiah saat bagi rapor ──
// PKBM: tidak dicetak di rapor. Diniyyah: sama persis dengan peringkat di rapor Diniyyah.
// Tampilan: kepala bergambar, podium juara 1–3, kartu peringkat dengan batang rata-rata, pencarian nama.
let _PK_DATA = null;
const _prkKelas = (k) => (typeof _pkKelas === "function" ? _pkKelas(k) : formatKelasLabel(k?.nama_kelas || ""));
const _prkF = (v) => v.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
async function bukaPeringkatKelas(prefix) {
  const kelasId = qs(prefix + "-kelas")?.value; if (!kelasId) { toast("Pilih kelas dulu", "err"); return; }
  const semester = qs(prefix + "-semester").value, tahun = qs(prefix + "-tahun").value;
  openModal(`<div class="prk"><div class="prk-hero"><div class="prk-h-teks"><span class="prk-pil">🏆 Peringkat Kelas</span><h2>Menghitung nilai…</h2></div></div><div class="prk-badan"><div class="prk-muat"><i></i><i></i><i></i></div></div></div>`, { lebar: true });
  try {
    const k = await _rcKonteks(kelasId, semester, tahun);
    const pkbm = k.siswa.map((s) => { const d = _rcDataPkbm(k, s), semua = [...d.u, ...d.p], isi = semua.filter((x) => typeof x.nilai === "number");
      return { s, j: isi.reduce((a, x) => a + x.nilai, 0), n: isi.length, t: semua.length }; });
    const pr = _rcPeringkat(k);
    const din = k.siswa.map((s) => { const d = _rcDataDiniyyah(k, s, pr).d, isi = d.filter((x) => x.v != null);
      return { s, j: isi.reduce((a, x) => a + x.v, 0), n: isi.length, t: d.length, r: pr[s.id] }; });
    _PK_DATA = { k, pkbm: _prkUrut(pkbm), din: _prkUrut(din, true), jenis: prefix === "rd" ? "din" : "pkbm", cari: "" };
    _prkTampil();
  } catch (e) { console.error(e); toast("Gagal menghitung peringkat: " + e.message, "err"); closeModal(); }
}
// Urut berdasarkan jumlah nilai (sama dengan rapor Diniyyah); nilai sama → peringkat sama
function _prkUrut(arr, pakaiR) {
  const ada = arr.filter((x) => x.n > 0).sort((a, b) => b.j - a.j || a.s.nama.localeCompare(b.s.nama, "id"));
  ada.forEach((x, i) => { x.rank = pakaiR && x.r ? x.r : i > 0 && ada[i - 1].j === x.j ? ada[i - 1].rank : i + 1; x.rata = x.j / x.n; });
  return [...ada, ...arr.filter((x) => x.n === 0)];
}
function _prkTampil() {
  const D = _PK_DATA, L = D[D.jenis], e = escapeHtml, f = _prkF;
  const juara = L.filter((x) => x.rank && x.rank <= 3);
  const kurang = L.filter((x) => x.n > 0 && x.n < x.t).length, kosong = L.filter((x) => x.n === 0).length;
  const dinilai = L.filter((x) => x.n > 0), rataKelas = dinilai.length ? dinilai.reduce((a, x) => a + x.rata, 0) / dinilai.length : 0;
  const maks = Math.max(100, ...dinilai.map((x) => x.rata));
  const av = (n) => { const h = [...String(n)].reduce((q, c) => q + c.charCodeAt(0), 0) % 360, i = String(n).trim().split(/\s+/).slice(0, 2).map((x) => x[0] || "").join("").toUpperCase(); return `<span class="prk-av" style="--h:${h}">${e(i)}</span>`; };
  // podium urutan 2 – 1 – 3
  const ambil = (r) => juara.filter((x) => x.rank === r);
  const tiang = (r, cls) => { const xs = ambil(r); if (!xs.length) return `<div class="prk-tiang ${cls} kosong"></div>`;
    return `<div class="prk-tiang ${cls}"><div class="prk-orang">${xs.map((x) => `<div class="prk-juara">${av(x.s.nama)}<b>${e(x.s.nama)}</b><small>Rata-rata ${f(x.rata)}</small></div>`).join("")}</div>
      <div class="prk-balok"><span class="prk-medali">${["🥇", "🥈", "🥉"][r - 1]}</span><em>Juara ${r}</em></div></div>`; };
  const podium = juara.length ? `<div class="prk-podium">${tiang(2, "dua")}${tiang(1, "satu")}${tiang(3, "tiga")}</div>` : "";
  const q = (D.cari || "").toLowerCase();
  const kartu = L.filter((x) => !q || x.s.nama.toLowerCase().includes(q)).map((x) => {
    const top = x.rank && x.rank <= 3, lebar = x.n ? Math.round((x.rata / maks) * 100) : 0;
    return `<div class="prk-baris ${top ? "top r" + x.rank : ""} ${x.n ? "" : "kosong"}">
      <div class="prk-rank">${x.rank ? (top ? ["🥇", "🥈", "🥉"][x.rank - 1] : x.rank) : "–"}</div>${av(x.s.nama)}
      <div class="prk-info"><b>${e(x.s.nama)}</b><div class="prk-bar"><i style="width:${lebar}%"></i></div>
        <small>${x.n ? `Jumlah ${String(Math.round(x.j * 10) / 10).replace(".", ",")}` : "Belum ada nilai"} · <span class="${x.n < x.t ? "kuning" : ""}">${x.n}/${x.t} mapel</span></small></div>
      <div class="prk-nilai">${x.n ? f(x.rata) : "–"}<small>rata-rata</small></div></div>`; }).join("") || `<div class="prk-kosong">Nama tidak ditemukan.</div>`;
  openModal(`<div class="prk">
    <div class="prk-hero"><i class="prk-kilau a"></i><i class="prk-kilau b"></i>
      <div class="prk-h-teks"><span class="prk-pil">🏆 Peringkat Kelas</span><h2>${e(_prkKelas(D.k.kelas))}</h2><p>Semester ${e(D.k.semester)} ${e(D.k.tahun)}</p></div>
      <div class="prk-ringkas"><div><b>${dinilai.length}</b><small>Santri Dinilai</small></div><div><b>${dinilai.length ? f(rataKelas) : "–"}</b><small>Rata-Rata Kelas</small></div></div></div>
    <div class="prk-badan">
      <div class="prk-seg"><button class="${D.jenis === "pkbm" ? "on" : ""}" onclick="_PK_DATA.jenis='pkbm';_prkTampil()">📘 Rapor PKBM</button><button class="${D.jenis === "din" ? "on" : ""}" onclick="_PK_DATA.jenis='din';_prkTampil()">📗 Rapor Diniyyah</button></div>
      <div class="prk-info-pita">${D.jenis === "pkbm" ? "🔒 Hanya tampil di aplikasi, <b>tidak tercetak</b> di rapor PKBM." : "📗 Sama dengan peringkat yang tercetak di rapor Diniyyah."} Diurutkan dari jumlah nilai; nilai sama = peringkat sama.</div>
      ${kurang || kosong ? `<div class="prk-peringatan">⚠️ ${kurang ? `${kurang} santri nilainya belum lengkap` : ""}${kurang && kosong ? " · " : ""}${kosong ? `${kosong} santri belum ada nilai` : ""} — lengkapi dulu sebelum menentukan juara.</div>` : ""}
      ${podium}
      <div class="prk-cari"><input placeholder="🔍 Cari nama santri…" value="${e(D.cari || "")}" oninput="_PK_DATA.cari=this.value;clearTimeout(window._prkT);window._prkT=setTimeout(()=>{_prkTampil();const i=document.querySelector('.prk-cari input');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)"></div>
      <div class="prk-daftar">${kartu}</div>
      <div class="prk-bawah"><button class="btn btn-outline" onclick="_prkSalinWa()">${typeof ikonWa === "function" ? ikonWa(16, "#16A34A") : ""} Salin Untuk WhatsApp</button><button class="btn btn-accent" onclick="closeModal()">Selesai</button></div>
    </div></div>`, { lebar: true });
}
function _prkSalinWa() {
  const D = _PK_DATA, L = D[D.jenis].filter((x) => x.rank);
  const teks = [`*Peringkat ${_prkKelas(D.k.kelas)}*`, `Rapor ${D.jenis === "pkbm" ? "PKBM" : "Diniyyah"} - Semester ${D.k.semester} ${D.k.tahun}`, "",
    ...L.map((x) => `${x.rank}. ${x.s.nama} - rata-rata ${_prkF(x.rata)} (jumlah ${x.j})`)].join("\n");
  navigator.clipboard.writeText(teks).then(() => toast("Tersalin, tinggal tempel di WhatsApp", "ok"), () => toast("Gagal menyalin", "err"));
}

(function () {
  const css = `
#modal-panel:has(.prk){max-width:760px;padding:0;overflow-x:hidden;background:#F4F6FB}
#modal-panel:has(.prk) #modal-close-btn{z-index:5;background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.35)}
.prk{font-size:13px;color:#0F172A}
.prk-hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:24px 64px 34px 22px;background:radial-gradient(circle at 80% -20%,#FDE68A 0,transparent 45%),linear-gradient(135deg,#1E1B4B 0%,#4338CA 55%,#B45309 130%);color:#fff;border-radius:1.4rem 1.4rem 0 0}
.prk-kilau{position:absolute;border-radius:50%;pointer-events:none}.prk-kilau.a{width:6px;height:6px;background:#FEF08A;top:22px;left:52%;box-shadow:0 0 12px 4px #FDE68A,40px 30px 0 -1px #fff,-80px 50px 0 -2px #FEF08A,120px 10px 0 -2px #fff}.prk-kilau.b{width:220px;height:220px;right:-80px;bottom:-140px;background:radial-gradient(circle,rgba(251,191,36,.45),transparent 70%)}
.prk-h-teks{flex:1;min-width:180px;position:relative}.prk-h-teks h2{margin:6px 0 2px;font-family:'Playfair Display',serif;font-size:24px;font-weight:800}.prk-h-teks p{margin:0;opacity:.85;font-size:12.5px}
.prk-pil{display:inline-block;font-size:11px;font-weight:800;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);border-radius:99px;padding:3px 10px}
.prk-ringkas{display:flex;gap:8px;position:relative}.prk-ringkas div{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:14px;padding:8px 12px;text-align:center;min-width:86px;backdrop-filter:blur(6px)}.prk-ringkas b{display:block;font-size:18px}.prk-ringkas small{font-size:10px;opacity:.85;text-transform:uppercase;letter-spacing:.4px}
.prk-badan{padding:0 16px 18px;margin-top:-18px;position:relative}
.prk-seg{display:flex;gap:4px;background:#fff;border-radius:14px;padding:4px;box-shadow:0 10px 24px -14px rgba(15,23,42,.45)}.prk-seg button{flex:1;border:0;background:none;border-radius:11px;padding:9px;font-weight:800;font-size:12.5px;color:#475569;cursor:pointer}.prk-seg button.on{background:linear-gradient(135deg,#4338CA,#1E1B4B);color:#fff}
.prk-info-pita{font-size:11.5px;color:#64748B;margin:10px 2px 0;line-height:1.5}
.prk-peringatan{background:#FEF9C3;color:#854D0E;border-radius:12px;padding:8px 12px;font-size:12px;margin-top:8px;border:1px solid #FDE68A}
.prk-podium{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:end;gap:8px;margin:16px 0 6px}
.prk-tiang{display:flex;flex-direction:column;align-items:stretch}.prk-tiang.kosong{visibility:hidden}
.prk-orang{display:grid;gap:6px;margin-bottom:6px}.prk-juara{text-align:center;display:flex;flex-direction:column;align-items:center;gap:3px}.prk-juara b{font-size:12.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.prk-juara small{font-size:11px;color:#64748B;font-weight:600}
.prk-tiang.satu .prk-av{width:58px;height:58px;font-size:18px;box-shadow:0 0 0 4px #FDE68A,0 10px 20px -8px rgba(180,83,9,.6)}
.prk-balok{border-radius:14px 14px 6px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:800;box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 10px 20px -12px rgba(15,23,42,.6)}
.prk-balok em{font-style:normal;font-size:11.5px;letter-spacing:.4px}.prk-medali{font-size:26px;line-height:1}
.prk-tiang.satu .prk-balok{height:118px;background:linear-gradient(180deg,#FBBF24,#B45309)}.prk-tiang.dua .prk-balok{height:88px;background:linear-gradient(180deg,#CBD5E1,#64748B)}.prk-tiang.tiga .prk-balok{height:68px;background:linear-gradient(180deg,#FDBA74,#9A3412)}
.prk-cari{margin:14px 0 8px}.prk-cari input{width:100%;box-sizing:border-box;border:1.5px solid #E2E8F0;border-radius:12px;padding:10px 12px;font:inherit;background:#fff;outline:none}.prk-cari input:focus{border-color:#6366F1;box-shadow:0 0 0 3px rgba(99,102,241,.15)}
.prk-daftar{display:grid;gap:7px}
.prk-baris{display:flex;align-items:center;gap:10px;background:#fff;border-radius:14px;padding:9px 12px;border:1px solid rgba(15,23,42,.06);box-shadow:0 6px 16px -14px rgba(15,23,42,.5)}
.prk-baris.top{border-color:transparent}.prk-baris.r1{background:linear-gradient(90deg,#FEF3C7,#fff 70%)}.prk-baris.r2{background:linear-gradient(90deg,#F1F5F9,#fff 70%)}.prk-baris.r3{background:linear-gradient(90deg,#FFEDD5,#fff 70%)}.prk-baris.kosong{opacity:.6}
.prk-rank{width:30px;text-align:center;font-weight:900;font-size:15px;color:#4338CA;flex-shrink:0}.prk-baris.top .prk-rank{font-size:22px}
.prk-av{width:38px;height:38px;border-radius:50%;flex-shrink:0;display:grid;place-content:center;font-weight:800;font-size:13px;color:#fff;background:linear-gradient(135deg,hsl(var(--h),65%,50%),hsl(calc(var(--h) + 40),70%,38%))}
.prk-info{flex:1;min-width:0}.prk-info b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.prk-info small{font-size:11px;color:#64748B}.prk-info .kuning{background:#FEF9C3;color:#854D0E;border-radius:6px;padding:0 5px}
.prk-bar{height:6px;border-radius:9px;background:#EEF2F7;margin:4px 0 3px;overflow:hidden}.prk-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#6366F1,#22D3EE)}.prk-baris.r1 .prk-bar i{background:linear-gradient(90deg,#F59E0B,#FDE68A)}
.prk-nilai{text-align:right;font-weight:900;font-size:17px;color:#1E1B4B;flex-shrink:0}.prk-nilai small{display:block;font-size:9.5px;font-weight:600;color:#94A3B8;text-transform:uppercase}
.prk-kosong{text-align:center;color:#64748B;padding:20px;background:#fff;border-radius:14px}
.prk-bawah{display:flex;gap:8px;margin-top:14px}.prk-bawah .btn{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.prk-muat{display:grid;gap:8px;padding-top:26px}.prk-muat i{display:block;height:56px;border-radius:14px;background:linear-gradient(90deg,#EEF2F7,#F8FAFC,#EEF2F7);background-size:200% 100%;animation:prkKilau 1.2s infinite}@keyframes prkKilau{to{background-position:-200% 0}}
@media(max-width:640px){
  #modal-overlay:has(.prk){padding:0;align-items:flex-end}
  #modal-panel:has(.prk){max-width:100%;width:100%;max-height:94dvh;border-radius:1.4rem 1.4rem 0 0}
  .prk-hero{padding:22px 56px 32px 16px}.prk-h-teks h2{font-size:20px}.prk-ringkas{width:100%}.prk-ringkas div{flex:1}
  .prk-badan{padding:0 10px 14px}.prk-juara b{font-size:11.5px}.prk-tiang.satu .prk-balok{height:96px}.prk-tiang.dua .prk-balok{height:72px}.prk-tiang.tiga .prk-balok{height:56px}
}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
