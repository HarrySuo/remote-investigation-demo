/**
 * 网易云信 RTC SDK 真实实现
 * 用于实现真实音视频通话功能
 *
 * 官方文档: https://doc.yunxin.163.com/nertc/docs/DM3MDA4NzQ?platform=web
 */

class NERTCManager {
  constructor() {
    this.client = null
    this.localStream = null
    this.remoteStreams = new Map()
    this.channelName = null
    this.uid = null
    this.isInitialized = false
    this.eventListeners = new Map()
    this.appKey = null
  }

  /**
   * 初始化 SDK
   * @param {Object} config - 配置参数
   * @param {string} config.appKey - 网易云信应用密钥
   */
  async initialize(config) {
    try {
      console.log('初始化网易云信 RTC SDK', config)
      console.log('AppKey:', config.appKey)
      this.appKey = config.appKey

      // 导入 NERTC SDK
      let NERTC
      try {
        const sdkModule = await import('nertc-web-sdk')
        console.log('SDK 导入成功:', sdkModule)
        NERTC = sdkModule.default || sdkModule
      } catch (e) {
        console.error('SDK 导入失败:', e)
        throw new Error('未安装 nertc-web-sdk 包，请先运行: npm install nertc-web-sdk')
      }

      // 检查 SDK 是否正确导入
      if (!NERTC || !NERTC.createClient) {
        throw new Error('NERTC SDK 导入失败，createClient 方法不存在')
      }

      // 创建客户端实例（注意：SDK 使用小写 appkey）
      this.client = NERTC.createClient({
        appkey: this.appKey,
        debug: true
      })

      console.log('RTC 客户端创建成功:', this.client)

      // 设置事件监听
      this.setupEventListeners()

      this.isInitialized = true

      console.log('RTC SDK 初始化成功')

      return {
        success: true,
        message: 'RTC SDK 初始化成功'
      }
    } catch (error) {
      console.error('RTC SDK 初始化失败:', error)
      this.isInitialized = false
      return {
        success: false,
        message: error.message || 'RTC SDK 初始化失败'
      }
    }
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    if (!this.client) return

    // 监听远端用户加入频道
    this.client.on('user-joined', (user) => {
      console.log('远端用户加入频道:', user)
      this.emit('user-joined', user)
    })

    // 监听远端用户离开频道
    this.client.on('user-left', (user) => {
      console.log('远端用户离开频道:', user)
      this.emit('user-left', user)
    })

    // 监听远端流订阅
    this.client.on('stream-subscribed', (data) => {
      console.log('远端流已订阅:', data)
      this.emit('stream-subscribed', data)
    })

    // 监听远端流取消订阅
    this.client.on('stream-unsubscribed', (data) => {
      console.log('远端流已取消订阅:', data)
      this.emit('stream-unsubscribed', data)
    })

    // 监听连接状态变化
    this.client.on('connection-state-change', (state) => {
      console.log('连接状态变化:', state)
      this.emit('connection-state-change', state)
    })

    // 监听错误
    this.client.on('error', (error) => {
      console.error('RTC 错误:', error)
      this.emit('error', error)
    })
  }

  /**
   * 注册事件监听器
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   */
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event).push(callback)
  }

  /**
   * 移除事件监听器
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   */
  off(event, callback) {
    if (this.eventListeners.has(event)) {
      const listeners = this.eventListeners.get(event)
      const index = listeners.indexOf(callback)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  /**
   * 触发事件
   * @param {string} event - 事件名称
   * @param {*} data - 事件数据
   */
  emit(event, data) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        callback(data)
      })
    }
  }

  /**
   * 加入音视频房间
   * @param {Object} options - 房间参数
   * @param {string} options.channelName - 房间名
   * @param {string} options.uid - 用户ID
   * @param {string} options.token - 用户令牌（可选）
   */
  async joinChannel(options) {
    try {
      console.log('加入房间:', options)

      if (!this.isInitialized) {
        throw new Error('SDK 未初始化，请先调用 initialize()')
      }

      if (!this.client) {
        throw new Error('客户端不存在')
      }

      this.channelName = options.channelName
      this.uid = options.uid

      // 加入房间
      await this.client.join({
        channelName: options.channelName,
        uid: options.uid,
        token: options.token || ''
      })

      console.log('成功加入房间:', options.channelName)

      return {
        success: true,
        message: '已成功加入房间'
      }
    } catch (error) {
      console.error('加入房间失败:', error)
      return {
        success: false,
        message: error.message || '加入房间失败'
      }
    }
  }

  /**
   * 离开房间
   */
  async leaveChannel() {
    try {
      console.log('离开房间')

      if (this.client && this.channelName) {
        await this.client.leave()
      }

      this.channelName = null
      this.uid = null

      return {
        success: true,
        message: '已离开房间'
      }
    } catch (error) {
      console.error('离开房间失败:', error)
      return {
        success: false,
        message: error.message || '离开房间失败'
      }
    }
  }

  /**
   * 创建本地音视频流
   * @param {Object} constraints - 媒体约束
   * @param {boolean} constraints.audio - 是否包含音频
   * @param {boolean} constraints.video - 是否包含视频
   * @param {Object} constraints.videoConfig - 视频配置
   */
  async createLocalStream(constraints = { audio: true, video: true }) {
    try {
      console.log('创建本地音视频流', constraints)

      if (!this.client) {
        throw new Error('客户端不存在')
      }

      // 创建本地流
      const stream = this.client.createLocalStream({
        audio: constraints.audio,
        video: constraints.video ? {
          width: 1280,
          height: 720,
          frameRate: 30
        } : false
      })

      // 初始化流（获取摄像头和麦克风权限）
      await stream.init()

      this.localStream = stream

      console.log('本地流创建成功')

      return {
        success: true,
        stream: stream,
        message: '本地流创建成功'
      }
    } catch (error) {
      console.error('创建本地流失败:', error)
      return {
        success: false,
        message: error.message || '创建本地流失败'
      }
    }
  }

  /**
   * 将本地流发布到房间
   */
  async publishLocalStream() {
    try {
      console.log('发布本地流')

      if (!this.localStream) {
        throw new Error('本地流不存在，请先创建本地流')
      }

      if (!this.client) {
        throw new Error('客户端不存在')
      }

      // 发布本地流
      await this.client.publish(this.localStream)

      console.log('本地流发布成功')

      return {
        success: true,
        message: '本地流已发布'
      }
    } catch (error) {
      console.error('发布本地流失败:', error)
      return {
        success: false,
        message: error.message || '发布本地流失败'
      }
    }
  }

  /**
   * 订阅远端流
   * @param {Object} remoteUser - 远端用户对象
   */
  async subscribeRemoteStream(remoteUser) {
    try {
      console.log('订阅远端流:', remoteUser)

      if (!this.client) {
        throw new Error('客户端不存在')
      }

      // 订阅远端流
      const remoteStream = await this.client.subscribe(remoteUser.stream)

      this.remoteStreams.set(remoteUser.uid, remoteStream)

      // 播放远端流
      await remoteStream.play(remoteUser.elementId)

      console.log('远端流订阅成功:', remoteUser.uid)

      return {
        success: true,
        stream: remoteStream,
        message: '远端流已订阅'
      }
    } catch (error) {
      console.error('订阅远端流失败:', error)
      return {
        success: false,
        message: error.message || '订阅远端流失败'
      }
    }
  }

  /**
   * 设置远端流
   * @param {string} userId - 用户ID
   * @param {Object} stream - 音视频流
   */
  setRemoteStream(userId, stream) {
    this.remoteStreams.set(userId, stream)
  }

  /**
   * 获取远端流
   * @param {string} userId - 用户ID
   */
  getRemoteStream(userId) {
    return this.remoteStreams.get(userId)
  }

  /**
   * 开启/关闭本地视频
   * @param {boolean} enabled - 是否开启
   */
  async setLocalVideoEnabled(enabled) {
    try {
      if (this.localStream) {
        const videoTrack = this.localStream.getVideoTrack()
        if (videoTrack) {
          if (enabled) {
            await videoTrack.setEnabled(true)
          } else {
            await videoTrack.setEnabled(false)
          }
        }
      }

      return {
        success: true,
        message: enabled ? '视频已开启' : '视频已关闭'
      }
    } catch (error) {
      console.error('设置本地视频状态失败:', error)
      return {
        success: false,
        message: error.message
      }
    }
  }

  /**
   * 开启/关闭本地音频
   * @param {boolean} enabled - 是否开启
   */
  async setLocalAudioEnabled(enabled) {
    try {
      if (this.localStream) {
        const audioTrack = this.localStream.getAudioTrack()
        if (audioTrack) {
          if (enabled) {
            await audioTrack.setEnabled(true)
          } else {
            await audioTrack.setEnabled(false)
          }
        }
      }

      return {
        success: true,
        message: enabled ? '音频已开启' : '音频已静音'
      }
    } catch (error) {
      console.error('设置本地音频状态失败:', error)
      return {
        success: false,
        message: error.message
      }
    }
  }

  /**
   * 切换摄像头
   */
  async switchCamera() {
    try {
      if (!this.localStream) {
        throw new Error('本地流不存在')
      }

      const videoTrack = this.localStream.getVideoTrack()
      if (!videoTrack) {
        throw new Error('没有视频轨道')
      }

      await videoTrack.switchDevice('videoinput')

      return {
        success: true,
        message: '摄像头已切换'
      }
    } catch (error) {
      console.error('切换摄像头失败:', error)
      return {
        success: false,
        message: error.message
      }
    }
  }

  /**
   * 清理资源
   */
  cleanup() {
    // 取消发布本地流
    if (this.localStream && this.client) {
      this.client.unpublish(this.localStream).catch(err => {
        console.error('取消发布失败:', err)
      })
    }

    // 停止本地流
    if (this.localStream) {
      this.localStream.destroy().catch(err => {
        console.error('销毁本地流失败:', err)
      })
      this.localStream = null
    }

    // 清理远端流
    this.remoteStreams.forEach((stream, userId) => {
      stream.stop()
      stream.destroy().catch(err => {
        console.error('销毁远端流失败:', err)
      })
    })
    this.remoteStreams.clear()

    // 离开频道
    if (this.channelName && this.client) {
      this.client.leave().catch(err => {
        console.error('离开频道失败:', err)
      })
    }

    // 清除事件监听
    this.eventListeners.clear()

    this.channelName = null
    this.uid = null
  }

  /**
   * 获取通话统计信息
   */
  async getStats() {
    try {
      if (!this.client) {
        return null
      }

      const stats = await this.client.getStats()
      return stats
    } catch (error) {
      console.error('获取统计信息失败:', error)
      return null
    }
  }

  /**
   * 获取当前连接状态
   */
  getConnectionState() {
    return {
      isInitialized: this.isInitialized,
      channelName: this.channelName,
      uid: this.uid,
      hasLocalStream: !!this.localStream,
      remoteStreamCount: this.remoteStreams.size
    }
  }
}

// 导出单例
export default new NERTCManager()
