# Awesome Minimalism Aesthetics

<!-- WORKS_COUNT_BADGE -->![Works](https://img.shields.io/badge/works-95-111111?style=flat-square)<!-- /WORKS_COUNT_BADGE -->
![Schema](https://img.shields.io/badge/schema-Draft%202020--12-111111?style=flat-square)
![License](https://img.shields.io/badge/license-CC0--1.0-111111?style=flat-square)

> **全球极简主义美学资源与逆向拆解集市** | Global Minimalism Resource & Reverse-Engineering Bazaar  
> 极简不是简单，是「删到只剩精髓」。本仓库采用 **数据驱动（`data/works.json`）+ 逆向规范（`design-md/`）+ 零构建静态展馆（`site/`）** 架构，收录全球与中国传统极简标杆，一键复制配色 CSS Token、字体层级与 Agent Prompt。

---

## ✨ 架构亮点 / Architecture

| 路径 | 职责 / Role |
| --- | --- |
| `data/works.json` | 结构化核心数据源（**95** 条：50 个 Layer 1 实站范例 + 27 个 Layer 2 审美信源 + 18 个规范与工具，已抓取 **54** 张实站截图，支持面向 `ip-studio` 的 `sceneGroup` 与 `slots` 蓝图） 
| `schema/works.schema.json` | JSON Schema (Draft 2020-12) 严格字段契约（色板 Hex / 字体 / 减法动作 / Prompt） |
| `design-md/` | 4 份旗舰级 9 节 `DESIGN.md` 逆向拆解模板（`swiss-grid` / `japanese-ma` / `dead-simple-web` / `eastern-editorial`） |
| `site/` | 博物馆级高对比静态画廊（`#F4F4F2` 纸底 + `#FFFFFF` 纯白卡片 + `#111111` 墨色），零构建零外部依赖 |
| `scripts/build_site.py` | 纯 Python 3 标准库脚本：校验 JSON Schema 规则并将数据与 `DESIGN.md` 同步打包至 `site/data.js` |
| `.github/ISSUE_TEMPLATE/submit-work.yml` | 手机/桌面 10 秒提交新极简作品的 Issue 表单 |

---

## 🧭 旗舰逆向规范 / Flagship `DESIGN.md` Guides

参照 [`VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md) 的纯文本设计规范范式，每个文件包含完整的 9 大章节（Visual Mood / Color Tokens / Typography / Components / Grid & Whitespace / Borders & Elevation / Anti-Patterns / Responsive / Agent Prompt）：

- [`design-md/swiss-grid.md`](design-md/swiss-grid.md) — 瑞士国际主义网格（Minimal Gallery / Siiimple / Httpster）
- [`design-md/japanese-ma.md`](design-md/japanese-ma.md) — 日式「间」与留白呼吸感（MUJI / 原研哉）
- [`design-md/dead-simple-web.md`](design-md/dead-simple-web.md) — 极致无类 HTML / 零臃肿阅读（Dead Simple Sites / Water.css / new.css）
- [`design-md/eastern-editorial.md`](design-md/eastern-editorial.md) — 东方画册与宋韵留白（云门舞集 / 纹藏 / 中国传统色彩）

---

## 🛠 本地运行与构建 / Local Development

仅需 Python 3 标准库，无需 `npm` 或任何第三方依赖：

```bash
# 1. 校验 data/works.json 并重新生成 site/data.js
python3 scripts/build_site.py

# 2. 仅执行校验（CI 用）
python3 scripts/build_site.py --check-only

# 3. 同步更新 README 顶部数量徽章
python3 scripts/build_site.py --update-badge

# 4. 本地预览展馆站点
python3 -m http.server 8000 -d site
```

打开浏览器访问 `http://localhost:8000` 即可体验：
- 按 **Category × Style School × Region × Tone (`light`/`dark`)** 实时多维筛选
- 按 **`/`** 快速聚焦搜索，右上角一键切换 **Light / Dark**
- 每张卡片提供 **Live Palette Swatch Bar** + **CSS Token** / **Prompt** 一键复制 + **拆解抽屉**（含 **Live Skeleton Previewer** 与完整 `DESIGN.md` 预览）

---

## 🤝 提交新作品 / Contributing

1. **最快方式（推荐）**：直接通过 [「提交新作品」Issue 表单](https://github.com/lj22503/awesome-minimalism-aesthetics/issues/new?template=submit-work.yml) 提交 verified URL、流派、色板与「减法动作」。
2. **PR 方式**：按 `schema/works.schema.json` 格式将条目加入 `data/works.json`，运行 `python3 scripts/build_site.py` 重新生成 `site/data.js` 后发起 PR。

---

## 📚 原始收藏归档（完整保留 / Preserved Legacy Archive）

> 以下为仓库早期版本收集的全部典籍、文章、补充 CSS 框架、组件库与博客主题归档。所有核心可访问网站（纹藏、中国色、云门舞集、故宫名画记、故宫数字文物库、数字多宝阁、数字敦煌、千年调、书格、中国图像志索引典、纪妖、花西子、无印良品中国站、Hexo Qing、FangYuan、赫蹏 Heti、Variant、Hundred Rabbits、Minimal Gallery、Brutalist Websites、Awwwards、Water.css、MVP.css、Sakura.css、new.css、Pico.css 等）已全部无损迁移进 `data/works.json` 展馆。

### 🀄 中国传统极简美学经典书目与文章
| 资源 | 说明 | 适合谁 |
| --- | --- | --- |
| 老子《道德经》 | "少则得，多则惑""无之以为用"——极简哲学的东方原点 | 想追极简思想源头的人 |
| 宗白华《美学散步》 | 把"意境"翻译成现代语言的第一本书 | 设计/美学深度爱好者 |
| 《芥子园画谱》 | 白描/山水技法范本，入门必临 | 想练"极简线"的人 |
| 马远《寒江独钓图》 | 一叶扁舟、余皆虚空——留白教科书 | 研究 Negative Space 的人 |
| 王世襄《明式家具珍赏》 | 线条流畅、零多余装饰的器物极简 | 产品/家具设计向 |
| 原研哉《设计中的设计》《白》 | 把"白"翻译成当代设计语言 | 现代极简实践者 |
| [留白之美：从马远夏圭到现代极简设计](https://www.tcpc.org.cn/21521.html) | 传统到现代极简的"互译"文章 | 想打通古今极简语汇的人 |
| [光明网：中国美学与极简主义](https://epaper.gmw.cn/gmrb/html/2022-05/20/nw.D110000gmrb_20220520_4-16.htm) | 主流媒体视角的中国美学解读 | 理论阅读 |
| [唐墓壁画数字展](https://oe.sxhm.com/tmbh/) | 乾陵唐墓壁画高清数字展 | 传统壁画色彩参考 |
| [古籍知识图谱](https://cnkgraph.com/) | 古籍知识图谱化解析 | 文献研究 |
| [中国非物质文化遗产网](https://www.ihchina.cn/) | 非遗项目官方档案 | 传统工艺考据 |
| [纸鸢 Astro](https://cnb.cool/icc.cool/grdoc-astro-vue) | Astro+Vue 个人主页模板 | 中文开发者 |
| [BLOOM 侘寂美学博客](https://blog.csdn.net/zsh_1314520/article/details/162073447) | 侘寂极简博客首页源码教程 | 明暗双模式博客 |

### 📖 西方设计理念延伸阅读
- [The Beauty of Less](https://www.designyourway.net/blog/minimalist-graphic-design/) — Bauhaus → 瑞士国际主义设计脉络长文
- [David's Digital Garden](https://notes.davidkopp.de/30-knowledge/tools/minimalistic-css-styles-layouts-components-and-frameworks) — 极简 CSS 资源集散地

### 🧱 补充极简 CSS 框架 / 组件库 / 主题
- **CSS 框架**：[Milligram](https://github.com/milligram/milligram) · [Simple.css](https://github.com/kevquirk/simple.css) · [matcha.css](https://github.com/lowlighter/matcha) · [concrete.css](https://github.com/louismerlin/concrete.css) · [magick.css](https://github.com/wintermute-cell/magick.css) · [Min](https://github.com/owenversteeg/min) · [drop-in-minimal-css](https://github.com/dohliam/dropin-minimal-css)
- **灵感与卡片补充**：[Collect UI](https://collectui.com) · [CSS Design Awards](https://www.cssdesignawards.com) · [Muzli](https://muz.li) · [Pageflows](https://pageflows.com) · [CSS-Cards](https://github.com/AdityaNair07/CSS-Cards)
- **无头与极简组件库**：[shadcn/ui](https://ui.shadcn.com) · [Radix UI](https://radix-ui.com) · [Headless UI](https://headlessui.com)
- **博客主题**：[Hugo PaperMod](https://github.com/adityatelange/hugo-PaperMod) · [Hugo Stack](https://github.com/CaiJimmy/hugo-theme-stack) · [Hugo Blowfish](https://github.com/nunocoracao/blowfish) · [Hugo Congo](https://github.com/jpanther/congo) · [Hugo Coder](https://github.com/luizdepra/hugo-coder) · [Minimal Mistakes](https://github.com/mmistakes/minimal-mistakes)
- **壁纸合集**：[aesthetic-wallpapers](https://github.com/d3ext/aesthetic-wallpapers)

---

## 📜 License

CC0-1.0
