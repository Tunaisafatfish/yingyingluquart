(function () {
  // ----- Slow-motion videos: <video data-rate="0.6"> -----
  document.querySelectorAll("video[data-rate]").forEach((v) => {
    const rate = Number(v.dataset.rate) || 1;
    const apply = () => { v.defaultPlaybackRate = rate; v.playbackRate = rate; };
    apply();
    v.addEventListener("loadedmetadata", apply);
    v.addEventListener("play", apply);
  });

  // ----- Instagram preview (opens on the site instead of leaving it) -----
  const IG_HANDLE = "yingyinglu.qu.art";
  const IG_URL = "https://www.instagram.com/" + IG_HANDLE + "/";
  const igPanel = document.createElement("div");
  igPanel.className = "ig-panel";
  igPanel.setAttribute("role", "dialog");
  igPanel.setAttribute("aria-modal", "true");
  igPanel.setAttribute("aria-label", "Instagram");
  igPanel.innerHTML = `
    <div class="ig-box">
      <div class="ig-head">
        <a class="ig-handle" href="${IG_URL}" target="_blank" rel="noopener">@${IG_HANDLE}</a>
        <a class="ig-open" href="${IG_URL}" target="_blank" rel="noopener">Follow on Instagram ↗</a>
        <button class="ig-close" type="button" aria-label="Close">×</button>
      </div>
      <div class="ig-frame"></div>
    </div>`;
  document.body.appendChild(igPanel);
  function igOpen() {
    const frame = igPanel.querySelector(".ig-frame");
    if (!frame.firstChild) frame.innerHTML = `<iframe src="${IG_URL}embed/" title="Instagram @${IG_HANDLE}" loading="lazy"></iframe>`;
    igPanel.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }
  function igClose() { igPanel.classList.remove("is-open"); document.body.style.overflow = ""; }
  document.querySelectorAll('a[href*="instagram.com"]').forEach((a) => {
    if (igPanel.contains(a)) return;
    a.addEventListener("click", (e) => { e.preventDefault(); igOpen(); });
  });
  igPanel.querySelector(".ig-close").addEventListener("click", igClose);
  igPanel.addEventListener("click", (e) => { if (e.target === igPanel) igClose(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && igPanel.classList.contains("is-open")) igClose(); });
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function media(work) {
    if (work.src) return `<img src="${esc(work.src)}" alt="${esc(work.title)}" loading="lazy">`;
    return `<div class="ph" style="aspect-ratio:${work.ratio || 1}" role="img" aria-label="${esc(work.title)} (image placeholder)"></div>`;
  }

  // ----- Home slideshow: cycles through every work on the site -----
  const feature = document.querySelector("[data-feature]");
  if (feature && window.WORKS) {
    const pages = { paintings: "paintings.html", drawings: "drawings.html", sculpture: "sculpture.html" };
    const slides = Object.keys(pages).flatMap((k) =>
      (window.WORKS[k] || []).filter((w) => w.src).map((w) => ({ ...w, page: pages[k] })));
    const SECONDS = 3.5;

    feature.innerHTML = `
      <div class="slides">
        ${slides.map((w, i) => `<a class="slide${i === 0 ? " is-active" : ""}" href="${w.page}" tabindex="${i === 0 ? 0 : -1}">
          <img ${i < 2 ? "src" : "data-src"}="${esc(w.src)}" alt="${esc(w.title)}"></a>`).join("")}
        <button class="slide-btn slide-prev" type="button" aria-label="Previous">‹</button>
        <button class="slide-btn slide-next" type="button" aria-label="Next">›</button>
      </div>
      <p class="feature-caption" aria-live="polite"></p>`;

    const els = feature.querySelectorAll(".slide");
    const caption = feature.querySelector(".feature-caption");
    let idx = 0, timer;
    const load = (i) => { const img = els[i] && els[i].querySelector("img[data-src]"); if (img) { img.src = img.dataset.src; img.removeAttribute("data-src"); } };
    function go(i) {
      els[idx].classList.remove("is-active"); els[idx].tabIndex = -1;
      idx = (i + slides.length) % slides.length;
      load(idx); load((idx + 1) % slides.length);
      els[idx].classList.add("is-active"); els[idx].tabIndex = 0;
      const w = slides[idx];
      caption.innerHTML = `<em>${esc(w.title)}</em>, ${esc(w.year)}`;
    }
    const start = () => { clearInterval(timer); if (slides.length > 1) timer = setInterval(() => go(idx + 1), SECONDS * 1000); };
    feature.querySelector(".slide-prev").addEventListener("click", () => { go(idx - 1); start(); });
    feature.querySelector(".slide-next").addEventListener("click", () => { go(idx + 1); start(); });
    if (slides.length) { go(0); start(); }
  }

  // ----- Gallery pages -----
  const gallery = document.querySelector("[data-gallery]");
  if (!gallery || !window.WORKS) return;

  const works = window.WORKS[gallery.dataset.gallery] || [];
  const years = [...new Set(works.map((w) => w.year))].sort((a, b) => b - a);
  const ordered = years.flatMap((y) => works.filter((w) => w.year === y));

  gallery.innerHTML = years.map((y) => `
    <section class="year-group">
      <h2 class="year">${esc(y)}</h2>
      <div class="grid">
        ${ordered.map((w, i) => (w.year === y ? `
          <button class="work" type="button" data-index="${i}">
            <div class="work-frame">${media(w)}</div>
            <div class="work-caption"><span class="t">${esc(w.title)}</span>, ${esc(w.year)}</div>
          </button>` : "")).join("")}
      </div>
    </section>`).join("");

  // ----- Lightbox -----
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML = `
    <button class="lb-btn lb-close" type="button" aria-label="Close">×</button>
    <button class="lb-btn lb-prev" type="button" aria-label="Previous">‹</button>
    <button class="lb-btn lb-next" type="button" aria-label="Next">›</button>
    <div class="lightbox-media"></div>
    <div class="lightbox-caption"></div>`;
  document.body.appendChild(lb);

  let current = 0;
  function show(i) {
    current = (i + ordered.length) % ordered.length;
    const w = ordered[current];
    lb.querySelector(".lightbox-media").innerHTML = media(w);
    lb.querySelector(".lightbox-caption").innerHTML =
      `<span class="t">${esc(w.title)}</span>, ${esc(w.year)}<br><span class="m">${[w.medium, w.size].filter(Boolean).map(esc).join(" · ")}</span>${w.price ? `<br><span class="price">${esc(w.price)}</span>` : ""}`;
  }
  function open(i) { show(i); lb.classList.add("is-open"); document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); }
  function close() { lb.classList.remove("is-open"); document.body.style.overflow = ""; }

  gallery.addEventListener("click", (e) => {
    const btn = e.target.closest(".work");
    if (btn) open(Number(btn.dataset.index));
  });
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => show(current - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lightbox-media")) close(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
})();
