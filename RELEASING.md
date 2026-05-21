# 发布流程

本项目通过 `electron-updater` + GitHub Releases 实现自动更新。

## 第一次准备

1. 在 GitHub 生成一个 **Personal Access Token (classic)**:<https://github.com/settings/tokens>
   - 勾选 `repo` 权限即可
   - 复制出来,只显示一次
2. 在你打包的 shell 里设环境变量(也可写进 `~/.zshrc`):
   ```bash
   export GH_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
   ```
3. 确保 GitHub 仓库地址跟 `package.json` 的 `build.publish` 一致(`zyqvicky/Desktop-pet`)。

## 每次发布新版

### 1. 改版本号

打开 `package.json`,把 `"version"` 升一档,**必须遵守 [语义化版本](https://semver.org)**:

```json
"version": "0.2.0"
```

电子更新器按 semver 比对,新版必须比旧版大。

### 2. 提交并打 tag

```bash
git add .
git commit -m "release v0.2.0"
git tag v0.2.0
git push origin main --tags
```

> tag 不是 electron-builder 自动判断版本的依据(它读 `package.json`),但 GitHub Releases 的"Draft"会跟 tag 关联,推 tag 更规范。

### 3. 打包并上传

挑你要发布的平台:

```bash
npm run release:mac     # macOS (.dmg + .zip 各两架构)
npm run release:win     # Windows (.exe)
npm run release:linux   # Linux (.AppImage)
```

`--publish always` 会:
1. 跑 `vite build`
2. 用 electron-builder 打包
3. 自动把产物 + `latest-mac.yml` / `latest.yml` 等清单文件上传到 GitHub Releases (status=draft)

### 4. 发布 Release

打开 <https://github.com/zyqvicky/Desktop-pet/releases>,把刚刚的 draft 改成 **Published**(写一下 release notes 更友好)。

> 发布前是 draft,客户端检查更新看不到。发布后,所有已安装老版本的 app 启动 3 秒后会自动后台检查并下载,完了在右下角弹"立即重启"。

## 客户端体验

- **启动 3 秒后**:静默检查更新,有新版自动下载
- **下载完成**:右下角弹横幅 "新版本 vX.Y.Z 已就绪 · 立即重启"
- **用户点稍后**:横幅消失,下次启动时会静默安装(`autoInstallOnAppQuit: true`)
- **菜单 → 🔄 检查更新**:用户主动触发,有新版会立即下,没有新版会弹"已是最新"

## 跨平台打包注意

| 当前机器 | 能打的目标 |
|---|---|
| macOS | mac + linux(linux 通过 Docker,实际可能要装额外工具) |
| Windows | win + linux |
| Linux | linux + 部分 win(需 wine) |

**最稳的做法**: 在三种系统上各自跑 `release:xxx`,或者用 GitHub Actions 自动化(后期再做)。

## 没有代码签名的代价

未签名 Mac app:
- 用户首次打开:**右键 → 打开**,在 "未识别开发者" 警告上点 "仍要打开"
- 自动更新**能**工作,但每次更新后,首次启动还是会重弹一次警告
- 想完全静默:Apple Developer 账号($99/年)+ 签名 + 公证

未签名 Windows:
- 自动更新可用,首次安装会触发 SmartScreen 警告

## 出问题怎么排查

- **客户端没收到更新**:打开 DevTools console,看 `electron-updater` 日志
- **发布失败 401**:`GH_TOKEN` 没设或权限不够
- **发布失败 422 "already exists"**:同版本号已上传过,要么改版本号,要么手动删 Releases 里的同名文件
- **Mac 用户更新后图标变 ?**:asar 解压不完整,通常是 `asarUnpack` 缺东西
- **本地测试更新**:dev 模式下默认不检查更新([main.cjs](electron/main.cjs)),如果要测,临时去掉那个条件

## 版本号自检命令

```bash
node -p "require('./package.json').version"
```
