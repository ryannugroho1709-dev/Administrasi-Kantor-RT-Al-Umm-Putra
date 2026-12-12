// ============================================================
//  IKON WHATSAPP ASLI — dipakai semua tombol yang berhubungan dengan WhatsApp
//  • ikonWa(ukuran, warna) → <svg> logo WhatsApp (warna bawaan: currentColor)
//  • Otomatis: tombol/tautan WA yang masih memakai emoji (💬 📲 📱 🟢 ✆) di awal tulisannya
//    diganti logo WhatsApp asli — tidak perlu mengubah tiap fitur satu per satu.
//    Yang dianggap tombol WA: a[href*="wa.me"], a[href*="whatsapp"], .btn-wa, .pkx-wa, .pkx-wa-grup,
//    [data-wa], dan tombol yang tulisannya memuat "WhatsApp" / " WA".
// ============================================================
const _IKON_WA_PATH = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z";
function ikonWa(ukuran = 16, warna = "currentColor") {
  return `<svg class="ikon-wa" width="${ukuran}" height="${ukuran}" viewBox="0 0 24 24" fill="${warna}" aria-hidden="true" style="display:inline-block;vertical-align:-0.15em;flex-shrink:0"><path d="${_IKON_WA_PATH}"/></svg>`;
}
window.ikonWa = ikonWa;

(function () {
  const EMOJI = /^\s*(💬|📲|📱|🟢|✆|📞)️?\s*/u;
  const PILIH = 'a[href*="wa.me"],a[href*="whatsapp"],.btn-wa,.pkx-wa,.pkx-wa-grup,[data-wa],button';
  const cocokTeks = /whatsapp|\bwa\b/i;
  function ganti(el) {
    if (el.dataset.ikwa) return;
    const tombolWa = el.matches('a[href*="wa.me"],a[href*="whatsapp"],.btn-wa,.pkx-wa,.pkx-wa-grup,[data-wa]') || cocokTeks.test(el.textContent || "");
    el.dataset.ikwa = tombolWa ? "1" : "0";
    if (!tombolWa) return;
    if (el.querySelector("svg.ikon-wa")) return;
    // cari teks pertama yang tidak kosong
    const jalan = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
    const t = jalan.nextNode();
    if (!t || !EMOJI.test(t.nodeValue)) return;
    const sisa = t.nodeValue.replace(EMOJI, "");
    const wadah = document.createElement("span");
    wadah.innerHTML = ikonWa(Math.max(14, Math.min(22, parseFloat(getComputedStyle(el).fontSize) * 1.15 || 16))) + (sisa ? " " : "");
    t.nodeValue = sisa;
    t.parentNode.insertBefore(wadah.firstChild, t);
    if (sisa) t.parentNode.insertBefore(document.createTextNode(" "), t);
  }
  let antre = false;
  function sapu() { antre = false; document.querySelectorAll(PILIH).forEach((el) => { try { ganti(el); } catch (e) {} }); }
  const amati = new MutationObserver(() => { if (!antre) { antre = true; requestAnimationFrame(sapu); } });
  const mulai = () => { sapu(); amati.observe(document.body, { childList: true, subtree: true }); };
  if (document.body) mulai(); else document.addEventListener("DOMContentLoaded", mulai);
})();
