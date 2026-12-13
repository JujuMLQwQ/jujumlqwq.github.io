# Juju · 个人站 v3（重做版）

一个零依赖的静态站：手写 HTML 生成器 + 一份 CSS + 五个原生脚本。没有框架、没有构建管线、没有外部请求，`node build.mjs` 之后就是一坨可以直接丢到任何静态托管的文件。

- 站点：JujuMLQwQ / 独立开发者 · 界面与交互
- 语言：中文（默认，无前缀）、English `/en/`、日本語 `/ja/`、Русский `/ru/`、Deutsch `/de/`
- 产物：`101` 个页面 + `25` 个旧地址跳转页 = `126` 个 HTML
- 主题：深色为默认，浅色跟随系统或手动切换（`localStorage['juju-theme']`）

```
[build] 101 pages · ZH/EN/JA/RU/DE · software:7 · notes:5 / works:7 -> dist/
```

---

## 一、这一版是怎么重做的

上一版是「在旧模板上盖皮肤」，被否掉之后这一版是**从零重写**：生成器、页面结构、CSS、脚本全部新写，只保留内容（`content/`）和图片素材。

重做的三条原则：

1. **一页一套排版语言**。九个页面不是同一张模板换内容：门面是字标、首页是肖像 + 跑马灯、软件是左侧筛选 + 右侧编号列表、游戏是街机机柜、音乐是播放器 + 波形、画廊是瀑布流、笔记是年份时间线、文章是正文 + 目录、关于是肖像 + 技能条。
2. **单文件设计系统**。所有样式集中在一份 `site.css`（约 70KB，含四层叠加的审美层），变量在文件头，改配色只动两个块。
3. **没有 JS 也能读**。动效都是增强：滚动出现、幽灵大字、跑马灯、波形全部有静态降级；`prefers-reduced-motion` 下全部关掉。

## 二、目录

```
site/
├── build.mjs               入口：路由表、sitemap、旧地址跳转、资源拷贝
├── lib/
│   ├── content.mjs         读 content/：works / notes / about / i18n / site.json
│   ├── ui.mjs              设计系统的 HTML 层：head、顶栏、页脚、搜索层、ICON、THEME_BOOT
│   └── pages.mjs           九个页面的 markup（门面/首页/软件/作品/游戏/音乐/画廊/笔记/文章/关于/404）
├── content/
│   ├── site.json           品牌、姓名、邮箱、链接、签名、起始日期
│   ├── i18n/{zh,en,ja,ru,de}.json   五语词条（nav / home / software / works / notes / about / ui …）
│   ├── works/*.md          作品（frontmatter + 正文）
│   ├── notes/*.md          笔记与随笔（kind: note | misc）
│   └── about.*.md          关于页五语文案（frontmatter 带技能与状态）
├── src/assets/
│   ├── css/site.css        唯一的样式表
│   ├── js/
│   │   ├── site.js         主题、搜索、顶栏、滚动出现、灯箱外的通用交互
│   │   ├── mascot.js       看板娘：跟随、拖拽、点击台词、双击姿态、收起
│   │   ├── music.js        播放器 + canvas 波形（未播放时画静态波）
│   │   ├── games.js        2048 / 贪吃蛇 / 记忆翻牌
│   │   └── gallery.js      灯箱与键盘翻页
│   └── img/                avatar / hero / about / 作品封面 / 画廊 / mascot
├── tools/
│   ├── audit.mjs           死链 + 未定义类名审计
│   ├── check-structure.mjs 每页 lang / title / h1 结构检查
│   └── cut_mascot.py       从三视图立绘抠出看板娘（去白底 + 最大连通块 + 收边）
├── dist/                   构建产物
├── build.legacy.mjs        旧版生成器（已不参与构建，留作对照）
└── README.md
```

旧皮肤时代的 `style.css / pages.css / lang.css / polish.css / mascot.css / extras.css / anime.css / app.js` 仍在 `src/assets/` 里，但**没有任何页面引用**，构建也不会拷贝它们进 `dist`。确认不需要后可以整批删掉。

## 三、路由

| 页面 | 中文 | 其它语言 | 文件 |
| --- | --- | --- | --- |
| 门面 | `/` | `/en/ /ja/ /ru/ /de/` | `pageGate` |
| 首页 | `/home/` | `/en/home/` … | `pageHome` |
| 软件 | `/software/` | … | `pageSoftware` |
| 作品详情 | `/software/<slug>/` | … | `pageWork` |
| 游戏 | `/games/` | … | `pageGames` |
| 音乐 | `/music/` | … | `pageMusic` |
| 画廊 | `/gallery/` | … | `pageGallery` |
| 笔记 | `/notes/` | … | `pageNotes` |
| 文章 | `/notes/<slug>/` | … | `pageNote` |
| 关于 | `/about/` | … | `pageAbout` |
| 404 | `/404.html` | — | `page404` |

旧地址 `/works/ /misc/ /archive/ /tags/ /works/games/` 会各生成一个带 `canonical` + `meta refresh` 的跳转页，书签不会死。

## 四、设计系统

**配色**（`site.css:1-49`）

- 深色：底 `#07070c`→`#0a0a14`，面板 `#12121d`，主文字 `#f4f1ff`，弱化 `#a8a1c4` / `#6f6890`
- 强调：粉 `#ff8fc7`、紫 `#b9a3ff`、青 `#86e0ff`、薄荷 `#a4ffd9`、柠檬 `#ffe38f`
- 渐变 `--grad`：粉 → 紫 → 青，112 度；全站的字标、按钮、年份、进度条都从这一条派生
- 浅色：`#f6f2ff` 底 + `#ffffff` 面板，文字 `#1a132e`，弱化 `#4a4166` / `#6b6288`

**字体**：显示字 `Baloo 2 / Nunito`（系统没有就落到 PingFang / 微软雅黑），正文 `Inter / PingFang SC / HarmonyOS Sans`，等宽 `JetBrains Mono`。没有引外链字体——断网、国内网络、离线打开都不会掉字重。

**圆角**：`12 / 20 / 28 / 40` 四档（`--r-s` … `--r-xl`）。卡片用 `--r-l`，胶囊用 `999px`，画框用 `--r-xl`。

**动效**：`cubic-bezier(.2,.8,.2,1)` 为主，滚动出现 600ms，卡片 hover 200ms，跑马灯 34s 线性循环。所有无限动画都可被 `prefers-reduced-motion` 关掉。

**审美层**（`site.css` 末尾第 21–24 节）

- `main[data-page]::before`：每页一枚幽灵大字（WORK / ARCADE / SOUND / GALLERY / NOTES / ABOUT / JUJU），门面关闭
- `.ribbon`：首页 hero 与数据条之间的跑马灯，hover 暂停
- 卡片顶部 1px 高光、hover 渐变描边（`.work-card::after` mask 合成）
- 时间线年份用 `::before content:attr(data-year)` 做渐变大字，源码里仍是语义化的 `<span>`
- 全站滚动条、选区、`:focus-visible` 都换成粉紫色

## 五、五语与本地化

- 词条在 `content/i18n/*.json`，代码里统一走 `TT(lang, 'key.path', '中文兜底')`；缺词条不会变空白，会落回中文。
- 路径统一走 `U(kind, lang, slug)`：中文无前缀，其它语言加 `/en` 之类；顶栏语言菜单用 `U(active || 'home', l)` 生成当前页的对应语言版本。
- `hreflang` 由 `altList(pathRest)` 生成，先剥掉当前语言前缀再拼目标语言，不会出现 `/en/ru/` 这种错链；另有 `x-default` 指向中文根。
- 门面、首页、软件、作品、笔记、关于的中文硬编码已全部抽成 `ui.*` / `home.gate*` 词条（进入、类别、年份、信息、角色、技术栈、上一项/下一项、篇、年份、笔记、随笔、技能、现在、标签…）。
- 长语言（ru / de）在顶栏会隐藏副标题（`.brand-sub`），避免挤成两行；主标题字阶在 `site.css` 的 `html[lang=...]` 段里单独收过。

## 六、九个页面的排版语言

1. **门面 `/`**：100svh，左侧品牌字标（渐变 + 粉点）、角色/地点、签名、进入按钮、底部「每天在长 · N 天」；右侧轨道圆与星点；看板娘在右下。点击进入按钮 → `html.is-leaving` 淡出 200ms 后跳 `/home/`。
2. **首页 `/home/`**：左栏问候 + 肖像（`avatar.jpg` + 旋转贴纸 + 名字标签）、跑马灯、四格数据（作品/游戏/笔记/画廊）、最新笔记列表、作品卡；右栏「现在」卡、音乐 mini（静态波形）、画廊 mini（三张缩略图）、标签云。
3. **软件 `/software/`**：左栏类别与年份 chips + 一句注脚，右栏编号列表（44px 序号 / 250px 封面 / 正文 / 箭头），hover 整行上浮 + 渐变描边。
4. **作品详情**：面包屑、标题、年份/角色/技术栈三件套、16:9 封面（`max-height: min(52vh, 460px)` 封顶，不会把正文顶出首屏）、正文 + 右侧信息卡、上一项/下一项。
5. **游戏 `/games/`**：机柜框（900px 居中）+ 三个页签 + 状态条；2048 棋盘、贪吃蛇 canvas、记忆翻牌网格（两个画布都限宽 440px）。
6. **音乐 `/music/`**：1080px 收窄，左侧唱片 + 曲目信息，右侧 canvas 波形（暂停时画 64 根静态正弦条），下方控制条与曲目表。
7. **画廊 `/gallery/`**：CSS columns 瀑布流，三种画幅 4/5、1/1、3/4 交替；点击进灯箱，支持 `←/→/Esc`。
8. **笔记 `/notes/`**：年份分组时间线，年份是渐变大字 + 粘性标签，行内是日期、标题、摘要、标签、箭头；顶部是「N 篇 / N 个年份 / 全部」。
9. **文章 / 关于**：760px 正文 + 240px 目录/信息侧栏；关于页是「你好，我是 …」大字 + 圆角肖像 + 技能条 + 分段正文。

移动端统一收到单列：`≤900px` 隐藏看板娘，`≤720px` 首页肖像居中、贴纸收到右上、导航收进 `☰` 面板，门面底部两行元信息改成上下排列（`≤640px`）。

## 七、看板娘

素材是用户给的三视图立绘 `src/assets/img/maid-sheet.webp`（1024×683，FRONT / SIDE / BACK），`tools/cut_mascot.py` 取正面：

1. 裁到正面视图 `(44, 52, 379, 638)`
2. 四角 flood fill 去白底（阈值 48），被围住的白色（围裙、袜子）保留
3. 只保留最大连通块，剔掉侧视图漏进来的碎片
4. `MinFilter(3)` + `GaussianBlur(0.5)` 收白边，缩到高 760
5. 出 `mascot.png`（368KB）与 `mascot.webp`（84KB），页面只用 webp

交互（`src/assets/js/mascot.js`）：

| 操作 | 反应 |
| --- | --- |
| 鼠标移动 | 整只跟随倾斜 ±5°、上下 ±4px（CSS 变量 `--tx / --ty`） |
| 单击 | 原地蹦一下 + 随机台词（五语各 7 句） |
| 拖拽 | `translate` 跟手，松手停在原地，位移 < 8px 视为点击 |
| 双击 | 循环三种姿态 `pose-a/b/c`（倾斜、缩放、翻转） |
| 右上角 × | 收起，记忆在 `localStorage['juju-mascot']`，右下角出现唤回按钮 |
| 首次进入 | 气泡提示 2.8s，只提示一次（`sessionStorage`） |

静态立绘做不了真眨眼：要眨眼得换 Live2D / Spine 或多帧序列。

## 八、主题

`lib/ui.mjs:48` 的 `THEME_BOOT` 在 `<head>` 里同步执行，先定 `data-theme` 再渲染，避免闪白：

```js
var t = localStorage.getItem('juju-theme')
if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
document.documentElement.setAttribute('data-theme', t)
document.documentElement.classList.add('js')
```

`classList.add('js')` 很关键：没有 JS 时不该有「滚动出现」的初始位移，`.reveal` 的隐藏只在 `html.js` 下生效。

浅色主题已逐页验证（门面 / 首页 / 软件 / 文章 / 关于）：白底 + 紫黑文字，弱化色提到 `#6b6288` 保证对比度，星点与光斑透明度下调。

## 九、构建与预览

```bash
cd site
node build.mjs                                   # 101 页 -> dist/
node admin/server.mjs                            # 后台 4399 + 内建预览 4321（见第十二节）
```

**坑**：`build.mjs` 开头会 `fs.rmSync(dist)`，如果此时有 http.server 正把 `dist` 当工作目录，Windows 会抛 `EPERM`。先停服务再构建，或者构建完再起服务。

**质检**：

```bash
node tools/audit.mjs            # html files: 126 | classes used: 216 | undefined in css: 0 | broken internal links: 0
node tools/check-structure.mjs  # checked 126 issues 0
```

`audit.mjs` 会把 `dist` 里所有 CSS 的类名并起来比对 HTML 里用到的类，所以它同时能抓「样式写了但没用」和「用了但没写」；`check-structure.mjs` 检查每页 `<html lang>`、`<title>`、唯一 `h1`。

## 十、改东西从哪下手

| 想改 | 改哪 |
| --- | --- |
| 文案 / 签名 / 邮箱 / 社交链接 | `content/site.json`，五语文案同步改 `content/i18n/*.json` 与 `content/about.*.md` |
| 配色 | `src/assets/css/site.css` 顶部 `:root` 与 `[data-theme="light"]` 两块 |
| 字号 / 行高 | 同文件 `.display`、`.hero-title`、`.page-title`、`html[lang=...]` 段 |
| 首页模块顺序 | `lib/pages.mjs` 的 `pageHome` |
| 新增一页 | `lib/pages.mjs` 写 `pageXxx`，`build.mjs` 里 `write(...)`，顶栏加进 `NAV_ITEMS` |
| 新增一篇笔记 | `content/notes/<slug>.md`，frontmatter 写 `title / date / summary / tags / kind`，构建自动五语路由 |
| 换看板娘 | 换 `src/assets/img/maid-sheet.webp` 后重跑 `python tools/cut_mascot.py` |

## 十一、已知取舍

- **没有框架**：所有页面在构建期拼字符串。换来的是零运行时依赖、秒开、可读的产物；代价是没有组件化，重复结构靠函数收口。
- **没有外链字体**：`Baloo 2` 在多数 Windows 上没有，会落到 `Nunito` 或系统无衬线；想要更贴设计稿可以自行加字体文件到 `src/assets/fonts/` 并在 `site.css` 里 `@font-face`。
- **看板娘不会眨眼**：静态图的上限，见第七节。
- **旧皮肤文件还在仓库里**：不参与构建，留着对照；要清理就删 `src/assets/css/{anime,extras,lang,mascot,pages,polish,style}.css`、`src/assets/js/app.js` 与 `build.legacy.mjs`。
- **游戏/音乐的素材是程序生成的正弦与几何图形**：没有版权问题，也不需要下载。
- **后台只覆盖内容**：作品/笔记/杂谈/关于/站点设置可以可视化改；新增页面、改模板、加画廊图片仍需动代码。

## 十二、本地后台（可视化编辑）

不想改 Markdown 的时候，用它。

```bash
cd site
ADMIN_PASSWORD='你自己设一个' node admin/server.mjs
# 后台    http://127.0.0.1:4399   （首次启动会把密码用 scrypt 哈希存进 admin/.auth.json）
# 预览    http://127.0.0.1:4321   （后台内建，直接吃 dist/，不用再开 http.server）
```

**能做什么**

| 面板 | 做什么 |
| --- | --- |
| 作品 / 笔记 / 杂谈 | 左栏列表选条目，右栏改 frontmatter 字段 + 正文 Markdown，五语标签页切换语言版本；不存在的语言保存一次就建出来 |
| 关于页 | 五语各一份，字段是标题 / 导语 / 技能条 / 方向 / 状态 + 正文 |
| 站点设置 | site.json 的品牌、姓名、身份、所在地、邮箱、站点地址、子路径、主题色、开始日期、时区、签名、社交链接；改完点保存即写回 |
| 构建 | 右上「构建站点」跑 node build.mjs，输出落在底部控制台（成功/失败、耗时、末 8KB 日志） |
| 备份 | 每次保存/删除前自动复制一份到 admin/.backups/，保留 80 份，面板里可直接恢复 |

快捷键：Ctrl/Cmd + S 保存当前面板。

**安全设计**（都在 admin/server.mjs）

- 只 bind 127.0.0.1；Cookie sid 是 HttpOnly + SameSite=Strict，30 分钟过期。
- 密码用 scrypt(N=16384,r=8,p=1) + 随机 salt 存哈希；登录失败 5 次后指数退避，最长锁 15 分钟。
- 所有写操作要 x-csrf-token 头（登录时下发）；Origin 只认 http://127.0.0.1:4399 与 http://localhost:4399。
- 路径全部过白名单：kind 只能是 works / notes / misc / about，slug 必须匹配小写字母数字连字符，语言只能是五种；带 .. 的路径直接 400。
- 响应头带 CSP（default-src self，无 inline script/style）、frame-ancestors none；请求体上限 2MB。
- 恢复备份只允许 content/ 下的文件。

**坑**

- 后台内建了预览，所以别再同时用 python -m http.server 占着 site/dist，否则构建时 rmSync 还是 EPERM。
- 端口被占：ADMIN_PORT=4400 PREVIEW_PORT=4322 node admin/server.mjs。
- 忘记密码：删掉 admin/.auth.json 重启，会重新生成（用 ADMIN_PASSWORD 或打印到控制台）。
- 改后台前端不用重启服务：静态文件每次现读；只有改 server.mjs 才需要重启。

## 十三、视觉二期：编辑式排版（2026-12）

把「夜色霓虹卡片流」收成更安静的编辑设计：少一点发光，多一点字与留白。

| 改动 | 之前 | 现在 |
| --- | --- | --- |
| 页头 | 900 重 Baloo 巨字 + 64×5 渐变下划线，右侧大片空白 | 700 重 Inter/苹方、clamp(40→70px)、-0.035em 紧字距；下划线换成整条发丝线，副标改为 `/ 分隔` 的小号等宽元信息 |
| 幽灵大字 | `main[data-page]::before` 用 `attr(data-page)` 铺 WORK / NOTES / ABOUT，被视口裁切 | 整段删掉（`content:none`） |
| 软件页 | 180px 侧栏 + 7 张同尺寸长条卡 | 侧栏变横向筛选药丸；首项做 1.18:1 特写大卡（封面左、文案右），其余双列 16:10 封面卡，悬停才浮出箭头 |
| 笔记页 | 年份大字 + 深色圆角板列表、行距紧 | 年份降为 13px 等宽小标；条目改成发丝线分隔的编辑列表（日期 / 类型 / 标题 / 摘要 / 标签），悬停整行变色 |
| 关于页 | 480px 竖图压住幽灵字，标题与图各占一边 | 图收到 344px 方图，左栏垂直居中；正文区上移，与技能卡之间加一条分段线 |
| 音乐页 | 右栏 `align-content:space-between`，波形与控制在 700px 里被拉开 | 改 `center` + 32px 间距，播放器收紧成一屏 |
| 卡片 | 每张都有 `--glow` 外发光 + 顶部高光渐变 | 统一细描边、无外发光、无高光；悬停只做 -3px 位移与描边提亮 |
| 正文 | 15.8px/1.9、灰紫 #b6add2 偏糊 | 16.4px/1.9、`--ink-2` #ded9ec；h2 去掉渐变竖条，改成上方发丝线分段；首段 h2 自动去掉线 |
| 看板娘 | 直接压在卡片上 | 加径向暗衬 + `isolation:isolate`，缩到 112px，右下角有分离感 |

**全部代码在 `site/src/assets/css/site.css` 第 21 节（文件末尾「视觉升级 v2」）**。
只有这个文件被 `site/lib/ui.mjs` 的 `head()` 引入；同目录的 anime.css / pages.css / extras.css / polish.css / lang.css 是历史死文件，改它们不会生效，别再往里写。


