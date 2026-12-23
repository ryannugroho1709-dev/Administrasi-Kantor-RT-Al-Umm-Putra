// ===================== CEK SSH BARANG (untuk SEMUA orang, semua jenjang) =====================
// Halaman sederhana: ketik nama barang → lihat barang SSH ARKAS 2027, satuan, BATAS ATAS harga, dan rekeningnya.
// Bisa memasukkan harga rencana → langsung tahu aman atau melebihi batas. Hanya membaca data
// assets/arkas/ssh-arkas.json (lewat bspMuatArkas di bosp-ssh-arkas.js) — tidak menyimpan apa pun.
const CB = { q: "", harga: 0, v27: true, urut: "relevan", buka: -1, hasil: [] };
const _cbE = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const _cbRp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const _cbBersih = (n) => String(n || "").replace(/^(SSH|SBU)\d+\.\s*/, "").replace(/\s*\((SSH|SBU)\d+\)\s*$/, "").replace(/-+\s*$/, "").replace(/-/, " — ").trim();
const CB_CEPAT = [
  ["📄", "kertas a4"], ["🖨️", "tinta printer"], ["✏️", "pulpen"], ["📚", "buku sd"], ["📘", "buku smp"], ["📗", "buku sma"],
  ["🍱", "makan minum"], ["🍪", "kudapan"], ["🧹", "peralatan kebersihan"], ["🩹", "perban"], ["💊", "minyak kayu putih"],
  ["🪧", "spanduk"], ["📠", "fotocopy"], ["👩‍🏫", "upah tutor"], ["🛠️", "upah tukang"], ["🚌", "sewa mobil"],
];

function cbBuka(q) {
  if (q !== undefined) { CB.q = q; CB.buka = -1; }
  _rgBukaHal("rg-cekbarang", "Cek SSH Barang", `<div class="card"><div class="rg-memuat">Memuat data SSH ARKAS…</div></div>`);
  if (typeof bspMuatArkas !== "function") { qs("page-rg").innerHTML = `<div class="card cb-kosong">Data SSH belum tersedia di aplikasi ini.</div>`; return; }
  bspMuatArkas().then(() => cbGambar()).catch((e) => { const s = qs("page-rg"); if (s && STATE.currentPage === "rg-cekbarang") s.innerHTML = `<div class="card cb-kosong">⚠️ Data SSH gagal dimuat: ${_cbE(e.message)}<br><button class="btn btn-sm" style="margin-top:8px;background:rgba(124,58,237,.1);color:#7c3aed;border:1px solid rgba(124,58,237,.2)" onclick="cbBuka()">🔄 Coba lagi</button></div>`; });
}

function cbGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "rg-cekbarang" || !BSP_ARKAS.siap) return;
  const n27 = BSP_ARKAS.barang.filter((x) => x.v27).length;
  sec.innerHTML = `<div class="cb-wrap">
    <div class="cb-hero"><span class="cb-ikon putih">🏷️</span><div style="flex:1;min-width:0"><b>Cek SSH Barang 2027</b>
      <div>Ketik nama barang untuk melihat <u>batas atas harga</u> di ARKAS, satuannya, dan rekeningnya. Berlaku untuk semua jenjang. Harga di Draft/ARKAS <b>tidak boleh</b> melebihi batas ini.</div>
      <div class="cb-hero-m"><span>📦 ${BSP_ARKAS.barang.length.toLocaleString("id-ID")} barang/jasa</span><span>🆕 ${n27.toLocaleString("id-ID")} versi 2027</span></div></div></div>
    <div class="card cb-form">
      <div class="cb-baris">
        <label class="cb-f cb-f-q"><span>🔍 Nama barang</span><input id="cb-q" class="input" placeholder="mis. kertas a4, tinta, nasi kotak, buku matematika sd" value="${_cbE(CB.q)}" oninput="clearTimeout(window._cbT);window._cbT=setTimeout(()=>{CB.q=this.value;CB.buka=-1;cbDaftar()},200)" autocomplete="off"></label>
        <label class="cb-f cb-f-h"><span>💰 Harga rencana (boleh kosong)</span><input id="cb-h" class="input" inputmode="numeric" placeholder="mis. 65.000" value="${CB.harga ? CB.harga.toLocaleString("id-ID") : ""}" oninput="cbHarga(this)" autocomplete="off"></label>
      </div>
      <div class="cb-baris cb-opsi-baris">
        <label class="cb-cek"><input type="checkbox" ${CB.v27 ? "checked" : ""} onchange="CB.v27=this.checked;CB.buka=-1;cbDaftar()"> Hanya versi 2027 (SSH27/SBU27)</label>
        <select onchange="CB.urut=this.value;CB.buka=-1;cbDaftar()">
          <option value="relevan"${CB.urut === "relevan" ? " selected" : ""}>Urut: paling cocok</option>
          <option value="murah"${CB.urut === "murah" ? " selected" : ""}>Urut: batas termurah</option>
          <option value="mahal"${CB.urut === "mahal" ? " selected" : ""}>Urut: batas termahal</option>
        </select>
      </div>
      <div class="cb-cepat">${CB_CEPAT.map(([i, k]) => `<button onclick="cbCepat('${k}')">${i} ${_cbE(k)}</button>`).join("")}</div>
    </div>
    <div id="cb-ringkas"></div>
    <div id="cb-daftar" class="cb-list"></div>
    <div class="cb-tips">💡 <b>Tips:</b> semua kata yang diketik harus ada di nama barang. Kalau tidak ketemu, coba kata yang lebih umum (mis. "plester", bukan "hansaplast"). Barang yang memang tidak ada di SSH <b>jangan dikarang</b> — catat dan tanyakan ke Bendahara/Dinas.</div>
  </div>`;
  cbDaftar();
  const q = qs("cb-q"); if (q && !CB.q) q.focus();
}
function cbCepat(k) { CB.q = k; CB.buka = -1; const q = qs("cb-q"); if (q) q.value = k; cbDaftar(); }
function cbHarga(el) {
  const angka = Number(String(el.value).replace(/\D/g, "")) || 0;
  CB.harga = angka; el.value = angka ? angka.toLocaleString("id-ID") : "";
  cbDaftar();
}
function cbDaftar() {
  const el = qs("cb-daftar"), rk = qs("cb-ringkas"); if (!el || !BSP_ARKAS.siap) return;
  const q = CB.q.trim();
  if (q.length < 2) { rk.innerHTML = ""; el.innerHTML = `<div class="card cb-kosong">⌨️ Ketik minimal 2 huruf, atau tekan salah satu tombol cepat di atas.</div>`; return; }
  let h = bspCariSshArkas(q, "", 100000).daftar;
  if (CB.v27) h = h.filter((x) => x.v27);
  if (CB.urut === "murah") h.sort((a, b) => a.atas - b.atas); else if (CB.urut === "mahal") h.sort((a, b) => b.atas - a.atas);
  CB.hasil = h;
  const total = h.length, tampil = h.slice(0, 60);
  if (!total) {
    rk.innerHTML = "";
    el.innerHTML = `<div class="card cb-kosong">🤷 Tidak ada barang SSH yang cocok dengan "<b>${_cbE(q)}</b>"${CB.v27 ? ". Coba hilangkan centang <b>Hanya versi 2027</b>, atau" : ". Coba"} kata lain yang lebih umum.</div>`;
    return;
  }
  const hargaAll = h.map((x) => x.atas), min = Math.min(...hargaAll), max = Math.max(...hargaAll);
  const cukup = CB.harga ? h.filter((x) => CB.harga <= x.atas).length : 0;
  rk.innerHTML = `<div class="cb-stats">
    <div class="cb-stat ungu"><span>📦</span><b>${total.toLocaleString("id-ID")}</b><small>barang cocok</small></div>
    <div class="cb-stat hijau"><span>⬇️</span><b>${_cbRp(min)}</b><small>batas termurah</small></div>
    <div class="cb-stat biru"><span>⬆️</span><b>${_cbRp(max)}</b><small>batas termahal</small></div>
    ${CB.harga ? `<div class="cb-stat ${cukup ? "hijau" : "merah"}"><span>${cukup ? "✅" : "⚠️"}</span><b>${cukup.toLocaleString("id-ID")}</b><small>barang cukup untuk ${_cbRp(CB.harga)}</small></div>` : ""}
  </div>`;
  el.innerHTML = tampil.map((x, i) => {
    const lebih = CB.harga && CB.harga > x.atas, ok = CB.harga && !lebih, b = CB.buka === i;
    return `<div class="cb-item${lebih ? " lebih" : ok ? " ok" : ""}${b ? " buka" : ""}" onclick="CB.buka=${b ? -1 : i};cbDaftar()">
      <div class="cb-i1"><div class="cb-harga">${_cbRp(x.atas)}<small>/ ${_cbE(x.sat)}</small></div>
        <div class="cb-nama"><b>${_cbE(_cbBersih(x.nama))}</b>
          <div class="cb-meta">${x.v27 ? `<span class="cb-v27">2027</span>` : `<span class="cb-lama">lama</span>`}<span>🧾 ${_cbE(x.kr)} · ${_cbE(bspNamaRekArkas(x.kr))}</span></div></div>
        ${CB.harga ? `<div class="cb-status">${lebih ? `⚠️ Lebih ${_cbRp(CB.harga - x.atas)}` : `✅ Cukup`}</div>` : ""}</div>
      ${b ? `<div class="cb-detail" onclick="event.stopPropagation()">
        <div><span>Nama lengkap di ARKAS</span><b>${_cbE(x.nama)}</b></div>
        <div><span>Kode barang</span><b>${_cbE(x.kb)}</b></div>
        <div><span>Rekening</span><b>${_cbE(x.kr)} — ${_cbE(bspNamaRekArkas(x.kr))}</b></div>
        <div><span>Batas atas</span><b>${_cbRp(x.atas)} per ${_cbE(x.sat)}</b></div>
        ${lebih ? `<div class="cb-saran">💡 Harga rencana ${_cbRp(CB.harga)} melebihi batas. Turunkan ke <b>${_cbRp(x.atas)}</b>, tulis per satuan ${_cbE(x.sat)}, atau pilih barang lain yang cocok.</div>` : ""}
        <div class="cb-aksi"><button class="btn btn-sm" style="background:rgba(124,58,237,.1);color:#7c3aed;border:1px solid rgba(124,58,237,.2)" onclick="cbSalin(${i},'nama')">📋 Salin nama</button>
          <button class="btn btn-sm" style="background:rgba(5,150,105,.1);color:#059669;border:1px solid rgba(5,150,105,.2)" onclick="cbSalin(${i},'harga')">💰 Salin batas harga</button></div>
      </div>` : ""}
    </div>`;
  }).join("") + (total > 60 ? `<div class="cb-lagi">Menampilkan 60 dari ${total.toLocaleString("id-ID")} barang. Tambahkan kata kunci supaya lebih pas.</div>` : "");
}
function cbSalin(i, apa) {
  const x = CB.hasil[i]; if (!x) return;
  const teks = apa === "harga" ? String(x.atas) : x.nama;
  const ok = () => typeof toast === "function" && toast(apa === "harga" ? "Batas harga disalin" : "Nama barang disalin", "ok");
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(teks).then(ok).catch(() => prompt("Salin teks ini:", teks));
  else prompt("Salin teks ini:", teks);
}

// ── Menu di sidebar semua ruang + pencarian fitur ──
(function cbPasang() {
  if (typeof RG_IKON !== "undefined") RG_IKON["rg-cekbarang"] = '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M8 11h6M11 8v6"/>';
  if (typeof renderSidebar === "function") {
    const asli = renderSidebar;
    renderSidebar = function () {
      const h = asli.apply(this, arguments);
      try {
        if (typeof RG === "undefined" || !RG.siap || !STATE.ruang) return h;
        const nav = qs("nav-list"); if (!nav || nav.querySelector("[data-cekbarang]")) return h;
        const el = document.createElement("div");
        el.className = "nav-item" + (STATE.currentPage === "rg-cekbarang" ? " active" : ""); el.dataset.cekbarang = "1";
        el.innerHTML = `${typeof rgSvg === "function" ? rgSvg("rg-cekbarang") : "🔎"}<span>Cek SSH Barang</span>`; el.onclick = () => cbBuka();
        const balik = nav.querySelector(".rg-balik"); if (balik) balik.before(el); else nav.appendChild(el);
      } catch (e) { console.warn("Menu Cek SSH Barang:", e); }
      return h;
    };
  }
  if (typeof CF_FITUR !== "undefined" && Array.isArray(CF_FITUR) && !CF_FITUR.some((f) => f.j === "Cek SSH Barang")) {
    CF_FITUR.push({ j: "Cek SSH Barang", i: "🔎", l: "Menu kiri › Cek SSH Barang", k: "ssh batas harga barang arkas cek harga satuan rekening", a: () => cbBuka() });
  }
})();
