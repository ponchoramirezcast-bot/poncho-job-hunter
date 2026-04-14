// Poncho Job Hunter v4 - Content Script
// Guarda en chrome.storage Y sincroniza con el panel HTML via localStorage
(function () {
  if (window.__poncho_injected) return;
  window.__poncho_injected = true;

  const style = document.createElement("style");
  style.textContent = `
    .poncho-btn {
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      padding: 8px 16px !important;
      background: #1A1916 !important;
      color: #fff !important;
      border: none !important;
      border-radius: 9px !important;
      font-size: 13px !important;
      font-family: -apple-system, sans-serif !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      margin: 10px 0 0 0 !important;
      white-space: nowrap !important;
      z-index: 99999 !important;
      position: relative !important;
      line-height: 1.4 !important;
      transition: background 0.15s !important;
    }
    .poncho-btn:hover { background: #3a3835 !important; }
    .poncho-btn.poncho-ok { background: #3B6D11 !important; cursor: default !important; }
    .poncho-toast {
      position: fixed !important;
      bottom: 28px !important;
      right: 28px !important;
      background: #1A1916 !important;
      color: #fff !important;
      padding: 12px 20px !important;
      border-radius: 10px !important;
      font-size: 13px !important;
      font-family: -apple-system, sans-serif !important;
      z-index: 2147483647 !important;
      opacity: 0 !important;
      transition: opacity .3s !important;
      pointer-events: none !important;
      max-width: 320px !important;
    }
    .poncho-toast.poncho-show { opacity: 1 !important; }
  `;
  document.head.appendChild(style);

  const toast = document.createElement("div");
  toast.className = "poncho-toast";
  document.body.appendChild(toast);

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("poncho-show");
    setTimeout(() => toast.classList.remove("poncho-show"), 3000);
  }

  // ── GUARDAR: chrome.storage + localStorage del panel ─────
  function guardar(titulo, empresa, link, fuente, btn) {
    const nuevaVacante = {
      titulo, empresa, link, fuente,
      estado: "sin_aplicar", notas: "",
      fecha: new Date().toLocaleDateString("es-MX"),
    };

    // 1. Guardar en chrome.storage (para el popup de la extensión)
    chrome.storage.local.get(["poncho_vacantes"], (res) => {
      const lista = res.poncho_vacantes || [];

      if (lista.some((v) => v.link === link)) {
        showToast("Ya estaba guardada ✓");
        btn.textContent = "✓ Ya guardada";
        btn.classList.add("poncho-ok");
        return;
      }

      lista.unshift(nuevaVacante);
      chrome.storage.local.set({ poncho_vacantes: lista });
    });

    // 2. Feedback en el botón
    showToast("📌 Guardada: " + titulo.slice(0, 45));
    btn.textContent = "✓ Guardada en Poncho";
    btn.classList.add("poncho-ok");
  }

  function mkBtn(titulo, empresa, link, fuente) {
    const btn = document.createElement("button");
    btn.className = "poncho-btn";
    btn.textContent = "📌 Guardar en Poncho";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      guardar(titulo, empresa, link, fuente, btn);
    });
    return btn;
  }

  // ── OCC ───────────────────────────────────────────────────
  function inyectarOCC() {
    // Panel derecho — busca el botón "Postularme" como ancla
    const btnsPostular = Array.from(document.querySelectorAll("button, a")).filter(
      (el) => el.textContent.trim().toLowerCase().includes("postularm")
    );
    for (const b of btnsPostular) {
      let p = b.parentElement;
      for (let i = 0; i < 8; i++) {
        if (!p) break;
        const h1 = p.querySelector("h1");
        if (h1 && !p.querySelector(".poncho-btn")) {
          const titulo = h1.innerText.trim();
          const empresa = (() => {
            const cands = Array.from(
              p.querySelectorAll("strong, b, span[style*='bold']")
            );
            for (const c of cands) {
              const t = c.innerText.trim();
              if (t.length > 2 && t.length < 80 && t !== titulo) return t;
            }
            const spans = Array.from(p.querySelectorAll("span, p"))
              .filter((el) => el.children.length === 0)
              .map((el) => el.innerText.trim())
              .filter(
                (t) =>
                  t.length > 2 && t.length < 80 &&
                  t !== titulo && !t.match(/^\$/) && !t.match(/^\d/)
              );
            return spans[0] || "—";
          })();
          const aEl = p.querySelector('a[href*="/empleo/"]');
          const link = aEl ? aEl.href : location.href;
          const btn = mkBtn(titulo, empresa, link, "OCC");
          b.parentElement.insertBefore(btn, b.nextSibling);
          break;
        }
        p = p.parentElement;
      }
    }

    // Tarjetas del listado izquierdo
    const tarjetas = Array.from(document.querySelectorAll("li, article, div")).filter(
      (el) => {
        const h = el.querySelector("h2, h3");
        if (!h) return false;
        if (el.querySelectorAll("h2, h3").length > 3) return false;
        return el.innerText.length < 600;
      }
    );
    tarjetas.forEach((card) => {
      if (card.querySelector(".poncho-btn")) return;
      const hEl = card.querySelector("h2, h3");
      if (!hEl) return;
      const titulo = hEl.innerText.trim().split("\n")[0];
      if (titulo.length < 4) return;
      const empresa = (() => {
        const nodes = Array.from(card.querySelectorAll("span, p, strong"))
          .filter((el) => el.children.length === 0)
          .map((el) => el.innerText.trim())
          .filter(
            (t) =>
              t.length > 2 && t.length < 80 &&
              t !== titulo && !t.match(/^\$/) && !t.match(/^\d/)
          );
        return nodes[0] || "—";
      })();
      const aEl = card.querySelector('a[href*="/empleo/"]') || card.closest("a");
      const link = aEl ? aEl.href : location.href;
      card.appendChild(mkBtn(titulo, empresa, link, "OCC"));
    });
  }

  // ── Indeed ────────────────────────────────────────────────
  function inyectarIndeed() {
    document.querySelectorAll(".job_seen_beacon, [data-jk]").forEach((card) => {
      if (card.querySelector(".poncho-btn")) return;
      const tEl = card.querySelector("h2 a, h2 span[title]");
      const eEl = card.querySelector("[class*='company'],[data-testid*='company']");
      const aEl = card.querySelector("a[data-jk],a[href*='/rc/clk']");
      if (!tEl) return;
      const link = aEl
        ? aEl.href.startsWith("http") ? aEl.href : "https://mx.indeed.com" + aEl.getAttribute("href")
        : location.href;
      card.appendChild(mkBtn(tEl.innerText.trim(), eEl ? eEl.innerText.trim() : "—", link, "Indeed"));
    });
    const h1 = document.querySelector("h1[class*='jobTitle']");
    if (h1 && !document.querySelector(".poncho-btn")) {
      const eEl = document.querySelector("[data-company-name],[class*='companyName']");
      h1.parentElement.appendChild(
        mkBtn(h1.innerText.trim(), eEl ? eEl.innerText.trim() : "—", location.href, "Indeed")
      );
    }
  }

  // ── Computrabajo ──────────────────────────────────────────
  function inyectarComputrabajo() {
    document.querySelectorAll("article, .box_offer").forEach((card) => {
      if (card.querySelector(".poncho-btn")) return;
      const tEl = card.querySelector("h2 a, h3 a");
      if (!tEl) return;
      const eEl = card.querySelector("[class*='company'],[class*='empresa']");
      card.appendChild(mkBtn(tEl.innerText.trim(), eEl ? eEl.innerText.trim() : "—", tEl.href, "Computrabajo"));
    });
  }

  // ── LinkedIn ──────────────────────────────────────────────
  function inyectarLinkedIn() {
    document.querySelectorAll(".job-card-container").forEach((card) => {
      if (card.querySelector(".poncho-btn")) return;
      const tEl = card.querySelector("a[href*='/jobs/view/']");
      const eEl = card.querySelector("[class*='company']");
      if (!tEl) return;
      card.appendChild(mkBtn(tEl.innerText.trim(), eEl ? eEl.innerText.trim() : "—", tEl.href, "LinkedIn"));
    });
  }

  function inyectar() {
    const h = location.hostname;
    if (h.includes("occ.com.mx"))        inyectarOCC();
    else if (h.includes("indeed.com"))   inyectarIndeed();
    else if (h.includes("computrabajo")) inyectarComputrabajo();
    else if (h.includes("linkedin.com")) inyectarLinkedIn();
  }

  inyectar();
  let t = null;
  new MutationObserver(() => {
    clearTimeout(t);
    t = setTimeout(inyectar, 800);
  }).observe(document.body, { childList: true, subtree: true });
})();
