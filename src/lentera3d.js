// ============================================================
//  PENJAGA LENTERA 3D — mesin game soal (dibuka lewat lentera3d.html)
//  Dipakai latihan OBA (src/oba-lentera.js): halaman induk mengirim soal lewat window.LENTERA_DATA.
//  Dibuka sendiri = contoh semua jenis soal, tidak menyimpan apa pun.
//  Tokoh tanpa wajah; santriwati berkhimar panjang dan bergamis. Bentuk & suara dibuat kode, tanpa berkas gambar.
// ============================================================
{
const $ = (i) => document.getElementById(i), T = window.THREE;
if (!T) $("m-p").textContent = "Mesin 3D gagal dimuat. Periksa internet, lalu buka lagi.";
const HURUF = "ABCDEF".split(""), WARNA = ["#d9483b", "#2f7fc4", "#2b9a68", "#8a4fc0", "#d98a1f", "#c2457f"];
const JENIS = { pg: "Pilihan ganda", bs: "Benar atau salah", pgk: "Pilihan ganda kompleks", isian: "Isian singkat", jodoh: "Menjodohkan", urut: "Mengurutkan", uraian: "Uraian" };
/* Contoh soal. Di ujian sungguhan kunci tidak ikut dikirim ke HP santri. */
const CONTOH = [
  { j: "pg", w: "Dermaga", topik: "Mufradat", t: "مَا مَعْنَى «مَكْتَبَةٌ»؟", ar: 1, o: ["Sekolah", "Perpustakaan", "Kantor", "Pasar", "Rumah sakit"], b: [1], p: "مَكْتَبَةٌ artinya perpustakaan, satu akar kata dengan كِتَابٌ (buku)." },
  { j: "bs", w: "Kampung", topik: "IPA", t: "Di permukaan laut, air murni mendidih pada suhu 100 °C.", o: ["Benar", "Salah"], b: [0], p: "Di dataran tinggi, air mendidih di bawah 100 °C." },
  { j: "pg", w: "Oasis", topik: "Nahwu", t: "شَرِبَ الْجَمَلُ ……", ket: "Lengkapi: “Unta itu minum air”", ar: 1, arO: 1, o: ["الْمَاءُ", "الْمَاءَ", "الْمَاءِ", "مَاءٌ", "مَاءٍ"], b: [1], p: "الْمَاءَ menjadi maf'ul bih, jadi berharakat fathah." },
  { j: "pgk", w: "Pasar", topik: "Adab", t: "Mana saja yang termasuk adab menuntut ilmu?", o: ["Menghormati guru", "Datang terlambat ke majelis", "Mencatat pelajaran", "Berbicara saat guru menjelaskan", "Mengamalkan ilmu"], b: [0, 2, 4], p: "Menghormati guru, mencatat, dan mengamalkan ilmu termasuk adab penuntut ilmu." },
  { j: "isian", w: "Kota Prasasti", topik: "Matematika", t: "Hasil dari 15 × 6 adalah …", b: ["90", "sembilan puluh"], p: "15 × 6 = 90." },
  { j: "jodoh", w: "Tebing Cahaya", topik: "Mufradat", t: "Pasangkan kata Arab dengan artinya.", ki: ["كِتَابٌ", "قَلَمٌ", "بَابٌ"], ka: ["Pintu", "Buku", "Pena"], b: [1, 2, 0], p: "كِتَابٌ = buku, قَلَمٌ = pena, بَابٌ = pintu." },
  { j: "urut", w: "Taman", topik: "IPA", t: "Urutkan daur hidup kupu-kupu.", o: ["Kepompong", "Telur", "Kupu-kupu", "Ulat"], b: [1, 3, 0, 2], p: "Telur, ulat, kepompong, lalu kupu-kupu." },
  { j: "uraian", w: "Menara Fajar", topik: "Lingkungan", t: "Mengapa kebersihan sungai perlu dijaga? Tulis dua alasan.", p: "Contoh jawaban: airnya dipakai warga, dan sampah dapat menyebabkan banjir." },
];
/* Di dalam aplikasi, soal dikirim halaman induk lewat LENTERA_DATA; dibuka sendiri = contoh soal. */
let INDUK = null; try { if (parent !== window && parent.LENTERA_DATA) INDUK = parent; } catch (e) {}
const DATA = INDUK && INDUK.LENTERA_DATA, SOAL = DATA ? DATA.soal : CONTOH, RAHASIA = !!(DATA && DATA.rahasia), M = SOAL.length;
/* pulau: tema (0 dermaga, 1 kampung, 2 oasis, 3 pasar, 4 prasasti, 5 tebing, 6 taman, 7 menara) dan nomor soal di atasnya */
const PUL = (() => { if (!DATA) return SOAL.map((_, i) => ({ m: i, q: [i] })); const n = Math.max(1, Math.ceil(M / 5)), jalur = [[0, 1, 3], [0, 2, 4], [0, 6, 3], [0, 5, 6]][(DATA.dunia || 0) % 4]; let a = 0; return Array.from({ length: n }, (_, i) => { const b = Math.round(M * (i + 1) / n), q = []; while (a < b) q.push(a++); return { m: i === n - 1 ? 7 : jalur[i % 3], q }; }); })();
if (!T && DATA) DATA.biasa();
const PETI = DATA ? PUL.length - 2 : 3, soalAwal = (i) => SOAL[PUL[i].q[0]];
const N = PUL.length, JARAK = 36, pz = (i) => -JARAK * i, TAPAK = (s) => ["pg", "bs", "pgk"].includes(s.j);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const halus = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const sudut = (a, b, k, dt) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * (1 - Math.exp(-k * dt)); };
const aman = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/* teks Arab di dalam kalimat memakai huruf Arab yang lebih besar */
const teks = (t) => (/[\u0600-\u06FF]/.test(t) && !/[A-Za-z]/.test(t)) ? `<span class="ar" lang="ar" dir="rtl">${aman(t)}</span>` : aman(t).replace(/[\u0600-\u06FF][\u0600-\u06FF\s]*[\u0600-\u06FF]/g, (q) => `<span class="ar" lang="ar">${q}</span>`);

/* ── Suara (dibuat langsung oleh kode, tanpa berkas) ── */
let AC = null, bisu = false, ombak = null, desis = null;
function nada(f, t = 0, d = .5, v = .12, tipe = "sine") {
  if (bisu || !AC) return; const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t;
  o.type = tipe; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(g).connect(AC.destination); o.start(s); o.stop(s + d + .05);
}
function derau(f, d, v, q = 1, t = 0) { if (bisu || !AC || !desis) return; const b = AC.createBufferSource(), l = AC.createBiquadFilter(), g = AC.createGain(), s = AC.currentTime + t; b.buffer = desis; b.loop = true; l.type = "bandpass"; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d); b.connect(l).connect(g).connect(AC.destination); b.start(s, Math.random()); b.stop(s + d); }
function mulaiSuara() {
  try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); desis = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const a = desis.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const b = AC.createBufferSource(), l = AC.createBiquadFilter(), o = AC.createOscillator(), k = AC.createGain(); ombak = AC.createGain(); b.buffer = desis; b.loop = true; l.type = "lowpass"; l.frequency.value = 420; ombak.gain.value = .05; o.frequency.value = .13; k.gain.value = .028; o.connect(k).connect(ombak.gain); b.connect(l).connect(ombak).connect(AC.destination); b.start(); o.start(); }
    AC.resume(); } catch (e) {}
}
const bunyi = { nyala: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, i * .1, .9)), salah: () => { nada(330, 0, .35, .09, "triangle"); nada(262, .16, .5, .09, "triangle"); }, pilih: () => nada(440, 0, .18, .08, "triangle"), kunang: () => { nada(988, 0, .25, .08); nada(1319, .07, .35, .08); }, papan: (i) => { nada(196 + i * 24, 0, .12, .05, "triangle"); derau(700, .08, .06); }, langkah: (kayu) => (kayu ? derau(320, .07, .16, 3) : derau(1500, .06, .035, .7)), kabut: () => derau(500, 1.1, .12, .6), letus: () => { derau(900, .5, .1, .5); nada(700 + Math.random() * 500, .02, .5, .04); }, peti: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, i * .07, .6, .08, "triangle")) };
if (T) {
/* ── Panggung ── */
const kanvas = $("layar");
let R; try { R = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: "high-performance" }); } catch (e) {}
if (!R && DATA) DATA.biasa(); else if (!R) $("m-p").textContent = "HP ini belum mendukung tampilan 3D. Di aplikasi, santri akan memakai tampilan biasa.";
else {
const DPR = window.devicePixelRatio || 1; let mutu = 1; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const adegan = new T.Scene(), kam = new T.PerspectiveCamera(55, 1, .1, 420);
adegan.fog = new T.Fog(0x5a3b78, 38, 150);
const hemi = new T.HemisphereLight(0x8f8cd8, 0x3a2a4e, .62); adegan.add(hemi);
const arah = new T.DirectionalLight(0xa9b4ff, .5); arah.castShadow = true; arah.shadow.mapSize.set(1024, 1024);
Object.assign(arah.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 }); arah.shadow.bias = -.0012; arah.shadow.normalBias = .04;
adegan.add(arah, arah.target);
const lampu = [0, 1, 2].map(() => { const l = new T.PointLight(0xffa24d, 0, 22, 1.6); adegan.add(l); return l; });

/* tekstur cahaya & huruf */
function kanvasTeks(u, gambar) { const c = document.createElement("canvas"); c.width = c.height = u; gambar(c.getContext("2d"), u); return new T.CanvasTexture(c); }
const texCahaya = kanvasTeks(128, (x, u) => { const g = x.createRadialGradient(u / 2, u / 2, 0, u / 2, u / 2, u / 2); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,220,150,.55)"); g.addColorStop(.6, "rgba(255,160,70,.14)"); g.addColorStop(1, "rgba(255,140,50,0)"); x.fillStyle = g; x.fillRect(0, 0, u, u); });
const cahaya = (s, w = 0xffb45e, o = 1) => { const m = new T.Sprite(new T.SpriteMaterial({ map: texCahaya, color: w, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, fog: false })); m.scale.set(s, s, 1); return m; };

/* langit: malam → fajar */
const langitU = { d: { value: 0 }, t: { value: 0 } };
const langit = new T.Mesh(new T.SphereGeometry(300, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: langitU,
  vertexShader: "varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `varying vec3 v;uniform float d,t;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(v);float y=clamp(n.y,0.,1.);
  vec3 a=mix(vec3(.36,.24,.50),vec3(.09,.07,.24),smoothstep(0.,.55,y));
  vec3 b=mix(vec3(1.,.71,.50),vec3(.38,.70,.86),smoothstep(0.,.5,y));
  vec3 c=mix(a,b,smoothstep(0.,1.,d));
  float hz=exp(-y*7.)*max(0.,-n.z);c+=vec3(.75,.32,.16)*hz*(.25+.75*d)*(1.-.35*d);
  vec3 g=floor(n*90.);float s=step(.9965,h(g))*smoothstep(.08,.3,y);vec3 f=fract(n*90.)-.5;s*=smoothstep(.45,.0,length(f));
  c+=s*(1.-d)*(.7+.3*sin(t*2.+h(g)*40.));
  vec3 sun=normalize(vec3(0.,mix(-.12,.2,d),-1.));float q=dot(n,sun);c=mix(c,vec3(1.,.93,.72),smoothstep(.9965,.9975,q)*smoothstep(.45,.9,d));c+=vec3(1.,.6,.3)*pow(max(q,0.),40.)*.45*d;
  vec3 mo=normalize(vec3(-.5,.42,-.75));float m=smoothstep(.9985,.999,dot(n,mo))*(1.-smoothstep(.9982,.9989,dot(n,normalize(mo+vec3(.03,.012,0.)))));c+=vec3(1.,.95,.8)*m*(1.-d);
  gl_FragColor=vec4(c,1.);}` }));
langit.renderOrder = 1; adegan.add(langit);

/* laut */
const lautU = { d: { value: 0 }, t: { value: 0 }, h: { value: new T.Color() }, p: { value: [0, 1, 2].map((i) => new T.Vector3(0, pz(i), 0)) } };
const laut = new T.Mesh(new T.PlaneGeometry(600, 600), new T.ShaderMaterial({ uniforms: lautU,
  vertexShader: "varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
  fragmentShader: `varying vec3 w;uniform float d,t;uniform vec3 h;uniform vec3 p[3];
  void main(){vec2 u=w.xz;float a=sin(u.x*.55+t*.8+sin(u.y*.35+t*.5)*1.6)+sin(u.y*.8-t*.7+sin(u.x*.3)*1.4);
  vec3 c=mix(vec3(.10,.12,.33),vec3(.16,.55,.63),d);c+=.045*a;
  float gl=smoothstep(1.55,1.8,a);c+=gl*mix(vec3(.22,.2,.4),vec3(.55,.45,.35),d);
  for(int i=0;i<3;i++){float r=length(u-p[i].xy);c+=vec3(1.,.5,.18)*p[i].z*smoothstep(27.,11.,r)*(.22+.3*smoothstep(.4,1.4,a))*(1.-.6*d);
  float f=smoothstep(.55,0.,abs(r-12.6-.35*sin(t*1.4+a)));c+=f*vec3(.32,.36,.45);}
  float j=distance(w,cameraPosition);c=mix(c,h,smoothstep(40.,190.,j));gl_FragColor=vec4(c,1.);}` }));
laut.rotation.x = -Math.PI / 2; laut.position.y = -1.3; adegan.add(laut);

/* Kumpulan bentuk digabung jadi satu benda supaya ringan di HP */
const G = {
  kotak: new T.BoxGeometry(1, 1, 1), bola: new T.IcosahedronGeometry(1, 1), tab: new T.CylinderGeometry(1, 1, 1, 10), kerucut: new T.ConeGeometry(1, 1, 8), limas: new T.ConeGeometry(.7072, 1, 4, 1).rotateY(Math.PI / 4),
  kubah: new T.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), bidang: new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2),
  atap: (() => { const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, 1); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; })(),
};
const matStatis = new T.MeshLambertMaterial({ vertexColors: true });
class Kumpul {
  constructor() { this.p = []; this.c = []; }
  add(g, w, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) {
    let q = g.index ? g.toNonIndexed() : g.clone();
    q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)));
    const a = q.attributes.position.array, c = new T.Color(w), n = .96 + Math.random() * .08;
    for (let i = 0; i < a.length; i += 3) { this.p.push(a[i], a[i + 1], a[i + 2]); this.c.push(c.r * n, c.g * n, c.b * n); } return this;
  }
  jadi(mat = matStatis, bayang = true) { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = bayang; return m; }
}

/* ── Isi pulau ── */
function rumah(k, jd, x, z, ry, dinding, atap, s = 1) { // jd = jendela yang bisa menyala
  const c = Math.cos(ry), n = Math.sin(ry), P = (a, b) => [x + (a * c + b * n) * s, z + (-a * n + b * c) * s];
  const taruh = (kk, g, w, a, y, b, sx, sy, sz) => { const q = P(a, b); kk.add(g, w, q[0], y * s, q[1], sx * s, sy * s, sz * s, ry); };
  taruh(k, G.kotak, dinding, 0, 1.25, 0, 3, 2.5, 2.6); taruh(k, G.kotak, "#6d4a52", 0, .12, 0, 3.3, .3, 2.9);
  taruh(k, G.atap, atap, 0, 2.45, 0, 3.8, 1.5, 3.2); taruh(k, G.kotak, "#5a3442", 0, .85, 1.32, .75, 1.5, .1);
  taruh(jd, G.kotak, "#ffffff", -.95, 1.45, 1.32, .55, .7, .08); taruh(jd, G.kotak, "#ffffff", .95, 1.45, 1.32, .55, .7, .08); taruh(k, G.kotak, "#6d4a52", 0, 2.42, 1.35, 3.1, .14, .14);
}
function kurma(k, x, z, t = 4) { const m = Math.random() * .5 - .25; for (let i = 0; i < 5; i++) k.add(G.tab, i % 2 ? "#8a5f45" : "#7b523c", x + m * (i / 5) ** 2 * 2, t * (i + .5) / 5, z, .2 - i * .014, t / 5 + .03, .2 - i * .014);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, px = x + m * 2; k.add(G.kerucut, i % 2 ? "#2f8f62" : "#3ea873", px + Math.cos(a) * .95, t + .12, z + Math.sin(a) * .95, .3, 2.1, .1, -a, 0, -Math.PI / 2 - .42); } k.add(G.bola, "#b5652f", x + m * 2, t - .15, z, .24); }
function semak(k, x, z, s, w = "#357f63") { k.add(G.bola, w, x, s * .55, z, s, s * .8, s); k.add(G.bola, w, x + s * .8, s * .35, z + s * .3, s * .6); }
function pohon(k, x, z, s = 1) { k.add(G.tab, "#7b523c", x, s * .8, z, .2 * s, 1.6 * s, .2 * s); k.add(G.bola, "#2f8f62", x, 2.4 * s, z, 1.2 * s); k.add(G.bola, "#3ea873", x + .6 * s, 3 * s, z + .2 * s, .8 * s); }
function tenda(k, x, z, a, b) { k.add(G.limas, a, x, 1.4, z, 4, 2.8, 4, .4); k.add(G.limas, b, x, 2.45, z, 1.25, .9, 1.25, .4); k.add(G.tab, "#6d4a52", x, 2.9, z, .05, .9, .05); }
function lapak(k, jd, x, z, ry, w) { const c = Math.cos(ry), n = Math.sin(ry), q = (a, y, b, g, col, sx, sy, sz, rx = 0) => k.add(g, col, x + a * c + b * n, y, z - a * n + b * c, sx, sy, sz, ry, rx);
  q(0, .5, 0, G.kotak, "#8a5f45", 2.8, 1, 1.1); for (const a of [-1.35, 1.35]) q(a, 1.3, .45, G.tab, "#6d4a52", .06, 2.6, .06); for (let i = 0; i < 5; i++) q(-1.24 + i * .62, 2.55, .1, G.kotak, i % 2 ? "#fff3df" : w, .62, .1, 1.9);
  for (let i = 0; i < 6; i++) q(-1 + i * .4, 1.12, .1 + (i % 2) * .2, G.bola, ["#e8983a", "#c8443a", "#7fae4b"][i % 3], .17, .17, .17); jd.add(G.bola, "#fff", x + .5 * n, 2.2, z + .5 * c, .16); }
function perahu(k, x, z, ry) { k.add(G.kotak, "#8a4a3a", x, -1, z, 1.3, .5, 3.2, ry); k.add(G.kotak, "#b56a4a", x, -.72, z, 1.5, .1, 3.5, ry); k.add(G.tab, "#6d4a52", x, .6, z, .06, 3, .06); k.add(G.limas, "#fff3df", x + .1, .9, z, 1.6, 2.2, .1, ry); }
function masjid(k, jd, x, z, s = 1) { k.add(G.kotak, "#f3e6d8", x, 1.7 * s, z, 6 * s, 3.4 * s, 3.4 * s); k.add(G.kotak, "#d9bfa6", x, 3.45 * s, z, 6.3 * s, .22 * s, 3.7 * s); k.add(G.tab, "#d9bfa6", x, 3.8 * s, z, 1.55 * s, .6 * s, 1.55 * s); k.add(G.kubah, "#2a9d8f", x, 4.05 * s, z, 1.55 * s, 1.8 * s, 1.55 * s); k.add(G.kerucut, "#ffc65a", x, 6.1 * s, z, .12 * s, .7 * s, .12 * s);
  for (const a of [-1, 1]) { k.add(G.tab, "#f3e6d8", x + a * 3.5 * s, 3.2 * s, z + .6 * s, .5 * s, 6.4 * s, .5 * s); k.add(G.tab, "#d9bfa6", x + a * 3.5 * s, 5.4 * s, z + .6 * s, .75 * s, .25 * s, .75 * s); k.add(G.kubah, "#2a9d8f", x + a * 3.5 * s, 6.4 * s, z + .6 * s, .52 * s, .8 * s, .52 * s); }
  for (let i = -2; i <= 2; i++) { jd.add(G.kotak, "#fff", x + i * 1.1 * s, 1.35 * s, z + 1.72 * s, .5 * s, 1.5 * s, .06); jd.add(G.kerucut, "#fff", x + i * 1.1 * s, 2.28 * s, z + 1.72 * s, .25 * s, .4 * s, .06); } }

const TEMA = [["#4b9a72", "#d8b98a"], ["#5aa05f", "#c9a37d"], ["#e0bd7e", "#c99a62"], ["#7fa15c", "#c98f6b"], ["#8fa86a", "#c9b79a"], ["#6a93a0", "#b9a5b0"], ["#5fae63", "#d9b3a0"], ["#4b9a86", "#d8c3a6"]];
const pulau = [];
const matPapan = new T.MeshLambertMaterial({ color: 0xa9734c }), geoPapan = new T.BoxGeometry(3.2, .18, 1.08), geoPad = new T.CylinderGeometry(1.28, 1.42, .2, 28);
/* letak tapak untuk 2 sampai 6 pilihan */
const LETAK = { 2: [[-3.2, -.6], [3.2, -.6]], 3: [[-3.4, -2.4], [3.4, -2.4], [0, 1.5]], 4: [[-3.2, -2.7], [3.2, -2.7], [-3.2, 1.9], [3.2, 1.9]], 5: [[-4, -2.7], [0, -2.5], [4, -2.7], [-2.3, 1.5], [2.3, 1.5]], 6: [[-4, -2.7], [0, -2.5], [4, -2.7], [-4, 1.6], [0, 1.6], [4, 1.6]] };
/* papan bertulisan, dipakai prasasti, balok, dan tiang */
const PAPAN = [];
function papanTeks(w, h, dasar, warna) { const c = document.createElement("canvas"); c.width = 256; c.height = Math.round(256 * h / w); const x = c.getContext("2d"), tx = new T.CanvasTexture(c), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true }));
  PAPAN.push(m); m.tulis = (s, latar = dasar, tinta = warna) => { m.akhir = [s, latar, tinta]; x.clearRect(0, 0, 256, c.height); x.fillStyle = latar; x.fillRect(0, 0, 256, c.height); let u = c.height * .5; do { x.font = /[\u0600-\u06FF]/.test(s) ? `700 ${u}px Amiri,serif` : `800 ${u}px "Baloo 2",sans-serif`; u -= 3; } while (x.measureText(s).width > 232 && u > 12); x.fillStyle = tinta; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 128, c.height * .54); tx.needsUpdate = true; }; return m; }
function bangun(i) {
  const g = new T.Group(); g.position.z = pz(i); const k = new Kumpul(), jd = new Kumpul(), [rumput, tanah] = TEMA[PUL[i].m], s = soalAwal(i), tm = PUL[i].m;
  const datar = new Kumpul(); datar.add(new T.CylinderGeometry(11.6, 12.1, .5, 40), rumput, 0, -.25, 0); datar.add(new T.CylinderGeometry(12.1, 12.9, .5, 40), "#e6cfa0", 0, -.74, 0); datar.add(new T.CylinderGeometry(12.6, 8, 3, 24), "#7a5a62", 0, -2.4, 0);
  datar.add(new T.CylinderGeometry(7.9, 7.9, .06, 40), tanah, 0, .02, 0); datar.add(new T.RingGeometry(7.2, 7.5, 40).rotateX(-Math.PI / 2), "#fff3df", 0, .062, 0); datar.add(new T.RingGeometry(1.5, 1.8, 8).rotateX(-Math.PI / 2), "#fff3df", 0, .06, 0);
  for (let q = 0; q < 8; q++) datar.add(G.kotak, "#fff3df", Math.cos(q * .785 + .39) * 6, .05, Math.sin(q * .785 + .39) * 6, 1.3, .03, .12, -q * .785 - .39);
  datar.add(G.kotak, tanah, 0, .02, 9.6, 3, .06, 4.2); if (i < N - 1) datar.add(G.kotak, tanah, 0, .02, -9.6, 3, .06, 4.2);
  k.add(G.tab, "#6b5168", 0, .3, -6, 1.15, .6, 1.15); k.add(G.tab, "#87698a", 0, .75, -6, .8, .4, .8); k.add(G.tab, "#6b5168", 0, 2, -6, .22, 2.4, .22);
  k.add(G.tab, "#5a3f5c", 0, 3.25, -6, .62, .16, .62); k.add(G.kerucut, "#5a3f5c", 0, 4.95, -6, .85, .8, .85); for (let a = 0; a < 4; a++) k.add(G.kotak, "#5a3f5c", Math.cos(a * 1.571 + .785) * .5, 3.95, -6 + Math.sin(a * 1.571 + .785) * .5, .09, 1.3, .09);
  if (tm === 0) { rumah(k, jd, -9.2, -3.4, 1.2, "#e8d3bd", "#b5503f"); rumah(k, jd, 9.3, -4.2, -1.1, "#d9c1cf", "#4f6aa8", .95); [[-9.8, 2.6], [9.9, 2], [-5.4, -9.3], [6, -9]].forEach((p) => kurma(k, p[0], p[1], 3.6 + Math.random())); perahu(k, -14.6, 3, .5); perahu(k, 15, -1, -.4); k.add(G.kotak, "#8a5f45", 8.6, .4, 4.6, .8, .8, .8, .4); k.add(G.tab, "#b56a4a", 8.1, .45, 5.8, .4, .9, .4); }
  if (tm === 1) { rumah(k, jd, -9.3, -4.6, 1, "#f0dcc4", "#b5503f"); rumah(k, jd, -9.7, 1, 1.5, "#cfe0d6", "#8a4fa0", .9); rumah(k, jd, 9.3, -4.8, -1, "#f3d5c0", "#3f7fa0"); rumah(k, jd, 9.7, .8, -1.5, "#e8dcc0", "#b5653a", .9); pohon(k, -5.2, -9.2, 1.1); pohon(k, 5.4, -9.3); pohon(k, -8.6, 5.6, .8); pohon(k, 8.7, 5.4, .9); }
  if (tm === 2) { tenda(k, 9, -4.6, "#c8543f", "#fff3df"); tenda(k, 9.2, 1.6, "#2a8c9d", "#fff3df"); [[-9.9, -7], [-10.4, -1.2], [-6.4, -9.4], [5.4, -9.2], [8.8, 5.6]].forEach((p) => kurma(k, p[0], p[1], 3.8 + Math.random() * 1.2)); for (let q = 0; q < 14; q++) k.add(G.bola, "#a88a78", -8.9 + Math.cos(q * .449) * 1.95, .16, -4 + Math.sin(q * .449) * 1.95, .36, .3, .36); [[-1], [0], [1]].forEach((p) => jd.add(G.bola, "#fff", 7.4, .3, -2 + p[0], .12)); }
  if (tm === 3) { lapak(k, jd, -9, -4.2, 1.15, "#c8443a"); lapak(k, jd, -9.6, .6, 1.5, "#2a8c9d"); lapak(k, jd, 9, -4.2, -1.15, "#e0912f"); lapak(k, jd, 9.6, .6, -1.5, "#8a4fa0"); rumah(k, jd, -6.6, -9.4, .5, "#f0dcc4", "#3f7fa0", .85); rumah(k, jd, 6.6, -9.4, -.5, "#e8d3bd", "#b5503f", .85); for (let q = 0; q < 6; q++) k.add(G.tab, q % 2 ? "#b5653a" : "#8a5f45", (q % 2 ? 8.4 : -8.4) + Math.random(), .4, 3.6 + q * .5, .35, .8, .35); }
  if (tm === 4) { for (const [x, z, h] of [[-9, -5, 4.2], [-9.8, -1, 2.4], [-9.2, 3, 3.6], [9, -5, 3.2], [9.8, -1, 4.4], [9.2, 3, 1.8]]) { k.add(G.kotak, "#a89a86", x, .2, z, 1.3, .4, 1.3); k.add(G.tab, "#d6c9b2", x, h / 2 + .3, z, .46, h, .46); if (h > 3) { k.add(G.kotak, "#bfb19a", x, h + .4, z, 1.25, .35, 1.25); jd.add(G.bola, "#fff", x, h + .85, z, .24); } } k.add(G.tab, "#d6c9b2", -6.6, .42, 5.4, .42, 2.8, .42, .5, 0, Math.PI / 2); pohon(k, -5.6, -9.3); pohon(k, 5.8, -9.2, 1.2); }
  if (tm === 5) { for (const a of [-1, 1]) { k.add(G.tab, "#f3e6d8", a * 9.4, 2.2, -4.2, .95, 4.4, .95); k.add(G.tab, "#c8543f", a * 9.4, 1.6, -4.2, 1, .7, 1); k.add(G.tab, "#c8543f", a * 9.4, 3.2, -4.2, 1, .7, 1); jd.add(G.tab, "#fff", a * 9.4, 4.8, -4.2, .62, .85, .62); k.add(G.kerucut, "#4a3a63", a * 9.4, 5.75, -4.2, 1.05, 1.1, 1.05); for (let q = 0; q < 5; q++) k.add(G.bola, q % 2 ? "#7f7391" : "#6a5f80", a * (9 + Math.random() * 1.8), .5, 1 + q * 1.1, .6 + Math.random() * .7); } pohon(k, -5.4, -9.4, 1.1); pohon(k, 5.6, -9.4, .9); }
  if (tm === 6) { const bw = ["#e0567a", "#ffc65a", "#f7f0ff", "#c06be0"]; for (let q = 0; q < 44; q++) { const a = Math.random() * 6.283, r = 8.5 + Math.random() * 2.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) > 2.4) { k.add(G.tab, "#3f8a55", x, .22, z, .04, .44, .04); k.add(G.bola, bw[q % 4], x, .5, z, .19, .13, .19); } } pohon(k, -9, -5, 1.5); pohon(k, 9.2, -4.6, 1.4); pohon(k, -9.8, .6); pohon(k, 9.9, .8, 1.1); for (const a of [-1, 1]) { k.add(G.kotak, "#8a5f45", a * 8.6, .5, 3.4, .6, .12, 2.2); k.add(G.kotak, "#8a5f45", a * 8.95, .9, 3.4, .1, .7, 2.2); jd.add(G.bola, "#fff", a * 8.6, 2.5, 5.3, .22); k.add(G.tab, "#5a3f5c", a * 8.6, 1.2, 5.3, .06, 2.4, .06); } }
  if (tm === 7) { masjid(k, jd, 0, -14.6, 1.25); k.add(G.kotak, "#d8c3a6", 0, -.6, -14, 13, 1.2, 8); [[-9.4, -3.5], [9.4, -3.5], [-9.9, 1.8], [9.9, 1.8]].forEach((p) => kurma(k, p[0], p[1], 4.2)); [[-8.6, 5], [8.6, 5], [-8, -7], [8, -7]].forEach((p) => semak(k, p[0], p[1], .75, "#c2557a")); }
  for (let q = 0; q < 16; q++) { const a = Math.random() * 6.283, r = 8.6 + Math.random() * 2.6; if (Math.abs(Math.cos(a) * r) > 2.6 && !(tm === 2 && Math.cos(a) < 0)) k.add(G.kerucut, "#6fb37f", Math.cos(a) * r, .16, Math.sin(a) * r, .1, .45, .1); }
  const md = datar.jadi(); md.castShadow = false; g.add(md, k.jadi());
  const matJ = new T.MeshLambertMaterial({ color: 0x3b2f52, emissive: 0xffa53d, emissiveIntensity: 0 }); g.add(jd.jadi(matJ, false));
  const matL = new T.MeshLambertMaterial({ color: 0x6f6a8c, emissive: 0xffb347, emissiveIntensity: 0 }), lt = new T.Mesh(new T.CylinderGeometry(.44, .36, 1.15, 8), matL); lt.position.set(0, 3.93, -6); g.add(lt);
  const hl = cahaya(7, 0xffb45e, 0); hl.position.set(0, 3.95, -6); g.add(hl);
  const lantai = new T.Mesh(G.bidang, new T.MeshBasicMaterial({ map: texCahaya, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false })); lantai.position.set(0, .09, -3); lantai.scale.setScalar(.01); g.add(lantai);
  /* benda khusus tiap jenis soal */
  const alat = {};
  if (s.j === "isian") { alat.batu = new T.Group(); g.add(alat.batu); alat.batu.add(new Kumpul().add(G.kotak, "#8f8478", 0, .2, -2.7, 5.4, .4, 1.3).add(G.kotak, "#b5a896", 0, 1.65, -2.8, 4.8, 2.6, .5).add(G.kotak, "#8f8478", 0, 3.05, -2.8, 5.1, .3, .7).jadi()); alat.papan = papanTeks(4.2, 2, "#4a4059", "#ffd98a"); alat.papan.position.set(0, 1.65, -2.53); alat.batu.add(alat.papan); }
  if (s.j === "jodoh") { alat.kiri = []; alat.kanan = []; alat.tali = []; s.ki.forEach((t, n) => { const z = -3.4 + n * 2.5; for (const [a, daftar, isi] of [[-1, alat.kiri, t], [1, alat.kanan, s.ka[n]]]) { const x = a * 4; g.add(new Kumpul().add(G.tab, "#6b5168", x, .12, z, .62, .24, .62).add(G.tab, "#87698a", x, .6, z, .2, .9, .2).jadi()); const o = new T.Mesh(new T.SphereGeometry(.3, 14, 10), new T.MeshLambertMaterial({ color: 0xcfc3dd, emissive: 0xffffff, emissiveIntensity: .05 })); o.position.set(x, 1.25, z); o.castShadow = true; const p = papanTeks(2.1, .8, "#fff8ee", "#33203f"); p.tulis(isi); p.position.set(a * 2.65, .5, z + .3); p.rotation.x = -.4; g.add(o, p); daftar.push(o); }
    const t2 = new T.Mesh(new T.CylinderGeometry(.09, .09, 1, 8).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .9 })); t2.visible = false; g.add(t2); alat.tali.push(t2); }); }
  if (s.j === "urut") buatBalok(g, s, alat);
  if (s.j === "uraian") { g.add(new Kumpul().add(G.tab, "#6b5168", 0, .2, -2.4, 1.3, .4, 1.3).add(G.tab, "#87698a", 0, .9, -2.4, .3, 1.2, .3).add(G.kotak, "#6b5168", 0, 1.5, -2.3, 2.6, .14, 1.7, 0, .45).jadi()); alat.hal = [-1, 1].map((a) => { const p = new T.Group(), m = new T.Mesh(new T.BoxGeometry(1.3, .1, 1.7), new T.MeshLambertMaterial({ color: 0xfff3df, emissive: 0xffb45e, emissiveIntensity: 0 })); m.position.x = a * .65; m.castShadow = true; p.add(m); p.position.set(0, 1.68, -2.25); p.rotation.set(.45, 0, a * .16); g.add(p); return m; }); alat.sinar = cahaya(5, 0xffc65a, 0); alat.sinar.position.set(0, 2.4, -2.2); g.add(alat.sinar); }
  if (i === PETI) { g.add(new Kumpul().add(G.kotak, "#8a4a2f", 5.6, .45, -4.4, 1.5, .8, 1, -.5).add(G.kotak, "#ffc65a", 5.38, .5, -3.98, .3, .4, .16, -.5).jadi()); const p = new T.Group(); p.add(new Kumpul().add(G.kotak, "#a3593a", 0, .16, .5, 1.6, .34, 1.08).add(G.kotak, "#ffc65a", 0, .16, .5, .2, .38, 1.12).jadi()); p.position.set(5.85, .86, -4.85); p.rotation.y = -.5; g.add(p); alat.tutup = p; alat.emas = cahaya(3.4, 0xffd35a, 0); alat.emas.position.set(5.6, 1.2, -4.4); g.add(alat.emas); }
  /* warga keluar rumah setelah lentera menyala */
  const warga = [[tm === 2 ? -4.8 : -6.6, tm === 2 ? 5 : -4.6, 0], [6.7, 2.7, 1], [tm === 2 ? 6.6 : -6.7, 3.2, 2]].map(([x, z, n]) => { const m = buatWarga((i + n) % 5, n === 1); m.position.set(x, 0, z); m.visible = false; g.add(m); return { m, x, z, a: Math.random() * 6, n, k: 0 }; });
  const papan = []; if (i < N - 1) for (let p = 0; p < 12; p++) { const m = new T.Mesh(geoPapan, matPapan); m.castShadow = m.receiveShadow = true; m.position.set(0, -4, -11.8 - p * 1.13); m.visible = false; if (p % 3 === 1) for (const a of [-1.5, 1.5]) { const t = new T.Mesh(G.tab, matTiang); t.scale.set(.08, 1.1, .08); t.position.set(a, .5, 0); const c = cahaya(.9); c.position.set(a, 1.15, 0); m.add(t, c); } g.add(m); papan.push(m); }
  const kn = [[-6.2, 5], [6.4, 4.6], [5.9, -1]].map(([x, z]) => { const c = cahaya(1.1, 0xd8ff8a); c.position.set(x, 1.2, z); g.add(c); return { c, x, z, ada: true, f: Math.random() * 6 }; });
  adegan.add(g); return { g, matJ, matL, hl, lantai, pads: [], set: {}, alat, warga, papan, kn, nyala: 0, target: 0, jembatan: -1 };
}
const matTiang = new T.MeshLambertMaterial({ color: 0x6d4a52 });
/* warga tanpa wajah, satu benda per orang supaya ringan */
function buatWarga(v, pi) { const L = (p) => new T.LatheGeometry(p.map((q) => new T.Vector2(q[0], q[1])), 12), k = new Kumpul(), w = [["#d9843b", "#fff3df"], ["#6a5fb0", "#f2c14e"], ["#3f8f6b", "#f7e3c8"], ["#b5503f", "#fff3df"], ["#3b7fa8", "#f3d5c0"]][v], u = .92 + v * .03;
  if (pi) { k.add(L([[0, .02], [.44, .03], [.45, .1], [.34, .7], [.2, 1.3]]), w[0], 0, 0, 0, u); k.add(L([[.56, .74], [.58, .8], [.48, 1.1], [.35, 1.4], [.32, 1.6], [.29, 1.84], [.16, 1.97], [0, 2]]), w[1], 0, 0, 0, u); k.add(new T.SphereGeometry(1, 10, 8), "#d9a57c", 0, 1.67 * u, -.17 * u, .2 * u, .23 * u, .17 * u); }
  else { k.add(L([[0, .02], [.38, .03], [.4, .1], [.32, .7], [.27, 1.3], [.1, 1.43], [0, 1.44]]), w[1], 0, 0, 0, u); k.add(L([[.33, .8], [.335, .84], [.29, 1.32], [.13, 1.44]]), w[0], 0, 0, 0, u); k.add(new T.SphereGeometry(1, 10, 8), "#c98f66", 0, 1.68 * u, 0, .25 * u, .28 * u, .25 * u); k.add(L([[.262, 1.75], [.24, 1.97], [0, 2.01]]), "#fff8ee", 0, 0, 0, u); for (const a of [-1, 1]) k.add(G.tab, w[1], a * .36 * u, 1.05 * u, -.04, .08, .62 * u, .08, 0, 0, a * .22); }
  return k.jadi(); }

/* tapak pilihan: dibuat sekali untuk tiap jumlah pilihan, lalu dipakai lagi oleh soal berikutnya di pulau itu */
function pasangPads(p, s) {
  const kode = TAPAK(s) ? (s.j === "bs" ? "bs" : s.o.length) : ""; Object.entries(p.set).forEach(([k, v]) => v.forEach((q) => { q.m.visible = k === String(kode); q.pilih = false; }));
  if (!kode) { p.pads = []; return; }
  p.pads = p.set[kode] = p.set[kode] || LETAK[s.o.length].map(([x, z], n) => { const h = s.j === "bs" ? ["B", "S"][n] : HURUF[n], w = WARNA[s.j === "bs" ? [2, 0][n] : n];
    const m = new T.Mesh(geoPad, new T.MeshLambertMaterial({ color: w, emissive: w, emissiveIntensity: .18 })); m.position.set(x, .1, z); m.receiveShadow = true;
    const muka = new T.Mesh(G.bidang, new T.MeshBasicMaterial({ transparent: true, map: kanvasTeks(128, (c) => { c.fillStyle = "#fff8ee"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = w; c.font = "800 84px 'Baloo 2',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(h, 64, 70); }) })); muka.position.y = .108; m.add(muka); p.g.add(m); return { m, x, z, w, h, pilih: false }; });
}
/* soal mengurutkan: balok berserakan, diangkat lalu ditaruh di alas bernomor */
const BL = { w: 1.5, h: .86, d: 1.05, pegang: 2.52 };
function buatBalok(g, s, alat) {
  const n = s.o.length, jr = Math.min(2.1, 8.6 / n), matA = new T.MeshLambertMaterial({ color: 0xfff3df });
  alat.slot = s.o.map((_, k) => { const x = (k - (n - 1) / 2) * jr, z = -2.5, a = new T.Mesh(G.kotak, matA); a.scale.set(1.75, .1, 1.35); a.position.set(x, .08, z); a.receiveShadow = true; g.add(a);
    const no = papanTeks(.5, .5, "rgba(0,0,0,0)", "#8a5f45"); no.tulis(String(k + 1)); no.rotation.x = -Math.PI / 2; no.scale.setScalar(1.8); no.position.set(x, .14, z); g.add(no); return { x, z, isi: -1 }; });
  alat.balok = s.o.map((t, k) => { const b = new T.Group(), m = new T.Mesh(G.kotak, new T.MeshLambertMaterial({ color: WARNA[k % 6] })); m.scale.set(BL.w, BL.h, BL.d); m.castShadow = m.receiveShadow = true; b.add(m);
    for (const a of [0, 1]) { const p = papanTeks(BL.w * .9, BL.h * .72, "#fff8ee", "#33203f"); p.tulis(t); p.position.z = (a ? -1 : 1) * (BL.d / 2 + .01); p.rotation.y = a * Math.PI; b.add(p); } g.add(b); return { b, n: k, x: 0, z: 0, ry: 0 }; });
}
function acakBalok(a) { const tempat = [[-3.7, .7], [-1.3, 1.7], [1.5, .6], [3.8, 1.6], [-3.1, 3.5], [3, 3.8]], n = a.balok.length, t = tempat.slice(0, n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  a.slot.forEach((s) => { s.isi = -1; }); a.balok.forEach((b, i) => { b.x = t[i][0]; b.z = t[i][1]; b.ry = (Math.random() - .5) * .9; b.b.position.set(b.x, BL.h / 2 + .06, b.z); b.b.rotation.set(0, b.ry, 0); }); }
for (let i = 0; i < N; i++) pulau.push(bangun(i));

/* kolam & unta di Oasis */
const PO = PUL.findIndex((p) => p.m === 2), indukUnta = PO < 0 ? new T.Group() : pulau[PO].g;
const kolam = new T.Mesh(G.bidang, new T.MeshLambertMaterial({ color: 0x3fa7b8, emissive: 0x1d5f78, emissiveIntensity: .5 })); kolam.scale.setScalar(1.85); kolam.position.set(-8.9, .12, -4); indukUnta.add(kolam);
const unta = (() => { const g = new T.Group(), b = new Kumpul(), w = "#c08a55", w2 = "#a87345"; b.add(G.bola, w, 0, 1.75, 0, .62, .6, 1.05); b.add(G.bola, w2, 0, 2.35, .05, .4, .55, .5); b.add(G.kotak, "#c8443a", 0, 2.12, .1, 1.1, .12, 1); b.add(G.kotak, "#ffc65a", 0, 1.95, .1, 1.24, .08, 1.05); b.add(G.tab, w2, 0, 1.75, 1.1, .06, .8, .06, 0, .4);
  g.add(b.jadi()); const kaki = [[-.32, .7], [.32, .7], [-.32, -.7], [.32, -.7]].map(([x, z]) => { const p = new T.Group(); p.position.set(x, 1.4, z); p.add(new Kumpul().add(G.tab, w2, 0, -.7, 0, .13, 1.4, .13).add(G.bola, "#7b523c", 0, -1.35, -.05, .19, .1, .24).jadi()); g.add(p); return p; });
  const l = new T.Group(); l.position.set(0, 1.85, -.85); l.add(new Kumpul().add(G.tab, w, 0, .55, -.35, .2, 1.4, .2, 0, -.55).add(G.bola, w, 0, 1.2, -.95, .25, .24, .48).add(G.kerucut, w2, -.16, 1.42, -.7, .07, .25, .07).add(G.kerucut, w2, .16, 1.42, -.7, .07, .25, .07).jadi()); g.add(l);
  g.position.set(-5.9, .05, -6.6); g.rotation.y = 1.05; indukUnta.add(g); return { g, kaki, l, minum: 0, t: 0 }; })();

/* bukit jauh */
let bukit; const matBukit = new T.MeshLambertMaterial({ vertexColors: true });
{ const k = new Kumpul(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 170 + Math.random() * 40; k.add(G.kerucut, "#6a4f86", Math.cos(a) * r, 4, Math.sin(a) * r, 26 + Math.random() * 22, 22 + Math.random() * 22, 20, a); } const m = k.jadi(matBukit, false); adegan.add(m); bukit = m; }

/* ── Tokoh tanpa wajah ── */
const putar = (p, w) => { const m = new T.Mesh(new T.LatheGeometry(p.map((q) => new T.Vector2(q[0], q[1])), 20), new T.MeshLambertMaterial({ color: w, side: T.DoubleSide })); m.castShadow = true; return m; };
const benda = (g, w, x, y, z, sx, sy = sx, sz = sx) => { const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: w })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };
const bolaHalus = new T.SphereGeometry(1, 20, 14), KULIT = 0xd9a57c;
function buatTokoh(pi) {
  const g = new T.Group(), b = new T.Group(); g.add(b);
  const kaki = [-.15, .15].map((x) => { const p = new T.Group(); p.position.set(x, .5, 0); p.add(benda(bolaHalus, 0x5a3442, 0, -.42, -.06, .12, .08, .2)); g.add(p); return p; });
  const lengan = (x, w) => { const p = new T.Group(); p.position.set(x, 1.28, 0); const t = putar([[.07, -.62], [.12, -.6], [.1, -.3], [.09, 0], [0, .05]], w); p.add(t, benda(bolaHalus, KULIT, 0, -.66, 0, .075)); b.add(p); return p; };
  let ki, ka;
  if (pi) {
    b.add(putar([[.46, .1], [.47, .16], [.36, .7], [.3, 1.1], [.2, 1.4]], 0x7a3f73)); ki = lengan(-.3, 0x7a3f73); ka = lengan(.34, 0x7a3f73);
    b.add(putar([[.58, .78], [.6, .84], [.5, 1.12], [.37, 1.4], [.31, 1.52], [.325, 1.68], [.29, 1.86], [.17, 1.98], [0, 2.02]], 0x3aa79c));
    const m = benda(bolaHalus, KULIT, 0, 1.69, -.17, .205, .235, .17); b.add(m);
  } else {
    b.add(putar([[.4, .12], [.41, .18], [.33, .7], [.29, 1.1], [.26, 1.34], [.1, 1.44], [0, 1.45]], 0xf4ead9)); b.add(putar([[.345, .62], [.35, .66], [.315, 1.1], [.28, 1.35], [.13, 1.44]], 0x2a8c7d)); ki = lengan(-.31, 0xf4ead9); ka = lengan(.31, 0xf4ead9);
    b.add(benda(bolaHalus, KULIT, 0, 1.69, 0, .255, .28, .255), putar([[.265, 1.75], [.27, 1.78], [.245, 1.97], [.2, 2.01], [0, 2.02]], 0x3b2a55), putar([[.272, 1.77], [.275, 1.83]], 0xffc65a));
  }
  ka.rotation.x = 1.15; const lt = new T.Group(); lt.position.y = -.68; lt.rotation.x = -1.15; const kaca = new T.Mesh(new T.CylinderGeometry(.11, .09, .24, 8), new T.MeshLambertMaterial({ color: 0xffd98a, emissive: 0xffa53d, emissiveIntensity: 1 })); kaca.position.y = -.26;
  lt.add(kaca, benda(G.kerucut, 0x5a3f5c, 0, -.09, 0, .15, .12, .15), benda(G.tab, 0x5a3f5c, 0, -.4, 0, .12, .05, .12)); const c = cahaya(1.7); c.position.y = -.26; lt.add(c); ka.add(lt);
  return { g, b, kaki, ki, ka, lt, kaca, c };
}

const tokoh = [buatTokoh(false), buatTokoh(true)]; tokoh.forEach((t) => { t.g.visible = false; adegan.add(t.g); });
const tokohKini = () => tokoh[S.pi ? 1 : 0];

/* ── Hewan & hiasan bergerak ── */
const kucing = (() => { const g = new T.Group(), w = "#e59a4b"; g.add(new Kumpul().add(G.bola, w, 0, .32, 0, .2, .2, .36).add(G.bola, w, 0, .5, -.36, .19).add(G.kerucut, w, -.1, .69, -.36, .07, .16, .06).add(G.kerucut, w, .1, .69, -.36, .07, .16, .06).add(G.bola, "#fff3df", 0, .27, -.12, .16, .17, .2).jadi());
  const kaki = [[-.1, -.2], [.1, -.2], [-.1, .2], [.1, .2]].map(([x, z]) => { const p = new T.Group(); p.position.set(x, .24, z); p.add(new Kumpul().add(G.tab, w, 0, -.11, 0, .05, .24, .05).jadi()); g.add(p); return p; });
  const e = new T.Group(); e.position.set(0, .4, .32); e.add(new Kumpul().add(G.tab, w, 0, .24, .06, .045, .5, .045, 0, .25).jadi()); g.add(e); adegan.add(g); return { g, kaki, e, x: 2.4, z: 6, a: 0, v: 0, f: 0 }; })();
const burung = Array.from({ length: 6 }, (_, n) => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: 0x2b1f45, side: T.DoubleSide }), sy = [-1, 1].map((a) => { const q = new T.BufferGeometry(); q.setAttribute("position", new T.BufferAttribute(new Float32Array([0, 0, -.18, 0, 0, .2, a * .95, .05, .12]), 3)); const w = new T.Mesh(q, m); g.add(w); return w; }); adegan.add(g); return { g, sy, r: 13 + n * 1.7, f: n * .4, y: 9 + (n % 3) * 1.1 }; });
const kapal = (() => { const g = new T.Group(), k = new Kumpul(); perahu(k, 0, 0, 0); const m = k.jadi(); g.add(m); const c = cahaya(3); c.position.set(0, .4, -1.4); g.add(c); adegan.add(g); return g; })();
const PK = PUL.findIndex((p) => p.m === 6), kupu = Array.from({ length: 7 }, (_, n) => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: [0xffc65a, 0xff8fb0, 0xbfe8ff][n % 3], side: T.DoubleSide }), sy = [-1, 1].map((a) => { const q = new T.PlaneGeometry(.34, .42); q.translate(a * .17, 0, 0); q.rotateX(-Math.PI / 2); const w = new T.Mesh(q, m); g.add(w); return w; }); g.visible = false; if (PK >= 0) pulau[PK].g.add(g); return { g, sy, f: n * .9 }; });

/* percikan: satu kumpulan titik untuk semua ledakan cahaya */
const P = (() => { const n = 420, pos = new Float32Array(n * 3).fill(-99), kol = new Float32Array(n * 3), v = new Float32Array(n * 3), u = new Float32Array(n), dasar = new Float32Array(n * 3), g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("color", new T.BufferAttribute(kol, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: texCahaya, size: .75, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.frustumCulled = false; adegan.add(m);
  let k = 0; const c = new T.Color();
  return { letus(x, y, z, warna, jml, laju, naik = 0) { for (let i = 0; i < jml; i++) { k = (k + 1) % n; const a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), l = laju * (.55 + Math.random() * .45), q = k * 3; pos[q] = x; pos[q + 1] = y; pos[q + 2] = z; v[q] = Math.sin(b) * Math.cos(a) * l; v[q + 1] = Math.cos(b) * l + naik; v[q + 2] = Math.sin(b) * Math.sin(a) * l; u[k] = 1; c.set(Array.isArray(warna) ? warna[i % warna.length] : warna); dasar[q] = c.r; dasar[q + 1] = c.g; dasar[q + 2] = c.b; } },
    jalan(dt) { for (let i = 0; i < n; i++) { if (u[i] <= 0) continue; const q = i * 3; u[i] -= dt * .75; v[q + 1] -= 4.2 * dt; const r = 1 - 1.3 * dt; v[q] *= r; v[q + 1] *= r; v[q + 2] *= r; pos[q] += v[q] * dt; pos[q + 1] += v[q + 1] * dt; pos[q + 2] += v[q + 2] * dt; const o = Math.max(0, u[i]); kol[q] = dasar[q] * o; kol[q + 1] = dasar[q + 1] * o; kol[q + 2] = dasar[q + 2] * o; if (u[i] <= 0) pos[q + 1] = -99; } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; } }; })();
const bara = Array.from({ length: 14 }, () => { const c = cahaya(.7); c.visible = false; adegan.add(c); return { c, t: 9 }; });
const debu = (() => { const n = 90, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 44 - 22; p[i * 3 + 1] = Math.random() * 7 + .4; p[i * 3 + 2] = Math.random() * 44 - 22; } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: texCahaya, color: 0xffd98a, size: .34, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.frustumCulled = false; adegan.add(m); return m; })();
const panah = new T.Mesh(new T.ConeGeometry(.5, .9, 4), new T.MeshBasicMaterial({ color: 0xffc65a, fog: false })); panah.rotation.x = Math.PI; panah.visible = false; adegan.add(panah);

/* ── Keadaan permainan ── S.i = pulau, S.k = soal ke berapa di pulau itu ── */
const AWAL = () => ({ i: 0, k: 0, jawab: [], tuntas: [], x: 0, z: 6.2, y: 0, vy: 0, arah: 0, jalur: [], tujuan: null, dekat: -1, tampil: -1, kunang: 0, fajar: 0, fajarT: 0, selesai: false, jeda: 0, lepas: false, sinema: 0, sorak: 0, angkat: 0, poin: 0, runtun: 0, runtunMaks: 0, panel: false, isi: null, peti: 0, api: 0, sejak: Date.now(), sampai: null, bawa: -1, gerak: null, bw: 0, siap: -1, sisa: 0, pilih: -1 });
const S = Object.assign({ mode: null, pi: false, langkah: 0, kecepatan: 0, atas: 0 }, AWAL());
const K = { yaw: 0, pitch: .42, pos: new T.Vector3(0, 6, 18), lihat: new T.Vector3() };
const tekan = {}, tuas = { x: 0, y: 0, id: null }, jam = [];
let mutuKini = 2, label = [], titik = [], t0 = 0, waktu = 0, batasLabel = 150;
const HALUS = matchMedia("(pointer:fine)").matches;
const nanti = (f, ms) => { const m = S.sejak; jam.push(setTimeout(() => m === S.sejak && f(), ms)); };
const noKini = () => PUL[S.i].q[Math.min(S.k, PUL[S.i].q.length - 1)], soalKini = () => SOAL[noKini()];
const belum = () => !!S.mode && S.tampil === noKini() && S.jawab[S.tampil] === undefined;
/* tempat berdiri di depan benda soal, dan jarak samping untuk memutarinya */
const BERDIRI = { isian: [0, 1], jodoh: [0, 3.4], uraian: [0, .6] }, SAMPING = { isian: 3.6, jodoh: 1.3, urut: 4.9, uraian: 2.6 };

function bolehInjak(x, z) {
  for (let i = 0; i < N; i++) { const lz = z - pz(i), j = soalAwal(i).j;
    if (Math.hypot(x, lz) < 7.7) { if (Math.hypot(x, lz + 6) < 1.4) return false; if (j === "isian" && !S.tuntas[i] && Math.abs(x) < 3 && Math.abs(lz + 2.7) < 1) return false; if (j === "uraian" && Math.hypot(x, lz + 2.4) < 1.6) return false; if (j === "jodoh" && Math.abs(Math.abs(x) - 3.4) < 1.25 && lz > -4.4 && lz < 2.6) return false;
      if (j === "urut" && !S.tuntas[i] && pulau[i].alat.balok.some((b) => b.n !== S.bawa && Math.hypot(x - b.x, lz - b.z) < .95 && Math.hypot(x - b.x, lz - b.z) < Math.hypot(S.x - b.x, S.z - pz(i) - b.z))) return false;
      if (i === PETI && Math.hypot(x - 5.6, lz + 4.4) < 1.2) return false; return true; }
    if (S.tuntas[i] && i < N - 1 && Math.abs(x) < 1.35 && lz <= -7 && lz > -JARAK + 7) return pulau[i].jembatan > 1.1; }
  return false;
}
function mulai(mode) {
  jam.splice(0).forEach(clearTimeout); lepasBalok(); Object.assign(S, AWAL(), { mode }); S.sejak += Math.random();
  pulau.forEach((p, i) => { p.nyala = p.target = 0; p.jembatan = -1; p.bangunJ = false; p.papan.forEach((m) => { m.visible = false; }); pasangPads(p, soalAwal(i)); p.kn.forEach((k) => { k.ada = k.c.visible = true; }); p.warga.forEach((w) => { w.k = 0; });
    const a = p.alat; if (a.papan) a.papan.tulis("…"); if (a.balok) acakBalok(a); if (a.tali) a.tali.forEach((t) => { t.visible = false; }); if (a.kiri) [...a.kiri, ...a.kanan].forEach((o) => o.material.color.set(0xcfc3dd)); });
  warnaLentera(0); unta.minum = unta.t = 0; kucing.x = 2.4; kucing.z = 6; tokoh.forEach((t, n) => { t.g.visible = (n === 1) === S.pi; }); K.yaw = 0; K.pitch = .42;
  $("menu").hidden = $("hasil").hidden = true; $("hud").hidden = false; $("soal").hidden = $("opsi").hidden = true; aksi(null); hapusLabel(); tata(); gambarLampu(); if (DATA) DATA.mulai();
}
function tata() { const j = S.mode === "jelajah" && !S.panel; document.body.className = (S.mode === "ujian" ? "ujian" : j ? "jalan" : "") + (S.panel ? " panelan" : ""); $("tuas").hidden = $("lompat").hidden = !j || S.selesai; }
function keMenu() { jam.splice(0).forEach(clearTimeout); lepasBalok(); Object.assign(S, AWAL(), { mode: null, x: 1.6, z: 4.6, arah: Math.PI + .5 }); pulau.forEach((p, i) => { p.target = 0; p.jembatan = -1; p.bangunJ = false; p.papan.forEach((m) => { m.visible = false; }); pasangPads(p, soalAwal(i)); if (p.alat.balok) acakBalok(p.alat); }); hapusLabel(); $("hud").hidden = $("hasil").hidden = true; $("menu").hidden = false; document.body.className = ""; tulisFps(); }
function gambarLampu() { const isi = S.jawab.filter((x) => x !== undefined).length; $("lampu").innerHTML = (M > 10 ? PUL.map((p, i) => [S.tuntas[i], i === S.i]) : SOAL.map((_, i) => [S.jawab[i] !== undefined, i === S.tampil])).map(([a, b]) => `<i class="${a ? "nyala" : b ? "kini" : ""}"></i>`).join("") + `<span id="poin">${S.mode === "jelajah" && !RAHASIA ? S.poin : `${isi}/${M}`}</span>`; }
function hapusLabel() { $("label").innerHTML = ""; label = []; titik = []; }
function seru(a, b = "") { const e = $("seru"); e.className = ""; e.innerHTML = aman(a) + (b ? `<small>${aman(b)}</small>` : ""); void e.offsetWidth; e.className = "ada"; }
let aksiF = null, aksiG = null;
function aksi(t, f) { $("aksi").hidden = !t; if (t) $("aksi").textContent = t; aksiF = t ? f : null; aksi2(null); }
function aksi2(t, f) { $("aksi2").hidden = !t; if (t) $("aksi2").textContent = t; aksiG = t ? f : null; }
$("aksi").onclick = () => aksiF && aksiF(); $("aksi2").onclick = () => aksiG && aksiG();
const adaAr = (t) => /[\u0600-\u06FF]/.test(t), pjg = (t) => String(t).replace(/[\u064B-\u065F\u0670]/g, "").length;
const petik = (t) => (adaAr(t) && !/[A-Za-z]/.test(t) ? `<span class="ar" lang="ar">${aman(t)}</span>` : `<span>${teks(t)}</span>`);
const PETUNJUK = { pg: "pilih satu", bs: "pilih benar atau salah", pgk: "boleh lebih dari satu", isian: "ketik jawabannya", jodoh: "pasangkan kiri dan kanan", urut: "angkat balok, taruh sesuai urutan", uraian: "tulis dengan kalimatmu" };
const BUKA = { isian: "Tulis di prasasti", jodoh: "Pasang tali cahaya", uraian: "Tulis di kitab" };
const huruf = (w, h) => `<i class="huruf" style="background:${w}">${h}</i>`;
function tampilSoal() {
  const no = noKini(), s = SOAL[no], i = S.i, p = pulau[i]; S.tampil = no; S.baru = waktu + (S.k ? 1.2 : 0); S.pilih = S.siap = -1; S.dekat = -2; S.panel = false; tata(); pasangPads(p, s); hapusLabel(); aksi(null); $("opsi").hidden = true; $("opsi").onclick = null;
  $("soal").className = ""; $("soal").hidden = false; $("soal").scrollTop = 0; $("daftar").innerHTML = ""; $("daftar").className = "";
  $("s-ket").innerHTML = `Soal ${no + 1} dari ${M}, ${PETUNJUK[s.j]}${s.ket ? `. ${aman(s.ket)}` : ""}`; const ar = adaAr(s.t) && !/[A-Za-z]/.test(s.t); $("s-teks").className = ar ? "ar" : ""; $("s-teks").innerHTML = ar ? aman(s.t) : teks(s.t);
  $("s-baca").hidden = !s.teks; $("soal").style.maxHeight = s.teks ? "57vh" : ""; $("s-baca").className = s.teks && adaAr(s.teks) ? "ar" : ""; $("s-baca").textContent = s.teks || "";
  S.sisa = DATA && DATA.detik ? DATA.detik : 0; $("jam").hidden = !S.sisa; gambarLampu(); S.banyak = false;
  if (TAPAK(s)) {
    if (S.mode === "ujian") { $("opsi").className = Math.max(...s.o.map(pjg)) > 20 ? "satu" : ""; $("opsi").innerHTML = p.pads.map((q, n) => `<button class="opsi" data-n="${n}">${huruf(q.w, q.h)}${petik(s.o[n])}</button>`).join(""); $("opsi").hidden = false; }
    else { S.banyak = s.o.length > 4 || s.o.some((o) => pjg(o) > 14); daftar(s, p.pads.map((q) => [q.w, q.h]));
      $("label").innerHTML = p.pads.map((q, n) => `<button class="label${S.banyak ? " polos" : ""}" data-n="${n}" aria-label="Pilihan ${q.h}">${huruf(q.w, q.h)}${S.banyak ? "" : petik(s.o[n])}</button>`).join(""); titik = p.pads.map((q) => () => [q.x, 1.05, q.z]); }
  } else if (s.j === "urut") { S.banyak = s.o.some((o) => pjg(o) > 14); daftar(s, s.o.map((_, n) => [WARNA[n], HURUF[n]])); const a = p.alat;
    $("label").innerHTML = a.balok.map((b) => `<button class="label polos" data-b="${b.n}" aria-label="Balok ${HURUF[b.n]}">${huruf(WARNA[b.n], HURUF[b.n])}</button>`).join("") + a.slot.map((_, k) => `<button class="label slot" data-s="${k}" aria-label="Alas nomor ${k + 1}">${k + 1}</button>`).join("");
    titik = [...a.balok.map((b) => () => (S.bawa >= 0 || S.gerak ? null : [b.b.position.x, b.b.position.y + 1, b.b.position.z])), ...a.slot.map((q) => () => (S.bawa < 0 || S.gerak ? null : [q.x, q.isi < 0 ? .5 : 1.9, q.z]))];
  } else { S.isi = s.j === "jodoh" ? { k: s.ki.map(() => -1), aktif: 0, f: [0, 0] } : ""; if (S.mode === "ujian") { keBenda(); bukaPanel(); } else aksi(BUKA[s.j], () => { keBenda(); bukaPanel(); }); }
  label = [...$("label").children]; batasLabel = $("soal").getBoundingClientRect().bottom + 6;
}
function daftar(s, w) { if (!S.banyak) return; $("daftar").className = s.o.every((o) => pjg(o) <= 14) ? "dua2" : ""; $("daftar").innerHTML = s.o.map((o, n) => `<button data-${s.j === "urut" ? "b" : "n"}="${n}">${huruf(...w[n])}${petik(o)}</button>`).join(""); }
function keBenda() { const b = BERDIRI[soalKini().j]; S.jalur = [[b[0], pz(S.i) + b[1]]]; S.tujuan = null; }
for (const id of ["opsi", "label", "daftar"]) $(id).addEventListener("click", (e) => { const b = e.target.closest("[data-n],[data-b],[data-s]"); if (!b || !belum()) return; b.blur(); if (b.dataset.n !== undefined && TAPAK(soalKini())) keTapak(+b.dataset.n); else if (b.dataset.b !== undefined) klikBalok(+b.dataset.b); else if (b.dataset.s !== undefined) klikAlas(+b.dataset.s); });
/* siap = true: hanya berdiri di tapak, jawabannya baru dikirim dengan Enter */
function keTapak(n, siap) { const p = pulau[S.i].pads[n]; if (!p) return; bunyi.pilih(); S.jalur = [[p.x, p.z + pz(S.i)]]; if (Math.abs(p.x - S.x) > 3 && Math.abs(S.z - pz(S.i) + 6) < 1.5) S.jalur.unshift([Math.sign(p.x || 1) * 3, pz(S.i) - 4]); S.tujuan = siap ? null : n; S.siap = siap ? n : -1; if (siap) tandai([n]); }
const tandai = (l) => document.querySelectorAll("[data-n]").forEach((b) => b.classList.toggle("pilih", l.includes(+b.dataset.n)));
function injak(n) { const s = soalKini(), P0 = pulau[S.i].pads, p = P0[n]; if (s.j !== "pgk") return jawab([n]); p.pilih = !p.pilih; bunyi.pilih(); tandai(P0.map((q, k) => (q.pilih ? k : -1))); S.dekat = -2; }

/* ── Mengurutkan: tokoh mengangkat, membawa, dan menaruh balok ── */
const alatU = () => pulau[S.i].alat, alasDari = (n) => alatU().slot.findIndex((q) => q.isi === n);
function jalanKe(x, z, f) { S.tujuan = null; S.jalur = [[x, z + pz(S.i)]]; S.sampai = f; }
function klikBalok(n) { if (S.gerak || n === S.bawa) return; const b = alatU().balok[n], k = alasDari(n); if (S.bawa >= 0) { if (k >= 0) klikAlas(k); return; } bunyi.pilih(); jalanKe(b.x, b.z + 1.3, () => ambil(n)); }
function klikAlas(k) { if (S.gerak) return; const q = alatU().slot[k]; if (S.bawa < 0) { if (q.isi >= 0) klikBalok(q.isi); return; } bunyi.pilih(); jalanKe(q.x, q.z + 1.3, () => taruh(k)); }
function ambil(n) { if (S.gerak || S.bawa >= 0) return; const b = alatU().balok[n], k = alasDari(n); if (k >= 0) alatU().slot[k].isi = -1; S.jalur = []; S.bawa = n; S.gerak = { ambil: true, t: 0, x: b.x, z: b.z, ry: b.ry }; bunyi.pilih(); S.dekat = -2; }
function taruh(k) { if (S.gerak || S.bawa < 0) return; const a = alatU(), b = a.balok[S.bawa]; let x, z, ry = 0;
  if (k >= 0) { const q = a.slot[k]; if (q.isi >= 0) { const o = a.balok[q.isi], bebas = a.slot.findIndex((v) => v.isi < 0); if (bebas >= 0) { a.slot[bebas].isi = o.n; o.x = a.slot[bebas].x; o.z = a.slot[bebas].z; o.ry = 0; } } q.isi = b.n; x = q.x; z = q.z; }
  else { x = S.x - Math.sin(S.arah) * 1.3; z = S.z - pz(S.i) - Math.cos(S.arah) * 1.3; const r = Math.hypot(x, z); if (r > 6.8) { x *= 6.8 / r; z *= 6.8 / r; } ry = S.arah; }
  b.x = x; b.z = z; b.ry = ry; S.jalur = []; S.gerak = { t: 0, x, z, ry }; S.dekat = -2; }
function lepasBalok() { S.bawa = -1; S.gerak = null; S.bw = 0; }
const naikTurun = (q) => q * q * (3 - 2 * q);
/* satu langkah gerak balok; mengembalikan seberapa dalam tokoh membungkuk (0–1) */
function langkahBalok(dt) {
  let bungkuk = 0, tinggi = S.bawa >= 0 ? 1 : 0; const g = S.gerak;
  if (g) { g.t = Math.min(1, g.t + dt / 1.05); const q = g.ambil ? g.t : 1 - g.t; bungkuk = q < .34 ? naikTurun(q / .34) : 1 - naikTurun(clamp((q - .34) / .4, 0, 1)); tinggi = naikTurun(clamp((q - .34) / .62, 0, 1)); S.arah = sudut(S.arah, Math.atan2(S.x - g.x, S.z - pz(S.i) - g.z), 12, dt); }
  S.bw = tinggi; const i = S.i;
  pulau.forEach((p, n) => { p.lama = S.tuntas[n] ? (p.lama || 0) + dt : 0; p.turun = halus(p.turun || 0, p.lama > 1.9 ? 1 : 0, p.lama ? 2.2 : 20, dt); if (p.alat.batu) p.alat.batu.position.y = -p.turun * 3.6; if (!p.alat.balok || !p.g.visible) return; p.alat.balok.forEach((b) => { const o = b.b.position;
    if (n === i && b.n === S.bawa) { const f = g ? naikTurun(clamp((tinggi - .1) / .8, 0, 1)) : 1, gx = g ? g.x : S.x, gz = g ? g.z : S.z - pz(i), ay = Math.sin(S.langkah * 2) * .04 * clamp(S.kecepatan / 4, 0, 1); o.set(lerp(gx, S.x, f), lerp(BL.h / 2 + .13, BL.pegang + ay + S.y, tinggi) , lerp(gz, S.z - pz(i), f)); b.b.rotation.set(0, S.arah + (g ? sudutDekat(g.ry - S.arah) * (1 - f) : 0), g ? 0 : Math.sin(S.langkah) * .03); }
    else { const dx = b.x - o.x, dz = b.z - o.z, j = Math.hypot(dx, dz); o.x = halus(o.x, b.x, 6, dt); o.z = halus(o.z, b.z, 6, dt); o.y = BL.h / 2 + (b.z < -2 ? .13 : .06) + Math.min(1.1, j) + (S.tuntas[n] ? Math.abs(Math.sin(waktu * 2.4 + b.x)) * .12 : 0) - p.turun * 1.7; b.b.rotation.set(0, sudut(b.b.rotation.y, b.ry, 8, dt), 0); } }); });
  if (g && g.t >= 1) { S.gerak = null; S.dekat = -2; if (!g.ambil) { S.bawa = -1; S.bw = 0; derau(180, .16, .5, 1); P.letus(g.x, .15, g.z + pz(i), "#8a6a4a", 14, 2.2, .4); } }
  return bungkuk;
}
const sudutDekat = (d) => { d %= Math.PI * 2; return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
function aksiBalok() { // tombol yang sesuai dengan tempat tokoh berdiri
  if (S.gerak || S.jalur.length) { if (S.dekat !== "sibuk") { S.dekat = "sibuk"; aksi(null); } return; }
  const a = alatU(), lx = S.x, lz = S.z - pz(S.i), s = soalKini(), near = (l, r) => l.map((q, n) => [Math.hypot(q.x - lx, q.z - lz), n]).filter((q) => q[0] < r).sort((x, y) => x[0] - y[0])[0], penuh = S.bawa < 0 && a.slot.every((q) => q.isi >= 0);
  const k = S.bawa >= 0 ? near(a.slot, 1.9) : near(a.balok, 1.9), kode = `${S.bawa}|${k ? k[1] : "-"}|${penuh}`; if (kode === S.dekat) return; S.dekat = kode;
  const nm = (n) => (pjg(s.o[n]) > 14 ? `balok ${HURUF[n]}` : s.o[n]);
  if (penuh) { aksi("Kirim susunan", () => jawab(a.slot.map((q) => q.isi))); if (k && S.mode === "jelajah") aksi2(`Angkat ${nm(k[1])}`, () => ambil(k[1])); }
  else if (S.bawa >= 0) { if (k) aksi(`Taruh di nomor ${k[1] + 1}`, () => taruh(k[1])); else if (S.mode === "jelajah") aksi("Turunkan balok", () => taruh(-1)); else aksi(null); } else if (k && S.mode === "jelajah") aksi(`Angkat ${nm(k[1])}`, () => ambil(k[1])); else aksi(null);
}

/* ── Panel untuk isian, menjodohkan, dan uraian ── */
function bukaPanel() {
  const i = S.i, s = soalKini(), a = pulau[i].alat, o = $("opsi"); S.panel = true; aksi(null); tata(); o.className = "satu"; o.innerHTML = ""; o.hidden = false;
  const kaki = (siap, ket) => `<div class="ket"><span>${ket}</span></div><button class="utama" data-kirim ${siap ? "" : "disabled"}>Kirim jawaban${HALUS ? " (Enter)" : ""}</button>`;
  const kata = () => S.isi.trim().split(/\s+/).filter(Boolean).length;
  const segar = () => { const b = o.querySelector("[data-kirim]"), v = S.isi; if (s.j === "isian") { b.disabled = !v.trim(); a.papan.tulis(v.trim() || "…"); } else { const n = kata(); b.disabled = n < 3; o.querySelector(".ket span").textContent = n < 3 ? "Tulis sedikitnya 3 kata" : `${n} kata${HALUS ? ". Baris baru: Shift + Enter" : ""}`; } };
  if (s.j === "isian") o.innerHTML = `<div class="panel"><input id="ketik" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" maxlength="60" placeholder="Jawabanmu" aria-label="Jawabanmu">${kaki(false, "Tulisanmu muncul di prasasti")}</div>`;
  if (s.j === "uraian") o.innerHTML = `<div class="panel"><textarea id="ketik" rows="3" maxlength="1500" placeholder="Tulis jawabanmu di sini" aria-label="Jawaban uraian"></textarea>${kaki(false, "Tulis sedikitnya 3 kata")}</div>`;
  const ketik = $("ketik"); if (ketik) { ketik.value = S.isi; ketik.oninput = () => { S.isi = ketik.value; segar(); if (s.j === "uraian") a.kilau = 1; }; ketik.onkeydown = (e) => { e.stopPropagation(); if (e.key !== "Enter" || e.isComposing || e.repeat) return; if (s.j === "isian" ? S.isi.trim() : HALUS && !e.shiftKey) { e.preventDefault(); if (s.j === "isian" || kata() >= 3) jawab(S.isi.trim()); } }; segar(); if (HALUS) ketik.focus(); }
  const lukis = () => { const v = S.isi; let h = ""; s.ki.forEach((t, n) => { const m = v.k.indexOf(n), fk = (c) => (HALUS && v.f[0] === c && v.f[1] === n ? " fokus" : ""), no = (x) => (HALUS ? `<i>${x}</i>` : ""); h += `<button data-ki="${n}" class="${v.k[n] >= 0 ? "ada" : ""}${v.aktif === n ? " aktif" : ""}${fk(0)}" style="${v.k[n] >= 0 ? `background:${WARNA[n]}` : ""}">${no(n + 1)}${petik(t)}</button><button data-ka="${n}" class="${m >= 0 ? "ada" : ""}${fk(1)}" style="${m >= 0 ? `background:${WARNA[m]}` : ""}">${no(HURUF[n])}${petik(s.ka[n])}</button>`; });
    o.innerHTML = `<div class="panel"><div class="pasang">${h}</div>${kaki(v.k.every((x) => x >= 0), HALUS ? "Ketik angka lalu huruf, misalnya 1 lalu B. Bisa juga tombol panah dan spasi" : "Ketuk kata di kiri, lalu pasangannya di kanan")}</div>`;
    a.tali.forEach((t, n) => { const m = v.k[n]; t.visible = m >= 0; a.kiri[n].material.color.set(m >= 0 ? WARNA[n] : 0xcfc3dd); a.kanan[n].material.color.set(v.k.includes(n) ? WARNA[v.k.indexOf(n)] : 0xcfc3dd); if (m < 0) return; const A = a.kiri[n].position, B = a.kanan[m].position; t.material.color.set(WARNA[n]); t.position.copy(A).lerp(B, .5); t.scale.set(1, 1, A.distanceTo(B)); t.lookAt(new T.Vector3(B.x, B.y, B.z + pz(i))); }); };
  const kiri = (n) => { const v = S.isi; v.aktif = n; v.k[n] = -1; v.f = [1, v.f[1]]; bunyi.pilih(); lukis(); }, kanan = (n) => { const v = S.isi, m = v.k.indexOf(n); if (m >= 0) v.k[m] = -1; if (v.aktif < 0) v.aktif = Math.max(0, v.k.indexOf(-1)); v.k[v.aktif] = n; v.aktif = v.k.indexOf(-1); v.f = [0, v.aktif < 0 ? v.f[1] : v.aktif]; bunyi.kunang(); lukis(); };
  if (s.j === "jodoh") { lukis(); S.tombol = (e) => { const v = S.isi, L = s.ki.length, n = +e.key - 1, h = HURUF.indexOf(e.key.toUpperCase()); if (e.key === "Enter") { if (v.k.every((x) => x >= 0)) jawab(v.k.slice()); else (v.f[0] ? kanan : kiri)(v.f[1]); } else if (e.key === " ") (v.f[0] ? kanan : kiri)(v.f[1]); else if (n >= 0 && n < L) { v.f[1] = n; kiri(n); } else if (h >= 0 && h < L) kanan(h); else if (/^Arrow/.test(e.key)) { const d = e.key.slice(5); if (d === "Up" || d === "Down") v.f[1] = (v.f[1] + (d === "Up" ? L - 1 : 1)) % L; else v.f[0] = d === "Right" ? 1 : 0; lukis(); } else return false; return true; }; }
  o.onclick = (e) => { const b = e.target.closest("button"); if (!b || !belum()) return; const d = b.dataset; if (d.ki !== undefined) kiri(+d.ki); else if (d.ka !== undefined) kanan(+d.ka); else if ("kirim" in d) jawab(s.j === "jodoh" ? S.isi.k.slice() : S.isi.trim()); };
}

/* ── Penilaian contoh (di ujian sungguhan dihitung di server) ── */
const rapi = (t) => String(t).toLowerCase().replace(/[.\s]+/g, " ").trim();
function nilaiSoal(s, d) {
  if (d === null) return 0; if (s.j === "uraian") return null; if (s.j === "isian") return s.b.map(rapi).includes(rapi(d)) ? 1 : 0;
  if (s.j === "jodoh" || s.j === "urut") return d.filter((x, n) => x === s.b[n]).length / s.b.length;
  if (s.j === "pgk") return Math.max(0, d.reduce((a, x) => a + (s.b.includes(x) ? 1 : -1), 0) / s.b.length); return d[0] === s.b[0] ? 1 : 0;
}
const STATUS = { benar: ["Benar", "#1f8a6d"], sebagian: ["Sebagian", "#d98a1f"], salah: ["Belum tepat", "#d9483b"], tunggu: ["Dinilai guru", "#6a5fb0"] };
function jawabTeks(s, d) { if (d === null) return "Waktu habis"; if (s.j === "isian") return aman(d); if (s.j === "uraian") return teks(d); if (s.j === "jodoh") return d.map((x, n) => `${teks(s.ki[n])} = ${teks(s.ka[x])}`).join("<br>"); if (s.j === "urut") return d.map((x, n) => `${n + 1}. ${teks(s.o[x])}`).join("<br>"); return d.slice().sort().map((x) => `${s.j === "bs" ? "" : HURUF[x] + ". "}${teks(s.o[x])}`).join("<br>"); }
function jawab(d) {
  const no = noKini(), i = S.i, s = SOAL[no], p = pulau[i]; if (!belum()) return; const n = nilaiSoal(s, d), st = n === null ? "tunggu" : n === 1 ? "benar" : n > 0 ? "sebagian" : "salah", latih = S.mode === "jelajah", buka = latih && !RAHASIA;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  S.jawab[no] = { d, n, st }; const q = PUL[i].q, tuntas = S.k >= q.length - 1; p.target = (S.k + 1) / q.length; S.fajarT = (no + 1) / M; hapusLabel(); $("opsi").hidden = true; $("opsi").onclick = null; S.tombol = null; aksi(null); S.jalur = []; S.tujuan = null; S.sampai = null; S.panel = false; S.siap = -1; tata(); S.angkat = tuntas ? 1.5 : .7; if (DATA) DATA.jawab(no, d === null ? -1 : d[0]);
  const t = tokohKini(), a = new T.Vector3(); t.lt.getWorldPosition(a); bara.forEach((b, k) => { b.t = -k * .05; b.a = a.clone(); b.k = pz(i); b.r = Math.random() * 6.283; }); $("jam").hidden = true;
  if (tuntas) { S.tuntas[i] = true; bunyi.nyala(); S.sinema = latih ? 2.6 : 1.7; S.sinemaP = i; nanti(() => P.letus(0, 4, pz(i) - 6, ["#ffc65a", "#ff8f4a", "#fff0c0"], mutuKini ? 60 : 30, 5, 2), 850); if (i < N - 1) { p.jembatan = latih ? -.9 : 0; p.bangunJ = true; } if (soalAwal(i) && PUL[i].m === 2 && (!buka || st === "benar")) { unta.minum = 1; if (latih) { S.sinema = 4.2; S.sinemaP = "unta"; } } }
  else bunyi.kunang();
  $("daftar").innerHTML = ""; $("s-teks").className = ""; $("s-baca").hidden = true;
  const jalan = i < N - 1 ? "Jembatan terbuka. Berjalanlah ke pulau berikutnya." : "";
  if (buka) {
    let dapat = 0; if (st === "benar") { S.runtun++; S.runtunMaks = Math.max(S.runtunMaks, S.runtun); dapat = 100 + Math.min(4, S.runtun - 1) * 25; } else { if (st !== "tunggu") S.runtun = 0; dapat = st === "sebagian" ? Math.round(n * 100) : st === "tunggu" ? 50 : 10; } S.poin += dapat;
    $("soal").className = st === "tunggu" ? "" : st; $("s-ket").textContent = `${{ benar: "Tepat!", sebagian: `${Math.round(n * 100)}% tepat.`, salah: "Belum tepat.", tunggu: "Tersimpan." }[st]} +${dapat} cahaya. ${tuntas ? jalan : ""}`; $("s-teks").innerHTML = (st === "salah" || st === "sebagian" ? `Jawabannya: ${jawabTeks(s, s.j === "isian" ? s.b[0] : s.b).replace(/<br>/g, ", ")}. ` : "") + teks(s.p || "");
    if (st === "benar") { S.sorak = 1.6; seru(S.runtun > 1 ? `Beruntun ${S.runtun}×` : ["Mumtaz!", S.pi ? "Ahsanti!" : "Ahsanta!", "Jayyid!"][no % 3], `+${dapat} cahaya`); } else if (st === "salah") bunyi.salah();
    if (!tuntas) nanti(() => aksi("Soal berikutnya", berikut), 900); else if (i === N - 1) nanti(() => aksi("Lihat fajar", tamat), 2100);
  } else {
    $("s-ket").textContent = d === null ? "Waktu habis" : "Jawaban tersimpan"; $("s-teks").textContent = tuntas ? (latih && jalan ? jalan : "Lentera menyala penuh.") : "Lentera makin terang."; if (latih && tuntas) S.sorak = 1.4;
    if (!latih) S.jeda = tuntas ? 1.9 : .8; else if (!tuntas) nanti(berikut, 800); else if (i === N - 1) nanti(tamat, 2200);
  }
  gambarLampu();
}
function berikut() { S.k++; tampilSoal(); }
const LENTERA = [["Emas", "#ffd35a", 0xffa53d, 0xffb45e], ["Toska", "#6fe8cf", 0x1fd0b0, 0x5ff0d0], ["Mawar", "#ff9fc4", 0xff5f9a, 0xff8fc0]];
function warnaLentera(n) { tokoh.forEach((t) => { t.kaca.material.emissive.set(LENTERA[n][2]); t.kaca.material.color.set(LENTERA[n][1]); t.c.material.color.set(LENTERA[n][3]); }); lampu[0].color.set(LENTERA[n][3]); }
function bukaPeti() { aksi(null); S.jalur = [[4.1, pz(PETI) - 2.8]]; S.sampai = () => { S.peti = 1; bunyi.peti(); if (!RAHASIA) S.poin += 50; gambarLampu(); seru("Peti terbuka!", RAHASIA ? "" : "+50 cahaya"); P.letus(5.6, 1.4, pz(PETI) - 4.4, ["#ffc65a", "#fff0c0", "#6fe8cf", "#ff9fc4"], 60, 5, 3); S.sorak = 1.4;
  nanti(() => { S.panel = true; tata(); const o = $("opsi"); $("soal").className = ""; $("soal").hidden = false; $("s-ket").textContent = "Hadiahmu"; $("s-teks").textContent = "Pilih warna cahaya untuk lenteramu."; o.className = "satu"; o.hidden = false; o.innerHTML = `<div class="panel"><div class="warna">${LENTERA.map((l, n) => `<button data-w="${n}" style="background:${l[1]}">${HALUS ? `${n + 1}. ` : ""}${l[0]}</button>`).join("")}</div></div>`; const pilih = (n) => { warnaLentera(n); bunyi.kunang(); o.hidden = true; o.onclick = null; S.tombol = null; S.panel = false; S.angkat = 1.2; tata(); $("s-ket").textContent = "Lentera barumu sudah menyala"; $("s-teks").textContent = "Berjalanlah ke pulau berikutnya."; }; o.onclick = (e) => { const b = e.target.closest("[data-w]"); if (b) pilih(+b.dataset.w); }; S.tombol = (e) => { const n = +e.key - 1; if (!(n >= 0 && n < 3)) return false; pilih(n); return true; }; }, 1300); }; }
function lanjut() { // mode ketuk: tokoh berjalan sendiri
  if (S.i >= N - 1) return tamat(); const i = S.i, z = pz(i), j = soalAwal(i).j, l = S.x < 0 ? -1 : 1, m = SAMPING[j]; aksi(null); $("soal").hidden = true; S.sinema = 0;
  S.jalur = []; if (m && S.z > z - 3) { if (S.z > z + 2.4) S.jalur.push([m * l, z + 2.7]); S.jalur.push([m * l, z - 3.6]); } if (S.z > z - 6.5) S.jalur.push([2.7 * l, z - 5.2]); S.jalur.push([0, z - 8.6], [0, z - JARAK + 9], [0, z - JARAK + 5.6]); S.tujuan = null;
}
function tamat() { if (S.selesai) return; S.selesai = true; aksi(null); $("soal").hidden = true; S.jeda = 0; S.api = 5.2; S.sorak = 3; tata(); S.jalur = [[4.4, pz(N - 1) - 3]]; S.lama = Math.round((Date.now() - Math.floor(S.sejak)) / 1000); const kirim = DATA ? DATA.selesai() : null; nanti(async () => (DATA ? hasil(await kirim) : S.mode === "ujian" ? terkirim() : hasil()), DATA ? 3800 : 5200); }

/* ── Layar akhir ── */
const PREDIKAT = [[90, "Mumtaz!", "Hampir semua lentera bersinar penuh."], [75, "Jayyid jiddan!", "Bagus sekali, tinggal sedikit lagi."], [60, "Jayyid", "Sudah baik. Ulangi bagian yang belum tepat."], [0, "Ayo coba lagi", "Baca pembahasannya, lalu main sekali lagi."]];
function bukaHasil(h) { $("hud").hidden = true; $("h-isi").innerHTML = h; $("hasil").hidden = false; $("hasil").scrollTop = 0; $("h-isi").querySelectorAll("[data-ke]").forEach((b) => { b.onclick = () => ({ ulang: () => (DATA ? DATA.ulang() : mulai(S.mode)), menu: () => (DATA ? DATA.tutup() : keMenu()), nilai: () => hasil() })[b.dataset.ke](); }); tulisFps(); }
function terkirim() { bukaHasil(`<div style="padding-top:26px"><h2>Jawaban terkirim</h2><p class="sub">${M} dari ${M} soal terjawab. Di ujian sungguhan, layar ini menutup ujian. Nilai baru terlihat setelah guru membagikannya.</p><div class="dua"><button class="utama" data-ke="nilai">Lihat contoh nilai</button><button class="kedua" data-ke="menu">Ke menu</button></div></div>`); }
function hasil(r) { // r = poin dari server (hanya di dalam aplikasi)
  const J = S.jawab, bisa = J.filter((x) => x.n !== null), skor = Math.round(bisa.reduce((a, x) => a + x.n, 0) / bisa.length * 100), pr = PREDIKAT.find((x) => skor >= x[0]), jml = Object.keys(STATUS).map((k) => [k, J.filter((x) => x.st === k).length]).filter((x) => x[1] || x[0] === "benar" || x[0] === "salah");
  const tp = {}; J.forEach((x, i) => { if (x.n !== null && SOAL[i].topik) (tp[SOAL[i].topik] = tp[SOAL[i].topik] || []).push(x.n); }); const rata = Object.entries(tp).map(([t, v]) => [t, v.reduce((a, b) => a + b) / v.length]), kuat = rata.filter((x) => x[1] >= .99).map((x) => aman(x[0])), ulang = rata.filter((x) => x[1] < .99).sort((a, b) => a[1] - b[1]).map((x) => aman(x[0]));
  const waktuT = `${Math.floor(S.lama / 60)}:${String(S.lama % 60).padStart(2, "0")}`, latih = S.mode === "jelajah", tunggu = J.filter((x) => x.st === "tunggu").length, bnr = bisa.filter((x) => x.st === "benar").length;
  const angka = r && !r.galat ? [[`+${r.poin}`, "poin"], [r.total, "total poin"], [r.streak, "hari beruntun"]] : DATA ? [[`${bnr}/${M}`, "benar"], [waktuT, "waktu"], [`${S.kunang}/${N * 3}`, "kunang-kunang"]] : latih ? [[S.poin, "cahaya"], [`${S.runtunMaks}×`, "benar beruntun"], [`${S.kunang}/${N * 3}`, "kunang-kunang"]] : [[`${bnr}/${bisa.length}`, "benar penuh"], [waktuT, "waktu"], [`${M}/${M}`, "terjawab"]];
  bukaHasil(`<div id="cincin" style="--p:0;--w:${skor >= 75 ? "#1f8a6d" : skor >= 60 ? "#d98a1f" : "#d9483b"}"><div><b id="angka">0</b><small>dari 100</small></div></div>
    <h2>${pr[1]}</h2><p class="sub">${pr[2]}${tunggu ? ` Nilai sementara: ${tunggu} uraian menunggu guru.` : ""}${r && r.galat ? ` <b style="color:#a8431c">Poin belum tersimpan: ${aman(r.galat)}</b>` : ""}</p>
    <div class="bagi" aria-hidden="true">${jml.filter((x) => x[1]).map(([k, n]) => `<i style="--n:${n};background:${STATUS[k][1]}"></i>`).join("")}</div>
    <div class="jml" style="grid-template-columns:repeat(${jml.length},minmax(0,1fr))">${jml.map(([k, n]) => `<div><b style="color:${STATUS[k][1]}">${n}</b><span>${STATUS[k][0]}</span></div>`).join("")}</div>
    <div class="dapat">${angka.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join("")}</div>
    <div class="saran">${kuat.length ? `<p style="background:#dff5ea"><b style="color:#17684f">Sudah kuat</b>${kuat.join(", ")}</p>` : ""}${ulang.length ? `<p style="background:#ffe9d9"><b style="color:#a8431c">Perlu diulang</b>${ulang.join(", ")}</p>` : ""}</div>
    <div class="dua" style="margin:0 0 18px"><button class="utama" data-ke="ulang">Main lagi</button><button class="kedua" data-ke="menu">${DATA ? "Kembali" : "Ke menu"}</button></div>
    <h3>Jawabanmu</h3>${SOAL.map((s, i) => { const x = J[i], [nm, w] = STATUS[x.st]; return `<details><summary><i style="background:${w}">${i + 1}</i><div>${teks(s.t)}<small>${JENIS[s.j]}${s.topik ? `, ${aman(s.topik)}` : ""}</small></div><em style="color:${w}">${x.st === "sebagian" ? `${Math.round(x.n * 100)}%` : nm}</em></summary><div class="isi">${s.teks ? `<p>${teks(s.teks)}</p>` : ""}<div class="banding"><div><small>Jawabanmu</small>${jawabTeks(s, x.d)}</div>${s.b && x.st !== "benar" ? `<div class="kunci"><small>Jawaban tepat</small>${jawabTeks(s, s.j === "isian" ? s.b[0] : s.b)}</div>` : ""}</div>${s.p ? `<p>${teks(s.p)}</p>` : ""}</div></details>`; }).join("")}`);
  const c = $("cincin"), a = $("angka"), m = performance.now(), jalan = () => { if (!c.isConnected) return; const q = clamp((performance.now() - m) / 1100, 0, 1), v = skor * (1 - (1 - q) ** 3); c.style.setProperty("--p", v); a.textContent = Math.round(v); if (q < 1) requestAnimationFrame(jalan); }; jalan(); if (document.hidden) { c.style.setProperty("--p", skor); a.textContent = skor; }
}

/* ── Satu langkah dunia ── */
const v1 = new T.Vector3(), cA = new T.Color(), cB = new T.Color();
function langkah(dt) {
  waktu += dt; langitU.t.value = lautU.t.value = waktu; const t = tokohKini();
  if (S.mode && !$("hud").hidden) {
    let gx = 0, gz = 0;
    if (S.mode === "jelajah" && !S.selesai && !S.panel) { gx = (tekan.d ? 1 : 0) - (tekan.a ? 1 : 0) + tuas.x; gz = (tekan.s ? 1 : 0) - (tekan.w ? 1 : 0) + tuas.y; } if (S.gerak) gx = gz = 0;
    const pj = Math.hypot(gx, gz); let vx = 0, vz = 0;
    if (pj > .12) { S.jalur = []; S.tujuan = null; S.sampai = null; const q = Math.min(1, pj) * (S.bawa >= 0 ? 4.4 : 5.8) / pj, c = Math.cos(K.yaw), n = Math.sin(K.yaw); vx = (gx * c + gz * n) * q; vz = (-gx * n + gz * c) * q; if (!S.lepas) K.yaw = sudut(K.yaw, K.yaw - gx / Math.max(1, pj) * .9, 1.1, dt); }
    else if (S.jalur.length) { const [ax, az] = S.jalur[0], dx = ax - S.x, dz = az - S.z, j = Math.hypot(dx, dz), v = S.bawa >= 0 ? 5 : S.mode === "ujian" ? 8.4 : 7; if (j < .14 + v * dt) { S.x = ax; S.z = az; S.jalur.shift(); if (!S.jalur.length) { if (S.tujuan !== null) { const n = S.tujuan; S.tujuan = null; injak(n); } else if (S.sampai) { const f = S.sampai; S.sampai = null; f(); } } } else { vx = dx / j * v; vz = dz / j * v; } if (S.tuntas[S.i] && Math.abs(dz) > 2) K.yaw = sudut(K.yaw, 0, 2.4, dt); }
    const otomatis = S.jalur.length > 0, nx = S.x + vx * dt, nz = S.z + vz * dt;
    if (otomatis || bolehInjak(nx, nz)) { S.x = nx; S.z = nz; } else if (bolehInjak(nx, S.z)) S.x = nx; else if (bolehInjak(S.x, nz)) S.z = nz;
    S.kecepatan = halus(S.kecepatan, Math.hypot(vx, vz), 10, dt); if (vx || vz) S.arah = sudut(S.arah, Math.atan2(-vx, -vz), 11, dt); else if (!S.gerak && S.bawa < 0 && (S.selesai || S.angkat > 0 || S.panel)) S.arah = sudut(S.arah, S.panel || S.selesai ? 0 : Math.atan2(S.x, S.z - pz(S.i) + 6), 6, dt);
    S.vy -= 22 * dt; S.y = Math.max(0, S.y + S.vy * dt); if (S.y === 0) S.vy = 0;
    const di = clamp(Math.round(-S.z / JARAK), 0, N - 1);
    if (!S.tuntas[di] && Math.hypot(S.x, S.z - pz(di)) < 7.4 && (S.i !== di || S.tampil < 0)) { S.i = di; S.k = 0; tampilSoal(); }
    if (S.tuntas[di] && di === S.i && S.z < pz(di) - 14 && !$("soal").hidden) { $("soal").hidden = true; aksi(null); }
    if (belum() && S.sisa > 0) { S.sisa -= dt; const q = Math.max(0, Math.ceil(S.sisa)); if ($("jam").textContent !== String(q)) { $("jam").textContent = q; $("jam").className = q <= 5 ? "genting" : ""; } if (S.sisa <= 0) jawab(null); }
    if (S.mode === "jelajah" && S.i === PETI && S.tuntas[PETI] && !S.peti && !S.jalur.length && !S.panel) { const ada = Math.hypot(S.x - 5.6, S.z - pz(PETI) + 4.4) < 3.4; if (ada !== (S.dekat === "peti")) { S.dekat = ada ? "peti" : -1; aksi(ada ? "Buka peti hadiah" : null, bukaPeti); } }
    if (belum() && soalKini().j === "urut") aksiBalok();
    if (belum() && TAPAK(soalKini()) && S.tujuan === null && waktu > S.baru) {
      const s = soalKini(), ada = pulau[S.i].pads.map((p, q) => (p.pilih ? q : -1)).filter((q) => q >= 0), n = S.mode === "ujian" ? (s.j === "pgk" ? -1 : S.siap) : pulau[S.i].pads.findIndex((p) => Math.hypot(S.x - p.x, S.z - pz(S.i) - p.z) < 1.35), kode = n + "|" + ada;
      if (kode !== S.dekat) { S.dekat = kode; const p = pulau[S.i].pads[n]; if (n >= 0 && !(p.pilih && ada.length)) aksi(s.j === "bs" ? `Kirim: ${s.o[n]}` : s.j === "pgk" ? `Pilih ${p.h}` : `Kirim ${p.h}`, () => injak(n)); else if (ada.length) aksi(`Kirim ${ada.map((q) => HURUF[q]).join(" + ")}`, () => jawab(ada)); else aksi(null); }
    }
    if (S.jeda > 0 && (S.jeda -= dt) <= 0) (!S.tuntas[S.i] ? berikut : S.i >= N - 1 ? tamat : lanjut)();
    pulau[di].kn.forEach((k) => { if (S.mode === "jelajah" && k.ada && Math.hypot(S.x - k.x, S.z - pz(di) - k.z) < 1.1) { k.ada = k.c.visible = false; S.kunang++; S.poin += 5; bunyi.kunang(); P.letus(k.x, 1.2, k.z + pz(di), "#d8ff8a", 14, 2.6, 1); gambarLampu(); } });
  } else if (!S.selesai) S.kecepatan = 0;
  S.sorak = Math.max(0, S.sorak - dt); S.angkat = Math.max(0, S.angkat - dt); if (S.sorak > .2 && S.bawa < 0 && S.y === 0 && S.mode && S.kecepatan < .5) S.vy = 4.6;
  /* tokoh */
  const f = clamp(S.kecepatan / 5.6, 0, 1.3), l0 = S.langkah; S.langkah += dt * (4 + f * 7) * (f > .05 ? 1 : 0); const w = Math.sin(S.langkah) * f; if (S.mode && f > .3 && S.y === 0 && Math.floor(l0 / Math.PI) !== Math.floor(S.langkah / Math.PI)) { const lz = ((-S.z % JARAK) + JARAK) % JARAK; bunyi.langkah(lz > 11.5 && lz < 24.5); }
  t.g.position.set(S.x, S.y + .06, S.z); t.g.rotation.y = S.arah; const pegas = S.y > 0 ? clamp(S.vy * .012, -.05, .07) : 0; t.b.scale.set(1 - pegas, 1 + pegas, 1 - pegas); t.b.position.y = Math.abs(Math.cos(S.langkah)) * .08 * f + Math.sin(waktu * 2) * .01; t.b.rotation.x = -.11 * f; t.b.rotation.z = w * .06; t.b.rotation.y = w * .1;
  const ak = clamp(S.angkat * 3, 0, 1), sk = clamp(S.sorak * 3, 0, 1); t.kaki[0].rotation.x = w * .85; t.kaki[1].rotation.x = -w * .85; t.ki.rotation.x = halus(t.ki.rotation.x, sk ? 2.7 + Math.sin(waktu * 14) * .2 : -w * .8, 14, dt); t.ki.rotation.z = -.12 - sk * .25; t.ka.rotation.x = halus(t.ka.rotation.x, 1.15 + w * .14 + ak * 1.35, 9, dt); t.lt.rotation.x = -t.ka.rotation.x + Math.sin(waktu * 3) * .08 + w * .1;
  const bk = langkahBalok(dt), bw = S.bw, pegang = Math.max(bk, bw); if (pegang > 0) { const q = lerp(.75, 2.95, bw); t.ki.rotation.x = lerp(t.ki.rotation.x, q, pegang); t.ka.rotation.x = lerp(t.ka.rotation.x, q, pegang); t.ki.rotation.z = -.12 - .16 * pegang; t.ka.rotation.z = .16 * pegang; t.b.rotation.x -= .62 * bk; t.b.scale.y *= 1 - .17 * bk; } else t.ka.rotation.z = 0;
  if ((S.bawa >= 0) !== !!t.gantung) { t.gantung = S.bawa >= 0; if (t.gantung) { t.b.add(t.lt); t.lt.position.set(S.pi ? .66 : .5, 1.02, -.08); } else { t.ka.add(t.lt); t.lt.position.set(0, -.68, 0); } } if (t.gantung) t.lt.rotation.x = Math.sin(waktu * 3) * .1 + w * .25;
  if (S.y > 0 && !sk && bw < .1) { t.ki.rotation.z = -.9; t.kaki[0].rotation.x = .5; t.kaki[1].rotation.x = -.4; }
  /* kucing mengikuti dari belakang */
  { const bx = S.x + Math.sin(S.arah) * 1.5 + Math.cos(S.arah) * .9, bz = S.z + Math.cos(S.arah) * 1.5 - Math.sin(S.arah) * .9, dx = bx - kucing.x, dz = bz - kucing.z, j = Math.hypot(dx, dz); if (j > 30) { kucing.x = bx; kucing.z = bz; } const v = j > .7 ? Math.min(8.6, j * 2.6) : 0; kucing.v = halus(kucing.v, v, 8, dt); if (j > .01 && kucing.v > .1) { kucing.x += dx / j * kucing.v * dt; kucing.z += dz / j * kucing.v * dt; kucing.a = sudut(kucing.a, Math.atan2(-dx, -dz), 9, dt); }
    const lz = ((-kucing.z % JARAK) + JARAK) % JARAK; if (lz > 10 && lz < 26) kucing.x = clamp(kucing.x, -1.2, 1.2); kucing.f += dt * kucing.v * 3.2; const q = clamp(kucing.v / 3, 0, 1); kucing.g.position.set(kucing.x, .06 + Math.abs(Math.sin(kucing.f)) * .06 * q, kucing.z); kucing.g.rotation.y = kucing.a; kucing.kaki.forEach((k, n) => { k.rotation.x = Math.sin(kucing.f + (n === 0 || n === 3 ? 0 : Math.PI)) * .7 * q; }); kucing.e.rotation.z = Math.sin(waktu * 2.4) * .35; }
  /* pulau */
  const pusat = clamp(Math.round(-S.z / JARAK), 0, N - 1); [pusat - 1, pusat, pusat + 1].forEach((q, n) => { const p = pulau[q]; lautU.p.value[n].set(0, p ? pz(q) : 999, p ? p.nyala : 0); });
  pulau.forEach((p, i) => { p.g.visible = Math.abs(i - pusat) <= 1 || i === N - 1; p.nyala = halus(p.nyala, p.target, 1.8, p.target && bara[0].t < .55 && i === S.i ? 0 : dt); const n = p.nyala, kd = .92 + .08 * Math.sin(waktu * 7 + i);
    if (p.bangunJ) { const l = p.jembatan; p.jembatan += dt; p.papan.forEach((m, j) => { const q = clamp((p.jembatan - .5 - j * .07) / .45, 0, 1); m.visible = q > 0; const e = 1 - (1 - q) ** 3; m.position.y = -4 + 3.96 * e + Math.sin(q * Math.PI) * .5; if (l - .5 - j * .07 <= 0 && p.jembatan - .5 - j * .07 > 0) bunyi.papan(j); }); }
    if (!p.g.visible) return;
    p.matL.emissiveIntensity = n * 1.2 * kd; p.matJ.emissiveIntensity = clamp(n * 1.4 - .2, 0, 1); p.hl.material.opacity = n * .95 * kd; p.lantai.material.opacity = n * .3 * (1 - S.fajar * .85); p.lantai.scale.setScalar(.01 + n * 15);
    p.pads.forEach((q, j) => { const aktif = i === S.i && belum(), dekat = aktif && Math.hypot(S.x - q.x, S.z - pz(i) - q.z) < 1.35; q.m.position.y = halus(q.m.position.y, S.tuntas[i] ? -.16 : dekat ? .04 : .1, 9, dt); q.m.material.emissiveIntensity = q.pilih ? .95 : aktif ? .3 + .16 * Math.sin(waktu * 3 + j) : .1; });
    p.kn.forEach((k) => { k.c.position.y = 1.2 + Math.sin(waktu * 2 + k.f) * .25; });
    p.warga.forEach((o) => { o.k = halus(o.k, n > .5 ? 1 : 0, 3, dt); o.m.visible = o.k > .03 && (mutuKini > 0 || o.n === 1); if (!o.m.visible) return; const jl = .5 + .5 * Math.sin(waktu * .5 + o.a), g2 = Math.cos(waktu * .5 + o.a), ria = S.sorak > 0 && i === pusat; o.m.scale.setScalar(o.k); o.m.position.set(o.x + (jl - .5) * 1.2, ria ? Math.abs(Math.sin(waktu * 8 + o.a)) * .35 : Math.abs(Math.sin(waktu * 6 + o.a)) * .05, o.z); o.m.rotation.y = sudut(o.m.rotation.y, i === pusat ? Math.atan2(-(S.x - o.x), -(S.z - pz(i) - o.z)) : g2 > 0 ? -1.57 : 1.57, 4, dt); o.m.rotation.z = Math.sin(waktu * 6 + o.a) * .04; });
    const a = p.alat, sudah = S.tuntas[i];
    if (a.tali) a.tali.forEach((q, j) => { if (q.visible) q.material.opacity = .75 + .25 * Math.sin(waktu * 5 + j); });
    if (a.hal) { a.kilau = Math.max(0, (a.kilau || 0) - dt * 1.4); a.hal.forEach((m) => { m.material.emissiveIntensity = halus(m.material.emissiveIntensity, sudah ? .8 : a.kilau * .7, 7, dt); }); a.sinar.material.opacity = halus(a.sinar.material.opacity, sudah ? .8 : a.kilau * .6, 6, dt); }
    if (a.tutup) { a.tutup.rotation.x = halus(a.tutup.rotation.x, S.peti ? -1.9 : 0, 5, dt); a.emas.material.opacity = halus(a.emas.material.opacity, S.peti ? .9 : 0, 3, dt); } });
  kupu.forEach((k, n) => { k.g.visible = PK >= 0 && pulau[PK].g.visible && pulau[PK].nyala > .4; if (!k.g.visible) return; const q = waktu * .7 + k.f; k.g.position.set(Math.sin(q) * (3 + n * .5), 1.6 + Math.sin(q * 2.3) * .6, -2 + Math.cos(q * .8) * 3.4); k.g.rotation.y = q; k.sy.forEach((m, a) => { m.rotation.z = (a ? 1 : -1) * Math.abs(Math.sin(waktu * 12 + n)) * 1.1; }); });
  /* unta minum */
  unta.t = halus(unta.t, unta.minum, 1.3, dt); const jl = unta.t * (1 - unta.t) * 4; unta.g.position.set(-5.9 - unta.t * .95, .05, -6.6 + unta.t * .6); unta.kaki.forEach((q, j) => { q.rotation.x = Math.sin(waktu * 7 + (j % 3 ? 0 : Math.PI)) * .35 * jl; }); unta.l.rotation.x = -clamp(unta.t * 1.6 - .5, 0, 1) * (1.45 + Math.sin(waktu * 4) * .06) + Math.sin(waktu * 1.2) * .04;
  bara.forEach((b) => { if (b.t > 1.2) { b.c.visible = false; return; } b.t += dt * 1.15; const q = clamp(b.t, 0, 1); b.c.visible = b.t > 0; if (!b.a) return; const e = q * q * (3 - 2 * q); b.c.position.set(lerp(b.a.x, 0, e) + Math.cos(b.r + q * 6) * Math.sin(q * 3.14) * .9, lerp(b.a.y, 3.95, e) + Math.sin(q * 3.14) * 1.8, lerp(b.a.z, b.k - 6, e) + Math.sin(b.r + q * 6) * Math.sin(q * 3.14) * .9); b.c.scale.setScalar(.8 * (1.3 - q * .6)); });
  P.jalan(dt); if (S.api > 0) { const l = S.api; S.api -= dt; if (Math.floor(l * 2.6) !== Math.floor(S.api * 2.6)) { P.letus(Math.random() * 22 - 11, 9 + Math.random() * 6, pz(N - 1) - 16 - Math.random() * 8, [["#ffc65a", "#fff0c0"], ["#6fe8cf", "#ffffff"], ["#ff9fc4", "#ffc65a"]][Math.floor(Math.random() * 3)], mutuKini ? 65 : 35, 9, 1); bunyi.letus(); } }
  /* burung & perahu */
  const d = S.fajar = halus(S.fajar, S.fajarT, .9, dt), pj0 = pz(pusat); burung.forEach((b) => { const q = waktu * .32 + b.f; b.g.visible = d > .15 && mutuKini > 0; b.g.position.set(Math.cos(q) * b.r, b.y + Math.sin(q * 2) * .6, pj0 - 8 + Math.sin(q) * b.r); b.g.rotation.y = -q + Math.PI; const k = Math.sin(waktu * 7 + b.f * 5) * .6; b.sy[0].rotation.z = -k; b.sy[1].rotation.z = k; });
  { const q = waktu * .06; kapal.position.set(24 + Math.sin(q) * 5, Math.sin(waktu * 1.3) * .12, S.z - 14 + Math.cos(q) * 12); kapal.rotation.set(Math.sin(waktu * .9) * .05, q + 1.2, Math.sin(waktu * 1.1) * .06); }
  /* langit & lampu */
  langitU.d.value = lautU.d.value = d;
  cA.setRGB(.42, .28, .53).lerp(cB.setRGB(1, .74, .56), d); adegan.fog.color.copy(cA); matBukit.color.setRGB(1 + d * 1.1, 1 + d * .75, 1 + d * .5); lautU.h.value.copy(cA); adegan.fog.near = lerp(38, 60, d); adegan.fog.far = lerp(150, 230, d); bukit.position.z = kam.position.z;
  hemi.intensity = lerp(.62, .78, d); hemi.color.setRGB(lerp(.56, 1, d), lerp(.55, .9, d), lerp(.85, .86, d)); hemi.groundColor.setRGB(lerp(.23, .62, d), lerp(.17, .48, d), lerp(.31, .44, d)); arah.intensity = lerp(.5, .72, d); arah.color.setRGB(lerp(.66, 1, d), lerp(.7, .83, d), lerp(1, .62, d));
  const fx = S.x, fz = pz(pusat) * .4 + S.z * .6; arah.target.position.set(fx * .3, 0, fz - 2); arah.position.set(fx * .3 + lerp(-14, 9, d), 26, fz + lerp(-6, -20, d));
  t.lt.getWorldPosition(v1); lampu[0].position.copy(v1); lampu[0].position.y += .25; lampu[0].intensity = t.g.visible ? lerp(1.2, .22, d) * (.95 + .05 * Math.sin(waktu * 9)) * (1 + ak * .5) : 0; lampu[0].distance = 11;
  [pusat, Math.max(0, pusat - 1)].forEach((q, j) => { lampu[j + 1].position.set(0, 4.3, pz(q) - 5.2); lampu[j + 1].intensity = q === pusat - j ? pulau[q].nyala * lerp(1.45, .28, d) : 0; });
  panah.visible = S.mode === "jelajah" && S.tuntas[S.i] && S.i < N - 1 && S.z > pz(S.i) - 9; if (panah.visible) { panah.position.set(0, 2.2 + Math.sin(waktu * 4) * .25, pz(S.i) - 10); panah.rotation.y = waktu * 2; }
  debu.visible = mutuKini > 0; debu.position.set(S.x, Math.sin(waktu * .4) * .5, S.z); debu.rotation.y = waktu * .02; debu.material.opacity = .75 * (1 - d * .7); langit.position.set(kam.position.x, 0, kam.position.z); laut.position.x = kam.position.x; laut.position.z = kam.position.z;
  /* kamera */
  const tegak = kam.aspect < .8, pendek = innerHeight < 520, ujian = S.mode === "ujian", soalAda = belum(); let tx, ty, tz, jr, yw = K.yaw, pt = K.pitch, kc = 5;
  if (!S.mode || S.selesai) { if (S.selesai) { const q = Math.sin(waktu * .16) * .22; yw = q; pt = .13; tx = 0; ty = $("hasil").hidden ? (tegak ? 1.5 : 3.6) : tegak ? -5.5 : -1; tz = pz(N - 1) - 5; jr = tegak ? 23 : 18; kc = 1.7; } else { yw = Math.sin(waktu * .12) * .3 + .35; pt = tegak ? .2 : .26; tx = tegak ? .8 : 0; ty = tegak ? -2.6 : 1.4; tz = -1; jr = 15 * (tegak ? 1.15 : 1); kc = 1.6; } }
  else if (S.sinema > 0) { S.sinema -= dt; kc = 3.2; if (S.sinemaP === "unta" && S.sinema < 2.9) { tx = -7; ty = 1.3; tz = pz(PO) - 5; yw = -.12; pt = .24; jr = tegak ? 11.5 : 8.5; } else { tx = S.x * .45; ty = tegak ? 2.1 : 2.3; tz = pz(S.i) - 5; yw = Math.sin(waktu * .8) * .12 - S.x * .05; pt = .2; jr = tegak ? 14 : 11; } }
  else if ((ujian && (soalAda || S.jeda > 0)) || S.panel || (soalAda && soalKini().j === "urut")) { const alat = S.panel || soalKini().j === "urut"; if (!S.lepas) K.yaw = sudut(K.yaw, 0, 4, dt); pt = alat ? .5 : .62; tx = alat ? 0 : S.x * .25; ty = .3; tz = alat ? pz(S.i) - .6 : lerp(pz(S.i) - 1.2, S.z, .12); jr = tegak ? (alat ? 16 : 17.5) : pendek ? 17 : 13.5; if (tegak) tz += alat ? 1.4 : .8; if (pendek) tz += 1.2; if (S.panel && S.tuntas[S.i]) { tx = 3; tz = pz(PETI) - 2; } if (alat && pendek) { tx += 4.2; tz -= 1.6; jr = 15; } yw = 0; }
  else { tx = S.x; ty = 1.5; tz = S.z; jr = tegak ? 10.5 : 9; const lz = S.z - pz(pusat) + 6, dekat = lz < 1.5 && lz > -jr - 1; S.atas = halus(S.atas, dekat ? 1 : 0, 3, dt); pt = lerp(pt, Math.max(pt, .86), S.atas); jr += clamp(S.kecepatan - 5, 0, 2) * .35; S.luas = halus(S.luas || 0, soalAda && S.banyak ? 1 : 0, 4, dt); pt = lerp(pt, Math.max(pt, .7), S.luas); jr += S.luas * (tegak ? 5 : 2); tz -= S.luas * (tegak ? .6 : 1.6); ty += S.luas * (tegak ? clamp((batasLabel / innerHeight - .2) * 14, 1, 4) : .6); }
  const cp = Math.cos(pt); K.pos.set(halus(K.pos.x, tx + Math.sin(yw) * cp * jr, kc, dt), halus(K.pos.y, ty + Math.sin(pt) * jr, kc, dt), halus(K.pos.z, tz + Math.cos(yw) * cp * jr, kc, dt)); K.lihat.set(halus(K.lihat.x, tx, kc, dt), halus(K.lihat.y, ty, kc, dt), halus(K.lihat.z, tz, kc, dt)); kam.position.copy(K.pos); kam.lookAt(K.lihat);
  if (label.length) { const W = innerWidth, H = innerHeight; kam.updateMatrixWorld(); label.forEach((el, n) => { const q = titik[n](); if (!q) { el.style.visibility = "hidden"; return; } v1.set(q[0], q[1], q[2] + pz(S.i)).project(kam); const lb = el.offsetWidth; el.style.visibility = v1.z < 1 ? "" : "hidden"; el.style.transform = `translate(${clamp((v1.x + 1) / 2 * W - lb / 2, 6, W - lb - 6).toFixed(1)}px,${clamp((1 - v1.y) / 2 * H - 40, batasLabel, H - 60).toFixed(1)}px)`; }); }
}

/* ── Ukuran & mutu gambar ── */
function ukur() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); kam.aspect = w / h; kam.fov = w < h ? 64 : 50; kam.updateProjectionMatrix(); }
const NAMA = ["Hemat", "Sedang", "Tinggi"]; let pilihMutu = "auto", fps = 0;
function pasangMutu(m) { mutuKini = m; R.setPixelRatio(mutu = [Math.min(DPR, .8), Math.min(DPR, 1.15), Math.min(DPR, 1.75)][m]); arah.castShadow = m === 2; ukur(); }
function tulisMutu() { $("mutu").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === pilihMutu)); }
function tulisFps() { $("m-fps").textContent = fps ? `Di alat ini: ${Math.round(fps)} gambar per detik, mutu ${NAMA[mutuKini]}.` : "Mutu gambar menyesuaikan HP."; }
$("mutu").onclick = (e) => { const b = e.target.closest("[data-m]"); if (!b) return; pilihMutu = b.dataset.m; pasangMutu(pilihMutu === "auto" ? 2 : +pilihMutu); fps = bingkai = sejak = 0; tulisMutu(); tulisFps(); };
addEventListener("resize", ukur); let bingkai = 0, sejak = 0; pasangMutu(2); tulisMutu();
if (window.visualViewport) { const f = () => document.documentElement.style.setProperty("--kb", Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + "px"); visualViewport.addEventListener("resize", f); visualViewport.addEventListener("scroll", f); }
function putaran(t) { requestAnimationFrame(putaran); const asli = t - t0, dt = Math.min(.05, asli / 1000 || 0); t0 = t; if (document.hidden) { sejak = bingkai = 0; return; } const tutup = !$("hasil").hidden && $("hasil").scrollTop > innerHeight * .4; if (!tutup) { langkah(dt); R.render(adegan, kam); }
  if (asli < 400 && !tutup) { bingkai++; sejak += asli; } if (sejak > 2500) { fps = bingkai * 1000 / sejak; bingkai = sejak = 0; if (pilihMutu === "auto" && fps < 34 && mutuKini > 0) pasangMutu(mutuKini - 1); if (!$("menu").hidden) tulisFps(); } }
requestAnimationFrame(putaran);

/* ── Kendali ── */
const TB = { KeyW: "w", ArrowUp: "w", KeyS: "s", ArrowDown: "s", KeyA: "a", ArrowLeft: "a", KeyD: "d", ArrowRight: "d" };
const lompat = () => { if (S.mode === "jelajah" && S.y === 0 && !S.panel) { S.vy = 8.4; nada(330, 0, .18, .06, "triangle"); } };
addEventListener("keydown", (e) => {
  if (!S.mode || $("hud").hidden || /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const enter = e.key === "Enter";
  if (enter && e.repeat) return; if (S.tombol) { if (S.tombol(e)) e.preventDefault(); return; }
  if (enter) { e.preventDefault(); if (aksiF) aksiF(); return; } if (e.code === "KeyE" && (S.mode === "jelajah" || !TAPAK(soalKini()))) { if (aksiG) aksiG(); else if (aksiF) aksiF(); return; }
  if (S.mode === "jelajah") { if (TB[e.code]) { tekan[TB[e.code]] = 1; e.preventDefault(); } if (e.code === "Space") { lompat(); e.preventDefault(); } return; }
  if (!belum()) return; const s = soalKini(), h = e.key.toLowerCase();
  if (TAPAK(s)) { const P0 = pulau[S.i].pads; let n = P0.findIndex((p) => p.h.toLowerCase() === h); if (n < 0 && /^Arrow/.test(e.key)) n = (S.siap + (/Left|Up/.test(e.key) ? (S.siap < 0 ? P0.length : P0.length - 1) : 1)) % P0.length; if (n >= 0) { e.preventDefault(); if (s.j === "pgk" && !/^arrow/.test(h)) keTapak(n); else if (s.j !== "pgk") keTapak(n, true); } }
  else if (s.j === "urut") { const b = HURUF.indexOf(h.toUpperCase()), k = +e.key - 1, a = alatU(); if (b >= 0 && b < a.balok.length) klikBalok(b); else if (k >= 0 && k < a.slot.length) klikAlas(k); }
});
$("hud").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) b.blur(); });
addEventListener("keyup", (e) => { if (TB[e.code]) tekan[TB[e.code]] = 0; }); addEventListener("blur", () => { for (const k in tekan) tekan[k] = 0; });
const tu = $("tuas"), knop = tu.firstElementChild;
function geserTuas(e) { const r = tu.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 46, y = (e.clientY - r.top - r.height / 2) / 46; const p = Math.hypot(x, y); if (p > 1) { x /= p; y /= p; } tuas.x = x; tuas.y = y; knop.style.transform = `translate(${x * 38}px,${y * 38}px)`; }
tu.addEventListener("pointerdown", (e) => { tuas.id = e.pointerId; tu.setPointerCapture(e.pointerId); geserTuas(e); }); tu.addEventListener("pointermove", (e) => { if (e.pointerId === tuas.id) geserTuas(e); });
for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) tu.addEventListener(n, () => { tuas.id = null; tuas.x = tuas.y = 0; knop.style.transform = ""; });
$("lompat").addEventListener("pointerdown", (e) => { e.preventDefault(); lompat(); });
let seret = null; kanvas.addEventListener("pointerdown", (e) => { seret = { id: e.pointerId, x: e.clientX, y: e.clientY }; S.lepas = true; kanvas.setPointerCapture(e.pointerId); });
kanvas.addEventListener("pointermove", (e) => { if (!seret || seret.id !== e.pointerId) return; K.yaw -= (e.clientX - seret.x) * .006; K.pitch = clamp(K.pitch + (e.clientY - seret.y) * .004, .12, 1.1); seret.x = e.clientX; seret.y = e.clientY; });
for (const n of ["pointerup", "pointercancel"]) kanvas.addEventListener(n, () => { seret = null; S.lepas = false; });
const pilihTokoh = (p) => { S.pi = p; $("t-pa").setAttribute("aria-pressed", !p); $("t-pi").setAttribute("aria-pressed", p); if (!S.mode) tokoh.forEach((t, n) => { t.g.visible = (n === 1) === p; }); };
$("t-pa").onclick = () => pilihTokoh(false); $("t-pi").onclick = () => pilihTokoh(true); pilihTokoh(false); keMenu(); 
$("m-jelajah").onclick = () => { mulaiSuara(); mulai("jelajah"); }; $("m-ujian").onclick = () => { mulaiSuara(); mulai("ujian"); }; $("b-menu").onclick = () => (DATA ? DATA.keluar() : keMenu());
$("b-suara").onclick = () => { bisu = !bisu; $("s-on").style.display = bisu ? "none" : ""; if (ombak) { AC[bisu ? "suspend" : "resume"](); } };
/* tulisan di benda 3D digambar ulang setelah huruf Arab selesai dimuat */
if (document.fonts) Promise.all([document.fonts.load("700 40px Amiri", "كتاب"), document.fonts.load('800 40px "Baloo 2"', "Buku")]).then(() => PAPAN.forEach((m) => m.akhir && m.tulis(...m.akhir))).catch(() => {});
window.__uji = { S, K, langkah, gambar: () => R.render(adegan, kam), info: () => R.info.render, mulai, tuas, bolehInjak, jawab, hasil, pulau, fps: () => fps, mutu: () => mutuKini };
if (DATA) { $("m-p").textContent = DATA.judul; pilihTokoh(!!DATA.putri); $("m-ket").textContent = `${M} soal, ${N} pulau. Benar atau salah terlihat di akhir.`; $("m-jelajah").innerHTML = `<b>Jalan sendiri</b>${HALUS ? "Tombol panah, Enter untuk menjawab" : "Pakai joystick"}`; $("m-ujian").innerHTML = "<b>Ketuk saja</b>Tokoh berjalan sendiri"; $("m-balik").hidden = false; $("m-balik").onclick = () => DATA.tutup(); DATA.siap(); }
}
}
}
