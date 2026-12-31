// ============================================================
//  TANDA AKUN — permintaan data (REST & RPC) membawa token akun guru yang sedang masuk, bukan kunci publik.
//  Tahap 1 dari penutupan database (SQL_PKBM_19): belum ada yang ditutup, jadi bila token ditolak server
//  permintaan diulang sekali dengan kunci publik seperti dulu. Penolakan 401/403 = belum ada yang tertulis, aman diulang.
//  • Berlaku untuk semua klien (supa, supaSemua, klien per ruang): cukup membungkus fetch.
//  • Hanya menggantikan kunci publik; permintaan yang sudah membawa token sendiri tidak disentuh.
//  • Token diambil dari AK.klien (akun.js) dan disimpan di memori saja; hilang saat keluar.
//  Dimuat setelah hemat-baca.js dan SEBELUM api.js.
// ============================================================
(function () {
  if (window.__akunToken || typeof window.fetch !== "function") return; window.__akunToken = true;
  const bawah = window.fetch.bind(window), TK = { t: "", exp: 0, dengar: false, jeda: 0, tunggu: null, ditolak: 0 };
  const simpan = (s) => { TK.t = (s && s.access_token) || ""; TK.exp = (s && s.expires_at) || 0; };
  const klien = () => { try { return typeof AK !== "undefined" && AK.klien ? AK.klien.auth : null; } catch (e) { return null; } };
  async function token() {
    const a = klien(), kini = Date.now(); if (!a || kini < TK.jeda) return "";
    if (!TK.dengar) { TK.dengar = true; a.onAuthStateChange((_, s) => simpan(s)); } // hanya mencatat; jangan memanggil auth di sini
    if (TK.t && TK.exp * 1000 - kini > 60000) return TK.t;
    if (!TK.tunggu) TK.tunggu = a.getSession().then(({ data }) => simpan(data && data.session), () => simpan(null)).finally(() => { TK.tunggu = null; });
    await Promise.race([TK.tunggu, new Promise((ok) => setTimeout(ok, 5000))]); // penyegaran macet tidak boleh menahan data
    return TK.t && TK.exp * 1000 > Date.now() ? TK.t : "";
  }
  window.fetch = async function (input, init) {
    const kunci = window.SUPABASE_ANON_KEY, url = typeof input === "string" ? input : input instanceof URL ? input.href : "";
    if (!kunci || !url.startsWith(window.SUPABASE_URL + "/rest/v1/")) return bawah(input, init);
    const h = new Headers((init && init.headers) || {}), asal = h.get("Authorization"); if (asal && asal !== "Bearer " + kunci) return bawah(input, init);
    const t = await token().catch(() => ""); if (!t) return bawah(input, init);
    h.set("Authorization", "Bearer " + t);
    const r = await bawah(input, { ...init, headers: h }); if (r.status !== 401 && r.status !== 403) return r;
    TK.ditolak++; if (r.status === 401) { simpan(null); TK.jeda = Date.now() + 60000; }
    console.warn("Tanda akun ditolak server, memakai cara lama:", r.status, url.split("/rest/v1/")[1].split("?")[0]);
    return bawah(input, init);
  };
  window.akunTokenKeadaan = () => ({ ada: !!TK.t, sisaDetik: TK.t ? Math.round(TK.exp - Date.now() / 1000) : 0, ditolak: TK.ditolak });
})();
