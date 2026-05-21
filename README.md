# 桌面宠物项目

一个使用 React + Tailwind CSS + Electron 构建的桌面宠物应用。

## 项目结构

```
desktop-pet/
├── electron/
│   └── main.cjs           # Electron 主进程
├── public/
│   └── assets/            # 宠物动画资源
│       ├── pet-idle.gif   # 待机动画
│       ├── pet-walk.gif   # 走路动画
│       ├── pet-sleep.gif  # 睡觉动画
│       └── pet-excited.gif # 兴奋动画
├── src/
│   ├── components/
│   │   ├── Pet.jsx        # 宠物组件
│   │   └── PetMenu.jsx    # 右键菜单组件
│   ├── App.jsx
│   └── index.css
└── package.json
```

## 安装依赖

```bash
npm install
```

**注意**：如果遇到 npm 缓存权限问题，运行：
```bash
sudo chown -R $(whoami) ~/.npm
npm install
```

如果 Electron 没有安装，单独安装：
```bash
npm install -D electron electron-builder
```

## 准备资源文件

在 `public/assets/` 目录下放置以下 GIF 动画文件：

- `pet-idle.gif` - 待机动画
- `pet-walk.gif` - 走路动画
- `pet-sleep.gif` - 睡觉动画
- `pet-excited.gif` - 兴奋动画

### 资源获取建议：

1. **自己绘制**：使用 Aseprite、Photoshop 等工具
2. **免费资源**：
   - [OpenGameArt.org](https://opengameart.org/)
   - [itch.io](https://itch.io/game-assets/free)
   - [Kenney.nl](https://kenney.nl/assets)
3. **临时占位图**：可以先用任意 GIF 图片测试

## 开发模式

启动两个终端：

**终端 1：启动 Vite 开发服务器**
```bash
npm run dev
```

**终端 2：启动 Electron**
```bash
npm run electron
```

## 主要功能

### 已实现功能

- ✅ 透明无边框窗口
- ✅ 鼠标拖拽移动
- ✅ 点击交互（显示爱心特效）
- ✅ 右键菜单
- ✅ 随机行为（idle、walk、sleep）
- ✅ 使用 Tailwind CSS 动画
- ✅ 窗口置顶显示

### 可扩展功能

- [ ] 系统托盘图标
- [ ] 开机自启动
- [ ] 配置面板
- [ ] 更多交互动作
- [ ] 桌面边缘检测
- [ ] 语音/文字对话
- [ ] 主题皮肤切换

## 自定义配置

### 修改窗口大小

编辑 `electron/main.cjs`:

```javascript
width: 200,  // 修改宽度
height: 200, // 修改高度
```

### 修改动画速度

编辑 `src/components/Pet.jsx`:

```javascript
const behaviorTimer = setInterval(() => {
  randomBehavior();
}, 5000); // 修改间隔时间（毫秒）
```

### 添加新的动画状态

1. 在 `public/assets/` 添加新的 GIF 文件
2. 在 `Pet.jsx` 的 `animations` 对象中添加新状态
3. 在 `randomBehavior` 函数中添加新行为逻辑

## 打包发布

```bash
npm run electron:build
```

## 技术栈

- **React 19** - UI 框架
- **Vite 8** - 构建工具
- **Tailwind CSS 4** - 样式框架
- **Electron** - 桌面应用框架
- **clsx** - 类名管理工具

## 开发说明

### 组件说明

**Pet.jsx**
- 主宠物组件
- 管理状态（idle、walk、sleep、excited）
- 处理拖拽、点击、右键菜单
- 随机行为逻辑

**PetMenu.jsx**
- 右键菜单组件
- 点击外部自动关闭
- 可自定义菜单项

### Tailwind 自定义动画

在 `tailwind.config.js` 中配置了以下动画：

- `animate-bounce` - 跳跃动画（兴奋状态）
- `animate-float-up` - 上浮动画（爱心特效）
- `animate-walk` - 走路动画
- `animate-sleep` - 睡觉动画
- `animate-menu-appear` - 菜单出现动画

## 常见问题

### Q: 看不到宠物？
A: 检查资源文件是否放在 `public/assets/` 目录下，文件名是否正确。

### Q: 无法拖动窗口？
A: 检查 Electron 配置中的 `frame: false` 是否设置正确。

### Q: Electron 窗口太大/太小？
A: 修改 `electron/main.cjs` 中的 `width` 和 `height` 参数。

### Q: 想要宠物不要总是置顶？
A: 修改 `electron/main.cjs`，将 `alwaysOnTop: true` 改为 `false`。

## 贡献

欢迎提交 Issue 和 Pull Request！

## License

MIT
