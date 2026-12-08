// ============================================================
//  ILUSTRASI RINGAN (SVG buatan sendiri, tanpa unduh gambar) — dipakai di kepala halaman/kartu.
//  ILUS.masjid  : pemandangan masjid berwarna (bukit, awan, bulan sabit, lentera)
//  ILUS.siluet  : siluet masjid putih transparan untuk kepala tabel bergradasi
// ============================================================
const ILUS = (() => {
  const url = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const jendela = (xs, y, h, w, warna) => xs.map((x) => `<path d="M${x} ${y}v-${h}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h}z" fill="${warna}"/>`).join("");
  const menara = (x) => `<rect x="${x}" y="78" width="16" height="100" rx="2" fill="url(#dinding)"/><rect x="${x - 4}" y="98" width="24" height="6" rx="2" fill="#E6C36A"/><rect x="${x - 3}" y="132" width="22" height="5" rx="2" fill="#E6C36A"/>
    <path d="M${x - 3} 80 L${x + 8} 48 L${x + 19} 80Z" fill="url(#emas)"/><circle cx="${x + 8}" cy="44" r="3" fill="#F5D46B"/>${jendela([x + 4], 125, 9, 8, "#0F766E")}`;
  const masjid = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200" preserveAspectRatio="xMaxYMax meet">
<defs>
 <linearGradient id="emas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset=".55" stop-color="#E0A526"/><stop offset="1" stop-color="#B7791F"/></linearGradient>
 <linearGradient id="dinding" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E7F2EE"/></linearGradient>
 <linearGradient id="bukit1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34D399"/><stop offset="1" stop-color="#059669"/></linearGradient>
 <linearGradient id="bukit2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22C55E"/><stop offset="1" stop-color="#15803D"/></linearGradient>
 <radialGradient id="cahaya"><stop offset="0" stop-color="#FFF7D6" stop-opacity=".9"/><stop offset="1" stop-color="#FFF7D6" stop-opacity="0"/></radialGradient>
</defs>
<circle cx="455" cy="70" r="95" fill="url(#cahaya)"/>
<path d="M556 22a16 16 0 1 0 12 26a13 13 0 1 1 -12 -26z" fill="#FDE68A"/>
<g fill="#fff" opacity=".85"><circle cx="300" cy="18" r="1.6"/><circle cx="350" cy="40" r="1.2"/><circle cx="520" cy="16" r="1.4"/><circle cx="590" cy="70" r="1.2"/><circle cx="270" cy="60" r="1"/></g>
<g fill="#fff" opacity=".7"><ellipse cx="330" cy="58" rx="34" ry="9"/><ellipse cx="350" cy="51" rx="18" ry="10"/><ellipse cx="560" cy="96" rx="30" ry="8"/><ellipse cx="575" cy="90" rx="15" ry="8"/></g>
<path d="M200 200 L200 168 Q300 128 400 156 T600 140 L600 200Z" fill="url(#bukit1)" opacity=".75"/>
${menara(318)}${menara(566)}
<rect x="342" y="140" width="56" height="40" fill="url(#dinding)"/><rect x="502" y="140" width="56" height="40" fill="url(#dinding)"/>
<path d="M346 142 Q370 112 394 142Z" fill="url(#emas)"/><path d="M506 142 Q530 112 554 142Z" fill="url(#emas)"/>
<rect x="392" y="116" width="116" height="64" fill="url(#dinding)"/>
<rect x="388" y="112" width="124" height="8" rx="3" fill="#E6C36A"/>
<path d="M398 114 Q398 64 450 56 Q502 64 502 114Z" fill="url(#emas)"/>
<path d="M420 74 Q450 60 480 74" stroke="#FFF3C4" stroke-width="3" fill="none" opacity=".7"/>
<line x1="450" y1="56" x2="450" y2="40" stroke="#B7791F" stroke-width="2.5"/><path d="M447 30a6 6 0 1 0 6 10a5 5 0 1 1 -6 -10z" fill="#F5D46B"/>
${jendela([354, 378, 514, 538], 170, 14, 10, "#0F766E")}
${jendela([404, 422, 470, 488], 160, 16, 10, "#0F766E")}
<path d="M438 180v-28a12 12 0 0 1 24 0v28z" fill="#065F46"/><path d="M444 180v-24a6 6 0 0 1 12 0v24z" fill="#F5D46B" opacity=".55"/>
<g><line x1="372" y1="120" x2="372" y2="128" stroke="#B7791F"/><rect x="368" y="128" width="8" height="11" rx="3" fill="#F59E0B"/><line x1="528" y1="120" x2="528" y2="128" stroke="#B7791F"/><rect x="524" y="128" width="8" height="11" rx="3" fill="#F59E0B"/></g>
<path d="M150 200 L150 186 Q260 166 380 182 T600 176 L600 200Z" fill="url(#bukit2)"/>
<g fill="#166534"><circle cx="300" cy="186" r="9"/><circle cx="312" cy="183" r="11"/><circle cx="588" cy="182" r="10"/><circle cx="598" cy="186" r="8"/></g>
<g><rect x="262" y="150" width="4" height="40" fill="#92400E"/><path d="M264 150 q-22 -2 -30 12 q16 -10 30 -9z M264 150 q22 -2 30 12 q-16 -10 -30 -9z M264 150 q-10 -14 -26 -12 q16 2 26 13z M264 150 q10 -14 26 -12 q-16 2 -26 13z" fill="#15803D"/></g>
</svg>`;
  const siluet = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80" preserveAspectRatio="xMaxYMax meet"><g fill="#fff">
<rect x="40" y="22" width="7" height="58"/><path d="M38 24 L43.5 6 L49 24Z"/><rect x="253" y="22" width="7" height="58"/><path d="M251 24 L256.5 6 L262 24Z"/>
<rect x="60" y="52" width="40" height="28"/><path d="M62 54 Q80 34 98 54Z"/><rect x="200" y="52" width="40" height="28"/><path d="M202 54 Q220 34 238 54Z"/>
<rect x="100" y="42" width="100" height="38"/><path d="M106 44 Q106 10 150 4 Q194 10 194 44Z"/><rect x="149" y="-4" width="2" height="10"/>
</g></svg>`;
  // motif bintang segi delapan (geometri Islami), garis putih — dipakai transparan di kepala kartu
  const motif = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g fill="none" stroke="#fff" stroke-width="1.1"><rect x="21" y="21" width="22" height="22"/><rect x="21" y="21" width="22" height="22" transform="rotate(45 32 32)"/><circle cx="32" cy="32" r="5"/><path d="M0 0L11 11M64 0L53 11M0 64L11 53M64 64L53 53M32 0v5M32 64v-5M0 32h5M64 32h-5"/></g></svg>`;
  return { masjid: url(masjid), siluet: url(siluet), motif: url(motif) };
})();

(function () {
  // Foto asli pondok (Gedung Asrama, dikecilkan ±67 KB) + motif bintang + kaligrafi (huruf Amiri)
  const FOTO = 'url("assets/foto/gedung-asrama.jpg")';
  const css = `
.raf{min-height:160px;align-items:flex-end;background:linear-gradient(90deg,rgba(4,52,41,.96) 0%,rgba(6,95,70,.86) 38%,rgba(6,95,70,.55) 70%,rgba(13,148,136,.38) 100%),${FOTO} center 38%/cover no-repeat,#065F46!important}
.raf::before{display:block!important;inset:0;width:auto;height:auto;border-radius:0;background:${ILUS.motif} left top/56px;opacity:.08;-webkit-mask-image:linear-gradient(90deg,#000 40%,transparent 70%);mask-image:linear-gradient(90deg,#000 40%,transparent 70%)}
.raf>*{position:relative}
.raf{flex-direction:column;align-items:flex-start!important}.raf-judul{align-self:flex-start;flex:0 0 auto!important}
.raf-isi{flex:0 0 auto!important;width:min(560px,56%)}
.rat-kepala,.rkx-kepala,.dash-hero{position:relative;overflow:hidden}
.rat-kepala::before,.rkx-kepala::before,.dash-hero::before{content:"";position:absolute;inset:0;background:${ILUS.motif} center/56px;opacity:.08;pointer-events:none}
.dash-hero::before{opacity:.06}
.rat-kepala::after,.rkx-kepala::after{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-family:"Amiri",serif;font-size:40px;line-height:1;color:#fff;opacity:.17;pointer-events:none;white-space:nowrap}
.rat-kepala::after{content:"اَلْوَقْتُ كَالسَّيْفِ"}.rkx-kepala::after{content:"اَلِاسْتِقَامَةُ";left:auto;right:18px;top:auto;bottom:6px;transform:none;font-size:34px}
.rat-kepala>*,.rkx-kepala>*,.dash-hero>*{position:relative;z-index:1}
.dash-hero>.dash-hero-deco{position:absolute}
@media(max-width:900px){.raf-isi{width:100%}
 .raf{display:block!important;min-height:0!important;padding-top:128px!important;background:linear-gradient(180deg,rgba(4,52,41,.35) 0,rgba(6,95,70,.6) 110px,rgba(5,70,54,.93) 200px),${FOTO} center top/cover no-repeat,#065F46!important}
 .raf::before{-webkit-mask-image:linear-gradient(180deg,transparent 130px,#000 190px);mask-image:linear-gradient(180deg,transparent 130px,#000 190px)}
 .raf-judul{position:absolute!important;top:12px;left:12px;max-width:72%;background:rgba(5,59,47,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:8px 12px;border-radius:14px}
 .raf-ikon{display:none!important}.raf-judul b{font-size:16px!important}.raf-judul small{display:block!important;font-size:10.5px}
 .raf-kolom+.raf-kolom{margin-top:10px}.rat-kepala::after{font-size:28px;opacity:.12}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
