# DESIGN.md — Swiss Grid (International Typographic Style)

> 标杆参照：Minimal Gallery / Siiimple / Httpster · Minimal / Josef Müller-Brockmann 网格体系

## 1. Visual Mood
理性、精准、客观、零情绪噪音。界面像一本装帧考究的瑞士建筑年鉴：所有层级由字号对比、字重张力与严格的垂直基线决定，而不是靠阴影、渐变或装饰性图形。第一眼必须传达出「信息经过编辑，且每一像素都在网格上」。

## 2. Color Tokens
```css
:root {
  --bg: #F4F4F2;        /* 建筑灰纸底色，消除刺眼纯白 */
  --surface: #FFFFFF;   /* 纯白卡片表面，形成克制明度分层 */
  --ink: #111111;       /* 深炭黑主文字，高对比度 >= 14:1 */
  --muted: #666662;     /* 暖灰次要信息，元数据与标注 */
  --border: #DCDCD8;    /* 1px 精密发丝边框 */
  --accent: #D9381E;    /* 唯一瑞士红信号色，仅用于焦点与关键动作 */
}
```

## 3. Typography Hierarchy
- **Display / H1**: `Inter, "Helvetica Neue", Arial, sans-serif` — `clamp(2rem, 4vw, 3.25rem)`, `font-weight: 700`, `letter-spacing: -0.03em`, `line-height: 1.08`
- **Section / H2**: `1.25rem`, `font-weight: 600`, `letter-spacing: -0.015em`
- **Body**: `0.95rem`, `font-weight: 400`, `line-height: 1.6`, 最大行宽 `68ch`
- **Meta / Mono**: `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace` — `0.72rem`, `text-transform: uppercase`, `letter-spacing: 0.06em`

## 4. Components & States
- **卡片**: 纯白底 + `1px solid var(--border)` + `0–2px` 锐利圆角；无常驻投影。Hover 时仅将边框从 `#DCDCD8` 切换为 `#111111`。
- **按钮**: 主按钮为实底 `#111111` + 白字；次按钮为透明底 + `1px` 边框。Active 态提供微弱位移或反色反馈，不添加发光特效。
- **筛选器/Pill**: 等宽小号大写标签，激活态实底黑字反白，未激活态仅保留细框。

## 5. Grid & Whitespace
- **12 列严格网格**，容器最大宽度 `1360px`，外边距 `clamp(16px, 3vw, 40px)`。
- **间距比例（8px 基准）**: `8 / 16 / 24 / 40 / 64px`。
- 留白率不低于页面可视面积的 `35%`，区块间用横贯发丝线分隔，禁止挤满信息。

## 6. Borders & Elevation
- **零阴影原则（Zero Drop Shadows）**：通过 `bg (#F4F4F2)` 与 `surface (#FFFFFF)` 的明度差 + `1px solid #DCDCD8` 发丝线建立全部 Z 轴层级。
- 仅在模态框或抽屉遮罩层使用半透明纯黑 backdrop，绝不使用模糊毛玻璃（glassmorphism）。

## 7. Strict Anti-Patterns
- 严禁彩色渐变背景、紫蓝科技霓虹光晕与玻璃拟态。
- 严禁无功能意义的装饰圆点、波浪分隔线或大圆角（`border-radius > 8px`）气泡卡片。
- 严禁在同一卡片内混用超过 2 种强调色。

## 8. Responsive Rules
- `>= 1024px`: 3 列卡片网格，顶部固定单行工具栏。
- `640px – 1023px`: 2 列卡片网格，筛选条允许换行保持左对齐。
- `< 640px`: 单列全宽卡片，触控按钮高度不低于 `40px`，保留 `16px` 页面留白。

## 9. Ready-to-Use Agent Prompt
```text
Design and build a Swiss Grid minimalist interface using:
- Palette: bg #F4F4F2, surface #FFFFFF, ink #111111, muted #666662, hairline border #DCDCD8, single signal accent #D9381E.
- Typography: Neo-grotesque sans (Inter / Helvetica Neue) with tight display tracking (-0.03em) paired with uppercase monospace metadata.
- Layout: Strict 12-column responsive grid, 8px spacing rhythm, 0–2px border radius, zero drop shadows, 1px hairline separation.
- Interaction: Crisp hover border inversion (#DCDCD8 -> #111111) and instant state feedback. Strictly avoid gradients, glassmorphism, or decorative clutter.
```
