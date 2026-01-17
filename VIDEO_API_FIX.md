# 视频通话 API 修复总结

## 问题描述

用户在测试视频通话时遇到错误：
```
发起通话失败: Cannot read properties of undefined (reading 'video')
```

## 根本原因分析

### 问题定位

错误发生在 `nertc.publish(mediaStream)` 这一行，原因是：

1. **错误的 API 使用**：代码使用了浏览器原生的 `navigator.mediaDevices.getUserMedia()` 获取流，然后传递给网易云信 SDK 的 `publish()` 方法
2. **SDK API 不匹配**：网易云信 Web SDK 的 `publish()` 方法只接受通过 `NERTC.createStream()` 创建的流对象，不接受浏览器原生的 `MediaStream`
3. **流未初始化**：即使使用 SDK 创建的流，也需要先调用 `stream.init()` 进行初始化

### 正确的网易云信 SDK 使用流程

```
1. 创建客户端实例
   NERTC.createClient({ appkey: xxx })

2. 加入房间
   client.join({ channelName, uid, token })

3. 创建本地音视频流（使用 SDK API）
   const stream = NERTC.createStream({ audio, video })

4. 初始化流（必须！）
   stream.init(() => {}, (error) => {})

5. 播放本地流
   stream.play(elementId)

6. 发布流到房间
   client.publish(stream)

7. 订阅远端流
   client.subscribe(stream)

8. 播放远端流
   stream.play(elementId)
```

---

## 修复内容

### 1. 添加本地流状态管理

**文件**：`src/components/VideoCallReal.jsx`

**修改**：
```javascript
// 新增状态
const [localStream, setLocalStream] = useState(null)
```

### 2. 修复发起通话逻辑（尽调工作端）

**修改前**：
```javascript
// 使用浏览器原生 API（错误）
const mediaStream = await navigator.mediaDevices.getUserMedia({
  audio: true,
  video: { width: 1280, height: 720, frameRate: 30 }
})

// 直接发布（错误）
await nertc.publish(mediaStream)
```

**修改后**：
```javascript
// 动态导入 NERTC SDK
const NERTC = await import('nertc-web-sdk')

// 使用 SDK API 创建流
const stream = NERTC.default.createStream({
  audio: true,
  video: { width: 1280, height: 720, frameRate: 30 }
})

// 初始化流（必须！）
await new Promise((resolve, reject) => {
  stream.init(() => {
    console.log('本地流初始化成功')
    resolve()
  }, (error) => {
    console.error('本地流初始化失败:', error)
    reject(error)
  })
})

setLocalStream(stream)

// 播放本地流
if (localVideoRef.current) {
  stream.play(localVideoRef.current)
}

// 发布流
await nertc.publish(stream)
```

### 3. 修复接听通话逻辑（客户端）

**修改内容**：与发起通话逻辑相同，使用 SDK API 创建、初始化和发布流

### 4. 修复结束通话逻辑

**修改前**：
```javascript
// 只调用 leave()
if (nertc) {
  await nertc.leave()
}
```

**修改后**：
```javascript
// 停止并取消发布本地流
if (localStream) {
  await nertc.unpublish(localStream)
  localStream.stop()
  localStream.destroy()
  setLocalStream(null)
}

// 离开房间
if (nertc) {
  await nertc.leave()
}
```

### 5. 修复远程流播放逻辑

**修改前**：
```javascript
const handleStreamAdded = async (event) => {
  const { stream } = event
  const remoteVideoElement = remoteVideoRefs.current[event.uid]
  if (remoteVideoElement) {
    // 使用浏览器原生方式（错误）
    remoteVideoElement.srcObject = stream
    remoteVideoElement.play().catch(err => { ... })
  }
}
```

**修改后**：
```javascript
const handleStreamAdded = async (event) => {
  console.log('收到远端流:', event)
  try {
    const { uid, stream } = event

    // 订阅远端流
    await nertc.subscribe(stream)

    // 播放远端流（使用 SDK API）
    const elementId = `remote-video-${uid}`
    stream.play(elementId)

    console.log('远端流订阅并播放成功:', uid)
  } catch (error) {
    console.error('订阅远端流失败:', error)
  }
}
```

### 6. 更新远程视频显示元素

**修改前**：
```jsx
<div>
  <CustomerServiceOutlined />
  <div>{remoteUsers.length > 0 ? remoteUsers[0] : '等待对方加入...'}</div>
</div>
```

**修改后**：
```jsx
{remoteUsers.length > 0 ? (
  remoteUsers.map(uid => (
    <div
      key={uid}
      id={`remote-video-${uid}`}
      style={{ width: '100%', height: '100%' }}
    />
  ))
) : (
  <div>
    <CustomerServiceOutlined />
    <div>等待对方加入...</div>
  </div>
)}
```

### 7. 修复麦克风和摄像头切换逻辑

**修改前**：
```javascript
const toggleMic = async () => {
  setMicEnabled(!micEnabled)
  message.success(...)
}

const toggleCamera = async () => {
  setCameraEnabled(!cameraEnabled)
  message.success(...)
}
```

**修改后**：
```javascript
const toggleMic = async () => {
  try {
    if (!localStream) {
      message.warning('本地流未创建')
      return
    }

    if (micEnabled) {
      await localStream.disableAudio()
      setMicEnabled(false)
      message.success('音频已静音')
    } else {
      await localStream.enableAudio()
      setMicEnabled(true)
      message.success('音频已开启')
    }
  } catch (err) {
    console.error('切换麦克风失败:', err)
    message.error('切换麦克风失败')
  }
}

const toggleCamera = async () => {
  try {
    if (!localStream) {
      message.warning('本地流未创建')
      return
    }

    if (cameraEnabled) {
      await localStream.disableVideo()
      setCameraEnabled(false)
      message.success('视频已关闭')
    } else {
      await localStream.enableVideo()
      setCameraEnabled(true)
      message.success('视频已开启')
    }
  } catch (err) {
    console.error('切换摄像头失败:', err)
    message.error('切换摄像头失败')
  }
}
```

---

## 关键 API 说明

### 1. 创建本地流

```javascript
const stream = NERTC.createStream({
  audio: true,          // 是否启用音频
  video: {              // 视频配置
    width: 1280,
    height: 720,
    frameRate: 30
  }
})
```

### 2. 初始化流（必须）

```javascript
stream.init(
  () => {
    // 初始化成功回调
  },
  (error) => {
    // 初始化失败回调
  }
)
```

**注意**：`init()` 是异步操作，必须等待初始化完成才能发布流。

### 3. 播放本地流

```javascript
stream.play(elementId)
```

**参数**：`elementId` 是 DOM 元素的 ID（不是 ref 对象）

### 4. 发布流

```javascript
await client.publish(stream)
```

**参数**：必须是通过 `NERTC.createStream()` 创建并已初始化的流对象

### 5. 订阅远端流

```javascript
await client.subscribe(stream)
```

**参数**：从 `stream-added` 事件中获取的流对象

### 6. 控制音视频

```javascript
// 麦克风控制
await stream.enableAudio()
await stream.disableAudio()

// 摄像头控制
await stream.enableVideo()
await stream.disableVideo()
```

### 7. 停止和销毁流

```javascript
stream.stop()      // 停止播放
stream.destroy()   // 销毁流对象
```

---

## 测试步骤

### 前置条件

1. **关闭网易云信安全模式**
   - 访问 [网易云信控制台](https://app.yunxin.163.com/)
   - 找到应用：`ece52ee2a340cc42fb834ae04aced627`
   - 进入「应用设置」→「安全模式」
   - **关闭安全模式**
   - 保存设置

2. **启动开发服务器**
   ```bash
   cd "/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo"
   npm run dev
   ```

### 测试流程

#### 1. 尽调工作端发起通话

1. 访问 http://localhost:3000
2. 创建任务，完成证照核验
3. 点击「发起视频通话」
4. **允许浏览器访问摄像头和麦克风**
5. 检查：
   - ✅ 本地视频是否显示（画中画）
   - ✅ 是否显示"已加入房间"提示
   - ✅ 通话状态是否变为"已连接"

#### 2. 客户端接听通话

1. 访问 http://localhost:3000/customer
2. 点击「模拟来电（测试用）」
3. 点击「接听」
4. **允许浏览器访问摄像头和麦克风**
5. 检查：
   - ✅ 本地视频是否显示
   - ✅ 远端视频是否显示（尽调工作端的视频）
   - ✅ 是否显示"已接听"提示

#### 3. 双向通话验证

1. **尽调工作端检查**：
   - ✅ 能否看到自己的视频（画中画）
   - ✅ 能否看到客户端的视频（主画面）
   - ✅ 能否听到客户端的声音

2. **客户端检查**：
   - ✅ 能否看到自己的视频
   - ✅ 能否看到尽调工作端的视频
   - ✅ 能否听到尽调工作端的声音

#### 4. 设备控制测试

1. **测试麦克风开关**：
   - 点击静音按钮
   - 对方应该听不到声音
   - 再次点击，对方应该能听到声音

2. **测试摄像头开关**：
   - 点击关闭摄像头按钮
   - 对方应该看不到画面（黑色画面）
   - 再次点击，对方应该能看到画面

#### 5. 结束通话测试

1. 点击「结束通话」
2. 检查：
   - ✅ 是否显示"通话已结束"
   - ✅ 视频是否停止
   - ✅ 时长是否显示正确

---

## 常见问题排查

### 问题 1：仍然报错 "Cannot read properties of undefined (reading 'video')"

**原因**：
- SDK 版本不匹配
- 未正确导入 SDK

**解决方案**：
```bash
# 重新安装 SDK
npm install nertc-web-sdk --save
```

### 问题 2：本地视频不显示

**可能原因**：
1. 浏览器未授权摄像头权限
2. `stream.play()` 的 elementId 不正确

**解决方案**：
```javascript
// 确保 elementId 正确
const elementId = 'local-video'
document.getElementById(elementId) // 检查元素是否存在

// 确保流已初始化
stream.init(() => {
  stream.play(elementId)
}, (error) => {
  console.error('初始化失败:', error)
})
```

### 问题 3：远端视频不显示

**可能原因**：
1. 未正确订阅远端流
2. 远端用户未发布流
3. elementId 不匹配

**解决方案**：
```javascript
// 检查订阅逻辑
nertc.on('stream-added', async (event) => {
  const { uid, stream } = event

  // 订阅流
  await nertc.subscribe(stream)

  // 确保元素存在
  const elementId = `remote-video-${uid}`
  const element = document.getElementById(elementId)
  console.log('元素存在:', !!element)

  // 播放流
  stream.play(elementId)
})
```

### 问题 4：麦克风/摄像头开关无效

**可能原因**：
1. `localStream` 未设置
2. SDK API 调用失败

**解决方案**：
```javascript
const toggleMic = async () => {
  if (!localStream) {
    console.warn('本地流未创建')
    return
  }

  try {
    if (micEnabled) {
      await localStream.disableAudio()
    } else {
      await localStream.enableAudio()
    }
  } catch (error) {
    console.error('切换失败:', error)
  }
}
```

### 问题 5：报错 "join" 或 "publish" 失败

**可能原因**：
1. 安全模式未关闭
2. AppKey 配置错误
3. 网络连接问题

**解决方案**：
```javascript
// 检查配置
console.log('AppKey:', config.appKey)
console.log('Channel Name:', config.channelName)
console.log('UID:', config.uid)

// 确保安全模式已关闭
// 在网易云信控制台关闭安全模式
```

---

## 技术要点总结

### ✅ 正确的流程

1. ✅ 使用 `NERTC.createStream()` 创建流
2. ✅ 调用 `stream.init()` 初始化流
3. ✅ 使用 `stream.play()` 播放流
4. ✅ 使用 `client.publish()` 发布流
5. ✅ 使用 `client.subscribe()` 订阅远端流
6. ✅ 使用 `stream.play()` 播放远端流

### ❌ 错误的做法

1. ❌ 使用 `navigator.mediaDevices.getUserMedia()` 创建流
2. ❌ 直接设置 `video.srcObject`
3. ❌ 不调用 `stream.init()` 就发布流
4. ❌ 传递浏览器 MediaStream 给 `client.publish()`

---

## 更新日志

### 2025-01-16

- ✅ 修复 API 调用错误：使用网易云信 SDK 正确的 API
- ✅ 添加本地流状态管理
- ✅ 修复发起通话逻辑
- ✅ 修复接听通话逻辑
- ✅ 修复结束通话逻辑
- ✅ 修复远程流播放逻辑
- ✅ 修复麦克风/摄像头切换逻辑
- ✅ 更新视频显示元素
- ✅ 创建完整的测试文档

---

## 相关文档

- [网易云信 Web SDK 文档](https://doc.yunxin.163.com/nertc/docs/jAzNzQwNzY?platform=web)
- [TOKEN_SOLUTION.md](./TOKEN_SOLUTION.md) - Token 认证问题解决方案
- [TEST_CHECKLIST.md](./TEST_CHECKLIST.md) - 快速测试清单
- [VIDEO_CALL_TEST_ACCEPTANCE.md](./VIDEO_CALL_TEST_ACCEPTANCE.md) - 完整测试验收文档
