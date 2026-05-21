# Antigravity 技能 & 扩展管理器 (Antigravity Skills & Extensions Manager)

`agy-skills-manager` 是一个基于 **Next.js** 开发的、用于可视化管理、导入、配置和启用/禁用 AI Agent 技能（Skills）与项目扩展（Extensions）的 Web Dashboard 系统。

本项目已预置完善的暗黑极客风 UI 设计，采用原生 CSS 实现极具现代感的毛玻璃（Glassmorphism）、微动画和渐变效果，帮助开发者以直观的界面轻松管理其 AI Agent 的技能与扩展生态。

---

## 目录
- [核心特性](#核心特性)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [快速开始](#快速开始)
- [使用指南](#使用指南)
- [配置说明](#配置说明)
- [贡献指南](#贡献指南)
- [开源协议](#开源协议)

---

## 核心特性

1. **可视化仪表盘 (Visual Dashboard)**
   - 聚合展示全局仓库中的所有技能与项目扩展包，支持按名称、描述、标签进行快速模糊搜索。
   - 支持按分类（如 `通用`、`编程`、`未分类` 等）在侧边栏进行快速过滤。

2. **项目一键绑定与部署**
   - 顶部提供目标项目绝对路径绑定输入框，并自动记录最近访问的 10 个项目历史。
   - 在卡片上一键切换“启用/禁用”状态。启用技能时，系统会自动将技能的代码、`SKILL.md` 描述文件一键同步到目标项目的 `.agents/skills/` 目录下。

3. **MCP 配置文件智能合并**
   - 如果启用的技能中声明了 MCP (Model Context Protocol) 服务的配置，管理器在启用时会自动将其追加并合并到目标项目的 `.agents/mcp_config.json` 文件中。
   - 禁用技能时，会自动从该配置文件中安全地移除对应服务的配置项。

4. **技能库扩展与管理**
   - **新建自定义技能**：在 Web 界面上快速创建包含 Front Matter 元数据和 Markdown 指令的新技能。
   - **导入本地文件夹**：一键引入您本地已有的技能文件夹至全局仓库中。
   - **从 Git 仓库克隆**：支持输入 Git 远程仓库链接，一键拉取最新的技能/扩展并归档至全局仓库。

5. **在线 Markdown 编辑器**
   - 点击任何技能卡片即可在右侧弹出抽屉式的详情面板，支持在浏览器中直接修改技能的元数据（描述、分类、标签）及详细 Prompt 指令。
   - 修改保存后，直接同步更新对应的本地源文件。

6. **扩展包 (Extensions) 机制**
   - 支持“项目扩展包”概念。一个扩展包可在 `skills/` 子目录下携带多个子技能，并可通过 `gemini-extension.json` 声明包元数据，方便整体打包和一键部署。

---

## 技术栈

- **前端与 API 路由**：[Next.js 15.2 (App Router)](https://nextjs.org/) + [React 19](https://react.dev/)
- **样式系统**：Vanilla CSS（纯原生 CSS，零三方 UI 组件库依赖，性能极佳，响应式布局）
- **YAML 解析**：`js-yaml` (用于解析 `SKILL.md` 的 Front Matter 头部数据)
- **版本控制**：原生集成 Git 命令行，用于拉取远程仓库

---

## 项目结构

```text
├── .agents/                    # 本项目自带的 Agent 技能与工具
│   └── skills/
│       └── readme-generator/   # 本身包含的 README 自动生成技能
├── src/
│   ├── app/
│   │   ├── api/                # 后端 API 路由
│   │   │   ├── config/         # 获取/设置全局及目标项目路径
│   │   │   ├── import/         # 支持从本地/Git克隆技能
│   │   │   ├── project/        # 启用、禁用技能与 MCP 自动合并
│   │   │   └── skills/         # 技能库增删改查
│   │   ├── globals.css         # 全局暗黑现代样式定义（包含配色方案与流光效果）
│   │   ├── layout.js           # 页面框架
│   │   └── page.js             # 主 Dashboard 交互逻辑与抽屉面板
│   └── lib/
│       └── api-helper.js       # 系统读写底层（Yaml解析、路径映射、Config更新等）
├── package.json                # 项目依赖
└── .gitignore                  # Git 忽略文件（预置 Next.js/Node 标准规则）
```

---

## 快速开始

### 1. 克隆与安装依赖

在本地终端运行以下命令克隆本项目并安装依赖：

```bash
# 进入项目目录
cd agy-skills-manager

# 安装依赖项
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

运行后，在浏览器中打开 [http://localhost:3000](http://localhost:3000) 即可使用。

### 3. 项目打包与部署

如果您想构建生产环境版本：

```bash
npm run build
npm start
```

---

## 使用指南

### 第一步：设置全局技能仓库
1. 点击右上角的 **“全局设置”** 按钮。
2. 填写您想要统一存放所有全局 Agent 技能的目录路径（默认会在用户家目录的 `~/.my-agents` 自动创建）。
3. 保存后，系统将自动读取该路径下的所有技能。

### 第二步：绑定需要使用 Agent 的项目
1. 在顶部项目路径输入框中，粘贴您正在开发的、需要使用 Agent 的项目的**绝对路径**（例如 `/Users/username/Desktop/my-project`）。
2. 按回车键或点击右侧的确认按钮绑定。
3. 系统会在下拉菜单中保存最近访问的项目列表，方便后续切换。

### 第三步：启用和部署技能
1. 在 Dashboard 页面浏览所有的技能或扩展。
2. 找到您需要的技能（例如 `readme-generator`），点击卡片右下角的 **“已禁用”** 开关。
3. 开关变为 **“已启用”**，此时：
   - 技能文件已被自动复制并部署到您目标项目的 `.agents/skills/<skill-name>` 目录。
   - 技能中若包含 MCP 配置，会自动合并入目标项目的 `.agents/mcp_config.json` 中。
4. 您的 AI 助手（如 Cline / Antigravity）即可在目标项目内即时感知和调用该技能！

### 第四步：管理和新建技能
- **新建**：点击“新建自定义技能”按钮，填写名称、分类、标签与描述，即可生成包含规范 Front Matter 头部的 `SKILL.md` 模板。
- **编辑**：点击任意技能卡片的标题或“查看详情”，在右侧抽屉中选择“指令”或“MCP”选项卡，点击“编辑”按钮即可进行在线修改。

---

## 配置说明

管理器的运行配置会存放在您本地的用户目录下：
- **配置文件路径**：`~/.my-agents/manager_config.json`
- **默认全局技能库**：`~/.my-agents/skills/`
- **默认全局扩展包**：`~/.my-agents/extensions/`

---

## 贡献指南

1. **Fork** 本项目
2. 创建您的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交您的修改 (`git commit -m 'feat: add some amazing feature'`)
4. 推送到您的分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 **Pull Request**

---

## 开源协议

本项目基于 [MIT](LICENSE) 协议开源。

