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

function parseNoteItem(entry: string, index: number): { title: string; meta: string; body: string } {
  const cleaned = entry.trim();
  const splitMatch = cleaned.match(/^(.{2,36}?)[：:]\s+([\s\S]+)$/);
  if (splitMatch) {
    return {
      title: splitMatch[1].trim(),
      meta: String(index + 1).padStart(2, '0'),
      body: splitMatch[2].trim(),
    };
  }
  return {
    title: cleaned.length > 42 ? `${cleaned.slice(0, 42)}…` : cleaned,
    meta: String(index + 1).padStart(2, '0'),
    body: cleaned.length > 42 ? cleaned : '',
  };
}

/**
 * 极简纸条 (Minimal Note)
 * Inspired by paco.me / sive.rs
 * Intentionally shows ONLY: Name, 1-line identityStatement, concise writing/notes list, inline contact links.
 * Intentionally omits: skills, timeline, education, career history, testimonials, hero banners, cards.
 */
export function renderMinimalNote(content: ContentSchema): string {
  const name = content.name?.trim() || '未命名作者';
  const identity =
    content.soul?.identityStatement?.trim() ||
    content.narrative?.identity?.trim() ||
    '在写字、做事、保持清醒。';

  const rawBodies = (content.work?.contentBodies || []).map((s) => s.trim()).filter(Boolean);
  const fallbackPrinciples = (content.framework?.principles || []).map((s) => s.trim()).filter(Boolean);
  const usingFallback = rawBodies.length === 0 && fallbackPrinciples.length > 0;
  const listSource = rawBodies.length > 0 ? rawBodies : fallbackPrinciples;
  const notes = listSource.slice(0, 6).map(parseNoteItem);

  const sectionLabel = usingFallback ? 'Principles' : 'Writing';

  const links: Array<{ label: string; href: string; external?: boolean }> = [];
  if (content.contact?.email) {
    const href = safeHref(content.contact.email, 'email');
    if (href) links.push({ label: 'Email', href });
  }
  if (content.contact?.website) {
    const href = safeHref(content.contact.website, 'url');
    if (href) links.push({ label: 'Site', href, external: true });
  }
  if (content.contact?.github) {
    const href = safeHref(content.contact.github, 'url');
    if (href) links.push({ label: 'GitHub', href, external: true });
  }
  if (content.contact?.linkedin) {
    const href = safeHref(content.contact.linkedin, 'url');
    if (href) links.push({ label: 'LinkedIn', href, external: true });
  }

  const notesHtml = notes.length
    ? `<section class="section" aria-label="${escapeHtml(sectionLabel)}">
        <h2 class="section-label">${escapeHtml(sectionLabel)}</h2>
        <ul class="note-list">
          ${notes
            .map(
              (n) => `<li class="note-item">
                <span class="note-index">${escapeHtml(n.meta)}</span>
                <div class="note-content">
                  <p class="note-title">${escapeHtml(n.title)}</p>
                  ${n.body ? `<p class="note-body">${escapeHtml(n.body)}</p>` : ''}
                </div>
              </li>`
            )
            .join('\n          ')}
        </ul>
      </section>`
    : '';

  const linksHtml = links.length
    ? `<footer class="footer">
        <nav class="contact-links" aria-label="Contact">
          ${links
            .map(
              (l) =>
                `<a href="${escapeHtml(l.href)}"${
                  l.external ? ' target="_blank" rel="noopener noreferrer"' : ''
                }>${escapeHtml(l.label)}</a>`
            )
            .join('\n          <span class="dot" aria-hidden="true">·</span>\n          ')}
        </nav>
      </footer>`
    : '';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Noto+Sans+SC:wght@400;500&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      background: #fafafa;
      color: #171717;
      font-family: "Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 14px;
      line-height: 1.72;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }

    body {
      min-height: 100vh;
      padding: 96px 24px 88px;
      background: #fafafa;
      color: #171717;
    }

    .sheet {
      width: 100%;
      max-width: 520px;
      margin: 0 auto;
    }

    .head {
      padding-bottom: 36px;
      border-bottom: 1px solid #e5e5e5;
    }

    .name {
      font-size: 15px;
      font-weight: 500;
      letter-spacing: -0.015em;
      color: #111111;
      margin-bottom: 10px;
    }

    .identity {
      font-size: 13.5px;
      font-weight: 400;
      line-height: 1.75;
      color: #525252;
    }

    .section {
      padding: 36px 0;
      border-bottom: 1px solid #e5e5e5;
    }

    .section-label {
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #8a8a8a;
      margin-bottom: 20px;
    }

    .note-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .note-item {
      display: grid;
      grid-template-columns: 28px minmax(0, 1fr);
      gap: 12px;
      padding: 13px 0;
      border-top: 1px solid #efefef;
    }

    .note-item:first-child {
      border-top: none;
      padding-top: 0;
    }

    .note-item:last-child {
      padding-bottom: 0;
    }

    .note-index {
      font-size: 11.5px;
      font-variant-numeric: tabular-nums;
      color: #a3a3a3;
      padding-top: 2px;
    }

    .note-title {
      font-size: 13.5px;
      font-weight: 500;
      color: #1f1f1f;
      line-height: 1.6;
    }

    .note-body {
      margin-top: 3px;
      font-size: 13px;
      color: #666666;
      line-height: 1.68;
    }

    .footer {
      padding-top: 28px;
    }

    .contact-links {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      font-size: 13px;
    }

    .contact-links a {
      color: #262626;
      text-decoration: none;
      border-bottom: 1px solid #d4d4d4;
      padding-bottom: 1px;
      transition: border-color 0.15s ease, color 0.15s ease;
    }

    .contact-links a:hover {
      color: #000000;
      border-bottom-color: #111111;
    }

    .dot {
      color: #c4c4c4;
      user-select: none;
    }

    @media (max-width: 600px) {
      body {
        padding: 60px 20px 64px;
      }

      .head {
        padding-bottom: 28px;
      }

      .section {
        padding: 28px 0;
      }
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="head">
      <h1 class="name">${escapeHtml(name)}</h1>
      <p class="identity">${escapeHtml(identity)}</p>
    </header>
    ${notesHtml}
    ${linksHtml}
  </main>
</body>
</html>`;
}
