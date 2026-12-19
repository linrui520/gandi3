# Gandi 3 Motion · macOS

基于 Gandi 3 Desktop v0.1.2 修改。当前发布包供 Apple 芯片 Mac 使用。应用使用独立标识 ink.kuke.gandi3.motion，保留其他版本的本地设置。未配置在线协作服务及自动更新。原项目的 Windows 跨窗口拖动与独立面板窗口在 Mac 上不可用，仍可在编辑器内拖放和停靠面板。

## 动效

- 在「装配 → 动画 → 片段」选择「动作预设」。选择角色和造型后，点预设会创建独立片段。若同名，系统自动编号。片段包含 8 拍造型和可编辑的属性轨道，右侧帧率控制速度。
- 从顶栏的场景名称打开「管理场景…」。在上方选择转场和时长，点「预览」查看当前画面上的效果。可选 15 种效果和 8 档时长，范围为 0.2 至 2 秒。选择「直接切换」关闭效果。
- 转场对整个作品生效，保存在 project.json 的 gandi.configs.sceneTransition 中。角色动画使用原有 gandi3.engine 属性轨道。建议保留原始副本，其他 Scratch 编辑器可能忽略或丢失多场景数据。
- 项目管理器、设置面板、标签页的新增界面动画会响应 macOS 的「减弱动态效果」。主动设置的作品转场保留。
- 在本版打开 examples/热气球之旅.sb3，点绿旗开始，按空格切换晨风、晚霞与星夜，点击热气球查看弹性登场。

## 本地编译

本机使用 Node.js 26.4、pnpm 9.15.9、Rust 1.96 和 Xcode 命令行工具。安装相应开发工具后，在源码目录运行以下命令。初次构建需要访问 npm 和 crates.io。

```sh
./build-mac.command
```

应用位于 packages/desktop/src-tauri/target/release/bundle/macos/Gandi 3 Motion.app。脚本以当前 Mac 架构编译并进行本地临时签名，不包含 Apple Developer ID 证书或公证。

## 检查

```sh
pnpm typecheck
pnpm --filter @gandi3/desktop test
node --test packages/editor/src/animation/__tests__/motionPresets.test.mjs
pnpm --filter @gandi3/vm exec tap --no-coverage test/unit/gandi_animation.js 'test/unit/gandi_scene*.js'
```

部分引擎测试需要从网络读取示例 SVG。仓库原许可与版权信息见 LICENSE、COPYRIGHT.md 和各子包的许可文件。
