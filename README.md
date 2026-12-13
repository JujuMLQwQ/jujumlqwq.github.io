# 软糖星球 · Juju 的个人站

一个零依赖的静态博客 / 作品站：手写生成器 + 一份 CSS + 六个原生脚本。没有框架、没有 npm 依赖、没有运行时请求，`node build.mjs` 之后就是可以直接丢到任意静态托管的文件。

> 二次元可爱风 · 粉彩贴纸 · 深浅双主题 · 中文 / English / 日本語 / Русский / Deutsch · 121 个页面 · 本地可视化后台

[![Stars](https://img.shields.io/github/stars/JujuMLQwQ/jujumlqwq.github.io?color=F5A524&label=stars)](https://github.com/JujuMLQwQ/jujumlqwq.github.io/stargazers)
[![Forks](https://img.shields.io/github/forks/JujuMLQwQ/jujumlqwq.github.io?color=8B5CF6&label=forks)](https://github.com/JujuMLQwQ/jujumlqwq.github.io/network/members)
[![Pages](https://img.shields.io/github/actions/workflow/status/JujuMLQwQ/jujumlqwq.github.io/pages.yml?branch=main&label=pages)](https://github.com/JujuMLQwQ/jujumlqwq.github.io/actions/workflows/pages.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fjujumlqwq.github.io&label=website)](https://jujumlqwq.github.io)
[![Release](https://img.shields.io/github/v/release/JujuMLQwQ/jujumlqwq.github.io?color=7C5CFF&label=release)](https://github.com/JujuMLQwQ/jujumlqwq.github.io/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-2F81F7)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-zero-63CDAE)](site/package.json)
[![Platform](https://img.shields.io/badge/platform-static%20site-FF8FB1)](https://pages.github.com/)

[![软糖星球 · Juju 的个人站](docs/card.svg)](https://jujumlqwq.github.io)

在线地址：[jujumlqwq.github.io](https://jujumlqwq.github.io)

![封面](docs/shot-gate.png)

## 一眼看懂

| 维度 | 实现 |
| --- | --- |
| 技术 | Node `.mjs` 构建期拼 HTML；零依赖、零运行时请求 |
| 视觉 | CANDY PLANET 设计系统：樱花粉 / 薰衣草 / 薄荷，圆润字体、贴纸拼贴、弹性动效 |
| 品牌 | 专属「软糖星球 J」SVG logo，统一用于顶栏、封面、favicon、OG 图与本地后台 |
| 页面 | 封面 + 主页 + 软件 + 游戏 + 音乐 + 小说 + 笔记 + 画廊 + 关于 + 404 |
| 内容 | 7 个软件、3 篇小说、5 篇笔记，均可后台可视化编辑 |
| 语言 | zh / en / ja / ru / de 五语，`hreflang` 与语言路径自动生成 |
| 交互 | 全站搜索、主题切换、2048 / 贪吃蛇 / 记忆翻牌、WebAudio 合成播放器、画廊灯箱、看板娘 |
| 字体 | 三款可变字体本地自托管 + preload，零外部字体请求，首屏文字不跳变 |
| 后台 | 仅绑定 `127.0.0.1` 的本地控制台，CSRF + scrypt + 路径白名单 + 自动备份 |
| 质量 | 151 个 HTML：坏链 0、失效锚点 0、重复 ID 0、产物无 `undefined` / `NaN` |

## 页面

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 封面 | `/` | 100svh 字标入口，贴纸、云朵轨道、点击进入过渡 |
| 主页 | `/home/` | 肖像卡 + 跑马灯 + 数据条 + 最近写作 / 软件 / 故事 |
| 软件 | `/software/` | 类别侧栏 + 年份筛选 + 编号作品列表，含详情页 |
| 游戏 | `/games/` | 2048、贪吃蛇、记忆翻牌，键盘 / 触屏可玩 |
| 音乐 | `/music/` | WebAudio 现场合成三段循环，canvas 频谱，零音频文件 |
| 小说 | `/novels/` | 书架卡片 + 故事正文 + 目录，含短篇三则 |
| 笔记 | `/notes/` | 年份时间线、标签、阅读时长、上一篇 / 下一篇 |
| 画廊 | `/gallery/` | CSS columns 瀑布流 + 灯箱，支持 `←` / `→` / `Esc` |
| 关于 | `/about/` | 社交链接、技能条、五语自我介绍 |

![主页](docs/shot-home.png)
![软件](docs/shot-software.png)

## 交互亮点

- **真·零依赖**：生成器只使用 Node 内置 `fs` / `path`，前台没有 React / Vue / jQuery，也没有 CDN 脚本。
- **五语不是摆设**：导航、页头、卡片、看板娘台词均有对应词条；缺失词条回落到中文兜底，不会出现空白。
- **搜索覆盖全站**：每页内嵌同一份索引，在任意页面按 `Ctrl/⌘ + K` 或 `/` 都能搜到软件、小说和笔记。
- **字体不跳变**：Baloo 2 / Nunito / JetBrains Mono 以 woff2 随站托管并预加载，`font-display:optional` 保证首屏文字不会在中途因字体到位而突然缩放；同时不再请求 Google Fonts。
- **后退不白屏**：点击站内链接的淡出状态会在 `pagehide` 与 bfcache 恢复时清理，浏览器返回按钮不会把透明页面带回来。
- **动画可降级**：`prefers-reduced-motion` 与 `?static` 下关闭循环动画、粒子与自定义光标，静态内容始终可见。
- **首屏不闪跳**：首屏元素直接保持可见，只有进入视口后的下方内容才播放入场动画。
- **看板娘**：跟随鼠标、单击说话、拖拽换位、双击换姿势、冒心心、闲置打盹，状态记在 `localStorage`。
- **后台不联网**：只监听 `127.0.0.1`，密码以 scrypt 哈希保存，写操作需要 CSRF token，保存前自动备份。

![游戏](docs/shot-games.png)
![小说书架](docs/shot-novels.png)

## 本地运行

需要 Node 18+（开发环境为 Node 22）。不需要 `npm install`。

```bash
cd site
node build.mjs          # 构建 121 页到 site/dist/
node serve.mjs          # 前台预览 http://127.0.0.1:4321/
```

后台可视化编辑：

```bash
cd site
ADMIN_PASSWORD='你自己设一个' node admin/server.mjs
# 控制台 http://127.0.0.1:4399/
# 预览   http://127.0.0.1:4321/（后台内建）
```

首次启动会把密码哈希写入 `site/admin/.auth.json`；忘记密码时删除该文件并重启即可重置。后台提供作品、笔记、小说、关于、站点设置的编辑，以及构建触发、备份与恢复。

> 构建会清理 `site/dist/`。若预览服务正占用该目录，Windows 下可能报 `EPERM`，先停服务再构建。

## 自检

```bash
cd site
node --check lib/ui.mjs && node --check lib/pages.mjs
node --check src/assets/js/site.js && node --check src/assets/js/mascot.js
node build.mjs
node tools/audit.mjs
node tools/check-structure.mjs
```

最近一次自检结果：构建 121 页 / 5 语言 / 7 软件 / 3 小说 / 5 笔记；扫描 151 个 HTML，坏链 0、失效锚点 0、重复 ID 0；所有导航与后台端点返回预期状态码。

## 目录

```text
.
├── site/
│   ├── build.mjs                入口：路由表、sitemap、资源复制
│   ├── lib/
│   │   ├── content.mjs         内容加载：works / notes / novels / about / i18n
│   │   ├── ui.mjs              head / 顶栏 / 页脚 / 贴纸 / 搜索数据 / 页面骨架
│   │   └── pages.mjs           封面、主页、各栏目、文章与 404 的 markup
│   ├── content/                站点配置与五语 Markdown 内容
│   ├── src/assets/             site.css、六个原生脚本与本地字体
│   ├── admin/                  本地控制台（server.mjs + public/）
│   ├── tools/                  死链与结构审计
│   └── dist/                   构建产物（生成，不入库）
├── docs/                       README 截图、卡片 SVG 与截图脚本
└── .github/workflows/pages.yml GitHub Pages 自动构建部署
```

## 部署

`main` 分支推送后，GitHub Actions 会在 `site/` 执行 `node build.mjs`，并将 `site/dist/` 发布到 GitHub Pages。无需配置任何密钥或第三方服务。

![画廊](docs/shot-gallery.png)

## 支持一下

如果这个项目帮你省下了折腾的时间，欢迎扫码赞赏。金额随意，心意最重要；项目会继续免费开源。

![赞赏二维码](docs/reward.png)

## 开源协议

MIT License，详见 [LICENSE](LICENSE)。可以自由使用、修改、分发，也可用于商业项目，只需保留版权声明与许可证原文。

**设计与实现**：JujuMLQwQ · WorkBuddy

项目主页：[GitHub](https://github.com/JujuMLQwQ) · [jujuawa@qq.com](mailto:jujuawa@qq.com) · [B 站](https://space.bilibili.com/1756877573)

## 星标趋势

[![Star History Chart](https://api.star-history.com/svg?repos=JujuMLQwQ/jujumlqwq.github.io&type=Date&theme=dark)](https://star-history.com/#JujuMLQwQ/jujumlqwq.github.io&Date)

图由 [star-history.com](https://star-history.com) 按天绘制；图加载慢时，点图打开交互版。

