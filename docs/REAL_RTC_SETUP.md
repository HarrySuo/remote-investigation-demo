# 网易云信 RTC SDK 真实音视频通话配置指南

## 概述

本系统已集成网易云信 RTC SDK，支持真实的音视频通话功能。银行尽调工作端和企业客户端可以加入同一个固定房间，进行双向音视频通话。

## 前提条件

1. 已安装网易云信 RTC SDK：`npm install nertc-web-sdk`
2. 拥有网易云信账号和 AppKey
3. （可选）如果使用 Token 认证，需要 AppSecret 用于服务器端生成 Token

## 配置步骤

### 1. 创建环境变量文件

在项目根目录创建 `.env` 文件：

```bash
# 网易云信 RTC SDK 配置
VITE_NERTC_APP_KEY=your_app_key_here

# 可选：Token 认证
VITE_NERTC_TOKEN=your_token_here

# 固定房间名称配置
VITE_NERTC_CHANNEL_NAME=remote_demonstration_room

# 尽调工作端用户 ID
VITE_INVESTIGATOR_UID=investigator_001

# 客户端用户 ID
VITE_CUSTOMER_UID=customer_001
```

### 2. 获取 AppKey

1. 访问 [网易云信控制台](https://app.yunxin.163.com/)
2. 创建应用或使用已有应用
3. 在应用设置中获取 AppKey
4. 将 AppKey 填入 `.env` 文件的 `VITE_NERTC_APP_KEY`

### 3. 配置 Token 认证（必须）

**重要**：如果您的 AppKey 处于安全模式（默认），必须配置有效的 Token 才能加入房间。

#### 生成 Token

使用项目提供的 Token 生成工具：

```bash
# 运行 Token 生成脚本
npm run generate-token

# 或者直接运行
node docs/token-generator.js
```

这将生成两个 Token：
- 尽调工作端 Token (UID: 1001)
- 客户端 Token (UID: 2001)

#### 更新 .env 文件

将生成的 Token 添加到 `.env` 文件：

```env
# 尽调工作端 Token
VITE_INVESTIGATOR_TOKEN=<生成的尽调工作端Token>

# 客户端 Token
VITE_CUSTOMER_TOKEN=<生成的客户端Token>
```

#### Token 有效期

- Token 默认有效期为 **24 小时**
- Token 过期后需要重新生成并更新 `.env` 文件
- 系统会在 Token 过期时显示 `SERVER_AUTH_ERROR 10119` 错误

#### 服务器端 Token 生成示例

如果需要在服务器端生成 Token，可以参考 `docs/token-generator.js` 文件：

```javascript
const crypto = require('crypto');

function generateNERTCToken(appKey, appSecret, uid, channelName, ttl = 86400) {
  const now = Math.floor(Date.now() / 1000);
  const expireTime = now + ttl;
  const signatureString = `${appKey}:${uid}:${channelName}:${now}:${expireTime}`;
  const signature = crypto.createHmac('sha256', appSecret).update(signatureString).digest('hex');
  return `${signatureString}:${signature}`;
}

// 使用示例
const token = generateNERTCToken(
  'your_app_key',
  'your_app_secret',
  '1001',
  'remote_demonstration_room'
);
```

### 4. 使用真实音视频通话组件

将 `VideoCall` 组件替换为 `VideoCallReal` 组件：

#### 在 App.jsx 中（尽调工作端）：

```javascript
// 导入
import VideoCallReal from './components/VideoCallReal'

// 在步骤 4 中使用
case 4:
  return <VideoCallReal taskData={taskData} onComplete={handleAnalysisComplete} onPrev={prevStep} role="investigator" />
```

#### 在 CustomerView.jsx 中（客户端）：

```javascript
// 导入
import VideoCallReal from './VideoCallReal'

// 使用组件
<VideoCallReal
  role="customer"
  onComplete={handleCallComplete}
  onPrev={handleBack}
  taskData={{
    companyName: '山东XX机械加工有限公司',
    contactName: '张总'
  }}
/>
```

## 使用方法

### 尽调工作端（银行侧）

1. 访问 `http://localhost:3000/`
2. 创建尽调任务并完成证照核验
3. 点击"发起视频通话"
4. 系统自动加入房间 `remote_demonstration_room`
5. 允许浏览器访问摄像头和麦克风
6. 等待客户端加入

### 客户端（企业侧）

1. 访问 `http://localhost:3000/customer`
2. 点击"模拟来电（测试用）"或等待真实来电
3. 点击"接听"
4. 系统自动加入房间 `remote_demonstration_room`
5. 允许浏览器访问摄像头和麦克风
6. 开始视频通话

## 房间机制

### 固定房间名称

系统使用固定的房间名称：`remote_demonstration_room`

两个端加入同一个房间即可互相看到对方的视频和听到对方的声音。

### 用户 ID

- 尽调工作端：`investigator_001`
- 客户端：`customer_001`

不同的用户 ID 可以同时加入同一个房间，实现多方通话。

## 功能特性

### 支持的操作

1. **发起/接听通话**：银行端发起，客户端接听
2. **挂断通话**：任意一方可以挂断
3. **开关麦克风**：静音/取消静音
4. **开关摄像头**：开启/关闭视频
5. **双录录制**：自动录制音视频流
6. **实时转写**：语音转文字
7. **合规检查**：实时监控通话质量

### 事件监听

SDK 会自动监听以下事件：

- `user-joined`：远端用户加入房间
- `user-left`：远端用户离开房间
- `stream-subscribed`：远端流已订阅
- `stream-unsubscribed`：远端流已取消订阅
- `connection-state-change`：连接状态变化
- `error`：错误事件

## 注意事项

### 1. HTTPS 要求

浏览器要求音视频调用必须在 HTTPS 或 localhost 环境下运行。如果您使用 IP 地址访问，请确保：
- 使用 `localhost` 访问（开发环境）
- 或配置 HTTPS（生产环境）

### 2. 摄像头和麦克风权限

首次使用时，浏览器会请求摄像头和麦克风权限。请确保：
- 允许浏览器访问摄像头
- 允许浏览器访问麦克风
- 检查系统设置中的权限配置

### 3. 网络要求

- 确保网络连接稳定
- 建议使用有线网络或 WiFi
- 避免网络延迟过高（建议 RTT < 200ms）

### 4. 浏览器兼容性

支持以下现代浏览器：
- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

### 5. AppKey 安全

⚠️ **重要提示**：
- AppKey 可以公开在客户端代码中
- AppSecret 必须保存在服务器端，不能暴露给客户端
- 生产环境建议使用 Token 认证机制

## 故障排查

### 问题 1：无法加入房间

**可能原因**：
- AppKey 未正确配置
- Token 无效或过期
- 网络连接问题
- 房间名称错误
- AppKey 处于安全模式但未提供 Token

**错误信息**：
- `SDK 未初始化，请先调用 initialize()`
- `SERVER_AUTH_ERROR 10119` (netcall.g2 unsafe mode is closed)

**解决方案**：
1. 检查 `.env` 文件中的 `VITE_NERTC_APP_KEY`
2. **检查 Token 是否有效**：运行 `npm run generate-token` 重新生成
3. 检查网络连接
4. 查看浏览器控制台错误信息
5. 如果遇到 `SERVER_AUTH_ERROR 10119`，说明 AppKey 处于安全模式，必须提供有效 Token

### 问题 2：摄像头无法调用

**可能原因**：
- 浏览器未授权
- 摄像头被其他应用占用
- 设备没有摄像头

**解决方案**：
1. 刷新页面，重新授权
2. 关闭其他使用摄像头的应用
3. 检查设备摄像头是否正常工作

### 问题 3：看不到对方视频

**可能原因**：
- 对方未发布视频流
- 远端流未订阅成功
- 网络延迟过高

**解决方案**：
1. 确认双方都已成功加入房间
2. 查看浏览器控制台日志
3. 检查网络连接质量

### 问题 4：听不到对方声音

**可能原因**：
- 对方未发布音频流
- 音频设备未正确设置
- 音量过小

**解决方案**：
1. 检查对方麦克风是否开启
2. 检查系统音频设置
3. 调整音量

## 技术支持

- 网易云信官方文档：https://doc.yunxin.163.com/nertc/docs/DM3MDA4NzQ?platform=web
- Web RTC SDK 仓库：https://github.com/netease-im/NERTC-Web-SDK
- 技术支持邮箱：[网易官方支持]

## 更新日志

### v1.0.0 (2025-01-16)
- 初始版本
- 支持基于网易云信 RTC SDK 的真实音视频通话
- 支持固定房间机制
- 支持双录录制和合规检查
