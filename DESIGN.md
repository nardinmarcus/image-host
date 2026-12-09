# Namoo Pix · 设计系统（Soft Studio 2.0）

> 选定方向：C · 柔光工坊。本文件是前台、登录页与后台的唯一设计事实源。
> 改风格 = 先改本文件。2026-07-10 确立；2026-12-08 升级 2.0，覆盖登录页分屏与后台统一。

## 1. 视觉主题与氛围

温暖友好的图床工具。极浅冷调背景配薄荷绿强调色，大圆角卡片，柔和彩色阴影。
气质介于 Figma（工具精确感）和 Airtable（消费产品亲和力）之间。
不是冷冰冰的科技工具，是一个让人想用的个人图床。

## 2. 色板与角色

| 角色 | Token | 值 | 用途 |
|------|-------|-----|------|
| 背景 | bg-base | `#f8fafc` (slate-50) | 页面底色 |
| 卡面 | bg-surface | `#ffffff` | 卡片、弹层、输入框 |
| 主文字 | text-primary | `#0f172a` (slate-900) | 标题、正文 |
| 次文字 | text-secondary | `#64748b` (slate-500) | 说明、meta |
| 弱文字 | text-muted | `#94a3b8` (slate-400) | 占位、极次要 |
| 品牌色 | accent | `#0d9488` (teal-600) | 主按钮、强调、链接 |
| 品牌悬停 | accent-hover | `#0f766e` (teal-700) | hover 态 |
| 品牌浅底 | accent-light | `#f0fdfa` (teal-50) | 轻量背景、active tab |
| 品牌环 | accent-ring | `#5eead4` (teal-300) | focus ring |
| 边框 | border | `#e2e8f0` (slate-200) | 默认边框 |
| 危险 | danger | `#ef4444` (red-500) | 仅清除/删除 |
| 成功 | 用品牌色 | teal-600 | 上传成功 toast |

**中性色**：前台与后台统一使用 slate 灰阶（后台已从 stone / Notion 暖灰迁移）。

**色彩铁律**：品牌色 teal-600 是全站唯一强调色；数据可视化（类型/来源分布、指标图标底色）可使用 cyan/sky/violet/amber 作为分类色。禁止 blue-500 / green-500 作为 UI 主色。
危险色 red-500 仅出现在「清除」「删除」操作，且用次要样式（描边或浅底），不做大红按钮。

## 3. 排版规则

**字体**：Plus Jakarta Sans（拉丁/数字）+ 系统栈（中文）
```css
font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
  "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
```

| 角色 | 字号 | 字重 | letter-spacing |
|------|------|------|----------------|
| 品牌名 | 22px | 800 | -0.02em |
| 页面标题 | 28-32px | 800 | -0.03em |
| 区块标题 | 18px | 700 | -0.01em |
| 正文 | 15px | 500 | normal |
| 说明/meta | 13px | 500 | normal |
| 数字 | 继承 | 继承 | tabular-nums |

**中文规则**：正文 ≥ 14px，行高 1.6，字重只用 400/500/600/700/800，中西文之间加空格。

## 4. 组件样式

### 按钮
- **主按钮**：`bg-teal-600 text-white rounded-xl px-6 py-3 font-semibold shadow-[0_4px_14px_rgb(13_148_136/0.25)]`
  hover: `bg-teal-700`；active: `scale(0.97)`
- **次按钮**：`bg-white text-slate-700 rounded-xl px-6 py-3 font-semibold border border-slate-200 shadow-sm`
- **危险按钮**：`bg-white text-red-500 rounded-xl border border-red-200`（不做大红实心）
- **图标按钮**：`rounded-xl w-9 h-9`，白底 + slate 边框，hover teal 浅底

### 卡片
- 圆角：`rounded-2xl`（16px）到 `rounded-3xl`（24px）
- 阴影：`shadow-[0_2px_12px_rgb(15_23_42/0.06)]`（浅）到 `shadow-[0_4px_24px_rgb(15_23_42/0.08)]`（深）
- 边框：`border border-slate-200/60`（半透明，更柔和）

### 输入 / Select
- `rounded-xl border border-slate-200 bg-white px-4 py-2.5`
- focus: `border-teal-500 ring-2 ring-teal-200`

### Tabs
- Pill 式：active = `bg-teal-50 text-teal-700 rounded-lg`；inactive = `text-slate-500 hover:text-slate-700`

### 拖拽区
- `rounded-3xl border-2 border-dashed border-slate-300 bg-white`
- 空态居中提示，hover 时 `border-teal-400 bg-teal-50/30`

## 5. 布局原则

- 品牌标：`BrandMark` 组件（teal 渐变圆角方块 + 风景图形），全站替代旧的「N」字块
- 首页：`max-w-5xl` 居中；居中 Hero（胶囊标签 + 大标题渐变尾词）→ 浮起上传卡（`rounded-[28px]` + `--shadow-float` + 顶部 teal 光晕）
  - 上传卡内顺序：存储分段控件（Telegram / 可删除托管 + 删除边界说明）→ 拖拽区 → 底部操作条（添加 / 清空 / 开始上传）
  - 队列为缩略图网格（2/3/4 列），末尾「继续添加」虚线卡；结果区为统一格式切换 + 每行可点击复制的代码条
- 登录页：`lg` 以上分屏——左侧深 teal 品牌面板（极光光斑 + 点阵 + 「照片 → 链接」插画），右侧 380px 表单；移动端仅表单
  - 错误内联显示（`role="alert"`），不用 toast；支持显示/隐藏密码与提交 loading 态
- 后台：白色 240px 侧栏（图标导航，active = teal-50 底 + 左侧 teal 指示条）+ 毛玻璃顶栏（面包屑 + 搜索）；移动端导航下沉为第二行横向 pill
  - 列表页：标题区右侧放排序与视图切换；筛选卡按「来源 / 类型 / 状态 / 数据」分行；分页为底部悬浮胶囊
- 顶栏不固定、融入内容流（P-15），sticky on scroll
- 内容垂直方向有呼吸感，主区域 `py-8` 到 `py-12`
- 移动端：单列、按钮全宽、拖拽区全高

## 6. 深度层级（阴影栈）

```css
--shadow-sm: 0 1px 2px rgb(15 23 42 / 0.05);
--shadow-md: 0 4px 16px rgb(15 23 42 / 0.08);
--shadow-card: 0 1px 2px rgb(15 23 42 / 0.04), 0 4px 18px -6px rgb(15 23 42 / 0.08);
--shadow-float: 0 1px 2px rgb(15 23 42 / 0.04), 0 18px 48px -16px rgb(15 23 42 / 0.18);
--shadow-brand: 0 6px 18px -6px rgb(13 148 136 / 0.55);  /* 品牌色染色 */
```

组件内直接用 `shadow-[var(--shadow-card)]` 引用，不再手写阴影值。

阴影用**染色**写法（底色调色调），不用纯灰单层。

## 7. Do's / Don'ts

**Do**：teal 是唯一强调色；大圆角（≥12px）；染色阴影；充足留白；
focus 用 teal 环；按钮有 `scale(0.97)` 按压反馈。

**Don't**：blue-500/green-500 做 UI 主色；锐角直角；大红实心按钮；
固定头尾栏吃屏幕；多种圆角混用；`transition: all`。

## 8. 响应式

- `≥ 1024px`：首页 `max-w-5xl` 单列浮卡，队列 4 列；登录页分屏；后台显示侧栏
- `640px-1023px`：队列 3 列；登录页仅表单；后台侧栏隐藏、导航下沉
- `< 640px`：全宽单列，按钮全宽堆叠，拖拽区 min-height 200px

## 9. Motion 哲学

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
```
- 按压反馈 100ms scale(0.97)
- hover 颜色/阴影 150ms
- 弹窗 200ms ease-out，scale(0.95→1)
- 退出比进入快
- `prefers-reduced-motion` 兜底
- hover 动效包 `@media (hover: hover) and (pointer: fine)`

## DNA 注入来源

- **Figma**：pill/大圆角按钮几何（rounded-xl 以上）；dashed-border dropzone 呼应选择手柄
- **Airtable/Stripe**：多层染色阴影栈（`0 1px 3px` + `0 4px 16px`），底色调色调
- **Plus Jakarta Sans**：weight 800 做品牌/标题（粗壮但圆润，不攻击性）

## 工艺密度清单（≥5 项）

1. ✅ 氛围层：body 微妙冷调渐变底（< 3%）
2. ✅ `::selection` 定制：teal-tinted 选中色
3. ✅ 品牌 focus 环：teal-200 ring
4. ✅ 多层染色阴影：teal-tinted shadow on primary button
5. ✅ 自定义滚动条：细窄 + teal-tinted thumb
6. ✅ 按压反馈：scale(0.97) on interactive elements
