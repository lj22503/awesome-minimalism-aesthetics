# 7 维度个人 IP Schema（提取自 `ip-studio`）

来源：`lj22503/ip-studio` → `src/lib/content-schema.ts`。包含 `name`、`contact`、`narrative` 及 7 大核心维度：`soul`、`framework`、`skills`、`work`、`timeline`、`resources`、`form`。

## 顶层结构（`ContentSchema`）

```ts
export interface ContentSchema {
  name?: string;                // 姓名
  contact?: Contact;            // 联系方式
  narrative: NarrativeMaterial; // 叙事素材
  soul: SoulDimension;          // 灵魂：价值观、使命、身份认同
  framework: FrameworkDimension;// 框架：思维模型、方法论、原则
  skills: SkillsDimension;      // 技能：技术/软技能/领域知识/工具/认证
  work: WorkDimension;          // 作品：经历、成就、代表作、文章、知识体系
  timeline: TimelineDimension;  // 时间线：里程碑、教育背景、职业路径
  resources: ResourcesDimension;// 资源：人脉、资产、平台/社群
  form: FormDimension;          // 形式：表达风格、品牌定位、评价等
}
```

## 基础信息与叙事素材

```ts
export interface Contact {
  email?: string;
  phone?: string;
  website?: string;
  linkedin?: string;
  github?: string;
  location?: string;
}

export interface NarrativeMaterial {
  identity: string;     // 身份认同：我是谁
  whatDid: string;      // 我做过什么（经历/成就/失败）
  whatValue: string;    // 我看重什么（价值观/信念）
  whatSuffered: string; // 我遭遇了什么（关键困境/低谷）
  whatLearned: string;  // 我学到了什么（核心认知/可交付价值）
  personaType?: string; // MBTI 叙事人格（可选）
}
```

## 7 大维度定义

### 1. `soul`（灵魂）
```ts
export interface SoulDimension {
  coreValues: string[];      // 核心价值观列表
  mission: string;           // 使命宣言
  beliefs: string[];         // 信念体系
  identityStatement: string; // 身份认同宣言（一句话）
  personality: string;       // 性格特点描述
}
```

### 2. `framework`（框架）
```ts
export interface FrameworkDimension {
  thinkingModel: string; // 思维模型
  methodology: string;   // 方法论
  principles: string[];  // 原则列表
}
```

### 3. `skills`（技能）
```ts
export interface SkillsDimension {
  technical: string[];        // 技术技能
  soft: string[];             // 软技能
  domainKnowledge: string[];  // 领域知识
  tools: string[];            // 工具熟练度
  certifications: string[];   // 证书/认证
  professionalLevel: string;  // 专业水平描述
}
```

### 4. `work`（作品）
```ts
export interface WorkDimension {
  experiences: WorkExperience[];
  achievements: string[];     // 成就列表
  notableProjects: Project[]; // 代表作（支持外链）
  contentBodies: string[];    // 内容作品/文章
  knowledgeSystems: string[]; // 知识体系
}

export interface WorkExperience {
  company: string;
  role: string;
  duration: string;
  highlights: string[];
}

export interface Project {
  title: string;
  description?: string;
  thumbnail?: string;
  tags?: string[];
  externalUrl?: string;
}
```

### 5. `timeline`（时间线）
```ts
export interface TimelineDimension {
  milestones: Milestone[];
  education: Education[];    // 教育背景（无 major 字段）
  careerPath: CareerStage[]; // 职业路径
}

export interface Milestone {
  year: string;
  title: string;
  description: string;
}

export interface Education {
  school: string;
  degree: string;
  period: string;
  description?: string;
}

export interface CareerStage {
  company: string;
  role: string;
  period: string;
  description?: string;
}
```

### 6. `resources`（资源）
```ts
export interface ResourcesDimension {
  network: string[];   // 人脉网络
  assets: string[];    // 资源资产
  platforms: string[]; // 平台/社群
}
```

### 7. `form`（形式）
```ts
export interface FormDimension {
  expressionStyle: string;       // 表达风格
  communicationStyle: string;    // 沟通风格
  visualPreferences: string[];   // 视觉偏好
  personalBrand: string;         // 个人品牌定位
  appearanceStyle: string;       // 外在形象描述
  socialMediaPresence: string[]; // 社交媒体呈现
  testimonials: string[];        // 他人评价
}
```
