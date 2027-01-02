(() => {
  const state = {
    query: "",
    scope: "all",
    sceneGroup: "All",
    category: "All",
    style: "All",
    region: "All",
    tone: "All",
    activeTab: "code",
    previewViewport: "desktop",
    previewPolarity: "original",
  };

  let works = [];
  let filteredWorks = [];
  let designDocs = {};
  let activeWork = null;
  let activeIndex = -1;
  let toastTimer = null;

  const els = {
    liveCount: document.getElementById("liveCount"),
    searchInput: document.getElementById("searchInput"),
    themeToggle: document.getElementById("themeToggle"),
    themeIcon: document.getElementById("themeIcon"),
    toneSwitch: document.getElementById("toneSwitch"),
    scopeSwitch: document.getElementById("scopeSwitch"),
    scopeCountAll: document.getElementById("scopeCountAll"),
    scopeCountSiteTemplate: document.getElementById("scopeCountSiteTemplate"),
    scopeCountWritingRef: document.getElementById("scopeCountWritingRef"),
    scopeCountSourceLibrary: document.getElementById("scopeCountSourceLibrary"),
    scopeCountSpecTool: document.getElementById("scopeCountSpecTool"),
    sceneGroupChips: document.getElementById("sceneGroupChips"),
    styleChips: document.getElementById("styleChips"),
    categoryChips: document.getElementById("categoryChips"),
    regionSelect: document.getElementById("regionSelect"),
    resetFilters: document.getElementById("resetFilters"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),
    worksGrid: document.getElementById("worksGrid"),
    emptyState: document.getElementById("emptyState"),
    modalBackdrop: document.getElementById("modalBackdrop"),
    detailModal: document.getElementById("detailModal"),
    modalClose: document.getElementById("modalClose"),
    modalPrev: document.getElementById("modalPrev"),
    modalNext: document.getElementById("modalNext"),
    modalIndex: document.getElementById("modalIndex"),
    modalMeta: document.getElementById("modalMeta"),
    modalLayerBadge: document.getElementById("modalLayerBadge"),
    modalLiveBadge: document.getElementById("modalLiveBadge"),
    modalDesignBadge: document.getElementById("modalDesignBadge"),
    modalTitle: document.getElementById("modalTitle"),
    modalExternalLink: document.getElementById("modalExternalLink"),
    modalSourceFooterLink: document.getElementById("modalSourceFooterLink"),
    stageArchetypeLabel: document.getElementById("stageArchetypeLabel"),
    showcaseFrame: document.getElementById("showcaseFrame"),
    modalSkeleton: document.getElementById("modalSkeleton"),
    modalWhy: document.getElementById("modalWhy"),
    modalSubtraction: document.getElementById("modalSubtraction"),
    modalSlotsWrap: document.getElementById("modalSlotsWrap"),
    modalSlotsChain: document.getElementById("modalSlotsChain"),
    modalTags: document.getElementById("modalTags"),
    modalSwatches: document.getElementById("modalSwatches"),
    modalTypeSpecimen: document.getElementById("modalTypeSpecimen"),
    modalCopyCssBtn: document.getElementById("modalCopyCssBtn"),
    modalCopyCssSecondary: document.getElementById("modalCopyCssSecondary"),
    modalViewDesignMdBtn: document.getElementById("modalViewDesignMdBtn"),
    tabDesignMd: document.getElementById("tabDesignMd"),
    modalCopyActiveBtn: document.getElementById("modalCopyActiveBtn"),
    modalPromptOutput: document.getElementById("modalPromptOutput"),
    toast: document.getElementById("toast"),
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function hashId(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function uniqueValues(key) {
    const set = new Set();
    works.forEach((w) => {
      if (w[key]) set.add(w[key]);
    });
    return ["All", ...Array.from(set).sort()];
  }

  function formatIndex(num) {
    return String(num + 1).padStart(2, "0");
  }

  function shortDisplayTitle(name) {
    if (!name) return "Minimal";
    // Prefer concise primary segment before middle dot or parenthesis
    const clean = name.split("·")[0].split("（")[0].split("(")[0].trim();
    if (clean.includes("/")) return clean.split("/")[1].trim();
    return clean.length > 18 ? clean.slice(0, 18) : clean;
  }

  function getPalette(work, polarity) {
    const p = work.palette;
    if (polarity !== "inverted") return p;
    return {
      bg: p.ink,
      surface: mixColorFallback(p.ink, p.bg, 0.08),
      ink: p.bg,
      muted: p.muted,
      accent: p.accent,
    };
  }

  function mixColorFallback(hexA, hexB, ratio) {
    const parse = (h) => {
      const clean = h.replace("#", "");
      if (clean.length !== 6) return [24, 24, 24];
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
      ];
    };
    const [r1, g1, b1] = parse(hexA);
    const [r2, g2, b2] = parse(hexB);
    const toHex = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
    return `#${toHex(r1 + (r2 - r1) * ratio)}${toHex(g1 + (g2 - g1) * ratio)}${toHex(b1 + (b2 - b1) * ratio)}`;
  }

  function cssVarsStyle(work, polarity = "original") {
    const p = getPalette(work, polarity);
    const f = work.fonts;
    return [
      `--pv-bg:${p.bg}`,
      `--pv-surface:${p.surface}`,
      `--pv-ink:${p.ink}`,
      `--pv-muted:${p.muted}`,
      `--pv-accent:${p.accent}`,
      `--pv-display:"${escapeHtml(f.display)}", var(--font-serif)`,
      `--pv-body:"${escapeHtml(f.body)}", var(--font-sans)`,
      `--pv-mono:"${escapeHtml(f.mono)}", var(--font-mono)`,
    ].join(";");
  }

  /* Pick visually unmistakable archetype per work */
  function getArchetype(work) {
    const id = work.id || "";
    const style = work.style || "";
    const tone = work.tone || "light";

    if (id === "zhongguose") return { id: "eastern-color", label: "Eastern Color Field" };
    if (["wenzang", "a-thousand-threads", "guizang-social-card-skill"].includes(id)) {
      return { id: "eastern-pattern", label: "Eastern Pattern Archive" };
    }
    if (["shuziduobaoge", "e-dunhuang"].includes(id) || (style === "Eastern Ink" && tone === "dark")) {
      return { id: "eastern-dark", label: "Museum Dark Gallery" };
    }
    if (["variant-ui", "awesome-design-md", "guizang-ppt-skill", "a1-gallery", "minimal-gallery"].includes(id)) {
      return { id: "swiss-bento", label: "Bento Architecture" };
    }
    if (style === "Eastern Ink") return { id: "eastern-scroll", label: "Eastern Ink & Space" };
    if (style === "Japanese Ma") return { id: "japanese-ma", label: "Japanese Ma · 留白" };
    if (style === "Dieter Rams") return { id: "dieter-rams", label: "Dieter Rams Industrial" };
    if (style === "Brutalist Minimal") return { id: "brutalist", label: "Brutalist Poster" };
    if (style === "Mono-Type") return { id: "mono", label: "Terminal / Mono Index" };
    if (style === "Editorial Print") return { id: "editorial", label: "Editorial Specimen" };
    if (style === "Classless Web") return { id: "classless", label: "Pure Semantic Sheet" };
    return { id: "swiss-grid", label: "Swiss Grid Poster" };
  }

  const LAYER_LABELS = {
    site_template: "Layer 1 · 实站范例",
    source_library: "Layer 2 · 审美信源",
    spec_tool: "规范与工具",
  };

  /* Top-level collection filter: all / site_template / writing_ref / source_library / spec_tool */
  function matchesScope(work, scope) {
    if (scope === "all") return true;
    if (scope === "site_template") return work.layer === "site_template";
    if (scope === "writing_ref") return Boolean(work.writing_ref);
    if (scope === "source_library") return work.layer === "source_library";
    if (scope === "spec_tool") return work.layer === "spec_tool";
    return true;
  }

  function buildSkeletonSummary(work) {
    const arch = getArchetype(work);
    const skeletonMap = {
      "eastern-color": "全屏染色画布 + 竖排衬线色名 + 侧栏 CMYK/RGB 等宽参数，零卡片框线干扰。",
      "eastern-pattern": "双栏装裱框架：左侧高密度矢量纹样格纹，右侧留白题签、卷号与朱砂印。",
      "eastern-dark": "暗场聚光灯单主轴舞台：中心陈列文物/洞窟全景，四周极细元数据静默退后。",
      "eastern-scroll": "宣纸低饱和长卷流：顶部轻导航 + 大比例影像/画作视口 + 底部衬线题跋。",
      "swiss-bento": "高对比 Bento 区块网格：主视觉块 / 强调色数据块 / 字体标本块形成节奏。",
      "japanese-ma": "居中画幅 + 45%+ 呼吸留白：以微弱纸面明度差取代边框与投影。",
      "dieter-rams": "功能主义双区结构：左侧参数栅格与状态指示灯，右侧核心操作控件。",
      "brutalist": "粗黑实线边框 + 硬偏移阴影 + 反常规大字标题，直白暴露页面原始骨架。",
      "mono": "单栏终端/索引视窗：等宽字体贯穿标题与元数据，细横线区分层级。",
      "editorial": "杂志跨页比例：放大字标或首字居中，搭配克制的多栏阅读正文与页眉细线。",
      "classless": "居中单栏语义 HTML 文档流：零复杂网格，靠字号、引用线与行高建立秩序。",
      "swiss-grid": "严格 4 列瑞士网格 + 1px 发丝分割线 + 单一信号色几何块锚定视觉重心。",
    };
    const base = skeletonMap[arch.id] || skeletonMap["swiss-grid"];
    return `${base}（${work.style} · ${work.tone} · ${work.fonts.display} / ${work.fonts.body}）`;
  }

  function renderEasternPatternSvg(seed, accent, ink) {
    const variant = seed % 3;
    if (variant === 0) {
      return `<svg class="art-ep-svg" viewBox="0 0 180 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id="pat-${seed}" width="36" height="36" patternUnits="userSpaceOnUse">
            <rect width="36" height="36" fill="none"/>
            <path d="M18 2 L34 18 L18 34 L2 18 Z" fill="none" stroke="${ink}" stroke-width="0.9" opacity="0.34"/>
            <circle cx="18" cy="18" r="4.5" fill="none" stroke="${accent}" stroke-width="1.1" opacity="0.72"/>
            <circle cx="18" cy="18" r="1.4" fill="${accent}"/>
          </pattern>
        </defs>
        <rect width="180" height="180" fill="url(#pat-${seed})"/>
        <rect x="20" y="20" width="140" height="140" fill="none" stroke="${accent}" stroke-width="1" opacity="0.45"/>
      </svg>`;
    }
    if (variant === 1) {
      return `<svg class="art-ep-svg" viewBox="0 0 180 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="${ink}" stroke-width="1" opacity="0.28">
          <circle cx="90" cy="90" r="24"/>
          <circle cx="90" cy="90" r="44"/>
          <circle cx="90" cy="90" r="64"/>
          <circle cx="90" cy="90" r="84"/>
          <line x1="90" y1="0" x2="90" y2="180"/>
          <line x1="0" y1="90" x2="180" y2="90"/>
        </g>
        <path d="M40 130 Q90 60 140 130" fill="none" stroke="${accent}" stroke-width="2" opacity="0.85"/>
        <circle cx="90" cy="90" r="7" fill="${accent}"/>
      </svg>`;
    }
    return `<svg class="art-ep-svg" viewBox="0 0 180 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="wave-${seed}" width="48" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 24 Q12 6 24 24 T48 24" fill="none" stroke="${ink}" stroke-width="1" opacity="0.3"/>
          <path d="M0 16 Q12 2 24 16 T48 16" fill="none" stroke="${accent}" stroke-width="0.9" opacity="0.52"/>
        </pattern>
      </defs>
      <rect width="180" height="180" fill="url(#wave-${seed})"/>
      <circle cx="90" cy="64" r="22" fill="${accent}" opacity="0.88"/>
    </svg>`;
  }

  function renderPreview(work, idx, polarity = "original") {
    const seed = hashId(work.id);
    const p = getPalette(work, polarity);
    const arch = getArchetype(work);
    const title = escapeHtml(shortDisplayTitle(work.name));
    const num = formatIndex(idx);
    const styleStr = `style="${cssVarsStyle(work, polarity)}"`;
    const firstChar = escapeHtml((work.name || "M").trim().slice(0, 1));
    const sealChar = escapeHtml((work.region === "China" ? (work.name || "印").slice(0, 1) : "印"));

    switch (arch.id) {
      case "eastern-color":
        return `
          <div class="art art-eastern-color" ${styleStr}>
            <div class="art-ec-body">
              <div class="art-ec-title art-vertical">绛红</div>
              <div class="art-ec-bars">
                <div class="art-ec-ring">${escapeHtml(p.accent)}</div>
                <span class="art-kicker" style="color:rgba(255,255,255,0.8)">CMYK 18 · 84 · 62 · 4</span>
                <span class="art-kicker" style="color:rgba(255,255,255,0.68)">RGB 192 · 72 · 81</span>
              </div>
            </div>
            <div class="art-ec-foot">
              <span>${num} · ZHONGGUOSE</span>
              <span>中国传统色</span>
            </div>
          </div>`;

      case "eastern-pattern":
        return `
          <div class="art art-eastern-pattern" ${styleStr}>
            <div class="art-ep-frame">
              ${renderEasternPatternSvg(seed, p.accent, p.ink)}
              <div class="art-ep-meta">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="art-kicker">VOL.${num}</span>
                  <span class="art-seal">${sealChar}</span>
                </div>
                <div class="art-ep-title">${title}</div>
                <span class="art-kicker">${escapeHtml(work.category)}</span>
              </div>
            </div>
          </div>`;

      case "eastern-dark":
        return `
          <div class="art art-eastern-dark" ${styleStr}>
            <div class="art-ed-top">
              <span class="art-kicker">${num} · ARCHIVE</span>
              <span class="art-seal">${sealChar}</span>
            </div>
            <div class="art-ed-stage">
              <svg viewBox="0 0 180 120" width="88%" height="88%" aria-hidden="true">
                <circle cx="90" cy="60" r="46" fill="none" stroke="${p.accent}" stroke-width="1" opacity="0.5"/>
                <circle cx="90" cy="60" r="34" fill="none" stroke="${p.ink}" stroke-width="0.7" opacity="0.28" stroke-dasharray="3 4"/>
                <path d="M56 76 Q90 22 124 76 Z" fill="${p.accent}" opacity="0.22"/>
                <circle cx="90" cy="54" r="10" fill="${p.accent}" opacity="0.92"/>
                <line x1="28" y1="88" x2="152" y2="88" stroke="${p.ink}" stroke-width="0.8" opacity="0.3"/>
              </svg>
            </div>
            <div class="art-ed-title">${title}</div>
          </div>`;

      case "eastern-scroll": {
        const yOff = 18 + (seed % 16);
        return `
          <div class="art art-eastern-scroll" ${styleStr}>
            <div class="art-es-top">
              <span class="art-kicker">${num} · ${escapeHtml(work.region.toUpperCase())}</span>
              <span class="art-seal">${sealChar}</span>
            </div>
            <svg class="art-es-landscape" viewBox="0 0 320 140" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 ${86 + yOff} Q70 ${40 + yOff} 150 ${78 + yOff} T320 ${60 + yOff} L320 140 L0 140 Z" fill="${p.ink}" opacity="0.08"/>
              <path d="M0 ${98 + yOff/2} Q90 ${62 + yOff/2} 185 ${94 + yOff/2} T320 ${74 + yOff/2} L320 140 L0 140 Z" fill="${p.ink}" opacity="0.16"/>
              <circle cx="${230 - (seed % 60)}" cy="32" r="16" fill="${p.accent}" opacity="0.82"/>
            </svg>
            <div class="art-es-titleblock">
              <div class="art-es-main">${title}</div>
              <span class="art-kicker">${escapeHtml(p.accent)}</span>
            </div>
          </div>`;
      }

      case "swiss-bento": {
        const bars = [38, 62, 48, 86, 70].map((v, i) => {
          const h = ((v + seed + i * 11) % 66) + 28;
          return `<div class="art-bento-bar" style="height:${h}%"></div>`;
        }).join("");
        return `
          <div class="art art-swiss-bento" ${styleStr}>
            <div class="art-bento-grid">
              <div class="art-bento-card hero">
                <span class="art-kicker" style="color:inherit;opacity:0.65">${num} · GRID</span>
                <div>
                  <div class="art-display" style="font-size:20px;font-weight:700;margin-bottom:5px">${title}</div>
                  <div class="art-line" style="background:currentColor;opacity:0.3;width:65%"></div>
                </div>
              </div>
              <div class="art-bento-card accent">
                <span class="art-kicker" style="color:rgba(255,255,255,0.8)">${escapeHtml(work.tone.toUpperCase())}</span>
                <div class="art-bento-bars">${bars}</div>
              </div>
              <div class="art-bento-card">
                <span class="art-kicker">${escapeHtml(work.fonts.display.split(" ")[0])}</span>
                <div class="art-display" style="font-size:22px;font-weight:700;color:${p.ink}">Aa</div>
              </div>
            </div>
          </div>`;
      }

      case "japanese-ma":
        return `
          <div class="art art-japanese-ma" ${styleStr}>
            <div class="art-ma-sheet">
              <div class="art-ma-dot"></div>
              <div class="art-ma-title">${title}</div>
              <div class="art-ma-sub">${num} · SILENCE &amp; SPACE</div>
            </div>
          </div>`;

      case "dieter-rams": {
        const holes = Array.from({ length: 20 }, (_, i) => {
          const isLit = i === 3 || i === (seed % 15);
          return `<div class="art-dr-hole${isLit ? " lit" : ""}"></div>`;
        }).join("");
        return `
          <div class="art art-dieter-rams" ${styleStr}>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px">
              <span class="art-kicker">${num} · FUNCTION</span>
              <span class="art-kicker" style="color:${p.accent}">● READY</span>
            </div>
            <div class="art-dr-chassis">
              <div class="art-dr-grid">${holes}</div>
              <div class="art-dr-dial">
                <div class="art-dr-knob"></div>
                <span class="art-kicker" style="color:${p.ink};font-weight:700">${title}</span>
              </div>
            </div>
          </div>`;
      }

      case "brutalist":
        return `
          <div class="art art-brutalist" ${styleStr}>
            <div class="art-br-box">
              <div style="display:flex;justify-content:space-between">
                <span class="art-kicker" style="color:${p.ink};font-weight:700">#${num}</span>
                <span class="art-kicker">${escapeHtml(work.tone.toUpperCase())}</span>
              </div>
              <div class="art-br-head">${work.id === "404s-design" ? "404<br/>NOT<br/>FOUND" : escapeHtml(title.toUpperCase())}</div>
              <div class="art-br-stripe">
                <span>RAW / NO CHROME</span>
                <span>↗</span>
              </div>
            </div>
          </div>`;

      case "mono":
        return `
          <div class="art art-mono" ${styleStr}>
            <div class="art-mono-win">
              <div class="art-mono-bar">
                <span class="art-mono-dots"><i></i><i></i><i></i></span>
                <span>${escapeHtml(work.id)}.spec</span>
              </div>
              <div class="art-mono-body">
                <div><span class="art-mono-prompt">$</span> inspect ${escapeHtml(work.id)}</div>
                <div style="opacity:0.65">style: "${escapeHtml(work.style)}"</div>
                <div style="opacity:0.65">font:  "${escapeHtml(work.fonts.mono)}"</div>
                <div style="opacity:0.65">accent: ${escapeHtml(p.accent)}</div>
                <div><span class="art-mono-prompt">›</span> ${title}<span class="art-mono-cursor"></span></div>
              </div>
            </div>
          </div>`;

      case "editorial": {
        const bigGlyph = work.category === "Typography" || work.id === "heti" ? (work.region === "China" ? "永" : "Aa") : firstChar;
        return `
          <div class="art art-editorial" ${styleStr}>
            <div class="art-ed-folio">
              <span>ISSUE ${num}</span>
              <span>${escapeHtml(work.category.toUpperCase())}</span>
            </div>
            <div class="art-ed-spread">
              <div class="art-ed-glyph">${bigGlyph}<span>.</span></div>
              <div class="art-ed-cols">
                <div class="art-line strong"></div>
                <div class="art-line"></div>
                <div class="art-line" style="width:90%"></div>
                <div class="art-line" style="width:72%"></div>
                <div class="art-line accent" style="margin-top:4px"></div>
                <span class="art-kicker" style="margin-top:4px;color:${p.ink}">${title}</span>
              </div>
            </div>
            <div class="art-rule"></div>
          </div>`;
      }

      case "classless":
        return `
          <div class="art art-classless" ${styleStr}>
            <div class="art-cl-page">
              <span class="art-kicker">${num} · SEMANTIC HTML</span>
              <div class="art-cl-h1">${title}</div>
              <div class="art-line" style="width:92%"></div>
              <div class="art-line" style="width:78%"></div>
              <div class="art-cl-quote">
                <div class="art-line" style="width:86%"></div>
                <div class="art-line" style="width:62%"></div>
              </div>
              <span class="art-cl-btn">&lt;button&gt;Action</span>
            </div>
          </div>`;

      default: {
        // Swiss Grid Poster
        const accentShape = seed % 2 === 0
          ? `<div class="art-sg-disc"></div>`
          : `<div style="width:28px;height:28px;background:${p.surface};transform:rotate(45deg)"></div>`;
        return `
          <div class="art art-swiss-grid" ${styleStr}>
            <div class="art-sg-inner">
              <div class="art-sg-cell"><span class="art-kicker">${num}</span></div>
              <div class="art-sg-cell"><span class="art-kicker">GRID</span></div>
              <div class="art-sg-cell"><span class="art-kicker">${escapeHtml(work.tone.toUpperCase())}</span></div>
              <div class="art-sg-cell"><span class="art-kicker">${escapeHtml(p.accent)}</span></div>
              <div class="art-sg-hero">
                <div class="art-sg-big">${title}</div>
              </div>
              <div class="art-sg-block">${accentShape}</div>
              <div class="art-sg-foot">
                <span>${escapeHtml(work.fonts.display)}</span>
                <span>${escapeHtml(work.category)}</span>
              </div>
            </div>
          </div>`;
      }
    }
  }

  /* Prompt builders */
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
      `  --font-display: "${f.display}", serif;`,
      `  --font-body: "${f.body}", sans-serif;`,
      `  --font-mono: "${f.mono}", monospace;`,
      `}`,
    ].join("\n");
  }

  function buildCodePrompt(work) {
    const f = work.fonts;
    const arch = getArchetype(work);
    return [
      `Build a responsive single-page website inspired by "${work.name}" (${work.style} · ${work.tone} mode).`,
      ``,
      `1. Visual Direction (${arch.label}):`,
      `   - Core restraint: ${work.subtraction}`,
      `   - Why it works: ${work.whyItWorks}`,
      `   - Avoid gradients, heavy drop shadows, and decorative clutter; rely on proportion, negative space, and crisp 1px rules.`,
      ``,
      `2. Exact Color Tokens (CSS Variables):`,
      formatCssTokens(work),
      ``,
      `3. Typography & Layout:`,
      `   - Display: "${f.display}" | Body: "${f.body}" | Mono: "${f.mono}"`,
      `   - Use a fluid grid (repeat(auto-fill, minmax(280px, 1fr))) with balanced generous padding across desktop, ultrawide, and mobile.`,
      `   - Keep interactive states minimal: crisp border/underline shift on hover, 1px hairline dividers, and accessible contrast.`,
      ``,
      `4. Reference Source: ${work.url}`,
    ].join("\n");
  }

  function buildDesignPrompt(work) {
    return [
      `${work.prompt}`,
      ``,
      `Visual Checklist:`,
      `- Style family: ${work.style} (${work.category} · ${work.region})`,
      `- Polarity: ${work.tone}`,
      `- Key subtraction: ${work.subtraction}`,
      `- Palette: bg ${work.palette.bg} · surface ${work.palette.surface} · ink ${work.palette.ink} · muted ${work.palette.muted} · accent ${work.palette.accent}`,
      `- Typography: ${work.fonts.display} (Display) / ${work.fonts.body} (Body) / ${work.fonts.mono} (Mono)`,
      `- Source: ${work.url}`,
    ].join("\n");
  }

  function getActiveTabContent() {
    if (!activeWork) return { text: "", label: "" };
    if (state.activeTab === "code") {
      return { text: buildCodePrompt(activeWork), label: `${activeWork.name} Code Prompt` };
    }
    if (state.activeTab === "design") {
      return { text: buildDesignPrompt(activeWork), label: `${activeWork.name} Design Prompt` };
    }
    if (state.activeTab === "css") {
      return { text: formatCssTokens(activeWork), label: `${activeWork.name} CSS Variables` };
    }
    if (state.activeTab === "designmd" && activeWork.designMdPath) {
      const md = designDocs[activeWork.designMdPath] || `Loading ${activeWork.designMdPath}...`;
      return { text: md, label: activeWork.designMdPath };
    }
    return { text: buildCodePrompt(activeWork), label: `${activeWork.name} Code Prompt` };
  }

  function updateModalPromptOutput() {
    if (!activeWork) return;
    const { text } = getActiveTabContent();
    els.modalPromptOutput.textContent = text;
    document.querySelectorAll(".prompt-tab").forEach((btn) => {
      const isActive = btn.dataset.tab === state.activeTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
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

  function matches(work) {
    if (!matchesScope(work, state.scope)) return false;
    if (state.tone !== "All" && work.tone !== state.tone && work.tone !== "both") return false;
    if (state.sceneGroup !== "All" && work.sceneGroup !== state.sceneGroup) return false;
    if (state.category !== "All" && work.category !== state.category) return false;
    if (state.style !== "All" && work.style !== state.style) return false;
    if (state.region !== "All" && work.region !== state.region) return false;

    if (state.query) {
      const hay = [
        work.name,
        work.region,
        work.category,
        work.style,
        work.tone,
        work.layer || "",
        work.subcategory || "",
        work.sceneGroup || "",
        ...(work.sceneTags || []),
        work.structure || "",
        work.subtracted || "",
        work.hook || "",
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

  function renderSceneGroupChips(options) {
    if (!els.sceneGroupChips) return;
    els.sceneGroupChips.innerHTML = "";
    options.forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip${state.sceneGroup === val ? " active" : ""}`;
      const count = val === "All"
        ? works.filter((w) => w.sceneGroup).length
        : works.filter((w) => w.sceneGroup === val).length;
      const label = val === "All" ? "全部场景" : val;
      btn.textContent = `${label} (${count})`;
      btn.addEventListener("click", () => {
        state.sceneGroup = val;
        renderSceneGroupChips(options);
        renderGrid();
      });
      els.sceneGroupChips.appendChild(btn);
    });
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

  function syncToneButtons() {
    els.toneSwitch.querySelectorAll(".seg-btn").forEach((btn) => {
      const active = btn.dataset.tone === state.tone;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  function syncScopeButtons() {
    els.scopeSwitch.querySelectorAll(".scope-btn").forEach((btn) => {
      const active = btn.dataset.scope === state.scope;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  function updateScopeCounts() {
    els.scopeCountAll.textContent = String(works.length);
    els.scopeCountSiteTemplate.textContent = String(works.filter((w) => matchesScope(w, "site_template")).length);
    els.scopeCountWritingRef.textContent = String(works.filter((w) => matchesScope(w, "writing_ref")).length);
    els.scopeCountSourceLibrary.textContent = String(works.filter((w) => matchesScope(w, "source_library")).length);
    els.scopeCountSpecTool.textContent = String(works.filter((w) => matchesScope(w, "spec_tool")).length);
  }

  function renderGrid() {
    filteredWorks = works.filter(matches);
    els.liveCount.textContent =
      filteredWorks.length === works.length
        ? `${works.length} Works`
        : `${filteredWorks.length} / ${works.length}`;

    els.emptyState.hidden = filteredWorks.length > 0;
    els.worksGrid.innerHTML = "";

    const fragment = document.createDocumentFragment();
    filteredWorks.forEach((work, idx) => {
      const origIdx = works.indexOf(work);
      const safeOrigIdx = origIdx >= 0 ? origIdx : idx;
      const num = formatIndex(safeOrigIdx);
      const card = document.createElement("article");
      card.className = "work-card";

      const hasRealImg = Boolean(work.preview_image);
      const liveBadge = hasRealImg
        ? `<span class="card-live-badge">实站</span>`
        : "";
      const writingBadge = work.writing_ref
        ? `<span class="card-writing-badge">写作</span>`
        : "";
      const designBadge = work.designMdPath
        ? `<span class="card-design-dot">DESIGN.md</span>`
        : "";
      const realImgMarkup = hasRealImg
        ? `<img class="card-preview-img" src="${escapeHtml(work.preview_image)}" loading="lazy" alt="${escapeHtml(work.name)} 实站截图" />`
        : "";

      card.innerHTML = `
        <button class="card-visual-trigger" type="button" aria-label="查看 ${escapeHtml(work.name)} 详情">
          <div class="card-visual-inner">
            <div class="card-preview-fallback">
              ${renderPreview(work, safeOrigIdx, "original")}
            </div>
            ${realImgMarkup}
          </div>
          <div class="card-badges-left">
            ${liveBadge}
            ${writingBadge}
            ${designBadge}
          </div>
          <span class="card-hover-pill">查看 &amp; 复制 Prompt ↗</span>
        </button>
        <div class="card-meta-strip">
          <div class="card-meta-left">
            <div class="card-title-row">
              <span class="card-num">${num}</span>
              <button class="card-title-btn" type="button" title="${escapeHtml(work.name)}">${escapeHtml(work.name)}</button>
            </div>
            <p class="card-vibe">${escapeHtml(work.style)} · ${escapeHtml(work.tone)}</p>
          </div>
          <button class="card-copy-btn" type="button" aria-label="复制 ${escapeHtml(work.name)} Prompt">Copy</button>
        </div>
      `;

      const imgEl = card.querySelector(".card-preview-img");
      if (imgEl) {
        imgEl.addEventListener("error", () => {
          imgEl.remove();
          const badgeEl = card.querySelector(".card-live-badge");
          if (badgeEl) badgeEl.remove();
        });
      }

      const openHandler = () => openModal(work, idx);
      card.querySelector(".card-visual-trigger").addEventListener("click", openHandler);
      card.querySelector(".card-title-btn").addEventListener("click", openHandler);
      card.querySelector(".card-copy-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        copyText(buildCodePrompt(work), `${work.name} Code Prompt`);
      });

      fragment.appendChild(card);
    });

    els.worksGrid.appendChild(fragment);
  }

  function renderModalStage() {
    if (!activeWork) return;
    const origIdx = works.indexOf(activeWork);
    const safeOrigIdx = origIdx >= 0 ? origIdx : 0;
    const arch = getArchetype(activeWork);
    const useRealScreenshot =
      Boolean(activeWork.preview_image) && state.previewPolarity === "original";

    els.showcaseFrame.classList.toggle("is-mobile", state.previewViewport === "mobile");

    if (useRealScreenshot) {
      els.stageArchetypeLabel.textContent = `${arch.label} · 实站截图`;
      els.showcaseFrame.innerHTML = `<img class="stage-preview-img" src="${escapeHtml(activeWork.preview_image)}" alt="${escapeHtml(activeWork.name)} 实站截图" />`;
      const img = els.showcaseFrame.querySelector(".stage-preview-img");
      if (img) {
        img.addEventListener("error", () => {
          els.stageArchetypeLabel.textContent = `${arch.label} · LIVE PREVIEW`;
          els.showcaseFrame.innerHTML = renderPreview(activeWork, safeOrigIdx, state.previewPolarity);
        });
      }
    } else {
      els.stageArchetypeLabel.textContent = `${arch.label} · LIVE PREVIEW`;
      els.showcaseFrame.innerHTML = renderPreview(
        activeWork,
        safeOrigIdx,
        state.previewPolarity
      );
    }

    document.querySelectorAll("[data-viewport]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.viewport === state.previewViewport);
    });
    document.querySelectorAll("[data-polarity]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.polarity === state.previewPolarity);
    });
  }

  async function openModal(work, filteredIdx) {
    activeWork = work;
    activeIndex = filteredIdx;
    state.activeTab = "code";
    state.previewViewport = "desktop";
    state.previewPolarity = "original";

    const origIdx = works.indexOf(work);
    const p = work.palette;
    const f = work.fonts;

    els.modalIndex.textContent = `#${formatIndex(origIdx >= 0 ? origIdx : filteredIdx)}`;
    const metaParts = [work.region, work.subcategory || work.category, work.style, work.tone].filter(Boolean);
    els.modalMeta.textContent = metaParts.join(" · ");
    els.modalTitle.textContent = work.name;
    els.modalExternalLink.href = work.url;
    els.modalSourceFooterLink.href = work.url;
    const layerLabel = LAYER_LABELS[work.layer] || "";
    els.modalLayerBadge.textContent = layerLabel;
    els.modalLayerBadge.hidden = !layerLabel;
    els.modalLiveBadge.hidden = !work.preview_image;
    els.modalDesignBadge.hidden = !work.designMdPath;

    els.modalSkeleton.textContent = work.structure || buildSkeletonSummary(work);
    els.modalWhy.textContent = work.hook || work.whyItWorks;
    els.modalSubtraction.textContent = work.subtracted || work.subtraction;
    if (Array.isArray(work.slots) && work.slots.length > 0) {
      const slotLabels = {
        hero: "Hero",
        bio: "Bio",
        proof: "Proof",
        essays: "Essays",
        timeline: "Timeline",
        projects: "Projects",
        contact: "Contact",
      };
      els.modalSlotsChain.innerHTML = work.slots
        .map((s) => {
          const title = `${s.variant} · ${s.density} · ${s.dataKeys.join("/")}`;
          return `<span class="slot-pill" title="${escapeHtml(title)}">${escapeHtml(slotLabels[s.id] || s.id)}</span>`;
        })
        .join(`<span class="slot-arrow" aria-hidden="true">→</span>`);
      els.modalSlotsWrap.hidden = false;
    } else {
      els.modalSlotsChain.innerHTML = "";
      els.modalSlotsWrap.hidden = true;
    }

    els.modalTags.innerHTML = (work.tags || [])
      .map((t) => `<span class="tag-pill">#${escapeHtml(t)}</span>`)
      .join("");

    // Clickable Style System Swatches
    const keys = ["bg", "surface", "ink", "muted", "accent"];
    els.modalSwatches.innerHTML = keys
      .map(
        (key) => `
        <button class="swatch-chip" type="button" data-hex="${escapeHtml(p[key])}" title="点击复制 ${escapeHtml(p[key])}">
          <div class="swatch-chip-color" style="background:${escapeHtml(p[key])}"></div>
          <div class="swatch-chip-label"><strong>${key}</strong><br/>${escapeHtml(p[key])}</div>
        </button>`
      )
      .join("");
    els.modalSwatches.querySelectorAll(".swatch-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(btn.dataset.hex, btn.dataset.hex);
      });
    });

    // Typography Specimen
    els.modalTypeSpecimen.innerHTML = `
      <div class="type-specimen-row">
        <span class="type-specimen-sample" style="font-family:'${escapeHtml(f.display)}', var(--font-serif)">Aa 永 简</span>
        <span class="type-specimen-name">Display · ${escapeHtml(f.display)}</span>
      </div>
      <div class="type-specimen-row">
        <span class="type-specimen-sample" style="font-family:'${escapeHtml(f.body)}', var(--font-sans);font-weight:400">清晰克制的阅读节奏</span>
        <span class="type-specimen-name">Body · ${escapeHtml(f.body)}</span>
      </div>
      <div class="type-specimen-row">
        <span class="type-specimen-sample" style="font-family:'${escapeHtml(f.mono)}', var(--font-mono);font-size:0.86rem">01 / ${escapeHtml(p.accent)}</span>
        <span class="type-specimen-name">Mono · ${escapeHtml(f.mono)}</span>
      </div>
    `;

    // DESIGN.md tab visibility & lazy load
    if (work.designMdPath) {
      els.tabDesignMd.hidden = false;
      els.modalViewDesignMdBtn.hidden = false;
      if (!designDocs[work.designMdPath]) {
        try {
          const res = await fetch(`../${work.designMdPath}`);
          if (res.ok) {
            designDocs[work.designMdPath] = await res.text();
          }
        } catch {
          designDocs[work.designMdPath] = `Run python3 scripts/build_site.py to bundle ${work.designMdPath}.`;
        }
      }
    } else {
      els.tabDesignMd.hidden = true;
      els.modalViewDesignMdBtn.hidden = true;
    }

    renderModalStage();
    updateModalPromptOutput();

    els.modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    els.modalClose.focus();
  }

  function closeModal() {
    els.modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    activeWork = null;
    activeIndex = -1;
  }

  function navigateModal(delta) {
    if (!filteredWorks.length || activeIndex < 0) return;
    const nextIdx = (activeIndex + delta + filteredWorks.length) % filteredWorks.length;
    openModal(filteredWorks[nextIdx], nextIdx);
  }

  function resetAllFilters(categories, styles, sceneGroups) {
    state.sceneGroup = "All";
    state.query = "";
    state.scope = "all";
    state.category = "All";
    state.style = "All";
    state.region = "All";
    state.tone = "All";
    els.searchInput.value = "";
    els.regionSelect.value = "All";
    syncScopeButtons();
    syncToneButtons();
    if (sceneGroups) renderSceneGroupChips(sceneGroups);
    renderChipGroup(els.styleChips, "style", styles);
    renderChipGroup(els.categoryChips, "category", categories);
    renderGrid();
  }

  function initTheme() {
    const saved = localStorage.getItem("am-theme");
    const theme = saved === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    els.themeIcon.textContent = theme === "dark" ? "☀" : "◐";

    els.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("am-theme", next);
      els.themeIcon.textContent = next === "dark" ? "☀" : "◐";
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
      if (res.ok) works = await res.json();
    } catch {
      works = [];
    }
  }

  async function bootstrap() {
    initTheme();
    await loadData();
    updateScopeCounts();

    const styles = uniqueValues("style");
    const categories = uniqueValues("category");
    const regions = uniqueValues("region");
    const sceneGroupOrder = ["All", "写作与阅读", "个人 IP 与作品集", "产品与工具", "建筑与品牌器物"];
    renderSceneGroupChips(sceneGroupOrder);

    renderChipGroup(els.styleChips, "style", styles);
    renderChipGroup(els.categoryChips, "category", categories);

    els.regionSelect.innerHTML = regions
      .map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`)
      .join("");
    els.regionSelect.addEventListener("change", (e) => {
      state.region = e.target.value;
      renderGrid();
    });

    els.scopeSwitch.querySelectorAll(".scope-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.scope = btn.dataset.scope;
        syncScopeButtons();
        renderGrid();
      });
    });

    els.toneSwitch.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tone = btn.dataset.tone;
        syncToneButtons();
        renderGrid();
      });
    });

    els.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value.trim().toLowerCase();
      renderGrid();
    });

    els.resetFilters.addEventListener("click", () => resetAllFilters(categories, styles, sceneGroupOrder));
    els.emptyResetBtn.addEventListener("click", () => resetAllFilters(categories, styles, sceneGroupOrder));

    // Modal controls
    els.modalClose.addEventListener("click", closeModal);
    els.modalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.modalBackdrop) closeModal();
    });
    els.modalPrev.addEventListener("click", () => navigateModal(-1));
    els.modalNext.addEventListener("click", () => navigateModal(1));

    document.querySelectorAll("[data-viewport]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.previewViewport = btn.dataset.viewport;
        renderModalStage();
      });
    });

    document.querySelectorAll("[data-polarity]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.previewPolarity = btn.dataset.polarity;
        renderModalStage();
      });
    });

    document.querySelectorAll(".prompt-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTab = btn.dataset.tab;
        updateModalPromptOutput();
      });
    });

    els.modalCopyActiveBtn.addEventListener("click", () => {
      const { text, label } = getActiveTabContent();
      copyText(text, label);
    });
    els.modalCopyCssBtn.addEventListener("click", () => {
      if (activeWork) copyText(formatCssTokens(activeWork), `${activeWork.name} CSS Variables`);
    });
    els.modalCopyCssSecondary.addEventListener("click", () => {
      if (activeWork) copyText(formatCssTokens(activeWork), `${activeWork.name} CSS Variables`);
    });
    els.modalViewDesignMdBtn.addEventListener("click", () => {
      if (activeWork && activeWork.designMdPath) {
        state.activeTab = "designmd";
        updateModalPromptOutput();
      }
    });

    document.addEventListener("keydown", (e) => {
      const modalOpen = !els.modalBackdrop.hidden;
      if (e.key === "/" && document.activeElement !== els.searchInput && !modalOpen) {
        e.preventDefault();
        els.searchInput.focus();
      } else if (e.key === "Escape" && modalOpen) {
        closeModal();
      } else if (e.key === "ArrowLeft" && modalOpen) {
        navigateModal(-1);
      } else if (e.key === "ArrowRight" && modalOpen) {
        navigateModal(1);
      }
    });

    renderGrid();
  }

  bootstrap();
})();
