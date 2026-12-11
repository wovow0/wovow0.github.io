# 江名琱 · 短视频剪辑作品集

一个纯静态的单页作品集网站，用于求职/面试分享。深色影像风格，包含首屏混剪、精选项目、项目详情、关于我、工作经历、专业技能与软件、单页简历、联系方式八个部分。

## 在线地址

部署后为 GitHub Pages 地址（见仓库 Settings → Pages）。

## 目录结构

```
index.html                  页面结构
resume.html                 简历打印页（生成 PDF 用）
assets/css/style.css        全部样式
assets/js/data.js           ★ 所有文案与作品配置，改这一个文件即可
assets/js/resume.js         简历渲染（网页与 PDF 共用）
assets/js/app.js            播放器、项目详情、导航等交互
assets/img/                 作品封面
assets/video/               压缩后的成片与首屏混剪
assets/resume/*.pdf         单页简历 PDF
```

## 怎么改内容

只改 `assets/js/data.js`：

| 字段 | 作用 |
| --- | --- |
| `profile` | 姓名、职业定位、首屏文案、擅长类型 |
| `contact` | 微信 / 邮箱 / 电话（留空则显示「待补充」，不会编造） |
| `experience` | 工作经历，按下面格式填，页面和简历会自动生成时间线 |
| `education` | 教育背景，格式同上 |
| `projects` | 5 个作品：标题、类型、时长、封面、视频、职责、简介、剪辑思路 |
| `about` | 关于我：导语、正文、金句、事实卡 |
| `skills` | 技能条目，`proof` 填作品 id 可直接跳转 |
| `software` / `plugins` | 软件与插件清单 |

工作经历填写示例：

```js
experience: [
  { period: '2024.03 — 至今', org: '某某文化传媒', title: '短视频剪辑',
    desc: '负责三农类账号日常后期，单条 40–60 秒口播。' }
]
```

## 更新简历 PDF

改完 `data.js` 后，用 Chrome / Edge 打开 `resume.html`，`Ctrl+P` → 另存为 PDF（边距：无，勾选背景图形），覆盖 `assets/resume/JiangMingdiao-Resume.pdf` 即可。

## 视频规格

- 首屏混剪 `reel.mp4`：720×1280，H.264，静音自动播放
- 项目视频 `p1–p5.mp4`：竖屏 720×1280 / 横屏 1280×720，H.264 + AAC，`+faststart`
- 封面图 `p1–p5.jpg`：1280px 宽

H.264 编码保证在微信内置浏览器、iOS Safari、Android 各浏览器都能直接播放。

## 部署

静态站点，把整个目录上传到任意静态托管即可（GitHub Pages / Cloudflare Pages / Netlify）。
文件内全部是相对路径，放在子目录（如 `username.github.io/portfolio/`）也能正常工作。
