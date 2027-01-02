# 个人 IP 实体模板与 7 维度拆解（IP Studio 精选资产）

本目录提取自归档项目 `lj22503/ip-studio`（原 `feat/4-handcrafted-templates` 分支与 `src/lib/content-schema.ts`），去除了 Next.js、PDF 解析与 DeepSeek 管线负担，只保留最干净、最可直接复用的核心资产。

## 文件清单

- `seven-dimensions.md`：7 维度个人 IP 内容结构定义（`soul`、`framework`、`skills`、`work`、`timeline`、`resources`、`form`，含 `name`、`contact`、`narrative`）
- `minimal-note.ts`：**极简纸条**（参考 `paco.me` / `sive.rs`）—— `520px` 超窄单栏微排，仅展示姓名、一句话定位、写作/原则列表与行内联系链接
- `warm-essay.ts`：**暖纸随笔**（参考 `craigmod.com` / `stephango.com`）—— 宣纸底色 `#F5F1E8`、深墨 `#141311`、克制朱砂 `#A62C22`、衬线刊头与随笔流
- `sidebar-archive.ts`：**左栏档案**（参考 `brianlovin.com`）—— 左侧 `270px` 粘性简介栏 + `1px` 竖线 + 右侧滚动作品/经历/写作流
- `swiss-showcase.ts`：**瑞士网格作品集**（参考 `rsms.me` / `normcph.com`）—— `1200px` 暴露式 `1px` 建筑网格，完整呈现 7 维度内容

4 套模板均为独立、零共享布局 CSS 的纯 TypeScript HTML 生成模块，内置 `escapeHtml` / `safeHref`，无 Node-only 依赖。

## 推荐使用流程（零工程包袱）

1. **雕龙叙事（`diaolong-skill`）**：先梳理真实经历、关键困境、核心认知与个人故事角度。
2. **7 维度个人 IP 拆解**：对照 `seven-dimensions.md` 把素材结构化（按所选模板按需填写即可，不必强填全部字段）。
3. **直出独立个人站**：把你的结构化素材与上面任意 1 份模板文件一并交给 AI，直接生成可独立打开、零依赖部署的单文件 `index.html`。
