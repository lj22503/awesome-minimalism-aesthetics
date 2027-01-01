# DESIGN.md — Dead Simple Web (Classless / Zero-Bloat)

> 标杆参照：Dead Simple Sites / new.css / mvp.css / sakura.css / water.css / Hundred Rabbits

## 1. Visual Mood
诚实、瞬间加载、回归 HTML 本质。像一份写给同行看的纯文本技术手稿：打开页面零等待、零追踪脚本、零视觉花招，每一行代码都只为让读者舒服地看完文字并点开正确的链接。

## 2. Color Tokens
```css
:root {
  --bg: #FFFFFF;        /* 纯净白底，默认浏览器友好 */
  --surface: #F6F6F6;   /* 代码块与引用块浅灰底 */
  --ink: #111111;       /* 高对比正文黑 */
  --muted: #595959;     /* WCAG AA 达标的辅助灰 */
  --border: #E2E2E2;    /* 水平分隔线与表格线 */
  --accent: #0055CC;    /* 经典原生超链接蓝 */
}
```

## 3. Typography Hierarchy
- **Display / H1**: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` — `clamp(1.6rem, 3vw, 2.2rem)`, `font-weight: 700`, `line-height: 1.2`
- **H2 / H3**: `1.25rem` / `1.05rem`, `font-weight: 600`
- **Body**: `1rem`, `line-height: 1.65`, 严格限制单栏宽度 `max-width: 72ch`
- **Code / Mono**: `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` — `0.88em`

## 4. Components & States
- **链接**: 始终保留下划线（`text-decoration: underline; text-underline-offset: 3px`），让可点击性无需猜测。
- **列表与表格**: 语义化原生 `<ul>` / `<table>`，仅用顶部与行底 `1px` 细线区分。
- **按钮**: 原生朴素风格，仅提供清晰聚焦环（`outline: 2px solid var(--accent)`）。

## 5. Grid & Whitespace
- **单栏居中阅读流**：`max-width: 46rem`（约 `736px`），左右自动居中。
- 上下边距 `2rem – 4rem`，段间距 `1.1rem`，无需复杂的 12 列网格。

## 6. Borders & Elevation
- **完全扁平**：无阴影、无浮动层、无背景图片。
- `<pre>` / `<code>` / `<blockquote>` 仅靠 `surface (#F6F6F6)` 浅灰底色和左侧 `2px` 细线区分。

## 7. Strict Anti-Patterns
- 严禁加载外部 Webfont 文件（仅用系统字体栈）。
- 严禁全屏 Hero 轮播图、视差滚动、JS 动画库与 Cookie 弹窗。
- 严禁无意义的 `<div>` 嵌套，必须优先使用语义化 HTML5 标签。

## 8. Responsive Rules
- 因采用单栏弹性宽度（`width: min(100% - 2rem, 46rem)`），从 `320px` 手机到 `2560px` 宽屏天然完美适配，零断点负担。

## 9. Ready-to-Use Agent Prompt
```text
Build a Dead Simple / Classless HTML-first page:
- Palette: bg #FFFFFF, surface #F6F6F6, ink #111111, muted #595959, border #E2E2E2, classic link blue #0055CC.
- Typography: Zero external fonts — pure system-ui sans stack + ui-monospace for code/metadata, comfortable 1.65 line-height, max 72ch measure.
- Layout: Single centered semantic column (max-width: 46rem), underlined links, crisp 1px horizontal rules, zero shadows, zero bloated JS.
- Target: Instant load, complete readability from 320px to desktop, pure editorial honesty.
```
