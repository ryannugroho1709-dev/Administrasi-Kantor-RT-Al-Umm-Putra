// ============================================================
//  HEMAT BACA — bacaan Supabase yang sama dalam waktu singkat digabung jadi satu permintaan.
//  Satu kali buka aplikasi dulu membaca tabel pengaturan 5–6 kali, data guru & cek akun 2 kali.
//  Setiap permintaan = satu baris log Supabase (kuota Log Ingestion 1 GB/bulan) + egress.
//  Aturan:
//   • hanya GET/HEAD (hitung jumlah) ke alamat Supabase proyek ini; kunci = alamat + kepala (x-ruang, Authorization, Range…)
//   • kuliah_pengaturan disimpan 60 dtk, pengaturan_sekolah/ruang/guru/kelas/mapel & cek akun 20 dtk,
//     tabel lain 4 dtk (cukup untuk menggabung bacaan kembar saat halaman dibuka)
//   • setiap tulis (POST/PATCH/PUT/DELETE, termasuk RPC) mengosongkan simpanan → data sendiri selalu segar
//   • balasan galat tidak disimpan
//  Harus dimuat SEBELUM klien Supabase dibuat (api.js, ruang.js, akun.js).
// ============================================================
(function () {
  if (window.__hematBaca || typeof window.fetch !== "function") return;
  window.__hematBaca = true;
  const asli = window.fetch.bind(window);
  const SIMPAN = new Map(); // kunci → { t, p }
  const umur = (u) =>
    /\/rest\/v1\/kuliah_pengaturan\b/.test(u) ? 60000 :
    /\/rest\/v1\/(pengaturan_sekolah|ruang|guru|kelas|mapel|jabatan_master)\b/.test(u) ? 20000 :
    /\/auth\/v1\/user\b/.test(u) ? 20000 :
    /\/rest\/v1\//.test(u) ? 4000 : 0;
  function kepala(h) {
    if (!h) return "";
    const a = [];
    if (typeof Headers !== "undefined" && h instanceof Headers) h.forEach((v, k) => a.push(k.toLowerCase() + "=" + v));
    else if (Array.isArray(h)) h.forEach(([k, v]) => a.push(String(k).toLowerCase() + "=" + v));
    else Object.keys(h).forEach((k) => a.push(k.toLowerCase() + "=" + h[k]));
    return a.sort().join("&");
  }
  window.fetch = function (input, init) {
    try {
      const dasar = window.SUPABASE_URL;
      const url = typeof input === "string" ? input : (typeof URL !== "undefined" && input instanceof URL) ? input.href : null;
      if (!dasar || !url || url.indexOf(dasar) !== 0) return asli(input, init);
      const metode = String((init && init.method) || "GET").toUpperCase();
      if (metode !== "GET" && metode !== "HEAD") {
        if (!/\/storage\/v1\/object\/list\//.test(url)) SIMPAN.clear();
        return asli(input, init);
      }
      const ms = umur(url);
      if (!ms || (init && init.signal)) return asli(input, init);
      const k = metode + " " + url + "|" + kepala(init && init.headers);
      const kini = Date.now(), ada = SIMPAN.get(k);
      if (ada && kini - ada.t < ms) return ada.p.then((r) => r.clone());
      const p = asli(input, init).then((r) => { if (!r.ok) SIMPAN.delete(k); return r; }, (e) => { SIMPAN.delete(k); throw e; });
      SIMPAN.set(k, { t: kini, p });
      if (SIMPAN.size > 300) SIMPAN.delete(SIMPAN.keys().next().value);
      return p.then((r) => r.clone());
    } catch (e) { return asli(input, init); }
  };
  window.hematBacaBersihkan = () => SIMPAN.clear();
  window.hematBacaUkuran = () => SIMPAN.size;
})();
