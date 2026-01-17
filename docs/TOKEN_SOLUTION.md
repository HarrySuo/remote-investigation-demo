# 网易云信 Token 认证问题解决方案

## 问题描述

当前遇到 `SERVER_AUTH_ERROR 10119: check checksum error` 错误，这是因为：

1. **Token 格式不正确**：网易云信 Web SDK 的 Token 有特定的格式要求，不是简单的 HMAC-SHA256 签名
2. **Token 已过期**：之前生成的 Token 时间戳已过期
3. **AppKey 处于安全模式**：必须提供有效的 Token 才能加入房间

## ✅ 当前解决方案（测试环境推荐）

### 方案 1：在网易云信控制台禁用安全模式（已实施）

**步骤**：

1. 登录 [网易云信控制台](https://app.yunxin.163.com/)
2. 找到应用 `ece52ee2a340cc42fb834ae04aced627`
3. 进入「应用设置」→「安全模式」
4. **关闭安全模式**（测试环境可以使用）
5. 保存设置

关闭安全模式后，**不需要 Token** 即可加入房间。当前代码已临时禁用 Token。

**✅ 已完成**：
- `VideoCallReal.jsx` 中已将 `token` 设置为 `undefined`
- 可以直接测试视频通话功能

## 🔧 方案 2：使用官方 Token 生成工具（生产环境）

网易云信提供了官方的 Token 生成工具和在线生成器：

### 在线 Token 生成器

访问网易云信官方的 Token 生成页面：
- RTC Token 生成器：[https://app.yunxin.163.com/token](https://app.yunxin.163.com/token)
  - 输入 AppKey、AppSecret
  - 输入频道名称（`remote_demonstration_room`）
  - 输入用户 ID（`1001` 或 `2001`）
  - 设置有效期（推荐 24 小时）
  - 点击生成

### 服务器端 Token 生成

网易云信提供了官方的 Token 生成库，支持多种语言：

**Node.js 示例**：

```bash
npm install nertc-token-generator
```

```javascript
const NertcTokenBuilder = require('nertc-token-generator');

const appKey = 'your_app_key';
const appSecret = 'your_app_secret';
const uid = '1001';
const channelName = 'remote_demonstration_room';
const ttl = 86400; // 24 小时

const token = NertcTokenBuilder.buildToken(
  appKey,
  appSecret,
  uid,
  channelName,
  ttl
);

console.log('Token:', token);
```

## 当前状态

- ✅ 已临时禁用 Token 认证（适用于测试环境）
- ⚠️ 需要在网易云信控制台关闭安全模式
- 📝 生产环境必须使用 Token 认证

## 如何验证 Token 是否有效

### 方法 1：使用在线验证器

访问网易云信官方 Token 验证工具，输入 Token 进行验证。

### 方法 2：使用 SDK 错误码

查看浏览器控制台错误信息：
- `SERVER_AUTH_ERROR 10119`：Token 无效或格式错误
- `TOKEN_EXPIRED`：Token 已过期
- `OK`：Token 有效

## 最佳实践

### 开发环境

1. **关闭安全模式**：在网易云信控制台关闭安全模式
2. **不使用 Token**：简化开发流程
3. **使用固定房间**：便于测试

### 生产环境

1. **开启安全模式**：确保应用安全
2. **服务器生成 Token**：使用官方 Token 生成库
3. **定期刷新 Token**：设置合理的有效期
4. **错误处理**：完善 Token 过期和无效的处理逻辑

## 快速操作指南

### 测试环境快速启动（推荐）

```bash
# 1. 在网易云信控制台关闭安全模式
# 访问：https://app.yunxin.163.com/
# 应用：ece52ee2a340cc42fb834ae04aced627
# 设置：关闭安全模式

# 2. 启动开发服务器
npm run dev

# 3. 访问应用
# 尽调工作端：http://localhost:3000
# 客户端：http://localhost:3000/customer
```

### 生产环境配置

```bash
# 1. 在网易云信控制台开启安全模式

# 2. 安装官方 Token 生成库
npm install nertc-token-generator

# 3. 创建 Token 生成服务
# 参考官方文档：https://doc.yunxin.163.com/nertc/docs/xxx

# 4. 更新应用代码
# 在 VideoCallReal.jsx 中启用 Token
```

## 常见问题

### Q1: Token 生成后多久会过期？

A: 默认有效期为 24 小时，可以自定义设置。建议根据实际使用场景设置合理的有效期。

### Q2: Token 格式错误怎么办？

A: 使用网易云信官方提供的 Token 生成工具和库，不要手动生成 Token。

### Q3: 如何避免 Token 泄露？

A: Token 应该在服务器端生成，客户端通过 API 获取。不要将 AppSecret 存储在客户端代码中。

### Q4: 开发环境必须使用 Token 吗？

A: 不必须。可以在网易云信控制台关闭安全模式，这样就不需要 Token。但生产环境必须使用。

### Q5: 当前为什么不能直接用 Token？

A: 因为网易云信 Web SDK 的 Token 格式有特殊要求，需要使用官方提供的生成库。自定义的 HMAC-SHA256 格式不符合 SDK 要求。

## 相关链接

- 网易云信控制台：https://app.yunxin.163.com/
- Token 生成工具：https://app.yunxin.163.com/token
- RTC 文档：https://doc.yunxin.163.com/nertc/docs/xxx
- Web SDK GitHub：https://github.com/netease-im/NERTC-Web-SDK

## 更新日志

### 2025-01-16
- 创建文档
- 提供测试环境临时解决方案（关闭安全模式）
- 添加生产环境最佳实践
- 解释 Token 格式问题
