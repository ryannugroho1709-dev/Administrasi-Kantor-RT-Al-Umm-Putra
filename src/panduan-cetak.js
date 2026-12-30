// ============================================================
//  PANDUAN CETAK & SIMPAN PDF (berlaku untuk SEMUA jendela cetak aplikasi)
//  Tulisan tanggal, judul, "about:blank", dan nomor halaman di pinggir atas/bawah kertas BUKAN dari
//  aplikasi: itu "Header dan footer" bawaan browser. Berkas ini memasang pita panduan di setiap jendela
//  cetak (jendela kosong yang berisi aturan @page), tidak ikut tercetak:
//   • cara menghilangkannya sekali saja (Chrome/Edge mengingat pilihan itu),
//   • cara menyimpan sebagai PDF,
//   • tombol Cetak / PDF.
//  Pita bisa ditutup untuk seterusnya di perangkat itu (localStorage "pct:tutup").
//  Dokumen satu halaman sebaiknya juga memakai @page{margin:0} + padding di body, supaya browser tidak
//  punya ruang untuk header/footer sama sekali (lihat PANDUAN-FITUR.md › Dokumen cetak).
// ============================================================
Object.assign(I18N.id, {
  pctJudul: "Panduan Cetak & PDF", pctBersih: "Supaya pinggir atas dan bawah kertas bersih (tanpa tanggal, judul, about:blank, dan nomor halaman):",
  pctL1: "Tekan Cetak / PDF.", pctL2: "Buka Setelan lainnya (More settings).", pctL3: "Hilangkan centang Header dan footer. Cukup sekali, browser akan mengingatnya.",
  pctL4: "Untuk PDF: pada Tujuan pilih Simpan sebagai PDF. Margin: Default, Skala: Default.",
  pctCetak: "Cetak / PDF", pctTutup: "Mengerti, jangan tampilkan lagi", pctSembunyi: "Tutup panduan",
});
Object.assign(I18N.en, {
  pctJudul: "Print & PDF Guide", pctBersih: "To keep the top and bottom edges of the paper clean (no date, title, about:blank or page number):",
  pctL1: "Press Print / PDF.", pctL2: "Open More settings.", pctL3: "Untick Headers and footers. Once is enough; the browser remembers it.",
  pctL4: "For a PDF: set Destination to Save as PDF. Margins: Default, Scale: Default.",
  pctCetak: "Print / PDF", pctTutup: "Got it, don't show again", pctSembunyi: "Close guide",
});
Object.assign(I18N.ar, {
  pctJudul: "دليل الطباعة وملف PDF", pctBersih: "لتبقى حافتا الورقة العليا والسفلى نظيفتين (بلا تاريخ ولا عنوان ولا about:blank ولا رقم صفحة):",
  pctL1: "اضغط طباعة / PDF.", pctL2: "افتح الإعدادات الإضافية (More settings).", pctL3: "أزل علامة «الرأس والتذييل» (Headers and footers). مرة واحدة تكفي، فالمتصفح يتذكرها.",
  pctL4: "لملف PDF: اختر الوجهة «حفظ بتنسيق PDF». الهوامش: افتراضي، المقياس: افتراضي.",
  pctCetak: "طباعة / PDF", pctTutup: "فهمت، لا تعرضه مرة أخرى", pctSembunyi: "إغلاق الدليل",
});

const _pctTutup = () => { try { return localStorage.getItem("pct:tutup") === "1"; } catch (e) { return false; } };
function _pctPasang(w) {
  let n = 0;
  const cek = setInterval(() => {
    n++;
    let doc; try { doc = w.closed ? null : w.document; } catch (e) { clearInterval(cek); return; } // jendela beda asal (PDF, Drive, WA): lewati
    if (!doc || n > 60) { clearInterval(cek); return; }
    if (!doc.body || doc.readyState === "loading") return;
    const gaya = [...doc.querySelectorAll("style")].map((s) => s.textContent).join(" ");
    if (!/@page/.test(gaya) && !/print\(\)/.test(doc.documentElement.innerHTML)) { if (n > 20) clearInterval(cek); return; } // bukan jendela cetak
    clearInterval(cek);
    if (doc.getElementById("pct-pita") || _pctTutup()) return;
    _pctTampil(w, doc);
  }, 100);
}
function _pctTampil(w, doc) {
  const E = (s) => escapeHtml(String(s));
  const st = doc.createElement("style"); st.id = "pct-gaya";
  st.textContent = `#pct-pita{position:fixed;inset-inline-start:12px;bottom:12px;z-index:2147483647;max-width:min(420px,calc(100vw - 24px));font:13px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2328;background:#fff;border:1px solid #d6c08a;border-radius:16px;box-shadow:0 4px 0 #b8954a,0 18px 40px -12px rgba(0,0,0,.35);padding:14px 16px 12px;text-align:start}
#pct-pita b.j{display:block;font:700 15px/1.3 Georgia,"Times New Roman",serif;color:#5a3d0c;margin-bottom:4px}#pct-pita p{margin:0 0 6px}#pct-pita ol{margin:0 0 10px;padding-inline-start:20px}#pct-pita li{margin:2px 0}
#pct-pita .tb{display:flex;gap:8px;flex-wrap:wrap}#pct-pita button{font:600 13px system-ui,sans-serif;min-height:40px;padding:0 14px;border-radius:10px;cursor:pointer;border:1px solid #c9ad6a;background:#fff;color:#5a3d0c}
#pct-pita button.u{background:linear-gradient(180deg,#e9c46a,#c99a3a);border-color:#a87b25;color:#2b1d05;box-shadow:0 2px 0 #8a6220}#pct-pita .x{position:absolute;top:6px;inset-inline-end:8px;min-height:32px;width:32px;padding:0;border:0;background:none;font-size:18px;color:#777}
@media print{#pct-pita,#pct-gaya{display:none!important}}`;
  doc.head ? doc.head.appendChild(st) : doc.body.appendChild(st);
  const d = doc.createElement("div"); d.id = "pct-pita"; d.setAttribute("role", "note");
  if (STATE.lang === "ar") d.dir = "rtl";
  d.innerHTML = `<button class="x" aria-label="${E(t("pctSembunyi"))}">✕</button><b class="j">${E(t("pctJudul"))}</b><p>${E(t("pctBersih"))}</p>
    <ol><li>${E(t("pctL1"))}</li><li>${E(t("pctL2"))}</li><li>${E(t("pctL3"))}</li><li>${E(t("pctL4"))}</li></ol>
    <div class="tb"><button class="u">🖨️ ${E(t("pctCetak"))}</button><button class="n">${E(t("pctTutup"))}</button></div>`;
  doc.body.appendChild(d);
  d.querySelector(".x").onclick = () => d.remove();
  d.querySelector(".u").onclick = () => w.print();
  d.querySelector(".n").onclick = () => { try { localStorage.setItem("pct:tutup", "1"); } catch (e) {} d.remove(); };
}
(function pctKaitkan() {
  if (window.__pctTerpasang) return; window.__pctTerpasang = true;
  const asli = window.open;
  window.open = function (url) {
    const w = asli.apply(this, arguments);
    if (w && (!url || url === "about:blank")) { try { _pctPasang(w); } catch (e) {} }
    return w;
  };
})();
// Buka lagi panduan (mis. dari pengaturan) bila sudah pernah ditutup
function pctTampilkanLagi() { try { localStorage.removeItem("pct:tutup"); } catch (e) {} toast(t("pctJudul"), "ok"); }
