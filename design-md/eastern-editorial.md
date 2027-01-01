# DESIGN.md — Eastern Editorial (东方画册 / 宋韵留白)

> 标杆参照：云门舞集 Cloud Gate / 纹藏 / 中国传统色彩 / 故宫名画记 / 书格

## 1. Visual Mood
沉静、雅致、气韵贯通。融合中国传统水墨留白（计白当黑）与当代杂志编辑排版：以极少量的墨色与一抹印章朱砂定调，把大面积素白或宣纸底留给呼吸、想象与主体视觉。

## 2. Color Tokens
```css
:root {
  --bg: #F5F2EB;        /* 古宣纸米灰底色 */
  --surface: #FBF9F5;   /* 素笺卡片表面 */
  --ink: #1C1B18;       /* 徽墨深炭黑 */
  --muted: #6E6A61;     /* 松烟灰次要文字 */
  --border: #DDD7CB;    /* 绢本浅褐细框 */
  --accent: #B33A2E;    /* 印泥朱砂红，全页克制点睛 */
}
```

## 3. Typography Hierarchy
- **Display / H1**: `"Noto Serif SC", "Songti SC", "STSong", Georgia, serif` — `clamp(2rem, 4vw, 3rem)`, `font-weight: 600`, `letter-spacing: 0.06em`, `line-height: 1.25`
- **Section / H2**: 衬线体 `1.3rem`, `font-weight: 500`, `letter-spacing: 0.04em`
- **Body**: `"PingFang SC", "Noto Sans SC", system-ui, sans-serif` — `0.95rem`, `line-height: 1.8`, 字距微松 `0.01em`
- **Annotation / Mono**: `ui-monospace, Menlo, monospace` — `0.72rem`, 可辅以极少量竖排或括号标注（如 `〔宋·白描〕`）

## 4. Components & States
- **印章式徽标**: 小型朱砂方印或细框标签（`border: 1px solid #B33A2E; color: #B33A2E; border-radius: 1px`），严格控制每屏不超过 1–2 处。
- **画册卡片**: 上图下字或色标+标题结构，边线极细，无浮夸投影。
- **按钮**: 墨色实底按钮搭配宣纸白字，或细边框素色按钮。

## 5. Grid & Whitespace
- **不对称杂志网格**：允许标题区与内容区形成 1:2 或 1:3 的呼吸比例，模拟古画题跋与留白构图。
- 垂直间距宽裕（`48px – 96px`），避免大段无呼吸密排文字。

## 6. Borders & Elevation
- **纸本扁平感**：以宣纸底色与素笺表面微弱色差 + `1px solid #DDD7CB` 模拟装裱边线。
- 禁止塑料感强投影与高光立体边框。

## 7. Strict Anti-Patterns
- 严禁刻板「中国风」堆砌（大面积金龙、祥云水印、廉价古铜渐变、荧光大红背景）。
- 严禁过度使用毛笔行草做正文（可读性优先，正文保持端庄宋体或无衬线）。
- 严禁高饱和度撞色。

## 8. Responsive Rules
- `>= 1024px`: 舒展的画册式 3 列或非对称 2 栏排布。
- `640px – 1023px`: 2 列网格，保留充足页边白。
- `< 640px`: 单列卷轴流，标题保持横向端庄排布，正文行高 `1.75`。

## 9. Ready-to-Use Agent Prompt
```text
Design an Eastern Editorial (东方画册) minimalist interface inspired by Cloud Gate and Song-dynasty negative space:
- Palette: aged xuan paper bg #F5F2EB, warm silk surface #FBF9F5, ink-stick black #1C1B18, pine-soot muted gray #6E6A61, border #DDD7CB, restrained cinnabar seal accent #B33A2E.
- Typography: Graceful serif headings (Noto Serif SC / Songti SC / Georgia, tracking +0.06em) paired with calm readable sans body at 1.8 line-height and small monospace metadata.
- Layout: Asymmetric editorial grid, generous negative space, crisp 1px mount-line borders, zero drop shadows, 0–2px corners.
- Restraint: Use cinnabar red strictly like a tiny artist seal (1–2 touches per viewport). No tacky golden gradients, heavy dragon textures, or cluttered ornaments.
```
