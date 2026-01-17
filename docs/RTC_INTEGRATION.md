# 网易云信 RTC SDK 集成方案

## 1. SDK 安装

```bash
npm install nim-web-sdk-ng
```

## 2. SDK 初始化

### 配置参数
- `appKey`: 网易云信应用密钥（需在网易云信控制台申请）
- `account`: 用户账号
- `token`: 用户令牌（需后端生成）

## 3. 核心功能

### 3.1 实例化 SDK
```javascript
import { V2NIM, V2NIMError } from 'nim-web-sdk-ng'

const nim = new V2NIM({
  appKey: 'YOUR_APP_KEY',
  // 其他配置
})
```

### 3.2 登录
```javascript
await nim.login({
  account: 'your_account',
  token: 'your_token'
})
```

### 3.3 发起/接听音视频通话
```javascript
// 发起呼叫
nim.callService.startCall({
  callType: 1, // 1: 音频 2: 视频
  calleeAccount: 'target_account'
})

// 接听来电
nim.callService.accept({
  callId: 'call_id'
})
```

### 3.4 音视频流控制
```javascript
// 获取本地音视频流
localStream = nim.callService.getLocalStream()

// 获取远端音视频流
remoteStream = nim.callService.getRemoteStream()
```

## 4. 注意事项

1. **HTTPS 要求**: 在生产环境中，音视频通话必须使用 HTTPS 协议
2. **权限管理**: 需要浏览器授予摄像头和麦克风权限
3. **浏览器兼容性**: 建议使用 Chrome 90+、Firefox 88+、Safari 14+
4. **STUN/TURN 服务器**: 建议配置 TURN 服务器以解决 NAT 穿透问题

## 5. Demo 集成步骤

1. 安装依赖包
2. 配置 SDK 参数（appKey）
3. 实现登录逻辑
4. 替换 VideoCall 组件中的模拟视频为真实 RTC SDK 调用
5. 处理音视频流并渲染到 video 元素
