# Frigate WebView App → uni-app (HBuilderX) 移植方案

## Context

当前项目是纯 Android Java WebView 壳应用，用于连接 Frigate 监控服务器并自动登录。用户需要 iOS 版本，但无 Mac 电脑。HBuilderX 云打包可在 Windows 上完成 iOS IPA 打包，无需 Mac/Xcode。

本方案将现有 Android 项目移植为 uni-app 项目，同时支持 Android 和 iOS 双平台，使用原生插件处理自签名 SSL 证书。

## 技术选型

- **框架**: uni-app (Vue 3 + Vite)
- **IDE**: HBuilderX App 开发版
- **打包**: HBuilderX 云打包（Android APK + iOS IPA）
- **SSL 处理**: 原生插件（Android + iOS）
- **项目位置**: `c:\Users\wbc\Desktop\frigateGUI\FrigateWebViewApp\uni-app\`

## 目录结构

```
uni-app/
├── manifest.json                     # 应用配置（权限、SSL、ATS、图标）
├── pages.json                        # 页面路由
├── App.vue                           # 应用入口（onLaunch 跳转逻辑）
├── main.js                           # Vue 3 入口
├── uni.scss                          # 全局样式
├── index.html                        # H5 模板
│
├── pages/
│   ├── index/
│   │   └── index.vue                 # 服务器地址输入页（← MainActivity）
│   └── webview/
│       └── webview.vue               # WebView 页（← WebViewActivity）
│
├── utils/
│   ├── storage.js                    # 存储键常量 + 封装
│   ├── update-checker.js             # GitHub API 更新检查（← UpdateChecker.java）
│   └── login-script.js              # 自动登录 JS 脚本生成器（← injectLoginScript）
│
└── static/
    └── logo.png                      # 应用图标
```

## 功能映射

| Android 功能 | uni-app 实现 |
|---|---|
| MainActivity 输入页 | `pages/index/index.vue` — input + button |
| WebViewActivity 全屏 WebView | `pages/webview/webview.vue` — `<web-view>` 组件 |
| SharedPreferences | `uni.getStorageSync` / `uni.setStorageSync` |
| evaluateJavascript 注入 | `plus.webview.currentWebview().children()[0].evalJS()` |
| AndroidBridge.saveCredentials | `uni.postMessage` → `@message` 事件 |
| onReceivedSslError.proceed() | 原生插件 FrigateSSLPlugin |
| network_security_config.xml | manifest.json `usesCleartextTraffic` + `networkSecurityConfig` |
| CookieManager.flush() | plus.webview 原生 API |
| Handler.postDelayed(15s) | `setTimeout` |
| showErrorDialog | `uni.showModal` |
| onKeyDown BACK | `onBackPress` + `wv.canBack()` |
| UpdateChecker HttpURLConnection | `uni.request` |
| styles.xml 深色主题 | pages.json `backgroundColor: "#0F172A"` |

## 实现步骤

### 步骤 1: 创建项目骨架
- 在 `uni-app/` 目录下创建 manifest.json、pages.json、App.vue、main.js
- 配置 pages.json：两个页面（index、webview），custom 导航栏，深色背景
- 配置 manifest.json：权限声明、ATS 例外、版本号 1.4.5

### 步骤 2: 实现服务器输入页 `pages/index/index.vue`
- UI: 标题 "Frigate"、版本号、URL 输入框（默认 `https://192.168.6.14:8971/`）、连接按钮
- 逻辑: 校验 URL → 存储 `last_url` → `uni.navigateTo` 到 webview 页
- 底部: GitHub 链接（`uni.openDocument` 或浏览器打开）

### 步骤 3: 实现 `utils/storage.js`
- 存储键常量: `last_url`、`saved_username`、`saved_password`、`skip_update`、`latest_version`、`latest_version_url`
- 默认 URL: `https://192.168.6.14:8971/`

### 步骤 4: 实现基础 WebView 页 `pages/webview/webview.vue`
- `<web-view :src="webviewUrl" @message="onMessage" @loaded="onLoaded">`
- 加载超时: 15 秒 setTimeout → `uni.showModal` 错误对话框
- 返回键: `onBackPress` → `wv.canBack()` → `wv.back()` 或 `uni.navigateBack`

### 步骤 5: 实现自动登录脚本 `utils/login-script.js`
- 从 WebViewActivity.java 第 424-604 行完整移植 JS 脚本
- 替换 `AndroidBridge.saveCredentials(u, p)` → `uni.postMessage({ data: { action: 'saveCredentials', username: u, password: p } })`
- 替换 `AndroidBridge.switchServer()` → `uni.postMessage({ data: { action: 'switchServer' } })`
- 保持 findPass/findUser/findSb/setVal/injectBtn/poll 逻辑不变

### 步骤 6: 集成 JS 注入和消息处理
- `onLoaded` 事件 → 读取存储凭证 → `buildLoginScript()` → `wv.evalJS(script)`
- `@message` 事件 → 处理 saveCredentials / switchServer 消息

### 步骤 7: 实现更新检查 `utils/update-checker.js`
- `uni.request` 调 GitHub API releases/latest
- 版本比较逻辑（分段数字比较）
- `uni.showModal` 显示更新对话框

### 步骤 8: 实现切换服务器
- 清除 storage（last_url、saved_username、saved_password）
- 清除 WebView cookie 和 cache（plus.webview API）
- `uni.redirectTo` 回 index 页

### 步骤 9: SSL 原生插件（后续单独开发）
- Android: 自定义 WebViewClient 覆盖 onReceivedSslError → proceed()
- iOS: WKNavigationDelegate 覆盖 didReceiveAuthenticationChallenge
- 注册到 manifest.json nativePlugins

## 关键实现细节

### JS 注入方式（App 平台）
```javascript
// #ifdef APP-PLUS
const currentWebview = plus.webview.currentWebview()
const wv = currentWebview.children()[0]
wv.evalJS(script)
// #endif
```

### 消息通信
```javascript
// web-view 内 JS 调用:
uni.postMessage({ data: { action: 'saveCredentials', username: 'xxx', password: 'yyy' } })

// Vue 层接收:
function onMessage(e) {
  const msg = e.detail.data[e.detail.data.length - 1]
  if (msg.action === 'saveCredentials') { /* 存储 */ }
  if (msg.action === 'switchServer') { /* 切换 */ }
}
```

### iOS 错误对话框（web-view 全屏覆盖问题）
- iOS 上 web-view 覆盖整个页面，Vue 渲染的元素会被遮挡
- 使用 `uni.showModal` 原生弹窗替代 Vue 组件弹窗

### manifest.json 关键配置
- Android: `usesCleartextTraffic: true`, `networkSecurityConfig: true`, 权限声明
- iOS: ATS 例外 `NSAllowsArbitraryLoads: true`, 隐私描述（相机、麦克风、定位）
- 版本: versionName "1.4.5", versionCode "11"

## 参考文件

- 源码: `app/src/main/java/com/serverwebview/app/WebViewActivity.java` — JS 注入脚本在第 424-604 行
- 源码: `app/src/main/java/com/serverwebview/app/MainActivity.java` — 存储键在第 26-32 行
- 源码: `app/src/main/java/com/serverwebview/app/UpdateChecker.java` — 完整更新检查逻辑
- 配置: `app/src/main/res/xml/network_security_config.xml` — 网络安全配置
- 配置: `app/src/main/AndroidManifest.xml` — 权限和 Activity 配置

## 验证方式

1. HBuilderX 导入项目 → 运行到 Android 手机 → 输入 Frigate 服务器地址 → 验证自动登录
2. 云打包 Android APK → 安装测试
3. 云打包 iOS IPA → 通过 Sideloadly 安装到 iPhone 测试
4. 验证项: 自动登录、Cookie 过期后重新登录、切换服务器、网络错误重试、返回键导航
