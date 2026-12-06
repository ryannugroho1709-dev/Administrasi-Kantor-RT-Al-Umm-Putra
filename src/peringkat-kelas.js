// ── Peringkat Kelas (khusus aplikasi): juara & nilai rata-rata untuk piala/hadiah saat bagi rapor ──
// PKBM: tidak dicetak di rapor. Diniyyah: sama persis dengan peringkat di rapor Diniyyah.
let _PK_DATA = null;
async function bukaPeringkatKelas(prefix) {
  const kelasId = qs(prefix + "-kelas")?.value; if (!kelasId) { toast("Pilih kelas dulu", "err"); return; }
  const semester = qs(prefix + "-semester").value, tahun = qs(prefix + "-tahun").value;
  openModal(`<h3>🏆 Peringkat Kelas</h3><div style="padding:20px;text-align:center;color:var(--text-secondary)">⏳ Menghitung nilai…</div>`);
  try {
    const k = await _rcKonteks(kelasId, semester, tahun);
    const pkbm = k.siswa.map((s) => { const d = _rcDataPkbm(k, s), semua = [...d.u, ...d.p], isi = semua.filter((x) => typeof x.nilai === "number");
      return { s, j: isi.reduce((a, x) => a + x.nilai, 0), n: isi.length, t: semua.length }; });
    const pr = _rcPeringkat(k);
    const din = k.siswa.map((s) => { const d = _rcDataDiniyyah(k, s, pr).d, isi = d.filter((x) => x.v != null);
      return { s, j: isi.reduce((a, x) => a + x.v, 0), n: isi.length, t: d.length, r: pr[s.id] }; });
    _PK_DATA = { k, pkbm: _pkUrut(pkbm), din: _pkUrut(din, true), jenis: prefix === "rd" ? "din" : "pkbm" };
    _pkTampil();
  } catch (e) { console.error(e); toast("Gagal menghitung peringkat: " + e.message, "err"); closeModal(); }
}
// Urut berdasarkan jumlah nilai (sama dengan rapor Diniyyah); nilai sama → peringkat sama
function _pkUrut(arr, pakaiR) {
  const ada = arr.filter((x) => x.n > 0).sort((a, b) => b.j - a.j || a.s.nama.localeCompare(b.s.nama, "id"));
  ada.forEach((x, i) => { x.rank = pakaiR && x.r ? x.r : i > 0 && ada[i - 1].j === x.j ? ada[i - 1].rank : i + 1; x.rata = x.j / x.n; });
  return [...ada, ...arr.filter((x) => x.n === 0)];
}
function _pkTampil() {
  const D = _PK_DATA, L = D[D.jenis], e = escapeHtml, f = (v) => v.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const medali = ["🥇", "🥈", "🥉"], juara = L.filter((x) => x.rank && x.rank <= 3);
  const kurang = L.filter((x) => x.n > 0 && x.n < x.t).length, kosong = L.filter((x) => x.n === 0).length;
  const tab = (j, t) => `<button class="btn ${D.jenis === j ? "btn-accent" : "btn-ghost"}" style="flex:1;font-size:12px" onclick="_PK_DATA.jenis='${j}';_pkTampil()">${t}</button>`;
  const baris = L.map((x) => `<tr style="${x.rank && x.rank <= 3 ? "background:color-mix(in srgb,#F5B301 14%,transparent);font-weight:600" : ""}">
    <td style="text-align:center">${x.rank ? (x.rank <= 3 ? medali[x.rank - 1] + " " : "") + x.rank : "-"}</td><td>${e(x.s.nama)}</td>
    <td style="text-align:center">${x.n ? x.j : "-"}</td><td style="text-align:center">${x.n ? f(x.rata) : "-"}</td>
    <td style="text-align:center;${x.n < x.t ? "background:#FFF3B0;color:#7A5A00" : ""}">${x.n}/${x.t}</td></tr>`).join("");
  const podium = juara.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">${juara.map((x) => `<div style="flex:1;min-width:120px;border:1px solid var(--border-soft);border-radius:12px;padding:10px;text-align:center">
    <div style="font-size:26px">${medali[x.rank - 1]}</div><div style="font-size:11px;color:var(--text-secondary)">Juara ${x.rank}</div>
    <div style="font-weight:700;margin:2px 0">${e(x.s.nama)}</div><div style="font-size:12px">Rata-rata <b>${f(x.rata)}</b> · Jumlah ${x.j}</div></div>`).join("")}</div>` : "";
  openModal(`<h3>🏆 Peringkat Kelas</h3>
    <div style="font-size:12px;color:var(--text-secondary);margin:-4px 0 10px">${e(_rcKelasPanjang(D.k.kelas.nama_kelas))} · Semester ${e(D.k.semester)} ${e(D.k.tahun)}</div>
    <div style="display:flex;gap:6px">${tab("pkbm", "📘 Rapor PKBM")}${tab("din", "📗 Rapor Diniyyah")}</div>
    <div style="font-size:11.5px;color:var(--text-secondary);margin-top:8px">${D.jenis === "pkbm" ? "🔒 Hanya tampil di aplikasi, <b>tidak tercetak</b> di rapor PKBM." : "📗 Sama dengan peringkat yang tercetak di rapor Diniyyah."} Diurutkan dari jumlah nilai; nilai sama = peringkat sama.</div>
    ${kurang || kosong ? `<div style="background:#FFF3B0;color:#7A5A00;border-radius:8px;padding:7px 10px;font-size:12px;margin-top:8px">⚠️ ${kurang ? `${kurang} santri nilainya belum lengkap` : ""}${kurang && kosong ? " · " : ""}${kosong ? `${kosong} santri belum ada nilai` : ""} — lengkapi dulu sebelum menentukan juara.</div>` : ""}
    ${podium}
    <div style="overflow:auto;max-height:45vh"><table class="tabel" style="width:100%;font-size:12.5px;border-collapse:collapse">
      <thead><tr><th>Peringkat</th><th style="text-align:left">Nama</th><th>Jumlah</th><th>Rata-rata</th><th>Mapel Terisi</th></tr></thead><tbody>${baris}</tbody></table></div>
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-outline" style="flex:1" onclick="_pkSalinWa()">📋 Salin Untuk WhatsApp</button><button class="btn btn-accent" style="flex:1" onclick="closeModal()">Selesai</button></div>`);
}
function _pkSalinWa() {
  const D = _PK_DATA, L = D[D.jenis].filter((x) => x.rank), f = (v) => v.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const teks = [`*Peringkat Kelas ${_rcKelasPanjang(D.k.kelas.nama_kelas)}*`, `Rapor ${D.jenis === "pkbm" ? "PKBM" : "Diniyyah"} - Semester ${D.k.semester} ${D.k.tahun}`, "",
    ...L.map((x) => `${x.rank}. ${x.s.nama} - rata-rata ${f(x.rata)} (jumlah ${x.j})`)].join("\n");
  navigator.clipboard.writeText(teks).then(() => toast("Tersalin, tinggal tempel di WhatsApp", "ok"), () => toast("Gagal menyalin", "err"));
}
