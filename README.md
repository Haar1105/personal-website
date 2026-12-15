# Haar · 城堡个人网站

React + TypeScript + Vite 工程，素材与字体均保存在本地，可部署 GitHub Pages。英文使用白色 Times New Roman 斜体，首页大标题使用 Great Vibes 花体 Haar.，中文楷体，适配电脑和手机。

## 本地运行

安装 Node.js（版本须满足 package.json 的 engines），在项目目录运行：

```bash
npm ci
npm run dev
```

打开 http://127.0.0.1:5173/ 。Windows 可双击 start-local.cmd。首次安装依赖需要网络；安装完成后使用本地素材。请通过本地服务运行，不要直接双击 index.html。

## 页面内容

- Home：Haar、英文个人标语。
- Experience：东方甄选实习、创新创业项目。
- Campus：团委副书记、宣传部长；活动归入对应经历。
- About：天津大学、湖南大学、专业技能、生活爱好与 INFP。
- Contact：邮箱、电话与返回主页。

共八个独立详情页。三个大类分别使用教室、月夜城堡、礼堂背景。教室沿用已处理版本；月夜城堡和礼堂已替换为重新生成的无文字、无水印背景。生成提示词见 background-prompts.txt。

主页使用 301 张连续视频帧，关键帧为 1、76、151、226、301。单次滚轮或触摸滑动自动翻一页，过渡为 2 秒，合并触控板惯性。支持导航、方向键、Page Up/Down、Home/End，并响应系统减少动态效果设置。主屏无底部页脚。详情页正常滚动，返回恢复章节与视频画面。

## 修改内容与照片

| 文件 | 用途 |
| --- | --- |
| src/config/site.ts | 五屏标题、入口、联系方式 |
| src/config/projects.ts | 八个详情页的正文、经历与校徽 |
| src/config/profile.ts | 三张生活照路径、网易云歌单链接 |
| src/config/motion.ts | 翻页时间与手势参数 |
| src/styles/global.css | 字体、颜色、排版、响应式规则 |
| src/assets/backgrounds/ | 三类背景、手机竖屏版本和小图预览，构建时生成带内容版本号的文件名 |
| public/emblems/ | 校徽，页面统一显示为白色透明底 |
| public/fonts/ | 花体、楷体字体及许可证 |
| public/frames/ | 301 张视频帧 |

About 主屏已取消证件照位置；Life & Personality 详情显示三张等尺寸生活照，无图下说明。照片放入 public/photos/，编辑 src/config/profile.ts：

```ts
// lifePhotos 中的每个条目：
{ src: 'photos/life-1.jpg', alt: '照片说明' }
```

路径不要以 / 开头，以适配 GitHub 子目录。已加入原色 INFP 人物、无畏契约铂金三、永劫无间修罗 4900+、音乐、徒步及网易云歌单。暂不显示海报、视频作品集入口，也不显示简历入口。

详情地址例如 #/projects/tianjin-university。旧 #/approach、#/work 分别映射至 Experience、Campus；旧活动地址跳转校园任职详情。Hash 路由支持刷新和直接访问。

## 构建和验证

```bash
npm run typecheck
npm run build
npm run preview
```

构建目录 dist/，预览 http://127.0.0.1:4173/ 。构建检查 TypeScript、301 帧、背景、校徽、字体、照片、图标和音乐。

```bash
npx playwright install chromium
npm test
```

测试覆盖音乐解码、受限自动播放后的用户启动、跨路由连续播放与静音记忆、首页同步火光、详情布局、滚轮、触控板惯性、触摸、帧混合、延迟加载、减少动态效果、八个详情页往返、刷新与浏览器历史。可通过 PLAYWRIGHT_EXECUTABLE_PATH 指定本机 Edge/Chromium。

## GitHub Pages

1. 新建 GitHub 仓库，将此项目作为仓库根目录提交，保留 .github/、.gitignore、锁文件；不要上传 node_modules 或 dist。
2. 推送至 main 分支。
3. 仓库 Settings → Pages → Source 选择 GitHub Actions。
4. 等待内置 GitHub Pages 工作流安装、构建、测试和部署完成。

Vite 使用相对 base，应用使用 BASE_URL，支持仓库子目录。网站发布于 https://haar1105.github.io/personal-website/ 。纯前端，无数据库、登录或表单提交服务。

## 加载与动画优化

视频帧采用 WebP，五个静止关键帧保留原尺寸，中间帧宽度为 1440 像素；详情背景和生活照也采用 WebP。301 帧约 19.4 MB，按需加载，不一次下载整个视频序列。图片异步解码，缓存最多约 40 帧，关键帧优先加载并保留。

翻页先等待目标关键帧，然后执行 2 秒动画。网络较慢时使用已解码的相邻采样帧混合，避免逐帧等待造成卡顿。高分屏的背景画布限制在约 210 万像素，逐帧绘制不触发整页 React 渲染。首页火光预先计算路径，并合并拖尾光晕的绘制。

中文字库优先使用 129 KB 的本站文字子集，完整字体保留作为新增文字的回退。背景音乐压缩为 128 kbps，默认只预取元数据；允许自动播放时仍会自动开始，跨页面播放和静音记忆保持不变。

移动端使用动态视口高度与安全区域边距，320px 窄屏采用紧凑排版，横屏改为双栏。导航与音乐按钮的触摸区域至少 44px；详情页音乐按钮收为图标，避免遮挡正文。横向手势不触发章节翻页，翻页期间旋转屏幕会更新目标位置。手机与触摸设备最多缓存约 20 帧，减少解码内存占用。

详情背景以 src/assets/backgrounds/ 下的 experience.webp、campus-generated.webp 和 about-generated.webp 为原图。宽度不超过 700px 且宽高比不超过 3:4 时，浏览器选择同一原图的竖屏版本。其余尺寸使用横图。进入章节后会预加载该类详情图，直接刷新详情页则由 HTML 提前选择对应图片，同时内嵌小图预览。所有正式背景文件都带内容哈希。

替换原图后，使用带 libwebp 的 FFmpeg 运行 `node scripts/detail-images.mjs`，随原图一起提交更新的竖屏图、预览和 sources.json。普通构建直接使用已提交的文件，无需安装 FFmpeg。

## 字体与校徽来源

- 英文使用本机 Times New Roman 斜体；未安装该字体的设备回退到 Times / serif。首页大标题使用 [Great Vibes](https://github.com/google/fonts/tree/main/ofl/greatvibes)，SIL OFL，许可证位于 public/fonts/。
- 中文优先本机 KaiTi / STKaiti，内置回退：[霞鹜文楷 GB Lite](https://github.com/lxgw/LxgwWenkaiGB-Lite)，SIL OFL。
- [天津大学标识说明](https://www.tju.edu.cn/tdgk/tdbs.htm)。采用 [tjuse/tju-vis](https://github.com/tjuse/tju-vis) 透明矢量校徽；该资源库为非官方重建，附其 MIT 许可证，学校标识权利归原权利人。
- 湖南大学校徽参考[学校标识下载页](https://100.hnu.edu.cn/bsxz1/bsxz.htm)，透明图经图像工具提取。页面只展示校徽，不展示外部校名组合字样。
- 教室背景来自用户提供的图片；月夜城堡和礼堂使用内置 imagegen 重新生成，保留魔法学院氛围，构图与原图不同。主页来自用户提供的《城堡AI视频.mp4》。

## 更换视频

安装 FFmpeg 后运行：

```bash
npm run frames -- "D:/path/to/new-video.mp4"
npm run build
```

可使用 FFMPEG_PATH、FFPROBE_PATH 指定程序路径。脚本先在临时目录完成抽帧，再替换素材并更新配置。原始 MP4 不需要上传，声音不播放。


## 已确认的视觉与音乐

首页文字从左向右滑入，光点同步从 H 左侧弯钩开始，沿确认的弧线落入桥灯。动画在离开首页时取消，系统开启减少动态效果时显示静态页面。英文详情入口均带细下划线和 ↗；文字无阴影和描边。四个经历详情页取消独立数字统计栏，保留正文。

背景音乐保存在 public/audio/winter.mp3，由用户提供的 NCM 转换。首次进入尝试有声自动播放；浏览器可能要求先点击一次。按钮显示 Mute／Unmute，切换静音并记住用户选择；详情页与主屏切换不会重建音频。歌单下方不显示歌曲名。

组件：HomeEntrance.tsx 控制首页动画；BackgroundMusic.tsx 控制音频；LifeInterests.tsx 提供生活兴趣布局；styles/approved.css 与 styles/details.css 保存确认后的样式。校徽按可见范围统一尺寸。
