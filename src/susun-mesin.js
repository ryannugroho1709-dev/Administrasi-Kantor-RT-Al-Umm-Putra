// ============================================================
//  MESIN PENYUSUN JADWAL. Hanya hitungan: tidak menyentuh layar dan tidak menyimpan apa pun.
//  Cara kerja: yang paling sulit ditempatkan didahulukan; bila buntu, pelajaran yang menghalangi digeser ke jam lain
//  lalu dicari tempat baru, diulang sampai semua terpasang atau waktunya habis. Setelah itu susunannya dirapikan.
//  Syarat mutlak: satu kelas satu pelajaran, guru tidak mengajar di dua tempat, waktu guru, dan sel terkunci.
//  Masukan : slot { kelas: [{sid,h,u,m,s}] }, tugas [{K:[kelas],m,g,n}], isi { kelas: {sid:mapel} } (tetap), sibuk { guru: [{h,m,s}] },
//            libur(g,h,m,s,mapel), aturan { maks, pagi:Set, padat, batas(g)→{maks JP sehari, hari datang} }. Jam dalam menit. Hasil: { pasang:[{k,sid,m}], sisa:[{K,m,g,n}], jp }
// ============================================================
async function sjMesin({ slot, tugas, isi, sibuk, libur, aturan }, { waktu = 6000, maju, berhenti } = {}) {
  const t0 = performance.now(), acak = Math.random, kini = () => performance.now() - t0, B = [], maks0 = Math.max(1, aturan.maks || 2);
  const HR = [...new Set(Object.values(slot).flatMap((L) => L.map((s) => s.h)))], batas = {}, lim = (g) => (batas[g] ??= aturan.batas?.(g) || { maks: 99, hari: 9 }), tg = {};
  const tetapG = (g, h) => { const a = (tg[g] ??= (() => { const o = {}, ada = new Set(); (sibuk[g] || []).forEach((x) => { if (ada.has(x.h + x.m)) return; ada.add(x.h + x.m); o[x.h] = (o[x.h] || 0) + (x.n || 1); }); return o; })()); return a[h] || 0; };
  const hariKelas = (k) => new Set(slot[k].map((s) => s.h)).size, tetap = (k, h, m) => slot[k].filter((s) => s.h === h && isi[k]?.[s.sid] === m).length;
  // tempat yang mungkin untuk satu pelajaran sepanjang n jam berurutan
  const calon = (b) => {
    const out = [], [k0, ...lain] = b.K, L = slot[k0];
    L.forEach((s, i) => {
      const D = L.slice(i, i + b.n); if (D.length < b.n || D.some((x, j) => x.h !== s.h || (j && x.m !== D[j - 1].s))) return; const sel = [];
      for (const d of D) for (const k of b.K) { const x = k === k0 ? d : slot[k].find((y) => y.h === d.h && y.m === d.m && y.s === d.s); if (!x || isi[k]?.[x.sid] !== undefined) return; sel.push(k + "|" + x.sid); }
      const m = s.m, e = D[D.length - 1].s; if (D.some((d) => libur(b.g, s.h, d.m, d.s, b.m)) || (b.g && (sibuk[b.g] || []).some((x) => x.h === s.h && x.m < e && x.s > m))) return;
      if (b.g && (tetapG(b.g, s.h) + b.n > lim(b.g).maks || (!tetapG(b.g, s.h) && HR.filter((h) => tetapG(b.g, h)).length >= lim(b.g).hari))) return;
      if (b.K.some((k) => tetap(k, s.h, b.m) + b.n > b.maks)) return;
      out.push({ h: s.h, u: s.u, m, s: e, sel });
    });
    return out;
  };
  const buat = (x, n) => { const b = { K: x.K, m: x.m, g: x.g, n, maks: x.maks, berat: 1 }; b.C = calon(b); return b; };
  tugas.forEach((x) => { const nh = Math.max(1, Math.min(...x.K.map(hariKelas))), t = { ...x, maks: Math.max(maks0, Math.ceil(x.total / nh)) }; let n = x.n; while (n >= 1) { let b = n >= 2 && t.maks >= 2 ? buat(t, 2) : buat(t, 1); if (b.n === 2 && !b.C.length) b = buat(t, 1); B.push(b); n -= b.n; } });

  const sel = new Map(), gr = new Map(), hr = new Map(); // isi sekarang: per sel, per guru-hari, per kelas-hari-mapel
  const daftar = (M, k) => M.get(k) || (M.set(k, new Set()), M.get(k));
  const taruh = (b, p) => { b.p = p; p.sel.forEach((c) => sel.set(c, b)); if (b.g) daftar(gr, b.g + p.h).add(b); b.K.forEach((k) => daftar(hr, k + p.h + b.m).add(b)); };
  const angkat = (b) => { const p = b.p; p.sel.forEach((c) => sel.delete(c)); if (b.g) gr.get(b.g + p.h).delete(b); b.K.forEach((k) => hr.get(k + p.h + b.m).delete(b)); b.p = null; };
  const halang = (b, p) => {
    const X = new Set(); p.sel.forEach((c) => { const y = sel.get(c); if (y && y !== b) X.add(y); }); if (b.g) (gr.get(b.g + p.h) || []).forEach((y) => y !== b && y.p.m < p.s && y.p.s > p.m && X.add(y));
    b.K.forEach((k) => { const D = [...(hr.get(k + p.h + b.m) || [])].filter((y) => y !== b); if (D.reduce((a, y) => a + y.n, tetap0(k, p.h, b.m)) + b.n > b.maks) D.forEach((y) => X.add(y)); });
    const L = b.g && lim(b.g), pada = (h) => [...(gr.get(b.g + h) || [])].filter((y) => y !== b && !X.has(y)), jml = (D) => D.reduce((a, y) => a + y.n, 0);
    if (L && L.maks < 99) { const D = pada(p.h).sort((x, y) => x.berat - y.berat); let n = tetapG(b.g, p.h) + b.n + jml(D); while (n > L.maks && D.length) { const y = D.shift(); X.add(y); n -= y.n; } }
    if (L && L.hari < 9 && !tetapG(b.g, p.h)) { let n = 0; const D = []; HR.forEach((h) => { if (h === p.h) return; const q = pada(h); if (tetapG(b.g, h)) n++; else if (q.length) { n++; D.push(q); } }); D.sort((x, y) => jml(x) - jml(y)); while (n >= L.hari && D.length) { D.shift().forEach((y) => X.add(y)); n--; } }
    return X;
  };
  const ingat = {}, tetap0 = (k, h, m) => (ingat[k + h + m] ??= tetap(k, h, m));
  // nilai halus: makin kecil makin baik
  const nilai = (b, p) => {
    let c = p.u * 0.25; if (aturan.pagi?.has(b.m)) c += p.u * 1.6; b.K.forEach((k) => { if (tetap0(k, p.h, b.m) || [...(hr.get(k + p.h + b.m) || [])].some((y) => y !== b)) c += 4; const i = HR.indexOf(p.h); [HR[i - 1], HR[i + 1]].forEach((h) => { if (h && [...(hr.get(k + h + b.m) || [])].some((y) => y !== b)) c += 0.8; }); });
    if (b.g) { const L = [...(gr.get(b.g + p.h) || [])].filter((y) => y !== b).map((y) => y.p).concat((sibuk[b.g] || []).filter((y) => y.h === p.h)); c += L.length ? Math.min(3, Math.min(...L.map((y) => Math.max(p.m - y.s, y.m - p.s, 0))) / 45) : aturan.padat ? 5 : 1; } return c;
  };
  let antre = B.slice(), pecahan = 0, terbaik = null, nBaik = -1, istirahat = performance.now(), putar = 0; const total = B.reduce((a, b) => a + b.n * b.K.length, 0), hitung = () => B.reduce((a, b) => a + (b.p ? b.n * b.K.length : 0), 0);
  const simpan = () => { const n = hitung(); if (n > nBaik) { nBaik = n; terbaik = B.map((b) => ({ b, p: b.p })); maju?.(n, total); } }, napas = async () => { if (performance.now() - istirahat > 24) { await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }); istirahat = performance.now(); } };
  const mati = []; // tidak punya tempat sama sekali
  while (antre.length && kini() < waktu && !berhenti?.()) {
    if (++putar % 8 === 0) await napas();
    antre.sort((a, b) => a.C.length / (a.n * a.berat) - b.C.length / (b.n * b.berat)); const b = antre.splice(acak() < 0.85 ? 0 : Math.floor(acak() * Math.min(4, antre.length)), 1)[0];
    if (!b.C.length) { mati.push(b); continue; }
    if (b.n === 2 && b.berat > 14 && pecahan < 400) { pecahan++; const [x, y] = [buat(b, 1), buat(b, 1)]; B.splice(B.indexOf(b), 1, x, y); antre.push(x, y); continue; }
    let pilih = null, c0 = 1e9; for (const p of b.C) { const X = halang(b, p); let c = nilai(b, p) + acak() * 1.5; X.forEach((y) => (c += 9 + y.berat * 2.2 * y.n)); if (c < c0) { c0 = c; pilih = [p, X]; } }
    pilih[1].forEach((y) => { angkat(y); antre.push(y); }); if (pilih[1].size) b.berat += 1; taruh(b, pilih[0]); if (antre.length < 6 || putar % 20 === 0) simpan();
  }
  simpan(); B.forEach((b) => b.p && angkat(b)); if (terbaik.length) B.splice(0, B.length, ...terbaik.map((x) => x.b)); terbaik.forEach(({ b, p }) => p && taruh(b, p)); // termasuk blok yang sesudah itu dipecah
  // yang masih tersisa: coba lagi satu jam satu jam di tempat yang benar-benar kosong (termasuk pasangan yang sudah dipecah)
  B.filter((b) => !b.p).forEach((b) => { const P = b.n === 2 ? [buat(b, 1), buat(b, 1)] : [b]; if (b.n === 2) B.splice(B.indexOf(b), 1, ...P); P.forEach((x) => { const p = x.C.filter((q) => !halang(x, q).size).sort((a, c) => nilai(x, a) - nilai(x, c))[0]; if (p) taruh(x, p); }); });
  // merapikan: pindah ke tempat kosong yang lebih baik, atau bertukar dengan pelajaran lain di kelas yang sama
  const akhir = kini() + Math.min(900, waktu / 4), T = B.filter((b) => b.p);
  for (let i = 0; T.length > 1 && kini() < akhir && !berhenti?.(); i++) {
    if (i % 40 === 0) await napas(); const a = T[Math.floor(acak() * T.length)], pa = a.p, q = a.C[Math.floor(acak() * a.C.length)]; if (!q || q === pa) continue; const X = [...halang(a, q)]; if (X.length > 1) continue;
    const lama = nilai(a, pa) + (X[0] ? nilai(X[0], X[0].p) : 0), y = X[0], py = y?.p; angkat(a); if (y) angkat(y); let jadi = !halang(a, q).size, baru = 0;
    if (jadi) { taruh(a, q); baru = nilai(a, q); if (y) { const r = y.C.filter((c) => !halang(y, c).size).map((c) => [nilai(y, c), c]).sort((m, n) => m[0] - n[0])[0]; if (r) { taruh(y, r[1]); baru = nilai(a, q) + r[0]; } else jadi = false; } }
    if (!jadi || baru >= lama - 0.01) { if (a.p) angkat(a); if (y?.p) angkat(y); taruh(a, pa); if (y) taruh(y, py); }
  }
  const pasang = [], sisa = []; B.forEach((b) => { if (b.p) b.p.sel.forEach((c) => { const [k, sid] = c.split("|"); pasang.push({ k, sid, m: b.m }); }); else { const x = sisa.find((y) => y.m === b.m && y.K.join() === b.K.join()); x ? (x.n += b.n) : sisa.push({ K: b.K, m: b.m, g: b.g, n: b.n, tanpa: !b.C.length }); } });
  // mutu: jam kosong guru di sela mengajar dan jumlah hari datang
  let lubang = 0, hadir = 0; const GR = new Set(B.filter((b) => b.g && b.p).map((b) => b.g)); GR.forEach((g) => HR.forEach((h) => { const D = [...(gr.get(g + h) || [])], L = D.map((b) => b.p).concat((sibuk[g] || []).filter((x) => x.h === h)).sort((a, b) => a.m - b.m); if (!L.length) return; hadir++; if (!D.length) return; const S = slot[D[0].K[0]].filter((s) => s.h === h); let e = L[0].s; L.slice(1).forEach((x) => { lubang += S.filter((s) => s.m >= e && s.s <= x.m).length; e = Math.max(e, x.s); }); }));
  return { lubang, hadir, nGuru: GR.size, pasang, sisa, jp: pasang.length, total, ms: Math.round(kini()) };
}
