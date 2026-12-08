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
  return { masjid: url(masjid), siluet: url(siluet) };
})();

(function () {
  const css = `
.raf{min-height:150px;align-items:flex-end;background:${ILUS.masjid} right bottom/auto 100% no-repeat,linear-gradient(90deg,#064E3B 0%,#065F46 38%,rgba(6,95,70,.55) 62%,rgba(6,95,70,0) 80%),linear-gradient(180deg,#0D9488 0%,#10B981 70%,#6EE7B7 100%)!important}
.raf::before{display:none}
.raf-judul{align-self:flex-start}
.raf-isi{flex:0 1 560px;margin-right:clamp(0px,24vw,300px)}
.rat-kepala,.rkx-kepala{position:relative;overflow:hidden;background:${ILUS.siluet} right 12px bottom/auto 82% no-repeat,linear-gradient(135deg,#064E3B,#0F766E 65%,#B7791F 150%)!important}
.rat-kepala{padding-right:150px}.rkx-kepala{padding-bottom:22px}
.rat-kepala{background-blend-mode:soft-light,normal}.rkx-kepala{background-blend-mode:soft-light,normal}
@media(max-width:900px){.raf-isi{margin-right:0;flex-basis:100%}.raf{display:block!important;min-height:0!important;padding-top:112px!important;background:${ILUS.masjid} right top/auto 120px no-repeat,linear-gradient(180deg,rgba(6,78,59,0) 0,rgba(6,78,59,0) 80px,#065F46 150px),linear-gradient(180deg,#0D9488,#10B981 60%,#065F46)!important}
 .raf-judul{position:absolute;top:16px;left:16px;max-width:42%}.raf-ikon{display:none!important}.raf-judul b{font-size:18px!important;line-height:1.15}.raf-kolom+.raf-kolom{margin-top:10px}.raf-judul small{display:block!important;margin-top:4px;font-size:11px}.rat-kepala{padding-right:16px}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
