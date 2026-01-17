# 网易云信远程尽调 AI 辅助能力演示平台

基于网易云信 RTC SDK 和 AI 技术的远程尽调解决方案演示平台。

---

## ✨ 功能特性

### 尽调工作端（银行侧）
- ✅ 智能证照核验：OCR识别 + 多源定位校验
- ✅ 远程视频尽调：基于网易云信 RTC 的真实音视频通话
- ✅ AI智能分析：情绪识别 + 建筑面积估算 + 设备检测
- ✅ 自动报告生成：多维度数据整合，一键生成专业尽调报告
- ✅ 双录合规稽核：实时合规检查，自动录音录像

### 客户端（企业侧）
- ✅ 来电接听：接收银行尽调人员的视频通话邀请
- ✅ 视频通话：与尽调人员进行实时音视频沟通
- ✅ 设备控制：开关摄像头/麦克风，切换前后摄像头
- ✅ 双录参与：配合进行双录合规检查

---

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

在项目根目录创建 `.env` 文件：

```env
# 网易云信 RTC 应用密钥（在网易云信控制台申请）
VITE_NERTC_APP_KEY=your_app_key_here

# 固定房间名称
VITE_NERTC_CHANNEL_NAME=remote_demonstration_room

# 用户 ID 配置（必须是数字字符串）
VITE_INVESTIGATOR_UID=1001
VITE_CUSTOMER_UID=2001

# Token 配置（使用 Token 生成工具生成）
VITE_INVESTIGATOR_TOKEN=your_investigator_token_here
VITE_CUSTOMER_TOKEN=your_customer_token_here
```

**重要提示**：
- 用户 UID 必须是数字字符串（如 `1001`），不能包含字母
- AppKey 可以从 [网易云信控制台](https://app.yunxin.163.com/) 获取
- **Token 有效期为 24 小时，过期后需要重新生成**
- 如果 AppKey 处于安全模式，必须配置有效的 Token

**Token 生成方法**：

```bash
# 生成 Token（24 小时有效期）
node docs/token-generator.js
```

将生成的 Token 分别添加到 `.env` 文件中的对应配置项。

**详细配置说明**：
- 获取 AppKey：访问 [网易云信控制台](https://app.yunxin.163.com/)
- Token 生成：参考 [Token 生成工具](docs/token-generator.js)
- 完整配置指南：[真实 RTC SDK 配置指南](docs/REAL_RTC_SETUP.md)

### 3. 启动开发服务器

```bash
npm run dev
```

### 4. 访问应用

#### 首页（角色选择）
```
http://localhost:3000/
```

#### 尽调工作端（银行侧）
```
http://localhost:3000/bank
或
http://localhost:3000/investigator
```

#### 客户端（企业侧）
```
http://localhost:3000/customer
```

**说明**：
- 首页会显示角色选择卡片，引导用户进入对应端
- 银行端支持完整的尽调工作流程
- 客户端支持接收视频通话和双录配合
- 任意页面都可以返回首页

---

## 📱 使用指南

### 场景一：单机测试

在同一浏览器中打开两个标签页：

1. **标签页1 - 首页**: 访问 `http://localhost:3000/`，点击"尽调工作端"进入银行端
2. **标签页2 - 客户端**: 访问 `http://localhost:3000/`，点击"客户体验端"进入客户端
3. 或直接访问：工作端 `http://localhost:3000/bank`，客户端 `http://localhost:3000/customer`
4. 在工作端创建任务，点击"发起视频通话"
5. 在客户端点击"模拟来电"测试接听

### 场景二：完整尽调流程

1. **工作端操作**:
   - 创建尽调任务
   - 完成证照核验
   - 发起视频通话
   - 查看 AI 分析结果
   - 生成尽调报告

2. **客户端操作**:
   - 等待来电
   - 接听视频通话
   - 配合进行合规检查
   - 通话结束

详细使用指南请参考 [双端使用指南](docs/DUAL_ENDPOINT_GUIDE.md)。

---

## 📚 文档

- [双端架构设计](docs/ARCHITECTURE.md) - 系统架构、路由设计、音视频流程
- [双端使用指南](docs/DUAL_ENDPOINT_GUIDE.md) - 访问方式、使用流程、功能对比
- [RTC SDK 集成](docs/RTC_INTEGRATION.md) - 网易云信 RTC SDK 集成方案
- [真实 RTC SDK 配置指南](docs/REAL_RTC_SETUP.md) - 配置步骤、使用方法、故障排查

---

## 🔐 安全提示

⚠️ **重要**：
- `AppKey` 可以公开在客户端代码中
- `AppSecret` 必须保存在服务器端，不能暴露给客户端
- 生产环境建议使用 Token 认证机制
- 详细说明请参考 [真实 RTC SDK 配置指南](docs/REAL_RTC_SETUP.md)

---

## 🔧 使用真实 RTC SDK（推荐）

当前系统包含两种音视频通话模式：

1. **模拟模式**（默认）：使用浏览器原生 API，仅供演示
2. **真实模式**：基于网易云信 RTC SDK，支持真实音视频通话

### 启用真实模式

将 `VideoCall` 组件替换为 `VideoCallReal` 组件：

#### 在 App.jsx 中（尽调工作端）：
```javascript
import VideoCallReal from './components/VideoCallReal'

// 替换步骤 4
case 4:
  return <VideoCallReal taskData={taskData} onComplete={handleAnalysisComplete} onPrev={prevStep} role="investigator" />
```

#### 在 CustomerView.jsx 中（客户端）：
```javascript
import VideoCallReal from './VideoCallReal'

// 使用真实组件
<VideoCallReal role="customer" onComplete={handleCallComplete} onPrev={handleBack} />
```

详细说明请参考 [真实 RTC SDK 配置指南](docs/REAL_RTC_SETUP.md)。

---

## 🏗️ 项目结构

```
demo/
├── docs/                           # 文档目录
│   ├── ARCHITECTURE.md            # 双端架构设计
│   ├── DUAL_ENDPOINT_GUIDE.md     # 双端使用指南
│   └── RTC_INTEGRATION.md         # RTC SDK 集成文档
├── src/
│   ├── components/                 # 组件目录
│   │   ├── TaskCreate.jsx         # 任务创建
│   │   ├── LicenseVerify.jsx      # 证照核验
│   │   ├── VideoCall.jsx          # 视频通话（已集成 RTC SDK）
│   │   ├── AIAnalysis.jsx         # AI 分析
│   │   ├── ReportGeneration.jsx   # 报告生成
│   │   ├── ComplianceReport.jsx   # 合规报告
│   │   └── CustomerView.jsx       # 客户端视图
│   ├── utils/
│   │   └── nertc.js               # 网易云信 RTC SDK 封装
│   ├── App.jsx                    # 主应用组件（尽调工作端）
│   └── main.jsx                   # 入口文件（双端路由配置）
├── package.json
└── README.md
```

---

## 🎯 核心技术栈

- **前端框架**: React 18
- **UI 组件库**: Ant Design 5
- **路由管理**: React Router 6
- **音视频通话**: 网易云信 RTC SDK
- **构建工具**: Vite

---

## 🔑 RTC SDK 配置

### 1. 获取 AppKey

1. 访问 [网易云信控制台](https://console.163yun.com/)
2. 注册/登录账号
3. 创建应用，获取 AppKey

### 2. 配置 SDK

在 `.env` 文件中配置：

```env
REACT_APP_NERTC_APP_KEY=your_app_key_here
```

### 3. SDK 初始化

SDK 已在 `src/utils/nertc.js` 中完成初始化封装，使用方法：

```javascript
import nertcManager from './utils/nertc'

// 初始化
await nertcManager.initialize({
  appKey: 'YOUR_APP_KEY'
})

// 创建本地流
const result = await nertcManager.createLocalStream({
  audio: true,
  video: true
})

// 发起通话
await nertcManager.startCall({
  callerAccountId: 'investigator_001',
  calleeAccountId: 'customer_001',
  callType: 2 // 2: 视频
})
```

详细集成文档请参考 [RTC_INTEGRATION.md](docs/RTC_INTEGRATION.md)。

---

## 📋 浏览器兼容性

| 浏览器 | 最低版本 | 推荐版本 |
|--------|---------|---------|
| Chrome | 90+ | 最新版 |
| Firefox | 88+ | 最新版 |
| Safari | 14+ | 最新版 |
| Edge | 90+ | 最新版 |

---

## 🌐 部署注意事项

### 生产环境要求

1. **HTTPS**: 必须使用 HTTPS 协议（音视频通话依赖安全上下文）
2. **STUN/TURN 服务器**: 建议配置 TURN 服务器解决 NAT 穿透问题
3. **后端服务**: 真实场景需要后端服务生成用户 token

### 构建部署

```bash
# 构建
npm run build

# 预览
npm run preview
```

---

## ⚠️ 注意事项

1. **权限要求**: 首次使用需要授予浏览器摄像头和麦克风权限
2. **网络要求**: 建议使用稳定的 WiFi 或 4G/5G 网络，上行带宽 ≥ 2Mbps
3. **HTTPS 要求**: 生产环境必须使用 HTTPS 协议
4. **账号体系**: 当前使用模拟账号，真实场景需要对接网易云信账号系统

---

## 📞 技术支持

如有问题，请查阅文档或联系技术支持团队。

---

## 📄 许可证

Copyright © 网易云信 All Rights Reserved.
