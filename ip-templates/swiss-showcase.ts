import type { ContentSchema } from '../../content-schema';

function escapeHtml(raw: string | undefined | null): string {
  if (!raw) return '';
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHref(raw: string | undefined | null, type?: 'email' | 'url' | 'tel'): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (type === 'email') {
    const mail = trimmed.startsWith('mailto:') ? trimmed : `mailto:${trimmed}`;
    return /^mailto:[^\s"'<>]+$/i.test(mail) ? mail : '';
  }
  if (type === 'tel') {
    const tel = trimmed.startsWith('tel:') ? trimmed : `tel:${trimmed.replace(/\s+/g, '')}`;
    return /^tel:[+\d\-()]+$/i.test(tel) ? tel : '';
  }
  if (/^(https?:\/\/|mailto:|tel:|\/)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

/**
 * 瑞士网格作品集 (Swiss Showcase)
 * Inspired by rsms.me / normcph.com
 * Shows the FULL richness of all 7 dimensions:
 * - Giant tight-tracked hero headline (name, identityStatement, mission, coreValues)
 * - Framework & principles grid (thinkingModel, methodology, principles)
 * - Work notableProjects showcase cards
 * - Skills & domainKnowledge matrix
 * - Timeline (milestones, careerPath, education)
 * - Form testimonials & Resources platforms
 * - Crisp contact footer
 */
export function renderSwissShowcase(content: ContentSchema): string {
  const name = content.name?.trim() || 'PORTFOLIO';
  const heroHeadline =
    content.soul?.identityStatement?.trim() ||
    content.narrative?.identity?.trim() ||
    '系统性地思考、设计与建造。';
  const mission = content.soul?.mission?.trim() || '';
  const brandLine = content.form?.personalBrand?.trim() || content.skills?.professionalLevel?.trim() || 'PERSONAL INDEX';
  const coreValues = (content.soul?.coreValues || []).map((v) => v.trim()).filter(Boolean);

  const thinkingModel = content.framework?.thinkingModel?.trim() || '';
  const methodology = content.framework?.methodology?.trim() || '';
  const principles = (content.framework?.principles || []).map((p) => p.trim()).filter(Boolean);

  const projects = (content.work?.notableProjects || []).filter((p) => p?.title?.trim());
  const achievements = (content.work?.achievements || []).map((a) => a.trim()).filter(Boolean);

  const techSkills = (content.skills?.technical || []).map((s) => s.trim()).filter(Boolean);
  const softSkills = (content.skills?.soft || []).map((s) => s.trim()).filter(Boolean);
  const domainKnowledge = (content.skills?.domainKnowledge || []).map((s) => s.trim()).filter(Boolean);
  const tools = (content.skills?.tools || []).map((s) => s.trim()).filter(Boolean);

  const milestones = (content.timeline?.milestones || []).filter((m) => m?.year?.trim() || m?.title?.trim());
  const careerPath = (content.timeline?.careerPath || []).filter((c) => c?.company?.trim() || c?.role?.trim());
  const education = (content.timeline?.education || []).filter((e) => e?.school?.trim() || e?.degree?.trim());

  const testimonials = (content.form?.testimonials || []).map((t) => t.trim()).filter(Boolean);
  const platforms = (content.resources?.platforms || []).map((p) => p.trim()).filter(Boolean);
  const assets = (content.resources?.assets || []).map((a) => a.trim()).filter(Boolean);

  const contactEntries: Array<{ label: string; value: string; href: string; external?: boolean }> = [];
  if (content.contact?.email) {
    const href = safeHref(content.contact.email, 'email');
    if (href) contactEntries.push({ label: 'EMAIL', value: content.contact.email.trim(), href });
  }
  if (content.contact?.website) {
    const href = safeHref(content.contact.website, 'url');
    if (href) contactEntries.push({ label: 'WEB', value: content.contact.website.replace(/^https?:\/\//i, ''), href, external: true });
  }
  if (content.contact?.github) {
    const href = safeHref(content.contact.github, 'url');
    if (href) contactEntries.push({ label: 'GITHUB', value: content.contact.github.replace(/^https?:\/\/(www\.)?/i, ''), href, external: true });
  }
  if (content.contact?.linkedin) {
    const href = safeHref(content.contact.linkedin, 'url');
    if (href) contactEntries.push({ label: 'LINKEDIN', value: content.contact.linkedin.replace(/^https?:\/\/(www\.)?/i, ''), href, external: true });
  }
  if (content.contact?.phone) {
    const href = safeHref(content.contact.phone, 'tel');
    if (href) contactEntries.push({ label: 'TEL', value: content.contact.phone.trim(), href });
  }

  const skillColumns = [
    { label: 'TECHNICAL / 技术', items: techSkills },
    { label: 'DOMAIN / 领域', items: domainKnowledge },
    { label: 'TOOLS / 工具', items: tools },
    { label: 'SOFT / 协作', items: softSkills },
  ].filter((col) => col.items.length > 0);

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(name)} — Index</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      background: #f4f2ee;
      color: #0e0e0e;
      font-family: "Inter", "Noto Sans SC", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }

    body {
      background: #f4f2ee;
      color: #0e0e0e;
      padding: 0 20px 40px;
    }

    .frame {
      max-width: 1200px;
      margin: 0 auto;
      background: #ffffff;
      border-left: 1px solid #0e0e0e;
      border-right: 1px solid #0e0e0e;
      border-bottom: 1px solid #0e0e0e;
    }

    .topbar {
      display: grid;
      grid-template-columns: 1fr auto auto;
      border-top: 1px solid #0e0e0e;
      border-bottom: 1px solid #0e0e0e;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .topbar-cell {
      padding: 14px 20px;
      border-right: 1px solid #0e0e0e;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .topbar-cell:last-child {
      border-right: none;
    }

    .topbar-nav {
      display: flex;
      gap: 18px;
    }

    .topbar-nav a {
      color: #0e0e0e;
      text-decoration: none;
    }

    .topbar-nav a:hover {
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .hero {
      padding: 72px 24px 56px;
      border-bottom: 1px solid #0e0e0e;
      background: #ffffff;
    }

    .hero-kicker {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #66635c;
      margin-bottom: 20px;
    }

    .hero-title {
      font-size: clamp(38px, 6.4vw, 76px);
      font-weight: 700;
      line-height: 1.03;
      letter-spacing: -0.045em;
      color: #0e0e0e;
      max-width: 1080px;
    }

    .hero-bottom {
      margin-top: 48px;
      padding-top: 24px;
      border-top: 1px solid #d7d4cd;
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
      gap: 28px;
      align-items: end;
    }

    .hero-mission {
      font-size: 16px;
      line-height: 1.65;
      color: #2b2a27;
      max-width: 620px;
    }

    .hero-values {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 8px;
    }

    .value-chip {
      border: 1px solid #0e0e0e;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.04em;
      background: #f4f2ee;
    }

    .section-header {
      display: grid;
      grid-template-columns: 140px minmax(0, 1fr);
      border-bottom: 1px solid #0e0e0e;
      background: #f4f2ee;
    }

    .section-num {
      padding: 14px 20px;
      border-right: 1px solid #0e0e0e;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      font-variant-numeric: tabular-nums;
    }

    .section-title {
      padding: 14px 20px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .grid-section {
      border-bottom: 1px solid #0e0e0e;
    }

    /* Framework Grid */
    .framework-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .grid-cell {
      padding: 28px 22px;
      border-right: 1px solid #0e0e0e;
      border-bottom: 1px solid #0e0e0e;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .framework-grid .grid-cell:last-child {
      border-right: none;
    }

    .framework-grid .grid-cell {
      border-bottom: none;
    }

    .cell-kicker {
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #6b6861;
    }

    .cell-text {
      font-size: 14px;
      line-height: 1.7;
      color: #1a1917;
    }

    .principles-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .principles-list li {
      font-size: 13.5px;
      line-height: 1.55;
      padding-left: 14px;
      position: relative;
    }

    .principles-list li::before {
      content: "■";
      position: absolute;
      left: 0;
      top: 0;
      font-size: 8px;
      color: #0e0e0e;
    }

    /* Projects Showcase Grid */
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .project-card {
      padding: 32px 24px;
      border-right: 1px solid #0e0e0e;
      border-bottom: 1px solid #0e0e0e;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 24px;
      background: #ffffff;
      transition: background 0.15s ease;
    }

    .project-card:hover {
      background: #faf9f6;
    }

    .project-card:nth-child(2n) {
      border-right: none;
    }

    .project-index {
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      font-weight: 600;
      color: #6b6861;
      margin-bottom: 10px;
    }

    .project-name {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.2;
      color: #0e0e0e;
    }

    .project-desc {
      margin-top: 12px;
      font-size: 14px;
      line-height: 1.65;
      color: #3d3b37;
    }

    .project-foot {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding-top: 16px;
      border-top: 1px solid #e5e2db;
    }

    .project-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .project-tag {
      font-size: 11px;
      padding: 2px 7px;
      border: 1px solid #bdb9b0;
      color: #3d3b37;
    }

    .project-link {
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #0e0e0e;
      text-decoration: none;
    }

    .project-link:hover {
      text-decoration: underline;
    }

    /* Achievements strip */
    .achievements-strip {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      background: #0e0e0e;
      color: #f4f2ee;
    }

    .achievement-cell {
      padding: 22px 24px;
      border-right: 1px solid #2e2d2a;
      font-size: 13px;
      line-height: 1.55;
    }

    .achievement-cell:last-child {
      border-right: none;
    }

    /* Skills Matrix */
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    }

    .skill-col {
      padding: 26px 22px;
      border-right: 1px solid #0e0e0e;
    }

    .skill-col:last-child {
      border-right: none;
    }

    .skill-list {
      margin-top: 12px;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .skill-list li {
      font-size: 13.5px;
      color: #171614;
      padding-bottom: 5px;
      border-bottom: 1px solid #eceae4;
    }

    .skill-list li:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    /* Timeline (Milestones, Career, Education) */
    .timeline-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .timeline-col {
      padding: 26px 22px;
      border-right: 1px solid #0e0e0e;
    }

    .timeline-col:last-child {
      border-right: none;
    }

    .timeline-list {
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .t-item {
      padding-bottom: 16px;
      border-bottom: 1px solid #e7e4dd;
    }

    .t-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .t-period {
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.06em;
      color: #6b6861;
    }

    .t-title {
      margin-top: 4px;
      font-size: 14.5px;
      font-weight: 600;
      color: #0e0e0e;
    }

    .t-sub {
      font-size: 12.5px;
      color: #524f49;
      margin-top: 2px;
    }

    .t-desc {
      margin-top: 5px;
      font-size: 13px;
      line-height: 1.6;
      color: #3d3b37;
    }

    /* Testimonials & Platforms */
    .social-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    }

    .testimonials-cell {
      padding: 28px 24px;
      border-right: 1px solid #0e0e0e;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .quote-card {
      padding-left: 16px;
      border-left: 2px solid #0e0e0e;
      font-size: 14px;
      line-height: 1.7;
      color: #1f1e1b;
    }

    .platforms-cell {
      padding: 28px 24px;
      background: #f8f7f4;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .platform-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 6px;
    }

    .platform-tag {
      border: 1px solid #0e0e0e;
      padding: 4px 10px;
      font-size: 12px;
      background: #ffffff;
    }

    /* Contact Footer */
    .footer-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    }

    .footer-brand {
      padding: 40px 24px;
      border-right: 1px solid #0e0e0e;
      background: #0e0e0e;
      color: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 20px;
    }

    .footer-cta {
      font-size: clamp(26px, 3.2vw, 38px);
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.1;
    }

    .footer-note {
      font-size: 12px;
      color: #a8a49c;
      letter-spacing: 0.04em;
    }

    .footer-contacts {
      display: flex;
      flex-direction: column;
    }

    .contact-row {
      display: grid;
      grid-template-columns: 110px minmax(0, 1fr);
      padding: 18px 24px;
      border-bottom: 1px solid #0e0e0e;
      text-decoration: none;
      color: #0e0e0e;
      align-items: center;
      transition: background 0.15s ease;
    }

    .contact-row:last-child {
      border-bottom: none;
    }

    .contact-row:hover {
      background: #f4f2ee;
    }

    .contact-key {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #6b6861;
    }

    .contact-val {
      font-size: 14px;
      font-weight: 500;
      overflow-wrap: anywhere;
    }

    @media (max-width: 900px) {
      .framework-grid,
      .projects-grid,
      .timeline-grid,
      .social-grid,
      .footer-grid,
      .hero-bottom {
        grid-template-columns: 1fr;
      }

      .topbar {
        grid-template-columns: 1fr;
      }

      .topbar-cell,
      .grid-cell,
      .project-card,
      .skill-col,
      .timeline-col,
      .testimonials-cell,
      .footer-brand,
      .achievement-cell {
        border-right: none;
        border-bottom: 1px solid #0e0e0e;
      }

      .grid-cell:last-child,
      .project-card:last-child,
      .skill-col:last-child,
      .timeline-col:last-child,
      .achievement-cell:last-child {
        border-bottom: none;
      }

      .hero-values {
        justify-content: flex-start;
      }

      .section-header {
        grid-template-columns: 72px minmax(0, 1fr);
      }
    }
  </style>
</head>
<body>
  <div class="frame">
    <header class="topbar">
      <div class="topbar-cell">${escapeHtml(name)}</div>
      <div class="topbar-cell">${escapeHtml(content.contact?.location || brandLine)}</div>
      <div class="topbar-cell">
        <nav class="topbar-nav" aria-label="Section index">
          ${projects.length ? '<a href="#work">Work</a>' : ''}
          ${skillColumns.length ? '<a href="#skills">Skills</a>' : ''}
          ${milestones.length || careerPath.length || education.length ? '<a href="#timeline">Timeline</a>' : ''}
          <a href="#contact">Contact</a>
        </nav>
      </div>
    </header>

    <section class="hero">
      <p class="hero-kicker">${escapeHtml(brandLine)}</p>
      <h1 class="hero-title">${escapeHtml(heroHeadline)}</h1>
      <div class="hero-bottom">
        <p class="hero-mission">${escapeHtml(mission || content.narrative?.whatValue || '')}</p>
        ${
          coreValues.length
            ? `<div class="hero-values">${coreValues
                .map((v) => `<span class="value-chip">${escapeHtml(v)}</span>`)
                .join('')}</div>`
            : ''
        }
      </div>
    </section>

    ${
      thinkingModel || methodology || principles.length
        ? `<section class="grid-section" id="framework">
            <div class="section-header">
              <span class="section-num">01</span>
              <h2 class="section-title">Framework &amp; Principles / 认知框架</h2>
            </div>
            <div class="framework-grid">
              <div class="grid-cell">
                <span class="cell-kicker">Thinking Model</span>
                <p class="cell-text">${escapeHtml(thinkingModel || '—')}</p>
              </div>
              <div class="grid-cell">
                <span class="cell-kicker">Methodology</span>
                <p class="cell-text">${escapeHtml(methodology || '—')}</p>
              </div>
              <div class="grid-cell">
                <span class="cell-kicker">Principles</span>
                <ul class="principles-list">
                  ${principles.map((p) => `<li>${escapeHtml(p)}</li>`).join('\n                  ')}
                </ul>
              </div>
            </div>
          </section>`
        : ''
    }

    ${
      projects.length
        ? `<section class="grid-section" id="work">
            <div class="section-header">
              <span class="section-num">02</span>
              <h2 class="section-title">Selected Projects / 代表作品</h2>
            </div>
            <div class="projects-grid">
              ${projects
                .map((p, idx) => {
                  const href = safeHref(p.externalUrl, 'url');
                  const tags = (p.tags || []).map((t) => t.trim()).filter(Boolean);
                  return `<article class="project-card">
                    <div>
                      <p class="project-index">NO. ${String(idx + 1).padStart(2, '0')}</p>
                      <h3 class="project-name">${escapeHtml(p.title)}</h3>
                      ${p.description ? `<p class="project-desc">${escapeHtml(p.description)}</p>` : ''}
                    </div>
                    <div class="project-foot">
                      <div class="project-tags">
                        ${tags.map((t) => `<span class="project-tag">${escapeHtml(t)}</span>`).join('')}
                      </div>
                      ${
                        href
                          ? `<a class="project-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">Visit ↗</a>`
                          : ''
                      }
                    </div>
                  </article>`;
                })
                .join('\n              ')}
            </div>
            ${
              achievements.length
                ? `<div class="achievements-strip">
                    ${achievements.map((a) => `<div class="achievement-cell">${escapeHtml(a)}</div>`).join('\n                    ')}
                  </div>`
                : ''
            }
          </section>`
        : ''
    }

    ${
      skillColumns.length
        ? `<section class="grid-section" id="skills">
            <div class="section-header">
              <span class="section-num">03</span>
              <h2 class="section-title">Skills &amp; Domain Matrix / 能力矩阵</h2>
            </div>
            <div class="skills-grid">
              ${skillColumns
                .map(
                  (col) => `<div class="skill-col">
                    <span class="cell-kicker">${escapeHtml(col.label)}</span>
                    <ul class="skill-list">
                      ${col.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n                      ')}
                    </ul>
                  </div>`
                )
                .join('\n              ')}
            </div>
          </section>`
        : ''
    }

    ${
      milestones.length || careerPath.length || education.length
        ? `<section class="grid-section" id="timeline">
            <div class="section-header">
              <span class="section-num">04</span>
              <h2 class="section-title">Timeline / 里程碑 · 履历 · 教育</h2>
            </div>
            <div class="timeline-grid">
              <div class="timeline-col">
                <span class="cell-kicker">Milestones / 关键节点</span>
                <div class="timeline-list">
                  ${milestones
                    .map(
                      (m) => `<div class="t-item">
                        <span class="t-period">${escapeHtml(m.year)}</span>
                        <h3 class="t-title">${escapeHtml(m.title)}</h3>
                        <p class="t-desc">${escapeHtml(m.description)}</p>
                      </div>`
                    )
                    .join('\n                  ')}
                </div>
              </div>
              <div class="timeline-col">
                <span class="cell-kicker">Career Path / 职业路径</span>
                <div class="timeline-list">
                  ${careerPath
                    .map(
                      (c) => `<div class="t-item">
                        <span class="t-period">${escapeHtml(c.period)}</span>
                        <h3 class="t-title">${escapeHtml(c.company)}</h3>
                        <p class="t-sub">${escapeHtml(c.role)}</p>
                        ${c.description ? `<p class="t-desc">${escapeHtml(c.description)}</p>` : ''}
                      </div>`
                    )
                    .join('\n                  ')}
                </div>
              </div>
              <div class="timeline-col">
                <span class="cell-kicker">Education / 教育背景</span>
                <div class="timeline-list">
                  ${education
                    .map(
                      (e) => `<div class="t-item">
                        <span class="t-period">${escapeHtml(e.period)}</span>
                        <h3 class="t-title">${escapeHtml(e.school)}</h3>
                        <p class="t-sub">${escapeHtml(e.degree)}</p>
                        ${e.description ? `<p class="t-desc">${escapeHtml(e.description)}</p>` : ''}
                      </div>`
                    )
                    .join('\n                  ')}
                </div>
              </div>
            </div>
          </section>`
        : ''
    }

    ${
      testimonials.length || platforms.length || assets.length
        ? `<section class="grid-section" id="voices">
            <div class="section-header">
              <span class="section-num">05</span>
              <h2 class="section-title">Voices &amp; Presence / 评价与阵地</h2>
            </div>
            <div class="social-grid">
              <div class="testimonials-cell">
                <span class="cell-kicker">Testimonials / 他人评价</span>
                ${testimonials.map((t) => `<blockquote class="quote-card">${escapeHtml(t)}</blockquote>`).join('\n                ')}
              </div>
              <div class="platforms-cell">
                ${
                  platforms.length
                    ? `<div>
                        <span class="cell-kicker">Platforms / 常驻平台</span>
                        <div class="platform-tags">
                          ${platforms.map((p) => `<span class="platform-tag">${escapeHtml(p)}</span>`).join('')}
                        </div>
                      </div>`
                    : ''
                }
                ${
                  assets.length
                    ? `<div>
                        <span class="cell-kicker">Assets / 核心资产</span>
                        <ul class="principles-list" style="margin-top: 8px;">
                          ${assets.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
                        </ul>
                      </div>`
                    : ''
                }
              </div>
            </div>
          </section>`
        : ''
    }

    <footer id="contact" class="footer-grid">
      <div class="footer-brand">
        <p class="footer-cta">Let’s build something lasting.</p>
        <p class="footer-note">${escapeHtml(name)} · ${escapeHtml(content.contact?.location || 'WORLDWIDE')}</p>
      </div>
      <div class="footer-contacts">
        ${
          contactEntries.length
            ? contactEntries
                .map(
                  (c) =>
                    `<a class="contact-row" href="${escapeHtml(c.href)}"${
                      c.external ? ' target="_blank" rel="noopener noreferrer"' : ''
                    }><span class="contact-key">${escapeHtml(c.label)}</span><span class="contact-val">${escapeHtml(c.value)}</span></a>`
                )
                .join('\n        ')
            : `<div class="contact-row"><span class="contact-key">STATUS</span><span class="contact-val">Open to thoughtful collaborations</span></div>`
        }
      </div>
    </footer>
  </div>
</body>
</html>`;
}
