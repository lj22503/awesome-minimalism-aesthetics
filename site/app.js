(() => {
  const state = {
    query: "",
    category: "All",
    style: "All",
    region: "All",
    tone: "All",
  };

  let works = [];
  let designDocs = {};
  let activeWork = null;
  let toastTimer = null;

  const els = {
    liveCount: document.getElementById("liveCount"),
    searchInput: document.getElementById("searchInput"),
    themeToggle: document.getElementById("themeToggle"),
    categoryChips: document.getElementById("categoryChips"),
    styleChips: document.getElementById("styleChips"),
    regionChips: document.getElementById("regionChips"),
    toneChips: document.getElementById("toneChips"),
    resetFilters: document.getElementById("resetFilters"),
    worksGrid: document.getElementById("worksGrid"),
    emptyState: document.getElementById("emptyState"),
    drawerBackdrop: document.getElementById("drawerBackdrop"),
    detailDrawer: document.getElementById("detailDrawer"),
    drawerClose: document.getElementById("drawerClose"),
    drawerMeta: document.getElementById("drawerMeta"),
    drawerTitle: document.getElementById("drawerTitle"),
    specimenCard: document.getElementById("specimenCard"),
    specimenStyleTag: document.getElementById("specimenStyleTag"),
    specimenAccentDot: document.getElementById("specimenAccentDot"),
    specimenFontLabel: document.getElementById("specimenFontLabel"),
    specimenTitle: document.getElementById("specimenTitle"),
    specimenCopy: document.getElementById("specimenCopy"),
    specimenBtn: document.getElementById("specimenBtn"),
    specimenLink: document.getElementById("specimenLink"),
    drawerSwatches: document.getElementById("drawerSwatches"),
    drawerCssBox: document.getElementById("drawerCssBox"),
    drawerCopyCss: document.getElementById("drawerCopyCss"),
    drawerExternalLink: document.getElementById("drawerExternalLink"),
    drawerSubtraction: document.getElementById("drawerSubtraction"),
    drawerWhy: document.getElementById("drawerWhy"),
    drawerPromptBox: document.getElementById("drawerPromptBox"),
    drawerCopyPrompt: document.getElementById("drawerCopyPrompt"),
    drawerDesignMdSection: document.getElementById("drawerDesignMdSection"),
    drawerDesignMdTitle: document.getElementById("drawerDesignMdTitle"),
    drawerDesignMdPath: document.getElementById("drawerDesignMdPath"),
    drawerDesignMdBox: document.getElementById("drawerDesignMdBox"),
    toast: document.getElementById("toast"),
  };

  function uniqueValues(key) {
    const set = new Set();
    works.forEach((w) => {
      if (w[key]) set.add(w[key]);
    });
    return ["All", ...Array.from(set).sort()];
  }

  function formatCssTokens(work) {
    const p = work.palette;
    const f = work.fonts;
    return [
      `:root {`,
      `  --bg: ${p.bg};`,
      `  --surface: ${p.surface};`,
      `  --ink: ${p.ink};`,
      `  --muted: ${p.muted};`,
      `  --accent: ${p.accent};`,
      `  --font-display: "${f.display}", sans-serif;`,
      `  --font-body: "${f.body}", sans-serif;`,
      `  --font-mono: "${f.mono}", monospace;`,
      `}`,
    ].join("\n");
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 1800);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`已复制 ${label}`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(`已复制 ${label}`);
    }
  }

  function renderChipGroup(container, key, options) {
    container.innerHTML = "";
    options.forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip${state[key] === val ? " active" : ""}`;
      btn.textContent = val;
      btn.addEventListener("click", () => {
        state[key] = val;
        renderChipGroup(container, key, options);
        renderGrid();
      });
      container.appendChild(btn);
    });
  }

  function matches(work) {
    if (state.category !== "All" && work.category !== state.category) return false;
    if (state.style !== "All" && work.style !== state.style) return false;
    if (state.region !== "All" && work.region !== state.region) return false;
    if (state.tone !== "All" && work.tone !== state.tone) return false;

    if (state.query) {
      const hay = [
        work.name,
        work.region,
        work.category,
        work.style,
        work.tone,
        work.subtraction,
        work.whyItWorks,
        work.fonts.display,
        work.fonts.body,
        ...(work.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(state.query)) return false;
    }
    return true;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function renderGrid() {
    const filtered = works.filter(matches);
    els.liveCount.textContent = `${filtered.length} / ${works.length} Works`;
    els.emptyState.hidden = filtered.length > 0;
    els.worksGrid.innerHTML = "";

    const fragment = document.createDocumentFragment();
    filtered.forEach((work) => {
      const p = work.palette;
      const card = document.createElement("article");
      card.className = "card";

      const swatches = [p.bg, p.surface, p.ink, p.muted, p.accent]
        .map(
          (hex) =>
            `<div class="swatch-seg" style="background:${hex}"><span>${hex}</span></div>`
        )
        .join("");

      const flagPill = work.designMdPath
        ? `<span class="pill pill-flag">DESIGN.md</span>`
        : "";

      card.innerHTML = `
        <div class="swatch-bar" title="bg / surface / ink / muted / accent">${swatches}</div>
        <div class="card-body">
          <div class="card-header">
            <h2 class="card-title">
              <a href="${escapeHtml(work.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(work.name)}</a>
            </h2>
            <a class="card-ext" href="${escapeHtml(work.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(work.name)}">↗</a>
          </div>
          <div class="pill-row">
            <span class="pill">${escapeHtml(work.region)}</span>
            <span class="pill">${escapeHtml(work.style)}</span>
            <span class="pill">${escapeHtml(work.category)}</span>
            <span class="pill">${escapeHtml(work.tone)}</span>
            ${flagPill}
          </div>
          <div class="font-line" title="Display / Body / Mono">Aa · ${escapeHtml(work.fonts.display)} / ${escapeHtml(work.fonts.body)}</div>
          <p class="subtraction"><span class="subtraction-tag">减法动作</span>${escapeHtml(work.subtraction)}</p>
        </div>
        <div class="card-actions">
          <button class="card-action-btn" type="button" data-action="css">CSS Token</button>
          <button class="card-action-btn" type="button" data-action="prompt">Prompt</button>
          <button class="card-action-btn" type="button" data-action="detail">拆解</button>
        </div>
      `;

      card.querySelector('[data-action="css"]').addEventListener("click", () => {
        copyText(formatCssTokens(work), `${work.name} CSS Token`);
      });
      card.querySelector('[data-action="prompt"]').addEventListener("click", () => {
        copyText(work.prompt, `${work.name} Prompt`);
      });
      card.querySelector('[data-action="detail"]').addEventListener("click", () => {
        openDrawer(work);
      });

      fragment.appendChild(card);
    });

    els.worksGrid.appendChild(fragment);
  }

  async function openDrawer(work) {
    activeWork = work;
    const p = work.palette;
    const f = work.fonts;

    els.drawerMeta.textContent = `${work.region} · ${work.category} · ${work.style} · ${work.tone}`;
    els.drawerTitle.textContent = work.name;
    els.drawerExternalLink.href = work.url;

    // Live Skeleton Previewer
    els.specimenCard.style.background = p.surface;
    els.specimenCard.style.color = p.ink;
    els.specimenCard.style.borderColor = p.muted;
    els.specimenCard.style.fontFamily = `"${f.body}", sans-serif`;
    els.specimenTitle.style.fontFamily = `"${f.display}", serif`;
    els.specimenTitle.textContent = work.name;
    els.specimenStyleTag.textContent = `${work.style} · ${work.tone.toUpperCase()}`;
    els.specimenStyleTag.style.fontFamily = `"${f.mono}", monospace`;
    els.specimenStyleTag.style.color = p.muted;
    els.specimenAccentDot.style.background = p.accent;
    els.specimenFontLabel.textContent = `${f.display} / ${f.body}`;
    els.specimenCopy.textContent = work.whyItWorks;
    els.specimenBtn.style.background = p.accent;
    els.specimenBtn.style.color = p.surface;
    els.specimenLink.style.color = p.ink;

    // Swatches
    const labels = ["bg", "surface", "ink", "muted", "accent"];
    els.drawerSwatches.innerHTML = labels
      .map(
        (key) => `
        <div class="drawer-swatch-item">
          <div class="drawer-swatch-color" style="background:${p[key]}"></div>
          <div class="drawer-swatch-meta">${key}<br/>${p[key]}</div>
        </div>`
      )
      .join("");

    els.drawerCssBox.textContent = formatCssTokens(work);
    els.drawerSubtraction.textContent = work.subtraction;
    els.drawerWhy.textContent = work.whyItWorks;
    els.drawerPromptBox.textContent = work.prompt;

    if (work.designMdPath) {
      els.drawerDesignMdSection.hidden = false;
      els.drawerDesignMdTitle.textContent = "DESIGN.md Breakdown";
      els.drawerDesignMdPath.textContent = work.designMdPath;
      if (designDocs[work.designMdPath]) {
        els.drawerDesignMdBox.textContent = designDocs[work.designMdPath];
      } else {
        els.drawerDesignMdBox.textContent = "Loading DESIGN.md...";
        try {
          const res = await fetch(`../${work.designMdPath}`);
          if (res.ok) {
            const md = await res.text();
            designDocs[work.designMdPath] = md;
            if (activeWork && activeWork.id === work.id) {
              els.drawerDesignMdBox.textContent = md;
            }
          } else {
            els.drawerDesignMdBox.textContent = `Could not load ${work.designMdPath}.`;
          }
        } catch {
          els.drawerDesignMdBox.textContent = `Run python3 scripts/build_site.py to bundle ${work.designMdPath} offline.`;
        }
      }
    } else {
      els.drawerDesignMdSection.hidden = true;
    }

    els.drawerBackdrop.hidden = false;
    els.detailDrawer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    els.drawerBackdrop.hidden = true;
    els.detailDrawer.hidden = true;
    document.body.style.overflow = "";
    activeWork = null;
  }

  function initTheme() {
    const saved = localStorage.getItem("am-theme");
    const theme = saved === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    els.themeToggle.textContent = theme === "dark" ? "Light" : "Dark";

    els.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("am-theme", next);
      els.themeToggle.textContent = next === "dark" ? "Light" : "Dark";
    });
  }

  async function loadData() {
    if (window.AWESOME_MINIMALISM_DATA && Array.isArray(window.AWESOME_MINIMALISM_DATA.works)) {
      works = window.AWESOME_MINIMALISM_DATA.works;
      designDocs = window.AWESOME_MINIMALISM_DATA.designDocs || {};
      return;
    }
    try {
      const res = await fetch("../data/works.json");
      if (res.ok) {
        works = await res.json();
      }
    } catch {
      works = [];
    }
  }

  async function bootstrap() {
    initTheme();
    await loadData();

    const categories = uniqueValues("category");
    const styles = uniqueValues("style");
    const regions = uniqueValues("region");
    const tones = ["All", "light", "dark", "both"];

    renderChipGroup(els.categoryChips, "category", categories);
    renderChipGroup(els.styleChips, "style", styles);
    renderChipGroup(els.regionChips, "region", regions);
    renderChipGroup(els.toneChips, "tone", tones);
    renderGrid();

    els.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value.trim().toLowerCase();
      renderGrid();
    });

    els.resetFilters.addEventListener("click", () => {
      state.query = "";
      state.category = "All";
      state.style = "All";
      state.region = "All";
      state.tone = "All";
      els.searchInput.value = "";
      renderChipGroup(els.categoryChips, "category", categories);
      renderChipGroup(els.styleChips, "style", styles);
      renderChipGroup(els.regionChips, "region", regions);
      renderChipGroup(els.toneChips, "tone", tones);
      renderGrid();
    });

    els.drawerClose.addEventListener("click", closeDrawer);
    els.drawerBackdrop.addEventListener("click", closeDrawer);
    els.drawerCopyCss.addEventListener("click", () => {
      if (activeWork) copyText(formatCssTokens(activeWork), `${activeWork.name} CSS Token`);
    });
    els.drawerCopyPrompt.addEventListener("click", () => {
      if (activeWork) copyText(activeWork.prompt, `${activeWork.name} Prompt`);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== els.searchInput && els.detailDrawer.hidden) {
        e.preventDefault();
        els.searchInput.focus();
      } else if (e.key === "Escape" && !els.detailDrawer.hidden) {
        closeDrawer();
      }
    });
  }

  bootstrap();
})();
