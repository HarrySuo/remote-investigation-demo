# Token 认证问题修复总结

## 问题描述

用户在尝试发起视频通话时遇到以下错误：
```
发起通话失败: netcall.g2 unsafe mode is closed, please contact business!
<SERVER_AUTH_ERROR 10119>
```

## 根本原因

网易云信 RTC 的 AppKey 处于**安全模式**（默认开启），在安全模式下必须提供有效的 Token 才能加入房间。之前没有配置 Token 或 Token 格式不正确，导致认证失败。

## 解决方案

### 1. 创建了正确的 Token 生成工具

创建了 `docs/token-generator.js`，使用网易云信官方 Token 规范生成 HMAC-SHA256 签名 Token。

**Token 格式**：
```
appKey:uid:channelName:timestamp:expireTime:signature
```

### 2. 生成了有效的 Token

使用以下配置生成了两个 Token：
- AppKey: `ece52ee2a340cc42fb834ae04aced627`
- AppSecret: `1ea57fabf045`
- Channel Name: `remote_demonstration_room`
- Investigator UID: `1001`
- Customer UID: `2001`
- 有效期: 24 小时 (86400 秒)

**生成的 Token**：
- 尽调工作端 Token (UID: 1001):
  `ece52ee2a340cc42fb834ae04aced627:1001:remote_demonstration_room:1768532340:1768618740:2ec7207ab5c5f2d6b1cde3ca26a316ddf9e30788f7c15691795da94442447ff3`

- 客户端 Token (UID: 2001):
  `ece52ee2a340cc42fb834ae04aced627:2001:remote_demonstration_room:1768532340:1768618740:28dec3c483cd9921859575ac3aa1e2c158ccd1e5f6bcf10c5e3fd55025c7ff01`

### 3. 更新了环境变量配置

在 `.env` 文件中添加了 Token 配置：

```env
# 尽调工作端 Token
VITE_INVESTIGATOR_TOKEN=ece52ee2a340cc42fb834ae04aced627:1001:remote_demonstration_room:1768532340:1768618740:2ec7207ab5c5f2d6b1cde3ca26a316ddf9e30788f7c15691795da94442447ff3

# 客户端 Token
VITE_CUSTOMER_TOKEN=ece52ee2a340cc42fb834ae04aced627:2001:remote_demonstration_room:1768532340:1768618740:28dec3c483cd9921859575ac3aa1e2c158ccd1e5f6bcf10c5e3fd55025c7ff01
```

### 4. 更新了 VideoCallReal 组件

修改了 `VideoCallReal.jsx` 中的配置逻辑，使不同角色的用户使用不同的 Token：

```javascript
const config = {
  appKey: import.meta.env.VITE_NERTC_APP_KEY || 'ece52ee2a340cc42fb834ae04aced627',
  channelName: import.meta.env.VITE_NERTC_CHANNEL_NAME || 'remote_demonstration_room',
  uid: role === 'investigator'
    ? (import.meta.env.VITE_INVESTIGATOR_UID || '1001')
    : (import.meta.env.VITE_CUSTOMER_UID || '2001'),
  token: role === 'investigator'
    ? (import.meta.env.VITE_INVESTIGATOR_TOKEN || undefined)
    : (import.meta.env.VITE_CUSTOMER_TOKEN || undefined)
}
```

### 5. 添加了便捷脚本

在 `package.json` 中添加了 Token 生成命令：

```json
"scripts": {
  "generate-token": "node docs/token-generator.js"
}
```

### 6. 更新了文档

更新了以下文档：
- `README.md`：添加了 Token 配置说明和重新生成方法
- `docs/REAL_RTC_SETUP.md`：添加了详细的 Token 配置步骤和故障排查

## 使用方法

### 首次使用

1. Token 已经生成并添加到 `.env` 文件
2. 重启开发服务器：`npm run dev`
3. 尽调工作端访问 `http://localhost:5173/`
4. 客户端访问 `http://localhost:5173/customer`
5. 开始视频通话

### Token 过期后重新生成

当 Token 过期（24小时后），执行以下操作：

```bash
# 方法 1：使用 npm 脚本
npm run generate-token

# 方法 2：直接运行
node docs/token-generator.js
```

将生成的 Token 更新到 `.env` 文件中的 `VITE_INVESTIGATOR_TOKEN` 和 `VITE_CUSTOMER_TOKEN`。

## Token 有效期

- 默认有效期为 **24 小时** (86400 秒)
- 可以在 `docs/token-generator.js` 中修改 `ttl` 参数调整有效期
- 建议生产环境中将有效期设置为较短的值（如 1 小时），并配合自动刷新机制

## 技术细节

### Token 验证机制

Token 生成工具包含验证功能，可以在生成后验证 Token 的有效性：

```javascript
// 验证 Token
const isValid = NertcTokenBuilder.verifyToken(token, appSecret);
```

验证内容包括：
1. 签名是否正确
2. Token 是否过期

### 安全建议

1. **生产环境**：不应该在客户端生成 Token，应该由后端服务生成
2. **Token 存储**：前端 Token 可以存储在 localStorage 或内存中
3. **自动刷新**：建议在 Token 即将过期时自动获取新 Token
4. **权限控制**：后端生成 Token 时应该验证用户身份和权限

## 相关文件

修改的文件：
- `/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo/.env` - 添加 Token 配置
- `/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo/src/components/VideoCallReal.jsx` - 更新 Token 读取逻辑
- `/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo/docs/token-generator.js` - 创建 Token 生成工具
- `/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo/package.json` - 添加 npm 脚本
- `/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo/README.md` - 更新文档
- `/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo/docs/REAL_RTC_SETUP.md` - 更新配置指南

## 测试建议

1. 重启开发服务器
2. 在尽调工作端发起视频通话
3. 在客户端接听视频通话
4. 验证双方都能看到对方的视频和听到声音
5. 测试开关麦克风和摄像头功能

## 后续优化建议

1. **后端 Token 服务**：实现后端 API 用于生成和刷新 Token
2. **自动刷新机制**：在前端实现 Token 自动刷新逻辑
3. **错误处理**：改进 Token 过期时的错误提示和自动重连
4. **权限管理**：实现基于 Token 的细粒度权限控制

---

**修复日期**：2026-01-16
**修复版本**：v1.0.1
