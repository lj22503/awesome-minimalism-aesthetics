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

function safeHref(raw: string | undefined | null, type?: 'email' | 'url'): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (type === 'email') {
    const mail = trimmed.startsWith('mailto:') ? trimmed : `mailto:${trimmed}`;
    return /^mailto:[^\s"'<>]+$/i.test(mail) ? mail : '';
  }
  if (/^(https?:\/\/|mailto:|\/)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

function parseEntry(raw: string): { title: string; summary: string } {
  const cleaned = raw.trim();
  const match = cleaned.match(/^(.{2,36}?)[：:]\s+([\s\S]+)$/);
  if (match) {
    return { title: match[1].trim(), summary: match[2].trim() };
  }
  return {
    title: cleaned.length > 44 ? `${cleaned.slice(0, 44)}…` : cleaned,
    summary: cleaned.length > 44 ? cleaned : '',
  };
}

/**
 * 左栏档案 (Sidebar Archive)
 * Inspired by brianlovin.com
 * Shows: Sticky left bio rail (270px) with name, tagline, soul.identityStatement, coreValues, social/contact links
 * separated by a crisp 1px vertical hairline from a right scrolling work/writing stream
 * (work.notableProjects, work.experiences, work.contentBodies).
 */
export function renderSidebarArchive(content: ContentSchema): string {
  const name = content.name?.trim() || '个人档案';
  const tagline =
    content.form?.personalBrand?.trim() ||
    content.work?.experiences?.[0]?.role?.trim() ||
    'Builder & Writer';
  const identity =
    content.soul?.identityStatement?.trim() ||
    content.narrative?.identity?.trim() ||
    '专注产品设计、工程与长线内容创作。';
  const location = content.contact?.location?.trim() || '';
  const coreValues = (content.soul?.coreValues || []).map((v) => v.trim()).filter(Boolean).slice(0, 5);

  const projects = (content.work?.notableProjects || []).filter((p) => p?.title?.trim());
  const experiences = (content.work?.experiences || []).filter((e) => e?.company?.trim() || e?.role?.trim());
  const writings = (content.work?.contentBodies || []).map((w) => w.trim()).filter(Boolean).map(parseEntry);

  const links: Array<{ label: string; value: string; href: string; external?: boolean }> = [];
  if (content.contact?.email) {
    const href = safeHref(content.contact.email, 'email');
    if (href) links.push({ label: 'Email', value: content.contact.email.trim(), href });
  }
  if (content.contact?.website) {
    const href = safeHref(content.contact.website, 'url');
    if (href) links.push({ label: 'Website', value: content.contact.website.replace(/^https?:\/\//i, ''), href, external: true });
  }
  if (content.contact?.github) {
    const href = safeHref(content.contact.github, 'url');
    if (href) links.push({ label: 'GitHub', value: content.contact.github.replace(/^https?:\/\/(www\.)?/i, ''), href, external: true });
  }
  if (content.contact?.linkedin) {
    const href = safeHref(content.contact.linkedin, 'url');
    if (href) links.push({ label: 'LinkedIn', value: content.contact.linkedin.replace(/^https?:\/\/(www\.)?/i, ''), href, external: true });
  }

  const projectsHtml = projects.length
    ? `<section id="projects" class="stream-section">
        <div class="section-bar">
          <h2>代表作品</h2>
          <span class="count">${projects.length}</span>
        </div>
        <div class="project-list">
          ${projects
            .map((project) => {
              const href = safeHref(project.externalUrl, 'url');
              const tags = (project.tags || []).map((t) => t.trim()).filter(Boolean).slice(0, 4);
              const titleNode = href
                ? `<a class="project-title" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.title)} <span class="arrow" aria-hidden="true">↗</span></a>`
                : `<span class="project-title">${escapeHtml(project.title)}</span>`;
              return `<article class="project-row">
                <div class="project-head">
                  ${titleNode}
                  ${
                    tags.length
                      ? `<div class="tag-row">${tags
                          .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
                          .join('')}</div>`
                      : ''
                  }
                </div>
                ${project.description ? `<p class="project-desc">${escapeHtml(project.description)}</p>` : ''}
              </article>`;
            })
            .join('\n          ')}
        </div>
      </section>`
    : '';

  const experienceHtml = experiences.length
    ? `<section id="experience" class="stream-section">
        <div class="section-bar">
          <h2>工作经历</h2>
          <span class="count">${experiences.length}</span>
        </div>
        <div class="exp-list">
          ${experiences
            .map((exp) => {
              const highlights = (exp.highlights || []).map((h) => h.trim()).filter(Boolean).slice(0, 3);
              return `<article class="exp-row">
                <div class="exp-meta">
                  <span class="exp-duration">${escapeHtml(exp.duration)}</span>
                </div>
                <div class="exp-body">
                  <h3 class="exp-role">${escapeHtml(exp.role)}</h3>
                  <p class="exp-company">${escapeHtml(exp.company)}</p>
                  ${
                    highlights.length
                      ? `<ul class="exp-highlights">${highlights
                          .map((h) => `<li>${escapeHtml(h)}</li>`)
                          .join('')}</ul>`
                      : ''
                  }
                </div>
              </article>`;
            })
            .join('\n          ')}
        </div>
      </section>`
    : '';

  const writingHtml = writings.length
    ? `<section id="writing" class="stream-section">
        <div class="section-bar">
          <h2>写作与沉淀</h2>
          <span class="count">${writings.length}</span>
        </div>
        <div class="writing-list">
          ${writings
            .map(
              (item) => `<article class="writing-row">
                <h3 class="writing-title">${escapeHtml(item.title)}</h3>
                ${item.summary ? `<p class="writing-summary">${escapeHtml(item.summary)}</p>` : ''}
              </article>`
            )
            .join('\n          ')}
        </div>
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(name)} — 档案</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      background: #ffffff;
      color: #111111;
      font-family: "Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 14px;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }

    body {
      background: #ffffff;
      color: #111111;
      min-height: 100vh;
    }

    .layout {
      max-width: 1120px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 270px minmax(0, 1fr);
      min-height: 100vh;
    }

    .rail {
      position: sticky;
      top: 0;
      align-self: start;
      height: 100vh;
      overflow-y: auto;
      padding: 52px 32px 40px 28px;
      border-right: 1px solid #e9e9e9;
      display: flex;
      flex-direction: column;
      gap: 28px;
      background: #ffffff;
    }

    .rail-name {
      font-size: 17px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #0a0a0a;
    }

    .rail-tagline {
      margin-top: 4px;
      font-size: 13px;
      color: #737373;
    }

    .rail-location {
      margin-top: 6px;
      font-size: 12px;
      color: #a3a3a3;
    }

    .rail-bio {
      font-size: 13.5px;
      line-height: 1.7;
      color: #404040;
    }

    .rail-label {
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #a3a3a3;
      margin-bottom: 10px;
    }

    .rail-nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .rail-nav a {
      display: block;
      font-size: 13px;
      color: #525252;
      text-decoration: none;
      padding: 5px 0;
      border-bottom: 1px solid transparent;
      transition: color 0.15s ease;
    }

    .rail-nav a:hover {
      color: #0a0a0a;
    }

    .values-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 13px;
      color: #404040;
    }

    .values-list li {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .values-list li::before {
      content: "";
      width: 4px;
      height: 4px;
      border-radius: 999px;
      background: #171717;
      flex-shrink: 0;
    }

    .rail-links {
      margin-top: auto;
      padding-top: 20px;
      border-top: 1px solid #efefef;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .rail-link-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      font-size: 12.5px;
      text-decoration: none;
      color: #171717;
    }

    .rail-link-row span:first-child {
      color: #8a8a8a;
      flex-shrink: 0;
    }

    .rail-link-row span:last-child {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      border-bottom: 1px solid #e5e5e5;
    }

    .rail-link-row:hover span:last-child {
      border-bottom-color: #111111;
    }

    .stream {
      padding: 52px 52px 88px;
      display: flex;
      flex-direction: column;
      gap: 56px;
      min-width: 0;
    }

    .stream-section {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .section-bar {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding-bottom: 10px;
      border-bottom: 1px solid #e9e9e9;
    }

    .section-bar h2 {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #525252;
    }

    .count {
      font-size: 11.5px;
      font-variant-numeric: tabular-nums;
      color: #a3a3a3;
    }

    .project-list,
    .writing-list {
      display: flex;
      flex-direction: column;
    }

    .project-row,
    .writing-row {
      padding: 16px 0;
      border-bottom: 1px solid #f2f2f2;
    }

    .project-row:first-child,
    .writing-row:first-child {
      padding-top: 4px;
    }

    .project-row:last-child,
    .writing-row:last-child {
      border-bottom: none;
    }

    .project-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px 16px;
    }

    .project-title {
      font-size: 14.5px;
      font-weight: 500;
      color: #0a0a0a;
      text-decoration: none;
    }

    a.project-title:hover {
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .arrow {
      color: #a3a3a3;
      font-size: 12px;
    }

    .tag-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .tag {
      font-size: 11px;
      color: #666666;
      background: #f5f5f5;
      padding: 2px 7px;
      border-radius: 3px;
    }

    .project-desc,
    .writing-summary {
      margin-top: 6px;
      font-size: 13.5px;
      line-height: 1.68;
      color: #525252;
    }

    .exp-list {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .exp-row {
      display: grid;
      grid-template-columns: 126px minmax(0, 1fr);
      gap: 20px;
      padding-bottom: 24px;
      border-bottom: 1px solid #f2f2f2;
    }

    .exp-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .exp-duration {
      font-size: 12px;
      font-variant-numeric: tabular-nums;
      color: #8a8a8a;
      display: block;
      padding-top: 2px;
    }

    .exp-role {
      font-size: 14.5px;
      font-weight: 500;
      color: #0a0a0a;
    }

    .exp-company {
      font-size: 13px;
      color: #666666;
      margin-top: 2px;
    }

    .exp-highlights {
      margin-top: 10px;
      padding-left: 16px;
      font-size: 13px;
      line-height: 1.68;
      color: #525252;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .writing-title {
      font-size: 14.5px;
      font-weight: 500;
      color: #111111;
    }

    @media (max-width: 820px) {
      .layout {
        grid-template-columns: 1fr;
      }

      .rail {
        position: static;
        height: auto;
        border-right: none;
        border-bottom: 1px solid #e9e9e9;
        padding: 36px 24px 28px;
        gap: 20px;
      }

      .rail-links {
        margin-top: 0;
      }

      .stream {
        padding: 36px 24px 64px;
        gap: 44px;
      }

      .exp-row {
        grid-template-columns: 1fr;
        gap: 6px;
      }
    }
  </style>
</head>
<body>
  <div class="layout">
    <aside class="rail">
      <div>
        <h1 class="rail-name">${escapeHtml(name)}</h1>
        <p class="rail-tagline">${escapeHtml(tagline)}</p>
        ${location ? `<p class="rail-location">${escapeHtml(location)}</p>` : ''}
      </div>

      <p class="rail-bio">${escapeHtml(identity)}</p>

      <nav class="rail-nav" aria-label="页面导航">
        <p class="rail-label">Index</p>
        ${projects.length ? '<a href="#projects">代表作品</a>' : ''}
        ${experiences.length ? '<a href="#experience">工作经历</a>' : ''}
        ${writings.length ? '<a href="#writing">写作与沉淀</a>' : ''}
      </nav>

      ${
        coreValues.length
          ? `<div>
              <p class="rail-label">Values</p>
              <ul class="values-list">
                ${coreValues.map((v) => `<li>${escapeHtml(v)}</li>`).join('\n                ')}
              </ul>
            </div>`
          : ''
      }

      ${
        links.length
          ? `<div class="rail-links">
              ${links
                .map(
                  (l) =>
                    `<a class="rail-link-row" href="${escapeHtml(l.href)}"${
                      l.external ? ' target="_blank" rel="noopener noreferrer"' : ''
                    }><span>${escapeHtml(l.label)}</span><span>${escapeHtml(l.value)}</span></a>`
                )
                .join('\n              ')}
            </div>`
          : ''
      }
    </aside>

    <main class="stream">
      ${projectsHtml}
      ${experienceHtml}
      ${writingHtml}
    </main>
  </div>
</body>
</html>`;
}
