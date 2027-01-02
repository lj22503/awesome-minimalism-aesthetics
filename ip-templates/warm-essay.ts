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

function splitEssay(raw: string, index: number): { chapter: string; title: string; body: string } {
  const cleaned = raw.trim();
  const chineseIndex = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌'];
  const chapter = chineseIndex[index] || String(index + 1).padStart(2, '0');
  const match = cleaned.match(/^(.{2,38}?)[：:]\s+([\s\S]+)$/);
  if (match) {
    return { chapter, title: match[1].trim(), body: match[2].trim() };
  }
  return {
    chapter,
    title: cleaned.length > 36 ? `${cleaned.slice(0, 36)}…` : cleaned,
    body: cleaned.length > 36 ? cleaned : '',
  };
}

/**
 * 暖纸随笔 (Warm Essay)
 * Inspired by craigmod.com / stephango.com
 * Shows: Editorial masthead, centered serif pull-quote (soul.mission / identityStatement),
 * calm chronological essays & thoughts stream (work.contentBodies, framework.thinkingModel),
 * short bio colophon (soul.coreValues, form.expressionStyle), minimal contact footer.
 * Intentionally omits: corporate resume tables, skill tags, noisy project cards.
 */
export function renderWarmEssay(content: ContentSchema): string {
  const name = content.name?.trim() || '无名氏';
  const pullQuote =
    content.soul?.mission?.trim() ||
    content.soul?.identityStatement?.trim() ||
    content.narrative?.whatValue?.trim() ||
    '缓慢地观察，诚实地书写，在长周期里建造值得留下的东西。';

  const identityNote = content.soul?.identityStatement?.trim() || '';
  const location = content.contact?.location?.trim() || '';

  const essays = (content.work?.contentBodies || [])
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map(splitEssay);

  const thinkingModel = content.framework?.thinkingModel?.trim() || '';
  const methodology = content.framework?.methodology?.trim() || '';
  const coreValues = (content.soul?.coreValues || []).map((v) => v.trim()).filter(Boolean).slice(0, 6);
  const expressionStyle = content.form?.expressionStyle?.trim() || '';

  const contactItems: Array<{ label: string; href: string; external?: boolean }> = [];
  if (content.contact?.email) {
    const href = safeHref(content.contact.email, 'email');
    if (href) contactItems.push({ label: content.contact.email.trim(), href });
  }
  if (content.contact?.website) {
    const href = safeHref(content.contact.website, 'url');
    if (href) contactItems.push({ label: '个人主页', href, external: true });
  }
  if (content.contact?.github) {
    const href = safeHref(content.contact.github, 'url');
    if (href) contactItems.push({ label: 'GitHub', href, external: true });
  }
  if (content.contact?.linkedin) {
    const href = safeHref(content.contact.linkedin, 'url');
    if (href) contactItems.push({ label: 'LinkedIn', href, external: true });
  }

  const thinkingHtml = thinkingModel
    ? `<section class="thought-section">
        <div class="section-head">
          <span class="seal">思</span>
          <h2>思考底色</h2>
        </div>
        <p class="lead-prose">${escapeHtml(thinkingModel)}</p>
        ${methodology ? `<p class="sub-prose">${escapeHtml(methodology)}</p>` : ''}
      </section>`
    : '';

  const essaysHtml = essays.length
    ? `<section class="essays-section">
        <div class="section-head">
          <span class="seal">录</span>
          <h2>随笔与札记</h2>
        </div>
        <ol class="essay-stream">
          ${essays
            .map(
              (item) => `<li class="essay-entry">
                <span class="essay-chapter">${escapeHtml(item.chapter)}</span>
                <div class="essay-text">
                  <h3 class="essay-title">${escapeHtml(item.title)}</h3>
                  ${item.body ? `<p class="essay-body">${escapeHtml(item.body)}</p>` : ''}
                </div>
              </li>`
            )
            .join('\n          ')}
        </ol>
      </section>`
    : '';

  const colophonHtml =
    coreValues.length || expressionStyle
      ? `<section class="colophon">
          <div class="section-head">
            <span class="seal">跋</span>
            <h2>题记</h2>
          </div>
          <div class="colophon-grid">
            ${
              coreValues.length
                ? `<div class="colophon-block">
                    <p class="colophon-label">信奉的词</p>
                    <p class="colophon-values">${coreValues
                      .map((v) => `<span>${escapeHtml(v)}</span>`)
                      .join(' <span class="sep">/</span> ')}</p>
                  </div>`
                : ''
            }
            ${
              expressionStyle
                ? `<div class="colophon-block">
                    <p class="colophon-label">书写与表达</p>
                    <p class="colophon-prose">${escapeHtml(expressionStyle)}</p>
                  </div>`
                : ''
            }
          </div>
        </section>`
      : '';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(name)} — 随笔</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Noto+Serif+SC:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      background: #F5F1E8;
      color: #141311;
      font-family: "Newsreader", "Noto Serif SC", Georgia, "Songti SC", serif;
      font-size: 16px;
      line-height: 1.85;
      -webkit-font-smoothing: antialiased;
    }

    body {
      background:
        radial-gradient(circle at 20% 0%, rgba(166, 44, 34, 0.03), transparent 42%),
        radial-gradient(circle at 85% 100%, rgba(20, 19, 17, 0.025), transparent 40%),
        #F5F1E8;
      color: #141311;
      min-height: 100vh;
      padding: 56px 24px 96px;
    }

    .folio {
      max-width: 720px;
      margin: 0 auto;
    }

    .masthead {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 16px;
      padding-bottom: 18px;
      border-bottom: 1px solid rgba(20, 19, 17, 0.16);
      font-size: 13px;
      letter-spacing: 0.06em;
      color: #5C574D;
    }

    .masthead-name {
      color: #141311;
      font-weight: 500;
      letter-spacing: 0.14em;
    }

    .masthead-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      font-style: italic;
    }

    .pull-quote-wrap {
      padding: 86px 16px 78px;
      text-align: center;
      border-bottom: 1px solid rgba(20, 19, 17, 0.12);
    }

    .epigraph-mark {
      display: inline-block;
      color: #A62C22;
      font-size: 20px;
      line-height: 1;
      margin-bottom: 22px;
      letter-spacing: 0.2em;
    }

    .pull-quote {
      font-size: clamp(23px, 3.6vw, 31px);
      font-weight: 400;
      line-height: 1.56;
      letter-spacing: 0.01em;
      color: #141311;
      max-width: 580px;
      margin: 0 auto;
    }

    .pull-caption {
      margin-top: 28px;
      font-size: 14px;
      color: #6B6458;
      max-width: 480px;
      margin-left: auto;
      margin-right: auto;
      line-height: 1.8;
    }

    .section-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 28px;
    }

    .seal {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border: 1px solid #A62C22;
      color: #A62C22;
      font-size: 12px;
      font-weight: 500;
      line-height: 1;
      flex-shrink: 0;
    }

    .section-head h2 {
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.18em;
      color: #464139;
    }

    .thought-section,
    .essays-section,
    .colophon {
      padding: 58px 0;
      border-bottom: 1px solid rgba(20, 19, 17, 0.12);
    }

    .lead-prose {
      font-size: 17px;
      line-height: 1.95;
      color: #1F1D19;
    }

    .sub-prose {
      margin-top: 18px;
      font-size: 15.5px;
      line-height: 1.9;
      color: #554F46;
      padding-left: 18px;
      border-left: 2px solid rgba(166, 44, 34, 0.4);
    }

    .essay-stream {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .essay-entry {
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr);
      gap: 18px;
      align-items: baseline;
    }

    .essay-chapter {
      font-size: 14px;
      color: #A62C22;
      letter-spacing: 0.1em;
    }

    .essay-title {
      font-size: 18px;
      font-weight: 500;
      line-height: 1.5;
      color: #141311;
    }

    .essay-body {
      margin-top: 8px;
      font-size: 15px;
      line-height: 1.9;
      color: #514B42;
    }

    .colophon-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 32px;
    }

    .colophon-label {
      font-size: 12px;
      letter-spacing: 0.14em;
      color: #827A6E;
      margin-bottom: 10px;
    }

    .colophon-values {
      font-size: 16px;
      color: #1F1D19;
      line-height: 1.85;
    }

    .colophon-values .sep {
      color: rgba(166, 44, 34, 0.55);
      margin: 0 6px;
    }

    .colophon-prose {
      font-size: 15px;
      color: #464139;
      line-height: 1.85;
    }

    .footer {
      padding-top: 40px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      font-size: 14px;
      color: #6B6458;
    }

    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
    }

    .footer-links a {
      color: #141311;
      text-decoration: none;
      border-bottom: 1px solid rgba(166, 44, 34, 0.35);
      padding-bottom: 2px;
      transition: color 0.15s ease, border-color 0.15s ease;
    }

    .footer-links a:hover {
      color: #A62C22;
      border-bottom-color: #A62C22;
    }

    @media (max-width: 640px) {
      body {
        padding: 36px 20px 68px;
      }

      .pull-quote-wrap {
        padding: 58px 4px 52px;
      }

      .thought-section,
      .essays-section,
      .colophon {
        padding: 42px 0;
      }

      .essay-entry {
        grid-template-columns: 30px minmax(0, 1fr);
        gap: 12px;
      }
    }
  </style>
</head>
<body>
  <article class="folio">
    <header class="masthead">
      <span class="masthead-name">${escapeHtml(name)}</span>
      <div class="masthead-meta">
        ${location ? `<span>${escapeHtml(location)}</span>` : ''}
        <span>暖纸随笔</span>
      </div>
    </header>

    <section class="pull-quote-wrap">
      <span class="epigraph-mark" aria-hidden="true">❖</span>
      <blockquote class="pull-quote">${escapeHtml(pullQuote)}</blockquote>
      ${identityNote && identityNote !== pullQuote ? `<p class="pull-caption">${escapeHtml(identityNote)}</p>` : ''}
    </section>

    ${thinkingHtml}
    ${essaysHtml}
    ${colophonHtml}

    <footer class="footer">
      <span>© ${escapeHtml(name)}</span>
      ${
        contactItems.length
          ? `<nav class="footer-links" aria-label="联系方式">
              ${contactItems
                .map(
                  (c) =>
                    `<a href="${escapeHtml(c.href)}"${
                      c.external ? ' target="_blank" rel="noopener noreferrer"' : ''
                    }>${escapeHtml(c.label)}</a>`
                )
                .join('\n              ')}
            </nav>`
          : ''
      }
    </footer>
  </article>
</body>
</html>`;
}
