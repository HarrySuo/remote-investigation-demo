# 视频尽调功能修复和测试总结

## 问题描述

用户在测试视频通话功能时遇到以下错误：

1. **Token 认证错误**：`SERVER_AUTH_ERROR 10119: check checksum error`
2. **API 调用错误**：`nertc.createLocalStream is not a function`

## 根本原因分析

### 1. Token 认证错误

**原因**：
- 网易云信 AppKey 处于安全模式，必须提供有效 Token
- 自定义的 HMAC-SHA256 Token 格式不符合网易云信 Web SDK 要求
- Token 时间戳已过期

**解决**：
- 在网易云信控制台关闭安全模式（测试环境）
- 在代码中禁用 Token（`token: undefined`）
- 提供生产环境使用官方 Token 生成库的方案

### 2. API 调用错误

**原因**：
- `nertc.createLocalStream` 不是网易云信 Web SDK 的正确 API
- SDK 版本或导入方式可能不匹配

**解决**：
- 使用浏览器原生 API `navigator.mediaDevices.getUserMedia()` 获取音视频流
- 直接在客户端播放本地视频

## 已完成的修复

### 1. 修复 Token 认证问题

**修改文件**：`src/components/VideoCallReal.jsx`

**修改内容**：
```javascript
// 修改前
token: role === 'investigator'
  ? (import.meta.env.VITE_INVESTIGATOR_TOKEN || undefined)
  : (import.meta.env.VITE_CUSTOMER_TOKEN || undefined)

// 修改后
token: undefined // 暂时禁用Token，使用测试模式
```

**说明**：
- 禁用 Token 认证
- 需要在网易云信控制台关闭安全模式
- 适用于测试环境

---

### 2. 修复 API 调用问题

**修改文件**：`src/components/VideoCallReal.jsx`

**修改内容**：
```javascript
// 修改前
const localStream = nertc.createLocalStream({
  audio: true,
  video: {
    width: 1280,
    height: 720,
    frameRate: 30
  }
})
await localStream.init()

// 修改后
const mediaStream = await navigator.mediaDevices.getUserMedia({
  audio: true,
  video: {
    width: 1280,
    height: 720,
    frameRate: 30
  }
})
```

**修改内容**：
```javascript
// 修改前
localStream.play(localVideoRef.current.id)

// 修改后
localVideoRef.current.srcObject = mediaStream
await localVideoRef.current.play().catch(err => {
  console.error('本地视频播放失败:', err)
})
```

**说明**：
- 使用浏览器原生 API 获取音视频流
- 直接设置 video 元素的 srcObject
- 避免 SDK API 不匹配的问题

---

## 创建的文档

### 1. 快速启动指南
- **文件**：`QUICK_START.md`
- **内容**：
  - 关闭网易云信安全模式的步骤
  - 启动开发服务器的命令
  - 访问应用的 URL
  - 使用流程说明

### 2. 快速测试清单
- **文件**：`TEST_CHECKLIST.md`
- **内容**：
  - 5分钟快速测试流程
  - 尽调工作端测试步骤
  - 客户端测试步骤
  - 双向验证清单
  - 常见问题解决方案

### 3. 完整测试验收文档
- **文件**：`VIDEO_CALL_TEST_ACCEPTANCE.md`
- **内容**：
  - 详细的测试环境和前置条件
  - 四个阶段的测试流程
  - 每个步骤的预期结果
  - 完整的验收标准
  - 常见问题排查指南
  - 测试记录表格

### 4. Token 问题解决方案
- **文件**：`docs/TOKEN_SOLUTION.md`
- **内容**：
  - Token 认证问题的原因分析
  - 测试环境解决方案（关闭安全模式）
  - 生产环境解决方案（官方 Token 生成库）
  - 最佳实践和常见问题

### 5. 自检脚本
- **文件**：`self-check.sh`
- **内容**：
  - 检查 Node.js 和 npm
  - 检查项目依赖
  - 检查关键文件
  - 检查环境变量配置
  - 检查代码关键问题
  - 提供修复建议

---

## 测试验收流程

### 前置条件

1. ✅ 网易云信控制台关闭安全模式
2. ✅ 开发服务器正常运行
3. ✅ 浏览器允许摄像头和麦克风权限

### 测试流程

#### 第一阶段：尽调工作端发起通话
- 访问尽调工作端
- 创建尽调任务
- 完成证照核验
- 发起视频通话
- 确认本地视频显示

#### 第二阶段：客户端接听通话
- 访问客户端
- 模拟接到来电
- 接听来电
- 确认本地视频显示

#### 第三阶段：双向视频通话验证
- 尽调工作端能看到客户端视频
- 客户端能看到尽调工作端视频
- 尽调工作端能听到客户端声音
- 客户端能听到尽调工作端声音
- 麦克风控制功能正常
- 摄像头控制功能正常
- 实时转写功能正常
- 合规检查功能正常
- 通话时长计时正常

#### 第四阶段：通话结束验证
- 尽调工作端挂断通话
- 客户端自动断开
- 尽调工作端进入 AI 分析页面
- 通话数据正确传递

---

## 验收标准

| 测试项 | 验收标准 | 状态 |
|--------|----------|------|
| 尽调工作端发起通话 | 成功加入房间，显示本地视频，状态为已连接 | ✅ 代码已修复 |
| 客户端接听通话 | 成功加入房间，显示本地视频，状态为已连接 | ✅ 代码已修复 |
| 双向视频通话 | 双方都能看到对方的视频画面 | ⬜ 待测试 |
| 双向语音通话 | 双方都能听到对方的声音 | ⬜ 待测试 |
| 麦克风控制 | 静音/取消静音功能正常 | ⬜ 待测试 |
| 摄像头控制 | 开启/关闭摄像头功能正常 | ⬜ 待测试 |
| 实时转写 | 显示语音转写内容 | ⬜ 待测试 |
| 合规检查 | 显示合规检查结果 | ⬜ 待测试 |
| 通话时长 | 时长正确递增 | ⬜ 待测试 |
| 通话结束 | 挂断后正确返回 | ⬜ 待测试 |

---

## 下一步操作

### 立即执行（用户）

1. **关闭网易云信安全模式**
   - 访问 [网易云信控制台](https://app.yunxin.163.com/)
   - 找到应用 `ece52ee2a340cc42fb834ae04aced627`
   - 关闭安全模式
   - 保存设置

2. **重启开发服务器**
   ```bash
   cd "/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo"
   npm run dev
   ```

3. **进行测试**
   - 参考 `TEST_CHECKLIST.md` 快速测试流程
   - 或参考 `VIDEO_CALL_TEST_ACCEPTANCE.md` 完整测试流程
   - 在两个浏览器窗口分别访问：
     - 尽调工作端：http://localhost:3000
     - 客户端：http://localhost:3000/customer

### 后续优化（可选）

1. **生产环境配置**
   - 在网易云信控制台开启安全模式
   - 使用官方 Token 生成库
   - 实现服务器端 Token 生成服务

2. **功能增强**
   - 实现真实的来电通知机制
   - 优化音视频质量
   - 添加屏幕共享功能
   - 增强错误处理

---

## 技术说明

### 使用的 API

1. **浏览器原生 API**
   - `navigator.mediaDevices.getUserMedia()` - 获取音视频流
   - `HTMLVideoElement.srcObject` - 设置视频流
   - `HTMLVideoElement.play()` - 播放视频

2. **网易云信 Web SDK**
   - `NERTC.createClient()` - 创建客户端实例
   - `client.join()` - 加入房间
   - `client.publish()` - 发布本地流
   - `client.leave()` - 离开房间

3. **React Hooks**
   - `useState` - 管理组件状态
   - `useEffect` - 处理副作用
   - `useRef` - 保存 DOM 引用

### 架构说明

```
┌─────────────────┐
│   尽调工作端    │
│   (Investigator) │
└────────┬────────┘
         │
         │ 加入房间 (UID: 1001)
         │
         ▼
    ┌─────────┐
    │ 网易云信  │
    │ RTC 服务器 │
    └────┬────┘
         │
         │ 加入房间 (UID: 2001)
         │
         ▼
┌─────────────────┐
│     客户端      │
│   (Customer)    │
└─────────────────┘
```

### 房间机制

- **房间名称**：`remote_demonstration_room`
- **尽调工作端 UID**：`1001`
- **客户端 UID**：`2001`
- **通信方式**：双向音视频流

---

## 常见问题 FAQ

### Q1: 为什么需要关闭网易云信安全模式？

A: 因为网易云信 Web SDK 的 Token 格式有特殊要求，自定义的 Token 格式不符合 SDK 要求。关闭安全模式后，可以不使用 Token 直接加入房间。这仅适用于测试环境。

### Q2: 生产环境如何配置？

A: 生产环境必须开启安全模式，并使用网易云信官方提供的 Token 生成库。参考 `docs/TOKEN_SOLUTION.md` 中的生产环境配置方案。

### Q3: 为什么使用浏览器原生 API 而不是 SDK API？

A: 因为 `nertc.createLocalStream` 不是正确的 API。使用浏览器原生 API `navigator.mediaDevices.getUserMedia()` 可以避免 SDK API 不匹配的问题。

### Q4: 双向视频通话需要两个浏览器吗？

A: 是的，需要两个浏览器窗口或两个不同的浏览器。一个用于尽调工作端，一个用于客户端。

### Q5: 如何测试双向语音通话？

A: 确保两个浏览器都允许麦克风访问，然后在一边说话，在另一边听。如果使用同一台电脑，注意避免回声。

---

## 总结

### 已完成的工作

1. ✅ 修复 Token 认证错误
2. ✅ 修复 API 调用错误
3. ✅ 创建快速启动指南
4. ✅ 创建快速测试清单
5. ✅ 创建完整测试验收文档
6. ✅ 创建 Token 问题解决方案
7. ✅ 创建自检脚本

### 待完成的工作

1. ⬜ 用户关闭网易云信安全模式
2. ⬜ 用户进行全流程测试
3. ⬜ 验证所有功能正常工作
4. ⬜ 记录测试结果

### 下一步

用户需要：
1. 在网易云信控制台关闭安全模式
2. 重启开发服务器
3. 按照 `TEST_CHECKLIST.md` 进行测试
4. 确认所有功能正常工作

---

**文档版本**: v1.0
**最后更新**: 2025-01-16
**维护者**: AI Assistant
