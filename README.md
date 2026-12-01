# Haar’s World

React、TypeScript 和 Vite 制作的个人作品集。点击雪夜宅邸画面的任意位置，木门打开，门框内露出满幅裁切的房间预览。镜头推近时，预览平滑展开成房间主页。点击室内物品可查看作品、经历、简历、日常或电钢琴。房间的名称提示在鼠标接近或键盘聚焦时出现。

## 本地打开

双击 `preview-local.html` 可以离线体验当前版本。下载包也包含构建好的 `dist/`。装有 Node.js 24 LTS 时，可在 Windows 双击 `start-local.cmd` 启动本地 HTTP 服务并打开浏览器，也可以在目录里运行 `node scripts/serve.mjs`。启动器只监听本机。

如果使用源码开始开发，安装 Node.js 24 LTS 后运行以下命令。

```sh
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev
```

源码更新后，用 `pnpm build` 重新生成 `dist/`，用 `pnpm preview` 本地核对构建结果。运行 `pnpm pack:preview` 可同步更新单文件离线预览。

## 编辑内容

- `src/portfolio/resume-data.ts` 保存运营、市场、产品三个方向的简历内容和共用的教育背景。简历页从当前方向打印或保存 PDF。
- `src/portfolio/data.ts` 保存项目、经历和日常模块的示例数据。
- `src/assets/` 保存 PNG 图像。入口动效在 `src/scenes/`，样式在 `src/styles.css`。
- 欢迎语使用 [Great Vibes](https://github.com/google/fonts/tree/main/ofl/greatvibes) 生成的透明 PNG。

## GitHub Pages

将源码提交到你的 GitHub 仓库，在 Settings → Pages 的 Build and deployment 中选择 **GitHub Actions**。项目内的 `.github/workflows/pages.yml` 会在推送到 `main` 或手动运行工作流时生成和发布 `dist/`。Vite 使用相对资源路径，房间使用哈希地址，同一份构建适配个人站点和仓库子路径。 [Vite 静态部署](https://vite.dev/guide/static-deploy.html) · [GitHub Pages 工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
