// ============================================================
//  PENJAGA LENTERA — satu-satunya game di Ruang Santri (santri.html)
//  Santri membawa lentera menembus negeri berkabut. Tiap soal yang dijawab menyalakan satu tiang,
//  dan langit makin terang sampai fajar di Menara Fajar (soal terakhir).
//  • Hanya LAPISAN GAMBAR di atas tampilan soal biasa: cara menjawab, simpan otomatis, waktu, dan penilaian
//    tetap memakai fungsi santri.html (pilihOpsi, pilihBS, pilihJodoh, tambahUrut, ketikIsian, ketikUraian).
//  • Kunci jawaban tidak pernah ada di HP santri → game tidak tahu dan tidak memberi tahu benar/salah.
//  • Tokoh tanpa wajah; santriwati berkhimar panjang dan bergamis.
//  • Dinyalakan guru saat membuka sesi (kv "ujian:tampilan" { sesiId: "lentera" }). Sesi lama yang memakai
//    game yang sudah dihapus (roket, balon, kolam ikan, dst.) otomatis memakai Penjaga Lentera.
//  • Santri selalu bisa memilih "Tampilan biasa"; pilihan diingat di HP-nya.
// ============================================================
(function () {
  "use strict";
  const LB = 300; // jarak antar tiang
  const L = { el: null, sesi: "", i: -1, seg: new Set(), tanda: {}, tinggi: {}, wil: "", pegang: null, tJ: 0, tL: 0, tK: 0, tU: 0, tS: 0, lempar: false, hadiah: { ambil: [] } };
  const WARNA_BATU = ["#c93f25", "#0f7f86", "#7a5a1c", "#3d6fb0", "#a03c6e", "#4b7a2b", "#6a4aa5", "#8a4a2a", "#2b6b8f", "#94406a"];
  const WIL = { pg: "Padang Kunang", rakit: "Kampung Rakit", kurma: "Kebun Kurma", pgk: "Gua Kristal", bs: "Gerbang Kembar", isi: "Kota Prasasti", jodoh: "Jurang Angin", urut: "Sungai Batu", hutan: "Hutan Peti", fajar: "Menara Fajar" };
  const TANAH = { pg: ["#5aa062", "#b98350"], rakit: ["#b98350", "#2f7f8c"], kurma: ["#d9b36a", "#b0813f"], pgk: ["#5d6f94", "#39476b"], bs: ["#e0a765", "#b87843"], isi: ["#a9ad8c", "#7f8268"], jodoh: ["#cf7f55", "#96502f"], urut: ["#6fb06a", "#8a7a4e"], hutan: ["#3f8a5b", "#6b5233"], fajar: ["#6fb06a", "#c79a5d"] };
const lampu=k=>`<g class="lampu" data-l="${k}" transform="translate(${345+k*LB} 0)"><circle class="nyala" cy="112" r="46" fill="#ffd977" opacity=".5"/><path d="M-4 206l2-84h4l2 84z" fill="#3b2c2a"/><path d="M-13 100h26l-5 24H-8z" fill="#7d8b8c"/><path class="nyala" d="M-13 100h26l-5 24H-8z" fill="#ffe08a"/><path d="M-17 101L0 86l17 15z" fill="#3b2c2a"/></g>`;
const rupa=['','<path d="M-22-34l-8-20 20 10zM22-34l8-20-20 10z" fill="#35505c"/>','<path d="M0-44q-6-20 8-26-2 14 6 22z" fill="#35505c"/>','<path d="M-30-22l-22-8 14 20zM30-22l22-8-14 20z" fill="#35505c"/>'];
const kabut=k=>`<g transform="translate(${280+k*LB} 172)"><g class="mk" data-k="${k}"><g class="gelap"><g class="kabut" style="animation-delay:-${k*.7}s">${rupa[k%4]}<path d="M-40 26q-14-22 2-34 0-34 38-36 38 2 38 36 16 12 2 34-10 10-20 0-10 10-20 0-10 10-20 0-10 10-20 0z" fill="#4b6875"/><path d="M-30 4q4-32 32-36-18 14-16 44z" fill="#6f8d98"/><path d="M-22 8q10-16 24-8 12 8 22-4M-14 20q12-8 24 0" stroke="#7f9ca6" stroke-width="4" fill="none" stroke-linecap="round"/></g></g><g class="awan"><path d="M-30 10q-14-2-10-15 4-10 14-8 6-16 24-13 14 2 16 14 16-2 17 11 0 11-12 11z" fill="#fff"/><path d="M-28 6q26 7 58 0 2 4-5 4h-50q-5 0-3-4z" fill="#dbe9ec"/></g></g></g>`;
const orang=(pi,H)=>`<g class="orang"><ellipse cx="104" cy="211" rx="26" ry="5" fill="#0003"/><g class="ka"><path d="M93 190h9v18h-12q0-5 3-6z" fill="#3b2c2a"/></g><g class="kb"><path d="M106 190h9v12q5 1 5 6h-14z" fill="#3b2c2a"/></g><g class="lonjak"><g class="napas">${pi?'<path d="M88 158h32q10 26 13 47-29 6-58 0 3-24 13-47z" fill="#0f7f86"/><path d="M88 158h9q-9 24-10 49-7-1-12-2 3-24 13-47z" fill="#0a5f66"/><path d="M76 199q28 7 56 0l1 6q-29 6-58 0z" fill="#e9c98a"/><path d="M106 105q23 0 24 27 1 14 7 27 3 13-6 21-24 9-52 0-7-8-1-22 5-12 5-27 1-26 23-26z" fill="#f3e3dc"/><path d="M106 105q-14 6-14 28 0 26-8 49-3-1-5-2-7-8-1-22 5-12 5-27 1-26 23-26z" fill="#d9bfb6"/><path d="M79 179q28 9 52 0l1-4q-26 8-54 0z" fill="#e0a39b"/><path d="M112 118q13 1 13 17 0 15-12 16-13-1-13-17 0-15 12-16z" fill="#f0bd8f"/><path d="M112 118q-12 1-12 16 0 8 4 13-1-20 8-29z" fill="#dda174"/>':'<path d="M86 194q-2-32 8-44h22q9 14 7 44z" fill="#fff6e6"/><path d="M86 194q-2-32 8-44h6q-7 20-5 44z" fill="#e2cfb4"/><path d="M85 180h38l1 17H84z" fill="#0f7f86"/><path d="M97 180v17M111 180v17M85 188h39" stroke="#0a5a60" stroke-width="2.500"/><circle cx="106" cy="134" r="19" fill="#f0bd8f"/><path d="M106 153q-16-2-19-17 8 10 19 17z" fill="#dda174"/><path d="M87 134q-1-14 6-17l-2 18z" fill="#2d1d17"/><path d="M87 126q-1-20 18-20 20 0 19 18-18-5-37 2z" fill="#173b46"/><path d="M87 126q-1-20 18-20-10 7-9 18z" fill="#0c2831"/>'}${H.s&&pi?`<path d="M78 180q28 10 55 0l1-7q-27 9-55 0z" fill="#ffb52e"/><circle cx="110" cy="158" r="4.5" fill="#ffb52e"/><circle cx="110" cy="158" r="2" fill="#d9482b"/>`:H.s?`<path d="M91 152l8-4 25 34-6 8z" fill="#ffb52e"/><path d="M91 152l8-4 4 5-9 5z" fill="#d98a12"/>`:""}<g class="lengan"><circle cx="146" cy="172" r="30" fill="${H.w||"#ffd977"}" opacity=".45"/><path d="M106 158q10 14 32 6l2 8q-26 10-40-4z" fill="${pi?'#0f7f86':'#fff6e6'}"/><circle cx="139" cy="167" r="5" fill="#f0bd8f"/><path d="M146 166v5" stroke="#7a4a16" stroke-width="3"/><path d="M137 176l9-7 9 7-2 20h-14z" fill="#a8671d"/><path d="M140 178h12l-1 14h-10z" fill="${H.w||"#fff0b0"}"/></g></g></g>${H.b?`<g transform="translate(8 -16)"><g class="kabut"><path d="M58 112q-2-14 12-14 12 1 11 12-2 9-13 9-6 0-10-7z" fill="#2f8fd0"/><path class="sayap" d="M66 108q-14-14-22-6 8 14 22 12z" fill="#1c6ea8"/><path d="M80 106l8 3-8 3z" fill="#ffb52e"/></g></g>`:""}</g>`;
const g=(x,s,h)=>`<g transform="translate(${x} 207) scale(${s})">${h}</g>`;
const HIAS={
pg:x=>g(x,1,'<path d="M-4 0v-34h8V0z" fill="#50382c"/><path d="M-26-26q-6-34 26-46 32 12 26 46-26 12-52 0z" fill="#1f7a5a"/><path d="M-26-26q-6-34 26-46-14 22-8 52-10-1-18-6z" fill="#155e45"/>')+[0,1,2,3].map(n=>`<circle class="kerlip" style="animation-delay:-${n*.6}s" cx="${x+30+n*31}" cy="${150-n%2*34}" r="3" fill="#fff0a0"/>`).join(''),
pgk:x=>g(x,1,'<path d="M-24 0l-8-34 12-20 12 18-2 36z" fill="#4fc3d9"/><path d="M-20-54l12 18-2 36h-7z" fill="#2c93ad"/><path d="M-8 0l2-58 14-26 13 30-5 54z" fill="#9be4e8"/><path d="M8-84l13 30-5 54H8z" fill="#55b9cc"/><path d="M16 0l8-28 11 10-4 18z" fill="#e58ac0"/>')+g(x+88,.6,'<path d="M-8 0l2-58 14-26 13 30-5 54z" fill="#f2a5cf"/><path d="M8-84l13 30-5 54H8z" fill="#c4649c"/>'),
bs:x=>g(x,1,'<path d="M-44 0v-86q0-40 44-40t44 40V0H22v-78q0-20-22-20t-22 20V0z" fill="#d79a5b"/><path d="M-44 0v-86q0-40 44-40-28 10-30 40V0z" fill="#b57a42"/><path d="M-50-4h34v6h-34zM16-4h34v6H16zM-10-122h20l-4 18H-6z" fill="#8a5a2f"/>'),
isi:x=>g(x,1,'<path d="M-12 0v-96h24V0z" fill="#d8d6bd"/><path d="M-12 0v-96h8V0z" fill="#aeac91"/><path d="M-20-96h40v-12h-40zM-18 0h36v-9h-36z" fill="#c4c2a6"/>')+g(x+76,1,'<path d="M-24 0v-46q0-20 24-20t24 20V0z" fill="#b9bba4"/><path d="M-14-44h28M-14-33h22M-14-22h26" stroke="#6d705a" stroke-width="4"/><path d="M-24 0v-46q0-14 10-18-4 8-4 18V0z" fill="#8f917a"/>'),
jodoh:x=>g(x,1,'<path d="M-40 2q-8-60 10-104 28-14 46 6 22 50 14 98z" fill="#b8633d"/><path d="M-40 2q-8-60 10-104 10-6 18-6-18 50-10 110z" fill="#91472a"/><path d="M-30-60q30 8 52-4M-34-30q34 8 62-2" stroke="#dc926a" stroke-width="5" fill="none"/>')+[0,1,2].map(n=>`<path class="angin" style="animation-delay:-${n*1.1}s" d="M${x+20} ${70+n*32}q30-14 60 0t44-6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`).join(''),
urut:x=>`<path d="M${x-50} 206h160l24 40h-210z" fill="#3fa9bd"/><path d="M${x-30} 219q16-8 32 0t32 0 32 0M${x-34} 232q16-8 32 0t32 0 32 0" stroke="#9fe0e6" stroke-width="3" fill="none"/><ellipse cx="${x-8}" cy="212" rx="21" ry="7" fill="#efe0c4"/><ellipse cx="${x+42}" cy="212" rx="21" ry="7" fill="#efe0c4"/>`+g(x-66,1,'<path d="M-6 0q-6-40-12-52M0 0v-62M6 0q4-34 14-48" stroke="#2f7d4f" stroke-width="4" fill="none"/><path d="M-4-62h8v-20h-8zM-23-50h8v-17h-8z" fill="#7a4a24"/>'),
rakit:x=>`<path d="M${x-60} 222q14-7 28 0t28 0 28 0 28 0 28 0" stroke="#a6e4ea" stroke-width="3" fill="none"/>`+g(x+10,1,'<path d="M-46 4v-40h7V4zM-4 4v-40h7V4zM39 4v-40h7V4z" fill="#5b3a22"/><path d="M-54-42H54v8H-54z" fill="#8a5a2f"/><path d="M-44-42v-34h88v34z" fill="#c98a4e"/><path d="M-44-42v-34h20v34z" fill="#a86c36"/><path d="M-58-74L-30-112h60l28 38z" fill="#7c3a28"/><path d="M-58-74L-30-112h16l-22 38z" fill="#5f2a1d"/><path d="M-6-42v-24h18v24z" fill="#5b3a22"/><path d="M22-68h13v14H22z" fill="#ffdf8a"/>'),
kurma:x=>g(x,1,'<path d="M-5 0q-6-44 5-82l9 2Q-1-40 6 0z" fill="#7a4f2a"/><path d="M4-82q-34-18-50 10 26-10 50-10zM4-82q-26-34-44-20 26 2 44 20zM4-82q30-34 48-16-28 0-48 16zM4-82q36-14 50 14-24-14-50-14zM4-82q0-30 14-38-2 20-14 38z" fill="#2f8a57"/><circle cx="-2" cy="-74" r="5" fill="#a8431f"/><circle cx="8" cy="-73" r="5" fill="#c4582f"/>')+g(x+78,.66,'<path d="M-5 0q-6-44 5-82l9 2Q-1-40 6 0z" fill="#6b4423"/><path d="M4-82q-34-18-50 10 26-10 50-10zM4-82q-26-34-44-20 26 2 44 20zM4-82q30-34 48-16-28 0-48 16zM4-82q36-14 50 14-24-14-50-14z" fill="#237048"/>'),
hutan:(x,k)=>g(x-34,1,'<path d="M-6 0v-40H6V0z" fill="#4a3324"/><path d="M-34-30L0-104l34 74z" fill="#1c6b4c"/><path d="M-34-30L0-104v74z" fill="#145239"/>')+g(x+92,.72,'<path d="M-6 0v-40H6V0z" fill="#4a3324"/><path d="M-34-30L0-104l34 74z" fill="#1c6b4c"/><path d="M-34-30L0-104v74z" fill="#145239"/>')+`<g class="ln-peti" data-p="${k}" transform="translate(${x+34} 206)"><g class="sinar"><circle cy="-30" r="30" fill="#ffe9a8" opacity=".75"/></g><path d="M-24-26h48V0h-48z" fill="#a8562a"/><path d="M-24-26h48v7h-48z" fill="#7c3a18"/><path d="M-15-26h6V0h-6zM9-26h6V0H9z" fill="#ffb52e"/><g class="ttp"><path d="M-26-27q2-19 26-19t26 19z" fill="#c26a35"/><path d="M-15-43h6v16h-6zM9-43h6v16H9z" fill="#ffb52e"/><path d="M-5-32H5v11H-5z" fill="#ffd977"/></g></g>`
};
const LATAR={
pg:'<path d="M-20 200L70 96l60 66 60-88 90 100 60-60 100 96v40H-20z" fill="#4f8f98"/><path d="M70 96l60 66-38-14zM190 74l90 100-58-36z" fill="#3c7680"/><path d="M-20 190q90-50 200-10t260-24v80H-20z" fill="#2f7f72"/>',
pgk:'<path d="M0 0h400v240H0z" fill="#26345c"/><path d="M0 240V70Q60 30 110 60t120-14 170 30v164z" fill="#34467a"/><path d="M0 0h400v26l-24 44-18-40-30 14-16 50-22-54-44 8-20 38-22-42-46-6-14 62-24-58-40 10-16 42-20-44-44 8z" fill="#18233f"/><path d="M60 206l10-46 12 46zM300 206l14-62 14 62z" fill="#56b6d0"/><path d="M328 206l8-36 9 36z" fill="#d676ae"/>',
bs:'<path d="M0 206q70-60 150-30t140-20 130 20v40H0z" fill="#e8ae74"/><path d="M0 206q110-34 210-8t190-20v40H0z" fill="#d29355"/><path d="M40 170l34-58 34 58zM84 172l24-40 24 40z" fill="#c98750"/>',
isi:'<path d="M20 206v-90h34V88h26v28h30v-44h40v134zM250 206v-74h30v-30h44v24h40v80z" fill="#93a28c"/><path d="M130 72q0-26-20-26t-20 26z" fill="#93a28c"/><path d="M0 206q200-30 400 0z" fill="#8b9276"/><path d="M34 132h10v18H34zM122 92h12v22h-12zM292 122h12v18h-12z" fill="#ffe08a"/>',
jodoh:'<path d="M0 206V60h74l14 36-8 40 20 70zM400 206V44h-84l-20 46 12 44-24 72z" fill="#c9764c"/><path d="M0 206V60h30l12 60-10 86zM400 206V44h-34l-10 70 14 92z" fill="#a8593a"/><path d="M90 206q110-50 200 0z" fill="#e09a6e"/>',
urut:'<path d="M0 206v-40q60-46 120-14t120-20 160 16v58z" fill="#3f9478"/><path d="M170 206q-10-60 20-92l22 0q-16 40 8 92z" fill="#a7e3e8"/><path d="M0 206q200-24 400 0z" fill="#58a874"/>',
fajar:'<path d="M0 206v-46q100-50 210-12t190-22v80z" fill="#4c9c86"/><path d="M0 206q200-40 400-6v6z" fill="#74bb80"/>',
rakit:'<path d="M0 206v-54q60-40 130-14t130-18 140 18v68z" fill="#5a9f8d"/><path d="M0 206v-26h400v26z" fill="#4fb0bf"/><path d="M20 190h70M150 194h90M290 188h80" stroke="#b7ecef" stroke-width="3" stroke-linecap="round"/><path d="M52 180v-20h26v20zM46 160l19-14 19 14zM318 180v-18h22v18zM312 162l17-13 17 13z" fill="#8a5a3a"/>',
kurma:'<path d="M0 206q90-58 200-22t200-26v48z" fill="#eec684"/><path d="M0 206q140-30 260-10t140-14v24z" fill="#dfae62"/><path d="M60 180q-3-22 3-40l4 1q-6 20-2 39zM63 141q-18-8-24 6 12-5 24-6zM63 141q15-14 24-4-14-1-24 4zM63 141q16-2 20 12-9-10-20-12z" fill="#7d8a4c"/>',
hutan:'<path d="M0 206V120l26-46 26 46 22-60 30 66 24-42 26 46 30-70 30 66 26-44 28 50 26-66 30 60 24-40 28 50 24-36v106z" fill="#2c6b57"/><path d="M0 206v-50l24-34 26 38 28-46 30 48 26-36 30 40 32-50 28 48 28-36 30 40 26-46 30 44 26-34 36 44v30z" fill="#1f5846"/>'
};
const menara=x=>g(x,1,'<circle cy="-150" r="58" fill="#ffe9a8" opacity=".55"/><path d="M-26 0l8-118h36L26 0z" fill="#fff6e4"/><path d="M-26 0l8-118h10L-10 0z" fill="#e0cba8"/><path d="M-24-34h48l1 16h-50zM-21-78h42l2 16h-46z" fill="#0f7f86"/><path d="M-24-118h48v-9h-48z" fill="#8a4a2a"/><path d="M-15-127h30v-28h-30z" fill="#ffdf7e"/><path d="M-22-155q2-24 22-30 20 6 22 30z" fill="#d9482b"/><path d="M-8 0v-20q8-12 16 0V0z" fill="#5b2814"/>');

  // ── Bantuan ──
  const putri = () => { const r = typeof RUANG_SANTRI !== "undefined" ? RUANG_SANTRI.id : "Pa"; if (r === "Pi") return true; if (r === "Pa") return false; return ingat("lentera-tokoh") === "Pi"; };
  function ingat(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  const kunciSesi = () => "lentera:" + ((S.sesi && S.sesi.id) || "") + ":" + ((S.murid && S.murid.id) || "");
  const adaGame = () => !!(S.coba || S.gaya);               // sesi memakai Penjaga Lentera
  const polos = () => ingat("lentera-polos") === "1";        // santri memilih tampilan biasa
  const aktif = () => adaGame() && !polos();
  const total = () => S.soal.length;
  const jumlah = () => S.soal.filter(sudahDijawab).length;
  function wilayah(k) {
    const s = S.soal[k]; if (!s) return "fajar";
    if (s.bs) return "bs";
    if (s.jenis === "pg") return ["pg", "rakit", "kurma"][Math.floor(k / 8) % 3]; // PG panjang: pemandangan berganti tiap 8 soal
    return { pgk: "pgk", isian: "isi", jodoh: "jodoh", urut: "urut", uraian: "hutan" }[s.jenis] || "pg";
  }
  // banyaknya isian pada satu jawaban, untuk tahu kapan cahaya dilempar
  function isiJawab(s) {
    const j = (S.jawab[s.jenis] || {})[s.no];
    if (s.jenis === "pg") return j === undefined ? "" : "1:" + j;
    if (s.jenis === "uraian" || s.jenis === "isian") return sudahDijawab(s) ? "1:" : "";
    const n = (Array.isArray(j) ? j : []).filter((x) => x !== null && x !== undefined).length;
    return n ? n + ":" : "";
  }

  // ── Dunia ──
  const PASIR = Array.from({ length: 34 }, (_, k) => `<circle cx="${(k * k * 47 + k * 83) % 397}" cy="${(k % 2 ? 84 : 4) + ((k * k * 29 + k * 17) % 74)}" r="${k % 3 ? 1.1 : 1.8}" fill="#e8f6f4"/>`).join("");
  function kerangka() {
    const el = document.createElement("div");
    el.className = "ln-adegan"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<svg preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="lnSiang" x2="0" y2="1"><stop stop-color="#7fd0dc"/><stop offset=".6" stop-color="#ffe1b0"/><stop offset="1" stop-color="#ffb489"/></linearGradient><linearGradient id="lnMalam" x2="0" y2="1"><stop stop-color="#062530"/><stop offset="1" stop-color="#14596a"/></linearGradient></defs>
      <g class="ln-jauh"><rect y="-90" width="400" height="330" fill="url(#lnSiang)"/><g class="ln-surya"><circle cx="250" cy="116" r="38" fill="#fff2c4" opacity=".5"/><circle cx="250" cy="116" r="22" fill="#fff7dc"/></g><g class="ln-malam"><rect x="-2" y="-92" width="404" height="334" fill="url(#lnMalam)"/>${PASIR}</g>${Object.keys(LATAR).map((w) => `<g class="wl" data-w="${w}">${LATAR[w]}</g>`).join("")}</g>
      <g class="ln-dunia"></g><rect class="ln-redup" x="-600" y="-100" width="1700" height="350" fill="#052a36"/><g class="ln-tempat"></g><g class="ln-efek"></g></svg>
      <div class="ln-atas"><button type="button" class="ln-peti-btn" hidden onclick="lenteraPeti()">🎁 Buka peti</button><button type="button" class="ln-polos-btn" onclick="lenteraPolos(true)">Tampilan biasa</button></div>`;
    if (window.tandaGame) tandaGame(el);
    return el;
  }
  const q = (sel) => L.el.querySelector(sel);
  function ruas(k) {
    const w = wilayah(k), N = total(), x0 = k ? k * LB : -900, lebar = k >= N ? 1300 : LB + (k ? 2 : 902);
    return `<g data-seg="${k}"><path d="M${x0} 204h${lebar}v60H${x0}z" fill="${TANAH[w][1]}"/><path d="M${x0} 203h${lebar}v8H${x0}z" fill="${TANAH[w][0]}"/>${k < N ? (k === N - 1 ? `<g transform="translate(${215 + k * LB} 207) scale(.64) translate(${-(215 + k * LB)} -207)">${menara(215 + k * LB)}</g>` : HIAS[w](195 + k * LB, k)) + lampu(k) + kabut(k) : ""}</g>`;
  }
  // hanya tiang di sekitar santri yang digambar, supaya ujian 50 soal pun tetap ringan
  function gambarRuas(dari, ke) {
    const N = total(), perlu = new Set();
    [dari, ke].forEach((p) => { for (let k = p - 2; k <= p + 2; k++) if (k >= 0 && k <= N) perlu.add(k); });
    const d = q(".ln-dunia");
    L.seg.forEach((k) => { if (!perlu.has(k)) { d.querySelector(`[data-seg="${k}"]`)?.remove(); L.seg.delete(k); } });
    perlu.forEach((k) => { if (!L.seg.has(k)) { d.insertAdjacentHTML("beforeend", ruas(k)); L.seg.add(k); } });
  }
  function nyalakan() {
    const n = total() ? jumlah() / total() : 0;
    q(".ln-malam").style.opacity = 1 - n; q(".ln-redup").style.opacity = 0.34 * (1 - n);
    q(".ln-surya").style.transform = `translateY(${(1 - n) * 90}px)`;
    L.seg.forEach((k) => {
      const s = S.soal[k]; if (!s) return;
      const isi = sudahDijawab(s), ragu = S.ragu.has(kunciRagu(s));
      const a = q(`[data-l="${k}"]`), b = q(`[data-k="${k}"]`), p = q(`[data-p="${k}"]`);
      if (a) { a.classList.toggle("on", isi || ragu); a.classList.toggle("ragu", ragu); }
      if (b) b.classList.toggle("terang", isi);
      if (p) p.classList.toggle("buka", isi);
    });
    const btn = q(".ln-peti-btn"); if (btn) btn.hidden = !petiSiap();
  }
  function tempat() {
    const H = L.hadiah;
    q(".ln-tempat").innerHTML = orang(putri(), H) + (H.k ? `<g class="ln-kunang">${[[70, 150], [84, 118], [128, 108], [150, 134]].map(([x, y], n) => `<circle class="kerlip" style="animation-delay:-${n * 0.5}s" cx="${x}" cy="${y}" r="3" fill="#d8ff8a"/>`).join("")}</g>` : "");
  }
  function kamera() {
    if (!L.el || !L.el.isConnected) return;
    const r = L.el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const w = Math.max(372, 146 * (r.width / r.height)), h = w * r.height / r.width, x = 225 - w / 2; // tokoh & tiang selalu utuh
    q("svg").setAttribute("viewBox", `${x.toFixed(1)} ${(234 - h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
    q(".ln-jauh").setAttribute("transform", `translate(${x.toFixed(1)} 0) scale(${(w / 400).toFixed(3)} 1)`);
  }
  function papan(w) {
    if (w === L.wil) return; L.wil = w;
    L.el.querySelector(".ln-papan")?.remove();
    const p = document.createElement("div"); p.className = "ln-papan"; p.textContent = WIL[w];
    p.addEventListener("animationend", () => p.remove()); L.el.append(p);
  }

  // ── Gerak ──
  const org = () => q(".orang");
  function hentikan() { clearTimeout(L.tL); clearTimeout(L.tK); if (!L.el) return; q(".ln-efek").innerHTML = ""; org()?.classList.remove("angkat", "girang"); }
  function lempar() {
    hentikan(); org().classList.add("angkat");
    q(".ln-efek").innerHTML = `<g class="bola"><circle r="16" fill="${L.hadiah.w || "#ffd977"}" opacity=".5"/><circle r="8" fill="#fff6d5"/></g>`;
    L.tL = setTimeout(() => {
      nyalakan(); const o = org(); if (!o) return; o.classList.remove("angkat"); o.classList.add("girang");
      q(".ln-efek").innerHTML = `<g class="kilau" transform="translate(345 112)">${Array.from({ length: 10 }, (_, n) => `<circle r="${n % 2 ? 5 : 3.5}" fill="${n % 2 ? "#fff3b8" : "#ffb52e"}" style="--x:${(Math.cos(n * 0.63) * 62).toFixed()}px;--y:${(Math.sin(n * 0.63) * 50).toFixed()}px"/>`).join("")}</g>`;
      L.tK = setTimeout(hentikan, 800);
    }, 650);
  }
  function geserDunia(langsung) {
    const d = q(".ln-dunia"); if (langsung) d.style.transition = "none";
    d.style.transform = `translateX(${-S.idx * LB}px)`;
    if (langsung) { void d.getBoundingClientRect(); d.style.transition = ""; }
  }
  function jalan(mundur) {
    clearTimeout(L.tJ); org().classList.add("jalan"); q(".ln-tempat").classList.toggle("balik", !!mundur);
    L.tJ = setTimeout(() => { if (!L.el) return; org()?.classList.remove("jalan"); q(".ln-tempat").classList.remove("balik"); gambarRuas(L.i, L.i); }, 1150);
  }

  // ── Dipanggil berubah(): jawaban soal ini berubah ──
  window.lenteraUbah = function () {
    if (!aktif() || !S.soal[S.idx]) return;
    const s = S.soal[S.idx], kini = isiJawab(s), dulu = L.tanda[kunciRagu(s)] || "";
    if (kini === dulu) return;
    L.tanda[kunciRagu(s)] = kini;
    if (kini && (s.jenis === "pg" || (parseInt(kini, 10) || 0) > (parseInt(dulu, 10) || 0))) L.lempar = true;
    clearTimeout(L.tU); L.tU = setTimeout(() => { // sesudah layar digambar ulang (atau saat mengetik, tanpa gambar ulang)
      if (!L.el || !L.el.isConnected) return;
      const l = L.lempar; L.lempar = false; if (l) lempar(); else { hentikan(); nyalakan(); }
    }, 0);
  };

  // ── Dipanggil di akhir tampilSoal() ──
  window.lenteraPasang = function () {
    const kartu = document.querySelector(".kartu-soal"), s = S.soal[S.idx]; if (!kartu || !s) return;
    if (!adaGame()) return;
    if (polos()) { kartu.insertAdjacentHTML("beforeend", `<button type="button" class="ln-kembali" onclick="lenteraPolos(false)">🏮 Main Penjaga Lentera</button>`); return; }
    try { pasang(kartu, s); } catch (e) { console.error("Penjaga Lentera:", e); L.el && L.el.remove(); L.el = null; kartu.classList.remove("ln"); kartu.querySelectorAll(".ln-jembatan,.ln-soket").forEach((x) => x.remove()); }
  };
  function pasang(kartu, s) {
    const sesi = kunciSesi(), baru = !L.el || L.sesi !== sesi || L.n !== total();
    if (baru) {
      clearTimeout(L.tJ); clearTimeout(L.tL); clearTimeout(L.tK);
      Object.assign(L, { el: kerangka(), sesi, n: total(), i: S.idx, seg: new Set(), tanda: {}, tinggi: {}, wil: "", pegang: null, lempar: false });
      try { L.hadiah = JSON.parse(ingat(sesi)) || { ambil: [] }; } catch (e) { L.hadiah = { ambil: [] }; }
      if (S.coba) L.hadiah = { ambil: [] };
      S.soal.forEach((x) => { L.tanda[kunciRagu(x)] = isiJawab(x); });
      tempat();
    }
    document.querySelector(".bilah").after(L.el);
    kartu.classList.add("ln");
    if (L.i !== S.idx) L.pegang = null;
    hias(kartu, s); ukur(baru || L.i !== S.idx); kamera();
    const dari = L.i, w = wilayah(S.idx);
    L.el.querySelectorAll(".wl").forEach((e) => e.classList.toggle("on", e.dataset.w === w));
    const p = q(".ln-papan"); if (p && w === L.wil && dari === S.idx) p.remove(); // jangan mengulang papan nama tiap ketukan
    if (baru) { gambarRuas(S.idx, S.idx); geserDunia(true); nyalakan(); papan(w); }
    else if (dari !== S.idx) {
      hentikan(); clearTimeout(L.tU); L.lempar = false; q(".ln-tempat").classList.remove("balik"); org().classList.remove("jalan");
      const jauh = Math.abs(S.idx - dari) > 2; L.i = S.idx;
      if (jauh) { gambarRuas(S.idx, S.idx); geserDunia(true); nyalakan(); }
      else { gambarRuas(dari, S.idx); nyalakan(); void L.el.offsetWidth; geserDunia(); jalan(S.idx < dari); }
      papan(w);
    } else if (!L.lempar) { void L.el.offsetWidth; nyalakan(); }
    L.i = S.idx;
  }

  // Bentuk jawaban: batu cahaya, kristal, jembatan, batu sungai (lewat CSS + sedikit tambahan)
  function hias(kartu, s) {
    const teks = (x) => String(x == null ? "" : x).replace(/\*\*/g, "");
    if ((s.jenis === "pg" || s.jenis === "pgk") && !s.bs) {
      const terpanjang = Math.max(0, ...(s.o || []).map((o) => teks(o).length)), gambar = (s.og || []).some(Boolean) || /\[gambar:/.test((s.o || []).join(" "));
      kartu.classList.add(terpanjang <= 26 && !gambar ? "ln-pendek" : "ln-panjang");
      kartu.querySelectorAll(".opsi").forEach((b, x) => b.style.setProperty("--w", WARNA_BATU[x % 10]));
    }
    if (s.jenis === "pgk" && !s.bs) {
      const pilih = S.jawab.pgk[s.no] || [], H = soalArab(s) ? HURUF_AR : HURUF;
      const isi = s.urutanOpsi.map((asli, x) => (pilih.includes(asli) ? `<b style="--w:${WARNA_BATU[x % 10]}">${H[x]}</b>` : "")).join("");
      kartu.querySelector(".petunjuk")?.insertAdjacentHTML("afterend", `<div class="ln-soket">${isi || "Lentera masih kosong"}</div>`);
    }
    if (s.jenis === "urut") kartu.querySelectorAll(".urut-pilih .urut-chip").forEach((b, x) => b.style.setProperty("--w", WARNA_BATU[x % 10]));
    if (s.jenis === "jodoh") jembatan(kartu, s);
  }
  function jembatan(kartu, s) {
    const jw = S.jawab.jodoh[s.no] || [], kosong = (x) => jw[x] === null || jw[x] === undefined;
    if (L.pegang === null || !s.o[L.pegang]) L.pegang = s.urutanOpsi.find(kosong) ?? null;
    const el = document.createElement("div"); el.className = "ln-jembatan";
    el.innerHTML = `<svg aria-hidden="true"></svg><div>${s.urutanOpsi.map((a) => `<button type="button" dir="auto" data-ki="${a}" class="${L.pegang === a ? "pegang" : ""} ${kosong(a) ? "" : "isi"}">${fmt(s.o[a])}</button>`).join("")}</div><div>${(s.p || []).map((p, x) => `<button type="button" dir="auto" data-ka="${x}" class="${jw.includes(x) ? "isi" : ""}">${fmt(p)}</button>`).join("")}</div>`;
    const pt = kartu.querySelector(".petunjuk"); pt.innerHTML = "🔗 Ketuk satu kotak kiri, lalu pasangannya di kanan. Ketuk pasangan yang sama lagi untuk melepas."; pt.after(el);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.ki !== undefined) { L.pegang = +b.dataset.ki; el.querySelectorAll("[data-ki]").forEach((x) => x.classList.toggle("pegang", x === b)); return; }
      if (L.pegang === null) return;
      const ki = L.pegang, ka = +b.dataset.ka, lepas = jw[ki] === ka;
      L.pegang = lepas ? ki : null;           // sesudah dipasang, kotak kiri berikutnya yang kosong terpilih sendiri
      pilihJodoh(ki, ka);
    });
    garis();
  }
  function garis() {
    const b = document.querySelector(".ln-jembatan"), s = S.soal[S.idx]; if (!b || !s || s.jenis !== "jodoh") return;
    const R = b.getBoundingClientRect(), jw = S.jawab.jodoh[s.no] || [];
    b.querySelector("svg").innerHTML = jw.map((ka, ki) => {
      const A = ka == null ? null : b.querySelector(`[data-ki="${ki}"]`), B = ka == null ? null : b.querySelector(`[data-ka="${ka}"]`); if (!A || !B) return "";
      const a = A.getBoundingClientRect(), c = B.getBoundingClientRect(), x = a.right - R.left, y = a.top + a.height / 2 - R.top, X = c.left - R.left, Y = c.top + c.height / 2 - R.top;
      return `<path d="M${x} ${y}C${x + 24} ${y} ${X - 24} ${Y} ${X} ${Y}"/>`;
    }).join("");
  }

  // Tinggi adegan menyesuaikan: soal panjang → adegan mengecil supaya soal tetap terbaca
  function ukur(ulang) {
    const k = S.idx + ":" + innerWidth + "x" + innerHeight, set = (t) => { L.el.style.height = t + "px"; };
    if (!ulang && L.tinggi[k]) { set(L.tinggi[k]); return; }
    if (L.tinggi[k]) { set(L.tinggi[k]); return; }
    const w = document.querySelector(".wadah"), penuh = document.body.classList.contains("mode-penuh");
    // layar penuh (HP): soal pendek → adegan besar; soal panjang → adegan kecil
    let t = penuh ? 250 : innerWidth > 820 ? 210 : 160; set(t);
    if (penuh) for (const c of [205, 160, 122, 88]) { if (w.scrollHeight <= w.clientHeight + 2) break; t = c; set(t); }
    if (innerHeight < 420) { t = 0; set(0); }
    L.tinggi[k] = t;
  }
  addEventListener("resize", () => { clearTimeout(L.tS); L.tS = setTimeout(() => { if (L.el && L.el.isConnected && document.querySelector(".kartu-soal.ln")) { ukur(true); kamera(); garis(); } }, 120); });

  // ── Saklar tampilan biasa (diingat di HP) ──
  window.lenteraPolos = function (v) { ingat("lentera-polos", v ? "1" : "0"); if (L.el) { hentikan(); clearTimeout(L.tJ); L.el.remove(); L.el = null; } if (document.querySelector(".kartu-soal")) tampilSoal(); };

  // ── Peti hadiah: tiap 5 soal terjawab, satu hiasan. Tidak memengaruhi nilai, tidak menghalangi soal ──
  const HADIAH = {
    biru: ["Lentera biru", { w: "#8fe3ff" }, "#8fe3ff"], emas: ["Hiasan emas", { s: 1 }, "#ffb52e"], burung: ["Teman burung", { b: 1 }, "#2f8fd0"],
    kunang: ["Kunang-kunang", { k: 1 }, "#b9ea5c"], hijau: ["Lentera zamrud", { w: "#9df2bd" }, "#5fd693"], ungu: ["Lentera senja", { w: "#e6b8ff" }, "#c58be8"],
  };
  const sisaHadiah = () => Object.keys(HADIAH).filter((k) => !L.hadiah.ambil.includes(k));
  const petiSiap = () => sisaHadiah().length > 0 && Math.floor(jumlah() / 5) > L.hadiah.ambil.length;
  const gambarHadiah = (k) => /biru|hijau|ungu/.test(k) ? `<svg viewBox="0 0 60 60"><circle cx="30" cy="34" r="25" fill="${HADIAH[k][2]}" opacity=".45"/><path d="M14 24l16-14 16 14-4 30H18z" fill="#a8671d"/><path d="M20 27h20l-2 22H22z" fill="${HADIAH[k][2]}"/></svg>`
    : k === "emas" ? `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="21" fill="#ffb52e"/><circle cx="30" cy="30" r="14" fill="#ffe08a"/><path d="M30 19l3.4 7.6 8.2.8-6.200 5.500 1.800 8.100-7.200-4.200-7.200 4.200 1.800-8.100-6.200-5.500 8.200-.8z" fill="#d98a12"/></svg>`
    : k === "burung" ? `<svg viewBox="38 90 56 36"><path d="M58 112q-2-14 12-14 12 1 11 12-2 9-13 9-6 0-10-7z" fill="#2f8fd0"/><path d="M62 108q-12-12-18-4 6 12 18 10z" fill="#1c6ea8"/><path d="M80 106l8 3-8 3z" fill="#ffb52e"/></svg>`
    : `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="#14596a"/><g fill="#d8ff8a"><circle cx="20" cy="22" r="4"/><circle cx="38" cy="18" r="3"/><circle cx="41" cy="36" r="4.500"/><circle cx="24" cy="41" r="3"/></g></svg>`;
  window.lenteraPeti = function () {
    if (!petiSiap()) return;
    dialog(`<div class="ln-dialog"><h3>🎁 Peti hadiah</h3><p>${(L.hadiah.ambil.length + 1) * 5} soal sudah terjawab. Pilih satu hiasan; hadiah tidak memengaruhi nilai.</p>
      <div class="ln-hadiah">${sisaHadiah().slice(0, 3).map((k) => `<button type="button" onclick="lenteraAmbil('${k}')">${gambarHadiah(k)}<b>${HADIAH[k][0]}</b></button>`).join("")}</div></div>
      <div class="navi"><button class="tombol garis" onclick="tutupDialog()">Nanti saja</button></div>`);
  };
  window.lenteraAmbil = function (k) {
    if (!HADIAH[k] || !petiSiap() || L.hadiah.ambil.includes(k)) return;
    Object.assign(L.hadiah, HADIAH[k][1]); L.hadiah.ambil.push(k);
    if (!S.coba) ingat(L.sesi, JSON.stringify(L.hadiah));
    tutupDialog(); if (L.el) { hentikan(); tempat(); nyalakan(); }
  };

  // ── Layar petunjuk ──
  window.lenteraIntro = function () {
    if (!adaGame()) return "";
    const p = polos(), campur = typeof RUANG_SANTRI !== "undefined" && !/^P[ai]$/.test(RUANG_SANTRI.id);
    return `<div class="ln-intro" id="ln-intro"><svg viewBox="0 88 400 146" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect y="60" width="400" height="180" fill="#0c3d4b"/>${PASIR}<g opacity=".55">${LATAR.pg}</g><path d="M0 203h400v40H0z" fill="${TANAH.pg[1]}"/><path d="M0 203h400v8H0z" fill="${TANAH.pg[0]}"/>${HIAS.pg(215, 0)}${lampu(0).replace('class="lampu"', 'class="lampu on"')}${orang(putri(), {})}</svg>
      <div><b>Penjaga Lentera</b><p>Tiap soal yang kamu jawab menyalakan satu tiang sampai langit fajar. Jawaban masih bisa diganti sebelum dikirim, dan game tidak memengaruhi nilai.</p>
      ${campur && !p ? `<div class="ln-pilih"><button type="button" class="${putri() ? "" : "on"}" onclick="lenteraTokoh('Pa')">Santri</button><button type="button" class="${putri() ? "on" : ""}" onclick="lenteraTokoh('Pi')">Santriwati</button></div>` : ""}
      <div class="ln-pilih"><button type="button" class="${p ? "" : "on"}" onclick="lenteraAtur(false)">🏮 Pakai game</button><button type="button" class="${p ? "on" : ""}" onclick="lenteraAtur(true)">📄 Tampilan biasa</button></div></div></div>`;
  };
  const segarIntro = () => { const e = document.getElementById("ln-intro"); if (e) e.outerHTML = window.lenteraIntro(); };
  window.lenteraAtur = function (v) { ingat("lentera-polos", v ? "1" : "0"); segarIntro(); };
  window.lenteraTokoh = function (r) { ingat("lentera-tokoh", r); L.el = null; segarIntro(); };

  // ── Layar hasil: lentera dilepas ke langit; peta emas hanya bila guru membuka rincian ──
  window.lenteraHasil = function (r, rinci) {
    if (!aktif()) return "";
    const boleh = !!(rinci && rinci.boleh && (rinci.soal || []).length), WR = { benar: "#ffb52e", sebagian: "#ffe3a1", salah: "#6f8d98", kosong: "#2c4f5b" };
    const n = boleh ? rinci.soal.filter((x) => x.status === "benar").length : 0;
    return `<div class="ln-hasil"><svg viewBox="0 40 400 194" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="lnFajar" x2="0" y2="1"><stop stop-color="#1d6f86"/><stop offset=".55" stop-color="#ffc98f"/><stop offset="1" stop-color="#ff9d6b"/></linearGradient></defs><rect width="400" height="240" fill="url(#lnFajar)"/>${LATAR.fajar}<path d="M0 203h400v40H0z" fill="${TANAH.fajar[1]}"/><path d="M0 203h400v8H0z" fill="${TANAH.fajar[0]}"/><g transform="translate(300 207) scale(.8) translate(-300 -207)">${menara(300)}</g>${orang(putri(), L.hadiah)}${Array.from({ length: 9 }, (_, k) => `<g class="naik" style="--x:${20 + k * 43}px;--d:${((k * 7) % 9) * 0.3}s"><circle r="17" cy="-9" fill="#ffd977" opacity=".4"/><path d="M-9-18h18l-3 18H-6z" fill="${k % 3 ? "#ff9a4d" : "#ffd977"}"/><path d="M-6 0H6v3H-6z" fill="#a8562a"/></g>`).join("")}</svg>
      ${boleh ? `<div class="ln-peta"><b>${n} dari ${rinci.soal.length} lentera bersinar emas</b><div>${rinci.soal.map((x) => `<i style="background:${WR[x.status] || "#6f8d98"}" title="${esc(LABEL[x.jenis] || "")} ${esc(x.no)}: ${esc(x.status)}"></i>`).join("")}</div></div>` : `<div class="ln-peta"><b>Semua lentera sudah dilepas ke langit fajar</b></div>`}</div>`;
  };
  // Lencana Jujur: ujian yang baru saja dikirim tanpa sekali pun keluar dari halaman
  window.lenteraLencana = function () {
    if (!(S.terkirim && S.sesi && (S.sesi.mode === "ujian" || S.coba)) || S.pindahTab) return "";
    return `<div class="ln-lencana"><span>🏅</span><div><b>Lencana Jujur</b><small>Tidak sekali pun keluar dari halaman ujian. Barakallahu fiik!</small></div></div>`;
  };

  // ── Pengaturan sesi: nilai lama apa pun (game yang sudah dihapus) → Penjaga Lentera ──
  window.lenteraGaya = async function (sesiId) {
    try {
      const { data } = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "ujian:tampilan").maybeSingle();
      const g = data && data.nilai && data.nilai[sesiId];
      return g === "pinalti" ? "pinalti" : g && g !== "biasa" ? "lentera" : null;
    } catch (e) { return null; }
  };
})();
