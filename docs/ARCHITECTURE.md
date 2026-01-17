# 双端架构设计文档

## 1. 架构概述

本系统采用双端架构，分别服务于两种角色：

### 1.1 尽调工作端（银行侧）
- **访问路径**: `/` 或 `/investigator`
- **使用者**: 银行客户经理、风控人员
- **主要功能**:
  - 创建尽调任务
  - 证照核验
  - 发起视频尽调
  - AI 智能分析
  - 生成尽调报告

### 1.2 客户端（企业侧）
- **访问路径**: `/customer?role=customer`
- **使用者**: 企业法人代表、财务负责人
- **主要功能**:
  - 接收视频通话邀请
  - 参与视频尽调
  - 配合合规检查

## 2. 路由设计

### 2.1 URL 参数

| 参数 | 说明 | 可选值 |
|------|------|--------|
| `role` | 角色标识 | `investigator`（默认）, `customer` |

### 2.2 访问示例

```
# 尽调工作端（银行侧）
http://localhost:5173/

# 客户端（企业侧）
http://localhost:5173/customer?role=customer
```

## 3. 音视频通话流程

### 3.1 发起通话（工作端）

```mermaid
sequenceDiagram
    participant Investigator as 尽调工作端
    participant RTC as 网易云信 RTC SDK
    participant Customer as 客户端

    Investigator->>RTC: 1. 登录 SDK
    Investigator->>RTC: 2. 创建本地音视频流
    Investigator->>RTC: 3. 发起呼叫 (startCall)
    RTC->>Customer: 4. 推送来电通知
    Customer->>RTC: 5. 接听 (acceptCall)
    Customer->>RTC: 6. 创建本地音视频流
    RTC->>Investigator: 7. 建立音视频连接
    Investigator->>Customer: 8. 开始音视频通话
```

### 3.2 接听通话（客户端）

```mermaid
sequenceDiagram
    participant Customer as 客户端
    participant RTC as 网易云信 RTC SDK
    participant Investigator as 尽调工作端

    RTC->>Customer: 1. 推送来电事件
    Customer->>Customer: 2. 显示来电弹窗
    Customer->>RTC: 3. 接听 (acceptCall)
    Customer->>RTC: 4. 创建本地音视频流
    RTC->>Investigator: 5. 建立音视频连接
    Customer->>Investigator: 6. 开始音视频通话
```

## 4. 角色识别与权限控制

### 4.1 角色识别

通过 URL 参数 `role` 区分角色：
- `investigator` 或空: 尽调工作端
- `customer`: 客户端

### 4.2 权限差异

| 功能 | 尽调工作端 | 客户端 |
|------|-----------|--------|
| 创建任务 | ✅ | ❌ |
| 发起通话 | ✅ | ❌ |
| 接听通话 | ❌ | ✅ |
| 查看报告 | ✅ | ❌ |
| AI 分析 | ✅ | ❌ |
| 屏幕共享 | ✅ | 可选 |
| 聊天功能 | ✅ | ✅ |

## 5. RTC SDK 集成要点

### 5.1 SDK 初始化

```javascript
import nertcManager from './utils/nertc'

// 初始化 SDK
await nertcManager.initialize({
  appKey: 'YOUR_APP_KEY'
})
```

### 5.2 音视频流管理

- **本地流**: 通过 `navigator.mediaDevices.getUserMedia()` 获取
- **远端流**: 通过 RTC SDK 事件监听接收

### 5.3 视频元素绑定

```javascript
// 本地视频（静音避免回音）
<video ref={localVideoRef} autoPlay muted playsInline />

// 远端视频
<video ref={remoteVideoRef} autoPlay playsInline />
```

## 6. 双端互通实现

### 6.1 通话状态同步

通过 RTC SDK 的以下事件实现状态同步：
- `callReceived`: 收到来电
- `callAccepted`: 对方接听
- `callEnded`: 通话结束

### 6.2 用户标识

- **工作端账号**: `investigator_001`
- **客户端账号**: `customer_001`

### 6.3 呼叫关系

```
investigator_001 ↔ customer_001
   (工作端)      (客户端)
```

## 7. 测试方案

### 7.1 单机测试

在同一浏览器中打开两个标签页：
- 标签页1: `http://localhost:5173/` （尽调工作端）
- 标签页2: `http://localhost:5173/customer?role=customer` （客户端）

### 7.2 跨设备测试

- 工作端: PC 浏览器访问 `http://服务器地址/`
- 客户端: 手机浏览器访问 `http://服务器地址/customer?role=customer`

## 8. 部署注意事项

### 8.1 HTTPS 要求

- 生产环境必须使用 HTTPS
- 音视频通话依赖安全上下文

### 8.2 STUN/TURN 服务器

- 建议配置 TURN 服务器解决 NAT 穿透问题
- 可使用网易云信提供的 TURN 服务

### 8.3 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 9. 未来扩展

### 9.1 多人会议

支持三方或多方视频通话场景：
- 银行内部多人参与
- 多个企业代表同时参与

### 9.2 实时标注

在视频画面上添加实时标注功能：
- 设备位置标注
- 问题区域标注

### 9.3 录像回放

支持通话录像的在线回放功能：
- 按时间点跳转
- 慢速播放
- 截图保存
