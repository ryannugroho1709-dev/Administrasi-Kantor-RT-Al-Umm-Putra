// ============================================================
//  MESIN NEGERI — dunia 3D bersama untuk Negeri Bilangan & Negeri Kata
//  Berisi langit, air, kristal, tokoh, suara, kamera, dan papan catatan. Aturan main ada di berkas negeri masing-masing.
//  Berkas ini sengaja tanpa bungkus: namanya dipakai langsung oleh berkas negeri yang dimuat sesudahnya.
//  KAIT = tempat negeri menitipkan aturannya (ketuk kristal, isi baris catatan, letak tulisan tengah).
//  Tokoh tanpa wajah; santriwati berkhimar panjang dan bergamis. Bentuk & suara dibuat kode.
// ============================================================
const $ = (i) => document.getElementById(i), T = window.THREE, OASIS = document.body.dataset.tema === "oasis";
const KAIT = { ketuk() {}, baris: (l) => l, tengahY: () => 5, kosong: "Baris bukti akan tertulis di sini." };
const W = { 2: "#39bdf8", 3: "#ffb224", 5: "#ff4f86", 7: "#45d483", 11: "#a97bff", 13: "#ff7a3c", 10: "#ffdc7a" };
const TENANG = matchMedia("(prefers-reduced-motion:reduce)").matches;
/* ══════════ Suara (dibuat kode) ══════════ */
let AC = null, bisu = false, desis = null;
function mulaiSuara() { try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); desis = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const a = desis.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } AC.resume(); } catch (e) { /* tanpa suara */ } }
function nada(f, t = 0, d = .7, v = .1, tipe = "sine") { if (bisu || !AC) return; const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t; o.type = tipe; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(AC.destination); o.start(s); o.stop(s + d + .05); }
function derau(f, d, v, q = 1) { if (bisu || !AC) return; const b = AC.createBufferSource(), l = AC.createBiquadFilter(), g = AC.createGain(), s = AC.currentTime; b.buffer = desis; l.type = "bandpass"; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d); b.connect(l).connect(g).connect(AC.destination); b.start(s, Math.random() * .5, d + .1); }
const NADA = { 2: 523, 3: 659, 5: 784, 7: 880, 11: 1047, 13: 1175, 10: 1319 }; // tiap prima punya dentingnya sendiri
const denting = (n, t = 0, v = .1) => { const f = NADA[n] || 392; nada(f, t, 1.1, v); nada(f * 2.76, t, .5, v * .35); nada(f * 5.4, t, .22, v * .15); };
const bunyi = { pecah: (p, q) => { derau(3600, .22, .22, .8); derau(900, .12, .2); denting(p); denting(q, .09, .08); }, tolak: () => { nada(165, 0, .28, .13, "triangle"); derau(420, .1, .1, 2); }, satu: (n) => { denting(n); denting(n, .08, .06); }, usai: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { nada(f, i * .11, 1.4, .08); nada(f * 2, i * .11, .8, .025); }), angkat: (n) => denting(n, 0, .07) };

if (!T) { $("m-p").textContent = "Mesin 3D gagal dimuat. Periksa internet, lalu buka lagi."; }
let R = null; if (T) try { R = new T.WebGLRenderer({ canvas: $("layar"), antialias: true, powerPreference: "high-performance" }); } catch (e) { $("m-p").textContent = "HP ini belum mendukung tampilan 3D."; }
if (!R) throw new Error("Tampilan 3D tidak tersedia");
/* ══════════ Lembah ══════════ */
const adegan = new T.Scene(), kam = new T.PerspectiveCamera(46, 1, .1, 400), V = (x, y, z) => new T.Vector3(x, y, z);
adegan.add(OASIS ? new T.HemisphereLight(0xffc6a6, 0x3a1c2c, .95) : new T.HemisphereLight(0x8fd6ff, 0x0a1a2a, .75)); const bulan = new T.DirectionalLight(OASIS ? 0xffd9b0 : 0xcfe9ff, .7); bulan.position.set(-6, 12, 5); adegan.add(bulan);
const lampuTokoh = new T.PointLight(0xffa24d, 1.5, 9, 1.6); adegan.add(lampuTokoh);
const U = { t: { value: 0 }, a: { value: .35 } }; // t = waktu, a = kuat cahaya langit
const LANGIT = `
  float h1(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  vec3 langit(vec3 n,float t,float a){float y=max(n.y,0.);
    vec3 c=mix(vec3(${OASIS ? ".50,.21,.13" : ".035,.16,.21"}),vec3(${OASIS ? ".035,.025,.11" : ".008,.03,.07"}),smoothstep(0.,.5,y));
    float x=n.x*3.2+n.z*.6;
    float k1=sin(x*1.3+t*.11+sin(x*2.1-t*.17)*.7), k2=sin(x*1.9-t*.09+sin(x*1.1+t*.13)*1.1+2.);
    float p1=exp(-abs(y-.30-.075*k1)*13.), p2=exp(-abs(y-.44-.06*k2)*11.);
    float s1=.55+.45*sin(x*21.+t*.7+k1*3.), s2=.55+.45*sin(x*17.-t*.5+k2*4.);
    c+=(vec3(${OASIS ? ".34,.15,.05" : ".08,.85,.58"})*p1*s1+vec3(${OASIS ? ".20,.08,.30" : ".30,.42,1."})*p2*s2*.75+vec3(${OASIS ? ".3,.1,.1" : ".95,.30,.62"})*p2*p2*.28)*a;
    return c;}`;
const langit = new T.Mesh(new T.SphereGeometry(200, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `varying vec3 v;uniform float t,a;${LANGIT}void main(){vec3 n=normalize(v);vec3 c=langit(n,t,a);vec3 q=n*70.,g=floor(q),f=fract(q)-.5;float r=h1(g);c+=step(.988,r)*smoothstep(.34,0.,length(f))*(.45+.55*sin(t*1.5+r*900.))*smoothstep(.02,.25,n.y)*1.1;${OASIS ? "vec3 b=normalize(vec3(-.10,.235,-1.));float bl=smoothstep(.9988,.9992,dot(n,b))*(1.-smoothstep(.9986,.9991,dot(n,normalize(b+vec3(.026,.012,0.)))));c+=vec3(1.,.92,.72)*bl+vec3(.5,.32,.18)*pow(max(dot(n,b),0.),260.)*.6;" : ""}gl_FragColor=vec4(c,1.);}` }));
langit.renderOrder = -2; adegan.add(langit);
/* air sebagai cermin: kristal digambar terbalik di bawah permukaan */
const RIAK = [0, 1, 2, 3].map(() => new T.Vector3(0, 0, -99)), Uair = { t: U.t, a: U.a, r: { value: RIAK } };
const air = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: Uair, vertexShader: "varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
  fragmentShader: `varying vec3 w;uniform float t,a;uniform vec3 r[4];${LANGIT}
  void main(){vec2 u=w.xz;vec2 n=vec2(sin(u.x*1.1+t*.8+sin(u.y*.7+t*.4)),cos(u.y*1.3-t*.7+sin(u.x*.6)))*.018;float k=0.;
  for(int i=0;i<4;i++){float d=distance(u,r[i].xy),e=t-r[i].z;float g=exp(-abs(d-e*4.2)*2.6)*exp(-e*1.5)*step(0.,e);k+=g;n+=normalize(u-r[i].xy+.001)*g*.12;}
  vec3 v=normalize(w-cameraPosition),q=normalize(vec3(v.x+n.x,-v.y+n.y,v.z));float fr=pow(1.-max(-v.y,0.),3.);
  vec3 c=mix(vec3(.004,.03,.05),langit(q,t,a),.35+.6*fr)+vec3(.35,.75,.9)*k*.35;
  gl_FragColor=vec4(c,mix(.62,.97,smoothstep(8.,60.,distance(w,cameraPosition))));}` }));
air.rotation.x = -Math.PI / 2; air.renderOrder = 2; adegan.add(air);

const G = { bola: new T.IcosahedronGeometry(1, 1), halus: new T.SphereGeometry(1, 20, 14), tab: new T.CylinderGeometry(1, 1, 1, 10), kerucut: new T.ConeGeometry(1, 1, 7), kotak: new T.BoxGeometry(1, 1, 1) };
const lam = (w, x = {}) => new T.MeshLambertMaterial({ color: w, ...x });
{ // tebing dan menara kristal jauh, satu benda
  const p = [], c = [], tambah = (g, w, x, y, z, sx, sy, sz, ry, rz) => { const q = g.toNonIndexed(); q.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, rz)), V(sx, sy, sz))); const a = q.attributes.position.array, k = new T.Color(w); for (let i = 0; i < a.length; i += 3) { p.push(a[i], a[i + 1], a[i + 2]); const s = .55 + .45 * Math.min(1, Math.max(0, a[i + 1] / 12)); c.push(k.r * s, k.g * s, k.b * s); } };
  let b = 7; const acakT = () => (b = (b * 16807) % 2147483647) / 2147483647;
  if (OASIS) { // bukit pasir, kota kecil berkubah, dan kurma
    const pasir = new T.SphereGeometry(1, 14, 7); for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, r = 58 + acakT() * 46; tambah(pasir, ["#6e4038", "#7d4b3c", "#5c3440"][i % 3], Math.cos(a) * r, -1, Math.sin(a) * r, 15 + acakT() * 14, 4 + acakT() * 8, 9 + acakT() * 8, acakT() * 3, 0); }
    const kota = (x, z, s) => { tambah(G.kotak, "#a97a5a", x, 1.3 * s, z, 3.4 * s, 2.8 * s, 2.6 * s, 0, 0); tambah(G.halus, "#2c8f86", x, 2.7 * s, z, 1.15 * s, 1.35 * s, 1.15 * s, 0, 0); tambah(G.kerucut, "#ffcf6b", x, 4.3 * s, z, .1 * s, .8 * s, .1 * s, 0, 0); tambah(G.tab, "#b98a68", x + 2.3 * s, 2.6 * s, z, .34 * s, 5.4 * s, .34 * s, 0, 0); tambah(G.halus, "#2c8f86", x + 2.3 * s, 5.3 * s, z, .42 * s, .7 * s, .42 * s, 0, 0); for (const j of [-1, 0, 1]) tambah(G.kotak, "#ffe0a0", x + j * .95 * s, 1.2 * s, z + 1.32 * s, .34 * s, .9 * s, .06, 0, 0); };
    kota(-9, -27, 1.25); kota(10, -31, 1.5); kota(-20, -34, 1.6); kota(22, -30, 1.3); kota(1, -44, 1.7);
    const kurma = (x, z, t) => { tambah(G.tab, "#5d3d33", x, t / 2, z, .14, t, .14, 0, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; tambah(G.kerucut, i % 2 ? "#2f7a5a" : "#276a52", x + Math.cos(a) * .95, t + .05, z + Math.sin(a) * .95, .28, 2.1, .1, -a, -Math.PI / 2 - .45); } };
    for (let i = 0; i < 14; i++) { const kiri = i % 2 ? 1 : -1, z = -10 - acakT() * 14; kurma(kiri * (6.5 + acakT() * 8 - z * .16), z, 3 + acakT() * 2.6); }
  }
  for (let i = 0; i < (OASIS ? 0 : 46); i++) { const a = (i / 46) * 6.283 + acakT() * .1, r = 62 + acakT() * 40, t = 9 + acakT() * 19; tambah(G.kerucut, i % 3 ? "#12384a" : "#1a4a58", Math.cos(a) * r, t / 2 - 1, Math.sin(a) * r, 7 + acakT() * 8, t, 7 + acakT() * 7, acakT() * 3, (acakT() - .5) * .12); }
  for (let i = 0; i < (OASIS ? 0 : 26); i++) { const kiri = i % 2 ? 1 : -1, z = -9 - acakT() * 26, x = kiri * (9 + acakT() * 13 - z * .22), t = 2.5 + acakT() * 7; tambah(G.kerucut, ["#1f6a7a", "#28598a", "#1d7566"][i % 3], x, t / 2 - .4, z, .7 + acakT(), t, .7 + acakT(), acakT() * 3, kiri * -acakT() * .35); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); adegan.add(m); const m2 = m.clone(); m2.scale.y = -1; adegan.add(m2);
}
const texCahaya = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(.22, "rgba(255,255,255,.36)"); g.addColorStop(.55, "rgba(255,255,255,.09)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const cahaya = (s, w, o = 1, u = 3) => { const m = new T.Sprite(new T.SpriteMaterial({ map: texCahaya, color: w, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o })); m.scale.set(s, s, 1); m.renderOrder = u; return m; };
/* debu cahaya */
const debu = (() => { const n = 150, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(Math.random() - .5) * 26, Math.random() * 10, (Math.random() - .5) * 18 - 2], i * 3); const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: texCahaya, color: 0x9fe8ff, size: .17, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .7 })); m.renderOrder = 3; adegan.add(m); return m; })();

/* dermaga batu & tokoh */
const dermaga = new T.Group(); dermaga.scale.setScalar(.78); adegan.add(dermaga);
for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.CylinderGeometry(1.25 - i * .06, 1.4, .5, 7), lam(["#35566a", "#2f4d62", "#3a5d70", "#2b475b"][i])); b.position.set(-.55 * i * .6, -.02 - i * .03, i * 2.05); b.rotation.y = i * 1.3; dermaga.add(b); }
const putar = (p, w) => new T.Mesh(new T.LatheGeometry(p.map((q) => new T.Vector2(q[0], q[1])), 20), lam(w, { side: T.DoubleSide }));
const benda = (g, w, x, y, z, sx, sy = sx, sz = sx) => { const m = new T.Mesh(g, lam(w)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
function buatTokoh(pi) { // sama dengan tokoh Penjaga Lentera
  const K = 0xd9a57c, g = new T.Group(), lengan = (x, w) => { const p = new T.Group(); p.position.set(x, 1.28, 0); p.add(putar([[.07, -.62], [.12, -.6], [.1, -.3], [.09, 0], [0, .05]], w), benda(G.halus, K, 0, -.66, 0, .075)); g.add(p); return p; };
  for (const x of [-.15, .15]) g.add(benda(G.halus, 0x5a3442, x, .08, -.06, .12, .08, .2));
  let ki, ka;
  if (pi) { g.add(putar([[.46, .1], [.47, .16], [.36, .7], [.3, 1.1], [.2, 1.4]], 0x7a3f73)); ki = lengan(-.3, 0x7a3f73); ka = lengan(.34, 0x7a3f73); g.add(putar([[.58, .78], [.6, .84], [.5, 1.12], [.37, 1.4], [.31, 1.52], [.325, 1.68], [.29, 1.86], [.17, 1.98], [0, 2.02]], 0x3aa79c), benda(G.halus, K, 0, 1.69, -.17, .205, .235, .17)); }
  else { g.add(putar([[.4, .12], [.41, .18], [.33, .7], [.29, 1.1], [.26, 1.34], [.1, 1.44], [0, 1.45]], 0xf4ead9), putar([[.345, .62], [.35, .66], [.315, 1.1], [.28, 1.35], [.13, 1.44]], 0x2a8c7d)); ki = lengan(-.31, 0xf4ead9); ka = lengan(.31, 0xf4ead9); g.add(benda(G.halus, K, 0, 1.69, 0, .255, .28, .255), putar([[.265, 1.75], [.27, 1.78], [.245, 1.97], [.2, 2.01], [0, 2.02]], 0x3b2a55), putar([[.272, 1.77], [.275, 1.83]], 0xffc65a)); }
  ki.rotation.x = 1; const lt = new T.Group(); lt.position.y = -.68; const kaca = new T.Mesh(new T.CylinderGeometry(.11, .09, .24, 8), lam(0xffd98a, { emissive: 0xffa53d, emissiveIntensity: 1 })); kaca.position.y = -.26; const c = cahaya(1.9, 0xffb45e, .8); c.position.y = -.26; lt.add(kaca, benda(G.kerucut, 0x5a3f5c, 0, -.09, 0, .15, .12, .15), benda(G.tab, 0x5a3f5c, 0, -.4, 0, .12, .05, .12), c); ki.add(lt);
  // palu cahaya di tangan kanan, warnanya ikut prima yang dipilih
  const pl = new T.Group(), kp = new T.Mesh(new T.OctahedronGeometry(.17), new T.MeshBasicMaterial({ color: 0xffffff })), cp = cahaya(.9, 0xffffff, .8); pl.position.y = -.66; const gg = benda(G.tab, 0x8a6a4a, 0, 0, -.28, .03, .6, .03); gg.rotation.x = Math.PI / 2; kp.position.z = cp.position.z = -.62; pl.add(gg, kp, cp); ka.add(pl); ka.rotation.x = .5;
  g.scale.setScalar(1.25); g.visible = false; dermaga.add(g); g.position.y = .24; return { g, ki, ka, lt, kp, cp };
}
const tokoh = [buatTokoh(false), buatTokoh(true)]; let putri = false; const kini = () => tokoh[putri ? 1 : 0];

/* ══════════ Kristal ══════════ */
const geoSimpan = {};
function geoKristal(n, prima) { // sisi kristal = nilai bilangannya (2 = bilah pipih)
  const k = n === 2 ? 4 : Math.min(n, 24), kunci = k + (prima ? "p" : "k") + (n === 2); if (geoSimpan[kunci]) return geoSimpan[kunci];
  const p = [], C = (r, y, i, g = 0) => { const a = ((i + g) / k) * Math.PI * 2 + Math.PI / 2; return [Math.cos(a) * r, y, Math.sin(a) * r * (n === 2 ? .42 : 1)]; }, s = (a, b, c) => p.push(...a, ...b, ...c);
  const cincin = prima ? [[.74, .3], [.74, -.3]] : [[.5, .82], [.93, .34], [.93, .02]], atas = prima ? 1.18 : .82, bawah = prima ? -1.18 : -1.05;
  for (let i = 0; i < k; i++) { s([0, atas, 0], C(...cincin[0], i + 1), C(...cincin[0], i)); for (let c = 0; c < cincin.length - 1; c++) { const a = C(...cincin[c], i), b = C(...cincin[c], i + 1), d = C(...cincin[c + 1], i), e = C(...cincin[c + 1], i + 1); s(a, b, e); s(a, e, d); } const u = cincin[cincin.length - 1]; s([0, bawah, 0], C(...u, i), C(...u, i + 1)); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return (geoSimpan[kunci] = g);
}
const matKristal = (w) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { w: { value: new T.Color(w) }, t: U.t, n: { value: 1 }, k: { value: 0 }, r: { value: Math.random() * 9 } },
  vertexShader: "varying vec3 N,P,L;void main(){vec4 q=modelMatrix*vec4(position,1.);P=q.xyz;L=position;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}",
  fragmentShader: `varying vec3 N,P,L;uniform vec3 w;uniform float t,n,k,r;
  void main(){vec3 V=normalize(cameraPosition-P),m=normalize(N);if(dot(m,V)<0.)m=-m;float f=pow(1.-max(dot(m,V),0.),2.2);
  vec3 R=reflect(-V,m),D=refract(-V,m,.62);
  float e=smoothstep(-.1,.9,R.y);vec3 env=mix(vec3(.02,.10,.16),vec3(.45,.95,.95),e*e)+vec3(1.)*pow(max(dot(R,normalize(vec3(-.45,.7,.55))),0.),26.)*1.5+vec3(.6,.8,1.)*pow(max(dot(R,normalize(vec3(.8,.15,.6))),0.),14.)*.7;
  float d=dot(D,vec3(3.1,5.3,2.2))+L.y*.35+r;float urat=.5+.5*sin(d*2.2+t*.6);float bias=pow(.5+.5*sin(d*3.1-t*.4),5.);
  float dalam=1.-smoothstep(0.,1.15,length(L.xy));
  vec3 c=w*(.16+.40*urat+.55*dalam)*n+mix(w,vec3(1.),.55)*bias*.36*n+env*(.13+.8*f);
  c+=w*k*.55+vec3(1.)*k*k*.16;gl_FragColor=vec4(c,1.);}` });
let daftar = [], urut = 0; const keping = $("keping");
const warnaDari = (n) => W[n] || "#bfe0f5";
function buatKristal(n, o = {}) {
  const prima = o.prima ?? KAIT.prima(n) ?? false, wr = o.warna || (o.emas ? W[10] : prima ? warnaDari(n) : "#bfe0f5"), mat = matKristal(wr), m = new T.Mesh(geoKristal(o.bentuk || n, prima), mat), c = new T.Mesh(m.geometry, mat), gl = cahaya(1, wr, .5), gc = cahaya(1, wr, .22, 1);
  adegan.add(m, c, gl, gc); const el = document.createElement("button"); el.className = "kr" + (o.ar ? " ar" : ""); el.textContent = n; if (o.ar) el.lang = "ar"; keping.appendChild(el);
  const k = { id: o.id ?? urut++, n, prima, hf: o.hf, emas: o.emas, sisi: o.sisi || 0, asal: o.asal, m, c, gl, gc, mat, el, p: (o.p || V(0, 3, 0)).clone(), v: (o.v || V(0, 0, 0)).clone(), q: V(0, 3, 0), s: o.s ?? 0, sT: 1, putar: Math.random() * 6, kilau: o.kilau || 0, goyang: 0, redup: 1, fase: Math.random() * 6 };
  el.setAttribute("aria-label", `Kristal ${n}`); el.onclick = () => KAIT.ketuk(k); daftar.push(k); return k;
}
function gantiWarna(k, w) { k.mat.uniforms.w.value.set(w); k.gl.material.color.set(w); k.gc.material.color.set(w); }
function buang(k) { adegan.remove(k.m, k.c, k.gl, k.gc); k.mat.dispose(); k.gl.material.dispose(); k.gc.material.dispose(); k.el.remove(); daftar = daftar.filter((x) => x !== k); }
/* serpihan */
const NS = 150, serpih = new T.InstancedMesh(new T.TetrahedronGeometry(.11), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95 }), NS), dataS = Array.from({ length: NS }, () => ({ h: 0, p: V(0, -50, 0), v: V(0, 0, 0), r: 0 })), mtx = new T.Matrix4(), kuat = new T.Quaternion(), sk = V(1, 1, 1), eul = new T.Euler(); let iS = 0; serpih.frustumCulled = false; adegan.add(serpih);
for (let i = 0; i < NS; i++) { serpih.setColorAt(i, new T.Color(1, 1, 1)); serpih.setMatrixAt(i, mtx.makeScale(0, 0, 0)); }
function sebar(p, w, n = 22, kec = 5) { const c = new T.Color(w), putih = new T.Color(1, 1, 1); for (let i = 0; i < n; i++) { const d = dataS[iS]; d.h = 1; d.p.copy(p); d.v.set(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize().multiplyScalar(kec * (.4 + Math.random())); d.r = Math.random() * 6; serpih.setColorAt(iS, c.clone().lerp(putih, Math.random() * .6)); iS = (iS + 1) % NS; } serpih.instanceColor.needsUpdate = true; }
const kilatan = []; function kilat(p, w, s = 5) { const c = cahaya(s, w, 1); c.position.copy(p); adegan.add(c); kilatan.push({ c, h: 1, s }); }
let iR = 0; function riak(p) { RIAK[iR].set(p.x, p.z, U.t.value); iR = (iR + 1) % 4; } let guncang = 0;

const S = { r: null, a: [], fase: "", palu: 2, baris: [], langkah: [], salah: 0, gen: 0, main: false, putar: false, usai: new Set(), temu: [], sibuk: false };
const tunda = (ms) => { const g = S.gen; return new Promise((ok) => setTimeout(() => g === S.gen && ok(), ms)); }; // ruang diganti = langkah lama berhenti
let tKabar = 0; function kabar(t, j = "") { const e = $("kabar"); e.textContent = t; e.className = "ada " + j; clearTimeout(tKabar); tKabar = setTimeout(() => { e.className = ""; }, 2400 + t.length * 28); }
function tulis(l, akhir) { S.baris.push(l); if (akhir) S.baris.akhir = l; gambarKitab(true); }
function gambarKitab(baru) { const b = S.baris.slice(-2), e = $("kitab"); e.innerHTML = b.length ? b.map((l, i) => `<p class="${i < b.length - 1 ? "lama" : baru ? "baru" : ""}">${KAIT.baris(l)}</p>`).join("") : `<p class="kosong">${KAIT.kosong}</p>`; }
const poligon = (n, w) => { const k = n === 2 ? 4 : n; return `<svg viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true"><path d="M${Array.from({ length: k }, (_, i) => { const a = i / k * 6.2832 - 1.5708; return `${(Math.cos(a) * (n === 2 ? .5 : 1)).toFixed(3)} ${Math.sin(a).toFixed(3)}`; }).join("L")}Z"/></svg>`; };
const misi = (t) => { $("m-nama").textContent = S.r.nama; $("m-teks").textContent = t; ukur(); };
const catat = (x) => { if (!S.putar) S.langkah.push(x); };
function ayun(k) { const t = kini(); t.ayun = 1; t.arah = k.p.x; }
function tolak(k, t) { k.goyang = 1; bunyi.tolak(); S.salah++; kabar(t, "salah"); try { navigator.vibrate && navigator.vibrate(40); } catch (e) { /* abaikan */ } }

const pilihTokoh = (p) => { putri = p; $("t-pa").setAttribute("aria-pressed", !p); $("t-pi").setAttribute("aria-pressed", p); tokoh.forEach((t, i) => { t.g.visible = i === +putri; }); }; $("t-pa").onclick = () => pilihTokoh(false); $("t-pi").onclick = () => pilihTokoh(true);
$("b-suara").onclick = () => { bisu = !bisu; $("s-on").style.display = bisu ? "none" : ""; $("b-suara").setAttribute("aria-pressed", !bisu); };

/* ══════════ Kamera, ukuran, gerak ══════════ */
let LB = 1, TB = 1, jarak = 14, mutu = 2, geserY = 0, tunjukX = 0, tunjukY = 0, dekat = 0; const DPR = devicePixelRatio || 1;
function ukur() {
  LB = innerWidth; TB = innerHeight; R.setPixelRatio([Math.min(DPR, .8), Math.min(DPR, 1.2), Math.min(DPR, 1.8)][mutu]); R.setSize(LB, TB, false);
  const at = $("atas").hidden ? 0 : $("atas").getBoundingClientRect().height, lapis = !$("menu").hidden ? $("menu") : !$("akhir").hidden ? $("akhir") : null, bw = lapis ? Math.min(TB * .62, lapis.firstElementChild.getBoundingClientRect().height) : $("bawah").hidden ? 0 : $("bawah").getBoundingClientRect().height - 34;
  const pita = Math.max(140, TB - at - bw), tan = Math.tan(kam.fov * Math.PI / 360); kam.aspect = LB / TB;
  jarak = Math.max(4.15 / (tan * kam.aspect), 4.3 * TB / (tan * pita), 9); geserY = (at + pita / 2) - TB / 2; // seluruh kristal muat di pita kosong antara panel atas & bawah
  kam.setViewOffset(LB, TB, 0, -geserY, LB, TB); kam.updateProjectionMatrix();
}
addEventListener("resize", ukur); addEventListener("pointermove", (e) => { tunjukX = e.clientX / LB - .5; tunjukY = e.clientY / TB - .5; });
const v3 = V(0, 0, 0), kx = { x: 0, y: 0 };
function langkah(dt) {
  const t = (U.t.value += dt); U.a.value += ((U.a.target ?? .8) - U.a.value) * Math.min(1, dt * 1.6);
  kx.x += (tunjukX * 1.3 + Math.sin(t * .21) * .45 - kx.x) * Math.min(1, dt * 2); kx.y += (-tunjukY * .7 - kx.y) * Math.min(1, dt * 2); guncang = Math.max(0, guncang - dt * .6);
  const g = () => (Math.random() - .5) * guncang; kam.position.set(kx.x + g(), 4.4 + kx.y + g(), jarak); kam.lookAt(kx.x * .25, 3.35, 0);
  for (const k of daftar) {
    v3.copy(k.q); v3.y += Math.sin(t * 1.1 + k.fase) * .08; const e = v3.sub(k.p).multiplyScalar(46); k.v.addScaledVector(e, dt); k.v.multiplyScalar(Math.exp(-9.5 * dt)); k.p.addScaledVector(k.v, dt); k.s += (k.sT - k.s) * Math.min(1, dt * 7); k.kilau = Math.max(0, k.kilau - dt * 1.5); k.goyang = Math.max(0, k.goyang - dt * 2.4); k.putar += dt * (.35 + k.kilau * 4);
    const gx = Math.sin(k.goyang * 34) * k.goyang * .16; k.m.position.copy(k.p); k.m.position.x += gx; k.m.rotation.set(0, k.putar, 0); k.m.scale.setScalar(k.s); k.mat.uniforms.k.value = k.kilau; k.gl.position.set(k.p.x + gx, k.p.y, k.p.z - .3); const u = k.s * (k.prima ? 3.7 : 3.4) * (1 + k.kilau * .7); k.gl.scale.set(u, u, 1); k.gl.material.opacity = .34 + k.kilau * .6;
    k.c.position.set(k.p.x + gx, -k.p.y, k.p.z); k.c.rotation.y = k.putar; k.c.scale.set(k.s, -k.s, k.s); k.gc.position.set(k.p.x, -k.p.y, k.p.z); k.gc.scale.set(u, u * 1.5, 1);
  }
  for (let i = 0; i < NS; i++) { const d = dataS[i]; if (d.h <= 0) continue; d.h -= dt * .85; d.v.y -= dt * 6; d.p.addScaledVector(d.v, dt); if (d.p.y < .03) { d.p.y = .03; d.v.y *= -.35; d.v.x *= .6; d.v.z *= .6; } d.r += dt * 7; const s = Math.max(0, d.h); serpih.setMatrixAt(i, mtx.compose(d.p, kuat.setFromEuler(eul.set(d.r, d.r * .7, 0)), sk.set(s, s * 1.7, s))); } serpih.instanceMatrix.needsUpdate = true;
  for (let i = kilatan.length - 1; i >= 0; i--) { const k = kilatan[i]; k.h -= dt * 2.6; if (k.h <= 0) { adegan.remove(k.c); k.c.material.dispose(); kilatan.splice(i, 1); continue; } const s = k.s * (1.5 - k.h * .5); k.c.scale.set(s, s, 1); k.c.material.opacity = k.h * k.h; }
  debu.rotation.y = Math.sin(t * .05) * .2; debu.position.y = Math.sin(t * .3) * .25;
  const tk = kini(); tk.ayun = Math.max(0, (tk.ayun || 0) - dt * 2.8); const ay = Math.sin(Math.min(1, tk.ayun) * Math.PI); tk.ka.rotation.x = .5 + ay * 1.9; tk.ki.rotation.x = 1 + Math.sin(t * 1.3) * .03; tk.lt.rotation.x = -tk.ki.rotation.x + Math.sin(t * 1.7) * .06; tk.g.rotation.y += ((tk.ayun > 0 ? -(tk.arah || 0) * .13 : 0) - .12 - tk.g.rotation.y) * Math.min(1, dt * 5); tk.g.scale.y = 1.25 * (1 + Math.sin(t * 1.8) * .006);
  const lebar = Math.tan(kam.fov * Math.PI / 360) * kam.aspect * (jarak - 3.4); dermaga.position.set(-Math.min(lebar * .7, 5), 0, 4.2); tk.lt.getWorldPosition(v3); lampuTokoh.position.copy(v3); lampuTokoh.intensity = 1.4 + Math.sin(t * 7) * .08;
}
function label() { // angka HTML menempel di kristal; sekaligus tombol yang bisa dipakai keyboard & pembaca layar
  if (keping.hidden) return; const px = TB / (2 * Math.tan(kam.fov * Math.PI / 360));
  for (const k of daftar) { v3.copy(k.p).project(kam); const x = (v3.x * .5 + .5) * LB, y = (-v3.y * .5 + .5) * TB, r = px / (kam.position.z - k.p.z) * k.s, d = Math.max(46, r * 2.1), f = Math.round(r * (k.hf || (String(k.n).length > 2 ? .62 : k.prima ? .82 : .78))); if (k.d !== Math.round(d)) { k.d = Math.round(d); k.el.style.width = k.el.style.height = k.d + "px"; } if (k.f !== f) { k.f = f; k.el.style.fontSize = f + "px"; } k.el.style.transform = `translate(${(x - d / 2).toFixed(1)}px,${(y - d / 2).toFixed(1)}px)`; }
  const h = $("hasilbagi"); if (!h.hidden) { v3.set(0, KAIT.tengahY(), 0).project(kam); h.style.transform = `translate(-50%,-50%) translate(${(v3.x * .5 + .5) * LB}px,${(-v3.y * .5 + .5) * TB}px)`; }
}
let lalu = 0, bingkai = 0, lama = 0, fps = 0;
function putaran(w) { requestAnimationFrame(putaran); const asli = w - lalu; lalu = w; if (document.hidden) return; langkah(Math.min(.045, asli / 1000 || .016)); R.render(adegan, kam); label(); if (asli < 400) { bingkai++; lama += asli; } if (lama > 2500) { fps = bingkai * 1000 / lama; bingkai = lama = 0; if (fps < 34 && mutu > 0) { mutu--; ukur(); } } }
