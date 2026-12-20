// ============================================================
//  SUARA SALAM saat masuk Portal Santri & Portal Wali: denting lembut + ucapan salam (suara bahasa Indonesia bawaan HP).
//  Bila HP tidak punya suara bahasa Indonesia, hanya denting yang diputar (tidak memakai suara bahasa asing).
//  Bisa dimatikan pemakai: localStorage "salam:senyap" = "1".
// ============================================================
const SALAM_SUARA = {
  senyap: () => { try { return localStorage.getItem("salam:senyap") === "1"; } catch (e) { return false; } },
  atur: (mati) => { try { localStorage.setItem("salam:senyap", mati ? "1" : "0"); } catch (e) {} if (mati) try { speechSynthesis.cancel(); } catch (e) {} },
  suara: null,
};
function _salamPilihSuara() {
  try { const v = speechSynthesis.getVoices(); return v.find((x) => /^id(-|_|$)/i.test(x.lang) && /google/i.test(x.name)) || v.find((x) => /^id(-|_|$)/i.test(x.lang)) || v.find((x) => /^ms(-|_|$)/i.test(x.lang)) || null; } catch (e) { return null; }
}
try { if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { SALAM_SUARA.suara = _salamPilihSuara(); }; } catch (e) {}
function _salamDenting() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return Promise.resolve(false);
  const ac = new AC();
  const main = () => {
    const t = ac.currentTime + 0.02;
    [[659.25, 0], [880, 0.16], [1318.5, 0.32]].forEach(([f, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.16, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.1);
      o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + 1.2);
    });
    setTimeout(() => ac.close().catch(() => {}), 1800);
  };
  if (ac.state === "running") { main(); return Promise.resolve(true); }
  return ac.resume().then(() => { if (ac.state === "running") { main(); return true; } return false; }).catch(() => false);
}
function _salamUcap(teks) {
  try {
    if (!window.speechSynthesis) return;
    const v = SALAM_SUARA.suara || _salamPilihSuara(); if (!v) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(teks); u.voice = v; u.lang = v.lang; u.rate = 0.95; u.pitch = 1.02; u.volume = 1;
    speechSynthesis.speak(u);
  } catch (e) {}
}
// dipanggil saat kartu salam tampil. Bila HP belum mengizinkan suara (belum ada sentuhan), suara diputar pada sentuhan pertama.
// rekaman suara Afri (assets/suara/<berkas>.mp3) diutamakan; bila tidak ada, pakai suara bawaan HP
function _salamRekaman(teks, berkas) {
  if (!berkas) return _salamUcap(teks);
  let cadang = false; const ganti = () => { if (!cadang) { cadang = true; _salamUcap(teks); } };
  try { const a = new Audio("assets/suara/" + berkas + ".mp3"); a.onerror = ganti; const p = a.play(); if (p && p.catch) p.catch(ganti); } catch (e) { ganti(); }
}
function putarSalam(teks, berkas) {
  if (SALAM_SUARA.senyap()) return;
  let sudah = false;
  const jalan = () => { if (sudah) return; sudah = true; _salamDenting(); setTimeout(() => _salamRekaman(teks, berkas), 450); };
  _salamDenting().then((bisa) => {
    if (bisa) { sudah = true; setTimeout(() => _salamRekaman(teks, berkas), 450); return; }
    const sekali = () => { document.removeEventListener("pointerdown", sekali, true); jalan(); };
    document.addEventListener("pointerdown", sekali, true);
    setTimeout(() => document.removeEventListener("pointerdown", sekali, true), 15000);
  });
}
// nama panggilan untuk diucapkan: lewati "Muhammad/Ahmad/Siti/Nur" di depan bila ada nama berikutnya
function namaUcap(nama) {
  const w = String(nama || "").replace(/[^A-Za-z'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);
  const i = w.findIndex((x, k) => k < w.length - 1 ? !/^(muhammad|muhamad|muh|moh|mohammad|ahmad|siti|nur|m)$/i.test(x) : true);
  return (w[i] || w[0] || "").replace(/'/g, "");
}
