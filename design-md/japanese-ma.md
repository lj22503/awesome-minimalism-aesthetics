# DESIGN.md — Japanese Ma (间 · 留白与呼吸感)

> 标杆参照：MUJI / 原研哉《白》 / 极简日式生活与建筑器物网站

## 1. Visual Mood
安静、克制、有温度的空气感。「间（Ma）」不是空白缺失，而是让物体与文字获得呼吸空间的容器。色彩取自生宣、原木、亚麻与素瓷，情绪平和，没有一丝催促用户点击的焦虑感。

## 2. Color Tokens
```css
:root {
  --bg: #F7F5F0;        /* 和纸/米白底色，带极微暖意 */
  --surface: #FDFCF9;   /* 素瓷表面，比背景亮半度 */
  --ink: #2A2825;       /* 炭墨色，比纯黑更柔和自然 */
  --muted: #7C776F;     /* 干苔/灰褐辅助文字 */
  --border: #E5E0D8;    /* 极浅亚麻分隔线 */
  --accent: #7F0019;    /* MUJI 标志性深臙脂红，极克制点缀 */
}
```

## 3. Typography Hierarchy
- **Display / H1**: `"Noto Serif JP", "Songti SC", Georgia, serif` — `clamp(1.75rem, 3.2vw, 2.75rem)`, `font-weight: 400`, `letter-spacing: 0.04em`, `line-height: 1.35`
- **Section / H2**: `1.125rem`, `font-weight: 500`, `letter-spacing: 0.03em`
- **Body**: `"Hiragino Sans", "Noto Sans SC", system-ui, sans-serif` — `0.95rem`, `line-height: 1.85`, 宽松行距营造慢读节奏
- **Meta / Mono**: `ui-monospace, Menlo, monospace` — `0.72rem`, `letter-spacing: 0.05em`

## 4. Components & States
- **容器**: 几乎隐藏边框，优先依靠大量内外留白与极微弱明度差分区。
- **按钮**: 低存在感的线框或文字链按钮；Hover 时透明度轻降（`opacity: 0.72`）或出现 `1px` 细下划线，动效慢速平滑（`280ms ease`）。
- **图像框**: 固定 `4:3` 或 `3:4` 画幅比例，画面周围留出等宽呼吸白边。

## 5. Grid & Whitespace
- **单轴居中叙事或 2–3 列舒展网格**，最大内容宽度 `1120px`。
- 区块上下间距远大于常规网站（`72px – 120px`），段落间距 `1.6em`。
- 视觉重心保持在页面中上部，四周保留充裕“无内容地带”。

## 6. Borders & Elevation
- **零阴影、零重框**：仅在表格行底或页眉页脚使用 `1px solid #E5E0D8` 细线。
- 圆角保持 `0px` 或极微小的 `2px`，拒绝塑料感的圆润胶囊。

## 7. Strict Anti-Patterns
- 严禁高饱和荧光色、闪动角标、促销倒计时与弹窗打扰。
- 严禁紧密拥挤的卡片堆砌（padding 小于 `20px`）。
- 严禁生硬夸张的弹跳动画或重投影。

## 8. Responsive Rules
- `>= 960px`: 宽裕侧边留白 + 2–3 列等高舒展网格。
- `640px – 959px`: 2 列网格，保持 `24px` 栏间距。
- `< 640px`: 单列阅读流，上下留白略微收紧至 `40–56px` 但保留 `1.8` 行高。

## 9. Ready-to-Use Agent Prompt
```text
Design a Japanese Ma (间) minimalist web layout inspired by MUJI and Kenya Hara:
- Palette: washi paper bg #F7F5F0, warm porcelain surface #FDFCF9, soft charcoal ink #2A2825, muted taupe #7C776F, linen hairline #E5E0D8, restrained crimson accent #7F0019.
- Typography: Refined serif headings (Noto Serif JP / Georgia, weight 400, tracking +0.04em) paired with clean humanist sans body at generous 1.85 line-height.
- Layout: High negative space (45%+), slow reading rhythm, 72–120px vertical section breaks, zero drop shadows, 0–2px corners.
- Interaction: Subtle opacity shift (0.72) or hairline underline reveals over 280ms ease. Strictly no flashy banners, loud badges, or cluttered cards.
```
