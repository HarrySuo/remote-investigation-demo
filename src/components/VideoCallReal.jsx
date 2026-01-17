import React, { useState, useRef, useEffect } from 'react'
import { message } from 'antd'

function VideoCallReal({ taskData, onComplete, onPrev, role = 'investigator', buttonText = '发起通话' }) {
  const [callStatus, setCallStatus] = useState('idle')
  const [duration, setDuration] = useState(0)
  const [micEnabled, setMicEnabled] = useState(true)
  const [cameraEnabled, setCameraEnabled] = useState(true)
  const [remoteUsers, setRemoteUsers] = useState([])

  // 智能语音处理模块状态
  const [transcriptionEnabled, setTranscriptionEnabled] = useState(true)
  const [transcriptions, setTranscriptions] = useState([])
  const [emotionAnalysis, setEmotionAnalysis] = useState('正常')
  const [sensitiveWords, setSensitiveWords] = useState([])
  const [recommendedQuestions, setRecommendedQuestions] = useState([])
  
  // 多模态识别状态
  const [multimodalRecognition, setMultimodalRecognition] = useState({
    facialExpression: '未检测',
    bodyLanguage: '未检测',
    environment: '未检测',
    faceDetection: {
      faceCount: 1,
      faceInFrame: true,
      multipleFaces: false
    },
    overall: '正常'
  })
  const [recognitionHistory, setRecognitionHistory] = useState([])
  
  // 音视频质量检测状态
  const [qualityMetrics, setQualityMetrics] = useState({
    networkLatency: 0,
    packetLoss: 0,
    videoFrameRate: 0,
    videoResolution: '',
    audioQuality: '正常',
    recordingStatus: '未录制',
    recordingDuration: 0,
    audioMuted: false,
    videoBlackScreen: false,
    transcodingStatus: '正常'
  })
  const [qualityWarnings, setQualityWarnings] = useState([])
  
  // 实时纪要总结状态
  const [meetingSummary, setMeetingSummary] = useState({
    overallRisk: '低',
    financialRisk: '低',
    operationalRisk: '低',
    complianceRisk: '低',
    riskPoints: [],
    recommendations: [],
    summaryText: '等待对话数据...'
  })
  const [summaryRefreshKey, setSummaryRefreshKey] = useState(0)

  // 定位核验状态
  const [locationCheck, setLocationCheck] = useState({
    status: 'pending', // pending, checking, completed, failed
    licenseAddress: '',
    gpsAddress: '',
    accuracy: '',
    difference: 0,
    match: false,
    checkTime: null
  })

  const localVideoRef = useRef(null)
  const timerRef = useRef(null)
  const transcriptionPhaseRef = useRef('greeting')
  const qualityCheckTimerRef = useRef(null)

  const config = {
    appKey: import.meta.env.VITE_NERTC_APP_KEY || 'ece52ee2a340cc42fb834ae04aced627',
    channelName: import.meta.env.VITE_NERTC_CHANNEL_NAME || 'remote_demonstration_room',
    uid: role === 'investigator'
      ? (import.meta.env.VITE_INVESTIGATOR_UID || '1001')
      : (import.meta.env.VITE_CUSTOMER_UID || '2001'),
    token: undefined
  }

  const [nertc, setNertc] = useState(null)
  const [localStream, setLocalStream] = useState(null)

  // 分阶段模拟语音转写定时器
  useEffect(() => {
    if (callStatus === 'connected' && transcriptionEnabled) {
      // 分阶段对话内容
      const phaseConversations = {
        greeting: [
          { text: '您好，我是恒丰银行的尽调员，今天来做远程尽职调查', speaker: 'investigator' },
          { text: '您好，欢迎，请问我应该了解哪些情况？', speaker: 'customer', riskLevel: 'low' },
          { text: '我们需要了解一下贵公司目前的经营状况和财务情况', speaker: 'investigator' },
          { text: '好的，没问题，我们公司现在一切正常', speaker: 'customer', riskLevel: 'low' }
        ],
        business: [
          { text: '请介绍一下公司目前的主要业务和产品', speaker: 'investigator' },
          { text: '我们公司主要从事机械加工和金属制品制造，主要客户是汽车行业', speaker: 'customer', riskLevel: 'low' },
          { text: '今年的订单量和销售额怎么样？', speaker: 'investigator' },
          { text: '今年的订单量略有下降，销售额下降了15%左右', speaker: 'customer', riskLevel: 'medium' },
          { text: '下降的主要原因是什么？', speaker: 'investigator' },
          { text: '可能是市场环境不太好，一些客户缩减了采购', speaker: 'customer', riskLevel: 'medium' },
          { text: '主要客户占比是多少？', speaker: 'investigator' },
          { text: '前三大客户占比约60%', speaker: 'customer', riskLevel: 'low' },
          { text: '目前库存情况如何？', speaker: 'investigator' },
          { text: '库存有些积压，大概比正常水平高出30%', speaker: 'customer', riskLevel: 'medium' }
        ],
        risk: [
          { text: '公司资金周转情况怎么样？', speaker: 'investigator' },
          { text: '资金周转还可以，就是有点紧张', speaker: 'customer', riskLevel: 'medium' },
          { text: '有没有出现拖欠货款或者资金链方面的问题？', speaker: 'investigator' },
          { text: '这个嘛...怎么说呢，偶尔会有些延迟，但不是很多', speaker: 'customer', riskLevel: 'high', emotion: '紧张/犹豫' },
          { text: '最近有没有收到诉讼或者仲裁？', speaker: 'investigator' },
          { text: '有一两个小的合同纠纷，应该影响不大', speaker: 'customer', riskLevel: 'high', emotion: '略显紧张' },
          { text: '员工情况怎么样？有没有裁员？', speaker: 'investigator' },
          { text: '前段时间确实裁了部分员工，现在稍微稳定了', speaker: 'customer', riskLevel: 'high', emotion: '紧张' },
          { text: '公司目前有什么具体的困难吗？', speaker: 'investigator' },
          { text: '主要就是资金压力比较大，需要一些周转资金', speaker: 'customer', riskLevel: 'high', emotion: '紧张/犹豫' },
          { text: '有没有考虑过资产抵押或者其他融资方式？', speaker: 'investigator' },
          { text: '考虑过，但现在的抵押物已经差不多了', speaker: 'customer', riskLevel: 'high', emotion: '紧张' }
        ]
      }

      let phaseIndex = 0
      let conversationIndex = 0
      let currentPhase = 'greeting'

      const interval = setInterval(() => {
        const conversations = phaseConversations[currentPhase]
        
        if (conversationIndex < conversations.length) {
          const t = conversations[conversationIndex]
          addTranscription(t.text, t.speaker, t.riskLevel)
          
          if (t.emotion) {
            setEmotionAnalysis(t.emotion)
          }
          
          conversationIndex++
        } else {
          // 切换到下一阶段
          phaseIndex++
          if (phaseIndex < Object.keys(phaseConversations).length) {
            currentPhase = Object.keys(phaseConversations)[phaseIndex]
            conversationIndex = 0
          } else {
            clearInterval(interval)
          }
        }
      }, 2000) // 每2秒添加一条

      return () => clearInterval(interval)
    }
  }, [callStatus, transcriptionEnabled])



  useEffect(() => {
    let mounted = true
    const initRTC = async () => {
      try {
        const NERTC = await import('nertc-web-sdk')
        const client = NERTC.default.createClient({
          appkey: config.appKey,
          debug: true,
          // 添加错误监听
          onError: (error) => {
            console.error('NERTC SDK 错误:', error)
            if (error.code === 10461) {
              message.error('网络连接失败，请检查网络或稍后重试。错误码: 10461 (LBS_REQUEST_ERROR)')
            } else {
              message.error(`RTC 错误: ${error.message || error.code}`)
            }
          }
        })

        // 监听错误事件
        client.on('error', (error) => {
          console.error('NERTC 客户端错误:', error)
          if (error.code === 10461 || (error.message && error.message.includes('10461'))) {
            message.error('网络请求失败 (LBS 10461)，可能原因：1) 网络连接问题 2) 需要 HTTPS 环境 3) 防火墙阻止')
          }
        })

        // 监听连接状态变化
        client.on('connection-state-change', (state) => {
          console.log('连接状态变化:', state)
          if (state === 'failed' || state === 'disconnected') {
            message.warning('连接状态异常: ' + state)
          }
        })

        // 监听远端流加入事件
        client.on('stream-added', async (event) => {
          console.log('检测到远端流加入事件:', event)

          // NERTC SDK v5.x 的 stream-added 事件传递的是 {stream: RemoteStream, mediaType: 'audio'|'video'}
          // audio 和 video 会分别触发一次事件，我们只需要在 video 事件时处理
          if (event.mediaType !== 'video') {
            console.log('跳过非视频流事件:', event.mediaType)
            return
          }

          const remoteStream = event.stream
          if (!remoteStream) {
            console.error('无法获取远端流对象')
            return
          }

          const uid = remoteStream.getId ? remoteStream.getId() : (event.uid || null)
          if (!uid) {
            console.error('无法获取远端用户 UID')
            return
          }

          console.log('远端用户 UID:', uid)
          console.log('远端媒体类型:', event.mediaType)

          try {
            // 订阅远端流
            await client.subscribe(remoteStream)
            console.log('订阅远端流成功:', remoteStream)

            // 为远端流创建唯一ID
            const remoteId = `remote-${uid}`
            console.log('远端视频元素ID:', remoteId)

            // 添加到 state，触发渲染 video 元素
            setRemoteUsers(prev => {
              // 检查是否已存在该用户
              if (prev.some(u => u.uid === uid)) {
                console.log('用户已存在，跳过添加')
                return prev
              }
              return [...prev, { uid, elementId: remoteId, stream: remoteStream }]
            })

            // 等待 DOM 更新后播放视频
            setTimeout(async () => {
              try {
                console.log('准备播放远端视频:', remoteId)

                // 直接使用原生 MediaStream API 播放，更可靠
                const videoEl = document.getElementById(remoteId)
                if (videoEl && remoteStream) {
                  const videoTrack = remoteStream.getVideoTrack ? remoteStream.getVideoTrack() : null
                  const audioTrack = remoteStream.getAudioTrack ? remoteStream.getAudioTrack() : null
                  const mediaStream = new MediaStream()
                  if (videoTrack) mediaStream.addTrack(videoTrack)
                  if (audioTrack) mediaStream.addTrack(audioTrack)

                  videoEl.srcObject = mediaStream

                  // 确保视频元素有正确的尺寸
                  if (videoEl.offsetWidth === 0 || videoEl.offsetHeight === 0) {
                    console.log('视频元素尺寸为0，强制设置尺寸')
                    videoEl.style.width = '100%'
                    videoEl.style.height = '100%'
                  }

                  await videoEl.play()
                  console.log('远端视频播放成功（原生方式）')
                  message.success('对方已加入通话')
                } else {
                  console.error('找不到视频元素或远端流')
                  throw new Error('Video element or stream not found')
                }
              } catch (error) {
                console.error('播放远端视频失败:', error)
                message.error('播放对方视频失败')
              }
            }, 500)
          } catch (error) {
            console.error('订阅远端流失败:', error)
            message.error('订阅对方视频流失败')
          }
        })

        // 监听远端流离开事件
        client.on('stream-removed', (event) => {
          console.log('远端流已离开:', event)
          const remoteStream = event.stream
          const uid = remoteStream ? (remoteStream.getId ? remoteStream.getId() : null) : (event.uid || null)
          if (uid) {
            setRemoteUsers(prev => prev.filter(s => s.uid !== uid))
            message.info('对方已离开通话')
          }
        })

        if (mounted) {
          setNertc(client)
          message.success('RTC SDK 初始化成功')
        }
      } catch (error) {
        console.error('RTC SDK 初始化失败:', error)
        message.error('RTC SDK 初始化失败: ' + error.message)
      }
    }
    initRTC()
    return () => {
      mounted = false
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  const handleStartCall = async () => {
    try {
      console.log('========== 开始发起通话 ==========')
      if (!nertc) {
        throw new Error('SDK 未初始化')
      }
      setCallStatus('connecting')
      message.info('正在连接音视频房间...')

      const NERTC = await import('nertc-web-sdk')
      console.log('NERTC SDK 导入成功')

      // 加入房间，添加更详细的错误处理
      try {
      await nertc.join({
        channelName: config.channelName,
        uid: config.uid,
        token: config.token || undefined
      })
      } catch (joinError) {
        console.error('加入房间失败:', joinError)
        // 检查是否是代理连接错误
        const errorMessage = joinError.message || ''
        const errorStack = joinError.stack || ''
        if (errorMessage.includes('ERR_PROXY_CONNECTION_FAILED') || 
            errorStack.includes('ERR_PROXY_CONNECTION_FAILED') ||
            errorMessage.includes('proxy')) {
          throw new Error('代理连接失败 (ERR_PROXY_CONNECTION_FAILED)。请检查：1) 浏览器代理设置是否正确 2) 系统代理配置是否正常 3) 如果不需要代理，请禁用代理后重试 4) 如果需要代理，请确保代理服务器正常工作')
        }
        // 如果是 LBS 错误，提供更详细的提示
        if (joinError.code === 10461 || (errorMessage && errorMessage.includes('10461'))) {
          throw new Error('网络连接失败 (LBS 10461)。可能原因：1) 代理连接失败 - 请检查浏览器/系统代理设置 2) 网络连接问题 - 尝试切换网络 3) 防火墙阻止 - 检查防火墙设置 4) 网易云信控制台配置 - 确认 AppKey 和安全模式设置')
        }
        throw joinError
      }
      console.log('成功加入房间:', config.channelName)

      const stream = NERTC.default.createStream({
        audio: true,
        video: {
          width: 1280,
          height: 720,
          frameRate: 30
        }
      })
      console.log('创建本地流成功')

      // 先手动请求摄像头权限
      try {
        console.log('手动请求摄像头权限...')
        const testStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        console.log('摄像头权限请求成功')
        // 关闭测试流
        testStream.getTracks().forEach(track => track.stop())
      } catch (permError) {
        console.error('摄像头权限请求失败:', permError)
        message.error('无法访问摄像头，请在浏览器设置中允许摄像头权限')
        throw new Error('Camera permission denied')
      }

      // 初始化流（获取摄像头和麦克风权限）
      console.log('开始初始化本地流...')
      try {
        await stream.init()
        console.log('本地流初始化成功')
      } catch (error) {
        console.error('本地流初始化失败:', error)
        throw error
      }

      console.log('流初始化完成，准备设置本地流状态')
      setLocalStream(stream)
      console.log('已调用 setLocalStream')

      // 等待一小段时间确保 DOM 更新
      await new Promise(resolve => setTimeout(resolve, 100))
      console.log('DOM 更新等待完成，localVideoRef.current:', localVideoRef.current)
      
      // 检查 video 元素是否存在
      const videoElement = document.getElementById('local-video')
      console.log('通过 document.getElementById 找到的 video 元素:', videoElement)
      if (!videoElement) {
        console.error('错误：找不到 id 为 "local-video" 的 video 元素')
        message.error('找不到视频播放元素，请刷新页面重试')
        throw new Error('video element not found')
      }

      // 播放本地视频流 - 使用原生方式
      try {
        console.log('准备播放本地视频流...')
        console.log('stream 对象:', stream)
        
        // 从 SDK 流中获取原生 MediaStream
        // NERTC SDK 的 stream 对象通常有 _tracks 或 tracks 属性
        const mediaStream = new MediaStream()
        
        // 尝试获取视频轨道
        const videoTrack = stream.getVideoTrack ? stream.getVideoTrack() : null
        const audioTrack = stream.getAudioTrack ? stream.getAudioTrack() : null
        
        console.log('videoTrack:', videoTrack ? '已获取' : '未获取')
        console.log('audioTrack:', audioTrack ? '已获取' : '未获取')
        
        if (videoTrack) {
          mediaStream.addTrack(videoTrack)
        }
        if (audioTrack) {
          mediaStream.addTrack(audioTrack)
        }
        
        // 检查是否成功创建 MediaStream
        if (mediaStream.getTracks().length === 0) {
          console.error('未能获取任何媒体轨道')
          message.error('无法获取摄像头和麦克风数据')
          throw new Error('No media tracks found')
        }
        
        console.log('MediaStream 创建成功，track数量:', mediaStream.getTracks().length)
        
        // 将 MediaStream 绑定到 video 元素
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = mediaStream
          console.log('已设置 srcObject')
          
          // 尝试播放
          await localVideoRef.current.play()
          console.log('本地视频播放成功（原生方式）')
          
          // 播放后检查 video 元素状态
          setTimeout(() => {
            const videoEl = document.getElementById('local-video')
            if (videoEl) {
              console.log('===== video 元素状态检查（原生方式）=====')
              console.log('readyState:', videoEl.readyState)
              console.log('videoWidth:', videoEl.videoWidth)
              console.log('videoHeight:', videoEl.videoHeight)
              console.log('currentTime:', videoEl.currentTime)
              console.log('paused:', videoEl.paused)
              console.log('muted:', videoEl.muted)
              console.log('srcObject:', videoEl.srcObject)
              console.log('srcObject tracks:', videoEl.srcObject ? videoEl.srcObject.getTracks().length : 'null')
              console.log('===== video 元素状态检查结束 =====')
            }
          }, 500)
        } else {
          console.error('localVideoRef.current 为空')
          message.error('视频元素未就绪')
          throw new Error('Video element not found')
        }
      } catch (error) {
        console.error('播放本地视频流失败:', error)
        console.error('错误详情:', error.stack)
        message.error('播放本地视频流失败: ' + error.message)
        throw error
      }

      await nertc.publish(stream)

      setCallStatus('connected')
      message.success('已加入房间，可以开始视频通话')

      // 初始化质量检测指标
      setQualityMetrics(prev => ({
        ...prev,
        videoResolution: '1280x720',
        recordingStatus: '录制中'
      }))

      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1)
      }, 1000)
    } catch (err) {
      console.error('发起通话失败:', err)
      message.error('发起通话失败: ' + err.message)
      setCallStatus('idle')
    }
  }

  const handleEndCall = async () => {
    try {


      if (localStream) {
        await nertc.unpublish(localStream)
        localStream.stop()
        localStream.destroy()
        setLocalStream(null)
      }

      if (nertc) {
        await nertc.leave()
      }

      setCallStatus('ended')

      if (timerRef.current) {
        clearInterval(timerRef.current)
      }

      if (qualityCheckTimerRef.current) {
        clearInterval(qualityCheckTimerRef.current)
      }

      setQualityMetrics(prev => ({
        ...prev,
        recordingStatus: '录制结束'
      }))

      message.success('通话已结束')
      onComplete({
        duration: duration
      })
    } catch (err) {
      console.error('结束通话失败:', err)
      message.error('结束通话失败')
    }
  }

  const toggleMic = async () => {
    try {
      if (!localStream) {
        message.warning('本地流未创建')
        return
      }

      const newMicState = !micEnabled
      const audioTrack = localStream.getAudioTrack ? localStream.getAudioTrack() : null

      if (audioTrack) {
        audioTrack.enabled = newMicState
        console.log('音频轨道状态已切换:', newMicState)

        // 更新本地视频的 srcObject 以反映变化
        if (localVideoRef.current && localVideoRef.current.srcObject) {
          const mediaStream = localVideoRef.current.srcObject
          const tracks = mediaStream.getTracks()
          tracks.forEach(track => {
            if (track.kind === 'audio') {
              track.enabled = newMicState
            }
          })
        }

        setMicEnabled(newMicState)
        message.success(newMicState ? '音频已开启' : '音频已静音')
      } else {
        console.error('无法获取音频轨道')
        message.error('切换麦克风失败：无法获取音频轨道')
      }
    } catch (err) {
      console.error('切换麦克风失败:', err)
      message.error('切换麦克风失败: ' + err.message)
    }
  }

  const toggleCamera = async () => {
    try {
      if (!localStream) {
        message.warning('本地流未创建')
        return
      }

      const newCameraState = !cameraEnabled
      const videoTrack = localStream.getVideoTrack ? localStream.getVideoTrack() : null

      if (videoTrack) {
        videoTrack.enabled = newCameraState
        console.log('视频轨道状态已切换:', newCameraState)

        // 更新本地视频的 srcObject 以反映变化
        if (localVideoRef.current && localVideoRef.current.srcObject) {
          const mediaStream = localVideoRef.current.srcObject
          const tracks = mediaStream.getTracks()
          tracks.forEach(track => {
            if (track.kind === 'video') {
              track.enabled = newCameraState
            }
          })
        }

        setCameraEnabled(newCameraState)
        message.success(newCameraState ? '视频已开启' : '视频已关闭')
      } else {
        console.error('无法获取视频轨道')
        message.error('切换摄像头失败：无法获取视频轨道')
      }
    } catch (err) {
      console.error('切换摄像头失败:', err)
      message.error('切换摄像头失败: ' + err.message)
    }
  }

  // 智能语音处理功能
  const addTranscription = (text, speaker, riskLevel = 'low') => {
    const newTranscription = {
      id: Date.now(),
      text,
      speaker,
      riskLevel,
      timestamp: new Date().toLocaleTimeString()
    }
    setTranscriptions(prev => [...prev, newTranscription].slice(-20)) // 只保留最近20条

    // 模拟关键信息提取
    extractKeyInfo(text)

    // 模拟敏感词检测
    checkSensitiveWords(text)

    // 模拟情绪分析
    analyzeEmotion(text, speaker)
    
    // 多模态情绪分析
    if (speaker === 'customer') {
      analyzeMultimodalEmotion(text, riskLevel)
    }
    
    // 实时风险分析
    analyzeMeetingSummary(transcriptions)
  }

  const extractKeyInfo = (text) => {
    // 模拟命名实体识别
    const entities = []
    const patterns = {
      money: /(\d+\.?\d*\s*[万千百]+|¥\d+\.?\d*|\$\d+\.?\d*)/g,
      date: /(\d{4}年\d{1,2}月\d{1,2}日|\d{4}-\d{1,2}-\d{1,2})/g,
      percent: /(\d+\.?\d*\s*%)/g
    }

    for (const [type, pattern] of Object.entries(patterns)) {
      const matches = text.match(pattern)
      if (matches) {
        matches.forEach(match => {
          entities.push({ type, value: match })
        })
      }
    }

    if (entities.length > 0) {
      console.log('提取到关键信息:', entities)
    }
  }

  const checkSensitiveWords = (text) => {
    const riskWords = {
      level1: ['资金链断裂', '资不抵债', '濒临破产', '拖欠工资', '拖欠货款', '诉讼', '仲裁', '查封', '冻结', '失信被执行人', '停产', '倒闭', '关门', '搬迁', '裁员', '虚假', '造假', '隐瞒', '伪造'],
      level2: ['困难', '下滑', '减少', '延期', '推迟', '积压', '周转', '压力', '挑战']
    }

    const found = []
    riskWords.level1.forEach(word => {
      if (text.includes(word)) {
        found.push({ word, level: '一级风险' })
      }
    })

    riskWords.level2.forEach(word => {
      if (text.includes(word)) {
        found.push({ word, level: '二级风险' })
      }
    })

    if (found.length > 0) {
      console.log('检测到敏感词:', found)
      setSensitiveWords(prev => [...prev, ...found].slice(-10))
      message.warning(`检测到风险词: ${found[0].word}`)
    }
  }

  const analyzeEmotion = (text, speaker) => {
    // 模拟情绪分析
    const uncertainWords = ['可能', '大概', '应该', '也许', '差不多', '估计']
    const fuzzyWords = ['一些', '有点', '好像', '感觉', '一般']
    const avoidanceWords = ['这个嘛', '怎么说呢', '怎么说', '那个', '嗯']

    let score = 0
    uncertainWords.forEach(word => { if (text.includes(word)) score += 10 })
    fuzzyWords.forEach(word => { if (text.includes(word)) score += 5 })
    avoidanceWords.forEach(word => { if (text.includes(word)) score += 15 })

    if (speaker === 'customer') {
      if (score >= 30) {
        setEmotionAnalysis('紧张/犹豫')
        message.warning('检测到受访者情绪异常')
      } else if (score >= 10) {
        setEmotionAnalysis('略显紧张')
      } else {
        setEmotionAnalysis('正常')
      }
    }
  }

  // 多模态识别分析
  const analyzeMultimodalEmotion = (text, riskLevel) => {
    // 模拟表情识别
    const facialExpressions = ['平静', '微笑', '紧张', '皱眉', '焦虑']
    const expressionWeights = {
      low: [0.6, 0.3, 0.1, 0.0, 0.0],
      medium: [0.3, 0.2, 0.3, 0.1, 0.1],
      high: [0.1, 0.1, 0.3, 0.3, 0.2]
    }
    const expressionWeight = expressionWeights[riskLevel] || expressionWeights.low
    const randomExpression = Math.random()
    let cumulative = 0
    let detectedExpression = facialExpressions[0]
    for (let i = 0; i < expressionWeight.length; i++) {
      cumulative += expressionWeight[i]
      if (randomExpression <= cumulative) {
        detectedExpression = facialExpressions[i]
        break
      }
    }

    // 模拟肢体语言识别
    const bodyLanguages = ['放松', '坐直', '手势频繁', '身体僵硬', '频繁摸脸']
    const bodyWeight = expressionWeight
    const randomBody = Math.random()
    cumulative = 0
    let detectedBody = bodyLanguages[0]
    for (let i = 0; i < bodyWeight.length; i++) {
      cumulative += bodyWeight[i]
      if (randomBody <= cumulative) {
        detectedBody = bodyLanguages[i]
        break
      }
    }

    // 模拟环境识别
    const environments = ['整洁有序', '略显凌乱', '文件堆积', '灯光昏暗', '背景异常']
    const envWeight = expressionWeight
    const randomEnv = Math.random()
    cumulative = 0
    let detectedEnv = environments[0]
    for (let i = 0; i < envWeight.length; i++) {
      cumulative += envWeight[i]
      if (randomEnv <= cumulative) {
        detectedEnv = environments[i]
        break
      }
    }

    // 模拟人脸检测
    const faceInFrame = Math.random() > 0.95 ? false : true
    const multipleFaces = Math.random() > 0.9 ? true : false
    const faceCount = multipleFaces ? (Math.floor(Math.random() * 2) + 2) : (faceInFrame ? 1 : 0)

    // 综合评估
    let overall = '正常'
    if (riskLevel === 'high' || detectedExpression === '焦虑' || detectedBody === '身体僵硬' || !faceInFrame || multipleFaces) {
      overall = '异常'
    } else if (riskLevel === 'medium' || detectedExpression === '紧张' || detectedBody === '频繁摸脸') {
      overall = '关注'
    }

    const newRecognition = {
      facialExpression: detectedExpression,
      bodyLanguage: detectedBody,
      environment: detectedEnv,
      faceDetection: {
        faceCount,
        faceInFrame,
        multipleFaces
      },
      overall
    }

    setMultimodalRecognition(newRecognition)

    // 记录历史
    setRecognitionHistory(prev => [...prev.slice(-9), { ...newRecognition, timestamp: new Date().toLocaleTimeString() }])
  }

  // 实时会议纪要总结
  const analyzeMeetingSummary = (allTranscriptions) => {
    const customerResponses = allTranscriptions.filter(t => t.speaker === 'customer')
    
    if (customerResponses.length === 0) return

    let financialScore = 0
    let operationalScore = 0
    let complianceScore = 0
    const riskPoints = []
    const recommendations = []

    // 财务风险分析
    const financialIndicators = {
      high: ['资金链', '拖欠', '资金紧张', '周转困难', '抵押物', '融资'],
      medium: ['下降', '减少', '压力', '积压', '延期']
    }

    customerResponses.forEach(t => {
      financialIndicators.high.forEach(word => {
        if (t.text.includes(word)) {
          financialScore += 20
          riskPoints.push({ type: '财务风险', level: '高', content: `检测到关键词: "${word}"` })
        }
      })
      financialIndicators.medium.forEach(word => {
        if (t.text.includes(word)) {
          financialScore += 10
          riskPoints.push({ type: '财务风险', level: '中', content: `检测到关键词: "${word}"` })
        }
      })
    })

    // 经营风险分析
    const operationalIndicators = {
      high: ['裁员', '停产', '倒闭', '搬迁', '订单下降'],
      medium: ['库存', '客户占比', '市场环境']
    }

    customerResponses.forEach(t => {
      operationalIndicators.high.forEach(word => {
        if (t.text.includes(word)) {
          operationalScore += 20
          riskPoints.push({ type: '经营风险', level: '高', content: `检测到关键词: "${word}"` })
        }
      })
      operationalIndicators.medium.forEach(word => {
        if (t.text.includes(word)) {
          operationalScore += 10
          if (word === '库存' && t.text.includes('积压')) {
            riskPoints.push({ type: '经营风险', level: '中', content: '库存积压风险' })
          }
          if (word === '客户占比' && (t.text.includes('60') || t.text.includes('50'))) {
            riskPoints.push({ type: '经营风险', level: '中', content: '客户集中度过高' })
          }
        }
      })
    })

    // 合规风险分析
    const complianceIndicators = {
      high: ['诉讼', '仲裁', '查封', '冻结', '失信', '纠纷'],
      medium: ['合同', '手续', '资质']
    }

    customerResponses.forEach(t => {
      complianceIndicators.high.forEach(word => {
        if (t.text.includes(word)) {
          complianceScore += 20
          riskPoints.push({ type: '合规风险', level: '高', content: `检测到关键词: "${word}"` })
        }
      })
    })

    // 根据风险分数评级
    const getRiskLevel = (score) => {
      if (score >= 40) return '高'
      if (score >= 20) return '中'
      return '低'
    }

    const financialRisk = getRiskLevel(financialScore)
    const operationalRisk = getRiskLevel(operationalScore)
    const complianceRisk = getRiskLevel(complianceScore)

    // 综合风险评级
    let overallRisk = '低'
    const totalScore = financialScore + operationalScore + complianceScore
    if (totalScore >= 60) overallRisk = '高'
    else if (totalScore >= 30) overallRisk = '中'

    // 生成建议
    if (financialRisk === '高') {
      recommendations.push('建议核查企业财务报表，重点关注现金流情况')
      recommendations.push('要求提供近6个月的银行流水')
    }
    if (operationalRisk === '高') {
      recommendations.push('建议实地考察生产经营状况')
      recommendations.push('核实主要客户及合同执行情况')
    }
    if (complianceRisk === '高') {
      recommendations.push('建议查询企业涉诉、被执行信息')
      recommendations.push('核实相关证照及资质证书有效性')
    }
    if (recommendations.length === 0) {
      recommendations.push('建议持续关注企业经营动态')
    }

    // 生成纪要总结文本
    const summaryText = generateMeetingSummaryText(customerResponses, riskPoints, overallRisk)

    setMeetingSummary({
      overallRisk,
      financialRisk,
      operationalRisk,
      complianceRisk,
      riskPoints: riskPoints.slice(-10),
      recommendations: recommendations.slice(-5),
      summaryText
    })
  }

  // 生成会议纪要文本
  const generateMeetingSummaryText = (customerResponses, riskPoints, overallRisk) => {
    const businessLines = customerResponses.find(t => t.text.includes('机械加工'))?.text || '客户表示从事制造业'
    const orderSituation = customerResponses.find(t => t.text.includes('订单'))?.text || '订单情况未详细说明'
    const financialSituation = customerResponses.find(t => t.text.includes('资金'))?.text || '财务状况待核实'
    const employeeSituation = customerResponses.find(t => t.text.includes('员工'))?.text || '员工情况未提及'
    
    const riskSummary = riskPoints.length > 0 
      ? `在尽调过程中，检测到${riskPoints.length}处风险点，包括：${riskPoints.slice(0, 3).map(p => p.content).join('、')}等。`
      : '未发现明显风险点。'
    
    const overallAssessment = overallRisk === '高'
      ? '综合评估，企业存在较高风险，建议加强尽调深度，重点关注财务和经营状况。'
      : overallRisk === '中'
      ? '综合评估，企业存在一定风险，建议持续关注并补充相关资料。'
      : '综合评估，企业整体风险较低，尽调过程正常。'

    return `【企业情况】${businessLines}。\n【经营状况】${orderSituation}，${financialSituation}，${employeeSituation}。\n【风险提示】${riskSummary}${overallAssessment}`
  }

  // 刷新会议纪要
  const refreshMeetingSummary = () => {
    setSummaryRefreshKey(prev => prev + 1)
    analyzeMeetingSummary(transcriptions)
    message.success('纪要已刷新')
  }

  const getRecommendedQuestions = () => {
    // 根据转录内容推荐问题
    const questions = [
      '请介绍一下公司目前的经营情况',
      '公司今年的订单量如何？',
      '主要客户有哪些？是否过于集中？',
      '目前库存情况如何？',
      '公司资金周转情况怎么样？',
      '有哪些财务风险点需要注意？',
      '公司未来发展规划是什么？'
    ]

    setRecommendedQuestions(questions)
  }

  // 质量检测定时器
  useEffect(() => {
    if (callStatus === 'connected') {
      qualityCheckTimerRef.current = setInterval(() => {
        // 模拟网络延迟波动 (20-100ms)
        const latency = Math.floor(Math.random() * 80) + 20
        
        // 模拟丢包率波动 (0-3%)
        const packetLoss = Math.floor(Math.random() * 30) / 10
        
        // 模拟帧率波动 (25-30fps)
        const frameRate = Math.floor(Math.random() * 5) + 25
        
        // 模拟音频质量检测
        const audioQuality = Math.random() > 0.9 ? '异常' : '正常'
        
        // 模拟静音状态 (偶尔出现)
        const audioMuted = Math.random() > 0.95 ? true : false
        
        // 模拟黑白屏 (偶尔出现)
        const videoBlackScreen = Math.random() > 0.95 ? true : false
        
        // 模拟转码状态 (偶尔出现异常)
        const transcodingStatus = Math.random() > 0.95 ? '异常' : '正常'

        setQualityMetrics(prev => ({
          ...prev,
          networkLatency: latency,
          packetLoss,
          videoFrameRate: frameRate,
          audioQuality,
          audioMuted,
          videoBlackScreen,
          transcodingStatus,
          recordingDuration: duration
        }))

        // 质量异常提醒
        const warnings = []
        if (latency > 80) {
          warnings.push({
            type: 'network',
            message: `网络延迟过高: ${latency}ms`,
            time: new Date().toLocaleTimeString()
          })
        }
        if (packetLoss > 2) {
          warnings.push({
            type: 'network',
            message: `丢包率过高: ${packetLoss}%`,
            time: new Date().toLocaleTimeString()
          })
        }
        if (audioQuality === '异常') {
          warnings.push({
            type: 'audio',
            message: '音频质量异常',
            time: new Date().toLocaleTimeString()
          })
        }
        if (audioMuted) {
          warnings.push({
            type: 'audio',
            message: '检测到静音状态',
            time: new Date().toLocaleTimeString()
          })
        }
        if (videoBlackScreen) {
          warnings.push({
            type: 'video',
            message: '检测到视频黑屏',
            time: new Date().toLocaleTimeString()
          })
        }
        if (transcodingStatus === '异常') {
          warnings.push({
            type: 'video',
            message: '转码状态异常',
            time: new Date().toLocaleTimeString()
          })
        }
        // 模拟录制状态异常
        if (Math.random() > 0.98) {
          warnings.push({
            type: 'recording',
            message: '录制状态异常，请检查录制服务',
            time: new Date().toLocaleTimeString()
          })
        }

        if (warnings.length > 0) {
          setQualityWarnings(prev => [...prev.slice(-4), ...warnings])
          message.warning(warnings[0].message)
        }

      }, 3000) // 每3秒检测一次

      return () => {
        if (qualityCheckTimerRef.current) {
          clearInterval(qualityCheckTimerRef.current)
        }
      }
    }
  }, [callStatus, duration])

  // 定位核验
  useEffect(() => {
    if (callStatus === 'connected' && role === 'investigator') {
      // 延迟 2 秒后开始定位核验
      const locationTimer = setTimeout(() => {
        setLocationCheck(prev => ({ ...prev, status: 'checking', checkTime: new Date().toLocaleTimeString() }))

        // 模拟从客户端获取 GPS 位置
        setTimeout(() => {
          // 模拟 GPS 位置（实际应该从客户端获取）
          const mockLocations = [
            { address: '济南市高新区', accuracy: '±5米', match: true },
            { address: '济南市高新区', accuracy: '±8米', match: true },
            { address: '济南市历城区', accuracy: '±10米', match: false }
          ]
          const randomLocation = mockLocations[Math.floor(Math.random() * mockLocations.length)]

          // 从证照数据获取注册地址
          const licenseAddress = taskData?.location || '济南市高新区'

          setLocationCheck({
            status: 'completed',
            licenseAddress: licenseAddress,
            gpsAddress: randomLocation.address,
            accuracy: randomLocation.accuracy,
            difference: randomLocation.match ? '< 10米' : '> 5公里',
            match: randomLocation.match,
            checkTime: new Date().toLocaleTimeString()
          })

          if (randomLocation.match) {
            message.success('定位核验通过：企业经营地址真实可信')
          } else {
            message.warning('定位核验异常：GPS 位置与证照地址不符，请核实')
          }
        }, 3000) // 3秒后完成定位核验
      }, 2000)

      return () => clearTimeout(locationTimer)
    }
  }, [callStatus, role])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div style={{ padding: 20 }}>
      <div style={{
        background: '#f5f7fa',
        borderRadius: 12,
        padding: 24
      }}>
        <h2 style={{ marginBottom: 20 }}>
          视频通话 - {role === 'investigator' ? '尽调工作端' : '客户端'}
        </h2>

        <div style={{
          position: 'relative',
          width: '100%',
          height: 480,
          background: '#000',
          borderRadius: 12,
          overflow: 'hidden',
          marginBottom: 20
        }}>
          {/* 显示远端视频 */}
          {remoteUsers.length > 0 ? (
            remoteUsers.map(user => (
              <video
                key={user.elementId}
                id={user.elementId}
                autoPlay
                playsInline
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain'
                }}
              />
            ))
          ) : (
            <div style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}>
              等待对方加入...
            </div>
          )}

          {/* 本地视频 - 画中画 */}
          {localStream && (
            <video
              id="local-video"
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              style={{
                position: 'absolute',
                top: 20,
                right: 20,
                width: 200,
                height: 150,
                background: '#333',
                objectFit: 'cover',
                borderRadius: 12,
                border: '2px solid rgba(255,255,255,0.3)',
                zIndex: 100
              }}
            />
          )}

          <div style={{
            position: 'absolute',
            top: 20,
            left: 20,
            color: 'white',
            fontSize: 16,
            fontWeight: 600
          }}>
            {formatTime(duration)}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {callStatus === 'idle' && (
            <button
              onClick={handleStartCall}
              style={{
                padding: '12px 32px',
                fontSize: 16,
                background: '#52c41a',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                cursor: 'pointer'
              }}
            >
              {buttonText}
            </button>
          )}

          {callStatus === 'connected' && (
            <>
              <button
                onClick={toggleMic}
                style={{
                  padding: '12px 24px',
                  fontSize: 16,
                  background: micEnabled ? '#1890ff' : '#d9d9d9',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer'
                }}
              >
                {micEnabled ? '麦克风开' : '麦克风关'}
              </button>
              <button
                onClick={toggleCamera}
                style={{
                  padding: '12px 24px',
                  fontSize: 16,
                  background: cameraEnabled ? '#1890ff' : '#d9d9d9',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer'
                }}
              >
                {cameraEnabled ? '摄像头开' : '摄像头关'}
              </button>
              <button
                onClick={handleEndCall}
                style={{
                  padding: '12px 24px',
                  fontSize: 16,
                  background: '#ff4d4f',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer'
                }}
              >
                结束通话
              </button>
            </>
          )}
        </div>

        {/* 定位核验模块 */}
        {callStatus === 'connected' && role === 'investigator' && (
          <div style={{
            background: '#f0f2f5',
            borderRadius: 12,
            padding: 20,
            marginTop: 20
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                <span style={{ marginRight: 8 }}>📍</span>
                定位核验
              </h3>
              {locationCheck.status === 'completed' && (
                <span style={{
                  padding: '4px 12px',
                  borderRadius: 12,
                  fontSize: 12,
                  fontWeight: 600,
                  background: locationCheck.match ? '#f6ffed' : '#fff2f0',
                  color: locationCheck.match ? '#52c41a' : '#ff4d4f'
                }}>
                  {locationCheck.match ? '✓ 通过' : '✗ 异常'}
                </span>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <div style={{ background: 'white', padding: 15, borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>证照注册地址</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#262626' }}>
                  {locationCheck.licenseAddress || taskData?.location || '加载中...'}
                </div>
              </div>
              <div style={{ background: 'white', padding: 15, borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>GPS 定位地址</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#1890ff' }}>
                  {locationCheck.status === 'checking' ? '定位中...' : locationCheck.gpsAddress || '待检测'}
                </div>
              </div>
            </div>

            {locationCheck.status === 'completed' && (
              <div style={{
                background: locationCheck.match ? '#f6ffed' : '#fff2f0',
                border: `1px solid ${locationCheck.match ? '#b7eb8f' : '#ffccc7'}`,
                borderRadius: 8,
                padding: 12,
                marginTop: 15
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#666' }}>
                  <span>定位精度: {locationCheck.accuracy}</span>
                  <span>位置差异: {locationCheck.difference}</span>
                  <span>核验时间: {locationCheck.checkTime}</span>
                </div>
                <div style={{ marginTop: 8, fontSize: 14, fontWeight: 600 }}>
                  {locationCheck.match
                    ? '✓ 企业经营位置真实可信，符合证照注册地址'
                    : '✗ GPS 位置与证照地址不符，请核实企业经营地址真实性'}
                </div>
              </div>
            )}

            {locationCheck.status === 'checking' && (
              <div style={{
                background: '#e6f7ff',
                border: '1px solid #91d5ff',
                borderRadius: 8,
                padding: 12,
                marginTop: 15,
                textAlign: 'center',
                color: '#1890ff'
              }}>
                正在获取客户端 GPS 位置并进行地址比对...
              </div>
            )}

            {locationCheck.status === 'pending' && (
              <div style={{
                background: '#fafafa',
                borderRadius: 8,
                padding: 12,
                marginTop: 15,
                textAlign: 'center',
                color: '#999',
                fontSize: 13
              }}>
                等待通话建立后将自动进行定位核验
              </div>
            )}
          </div>
        )}

        {/* 智能语音处理模块 */}
        {callStatus === 'connected' && role === 'investigator' && (
          <div style={{
            background: '#f0f2f5',
            borderRadius: 12,
            padding: 20,
            marginTop: 20
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <h3 style={{ margin: 0 }}>智能语音处理</h3>
              <button
                onClick={() => {
                  setTranscriptionEnabled(!transcriptionEnabled)
                  if (!transcriptionEnabled) {
                    message.success('已开启实时语音转写')
                  }
                }}
                style={{
                  padding: '8px 16px',
                  fontSize: 14,
                  background: transcriptionEnabled ? '#52c41a' : '#d9d9d9',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer'
                }}
              >
                {transcriptionEnabled ? '转写开' : '转写关'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {/* 情绪分析 */}
              <div style={{ flex: 1, minWidth: 200, background: 'white', padding: 15, borderRadius: 8 }}>
                <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>受访者情绪</div>
                <div style={{
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: emotionAnalysis === '正常' ? '#52c41a' : '#ff4d4f'
                }}>
                  {emotionAnalysis}
                </div>
              </div>

              {/* 多模态识别 */}
              <div style={{ flex: 3, minWidth: 400, background: 'white', padding: 15, borderRadius: 8 }}>
                <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>多模态识别</div>
                <div style={{ display: 'flex', gap: 12, fontSize: 13, flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ color: '#999' }}>表情:</span>
                    <span style={{ 
                      marginLeft: 4, 
                      padding: '2px 8px', 
                      borderRadius: 4, 
                      background: multimodalRecognition.facialExpression === '平静' || multimodalRecognition.facialExpression === '微笑' ? '#52c41a20' : '#ff4d4f20',
                      color: multimodalRecognition.facialExpression === '平静' || multimodalRecognition.facialExpression === '微笑' ? '#52c41a' : '#ff4d4f'
                    }}>
                      {multimodalRecognition.facialExpression}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#999' }}>肢体:</span>
                    <span style={{ 
                      marginLeft: 4, 
                      padding: '2px 8px', 
                      borderRadius: 4, 
                      background: multimodalRecognition.bodyLanguage === '放松' || multimodalRecognition.bodyLanguage === '坐直' ? '#52c41a20' : '#faad1420',
                      color: multimodalRecognition.bodyLanguage === '放松' || multimodalRecognition.bodyLanguage === '坐直' ? '#52c41a' : '#faad14'
                    }}>
                      {multimodalRecognition.bodyLanguage}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#999' }}>环境:</span>
                    <span style={{ 
                      marginLeft: 4, 
                      padding: '2px 8px', 
                      borderRadius: 4, 
                      background: multimodalRecognition.environment === '整洁有序' ? '#52c41a20' : '#faad1420',
                      color: multimodalRecognition.environment === '整洁有序' ? '#52c41a' : '#faad14'
                    }}>
                      {multimodalRecognition.environment}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#999' }}>人脸:</span>
                    <span style={{ 
                      marginLeft: 4, 
                      padding: '2px 8px', 
                      borderRadius: 4, 
                      background: multimodalRecognition.faceDetection.faceInFrame && !multimodalRecognition.faceDetection.multipleFaces ? '#52c41a20' : '#ff4d4f20',
                      color: multimodalRecognition.faceDetection.faceInFrame && !multimodalRecognition.faceDetection.multipleFaces ? '#52c41a' : '#ff4d4f'
                    }}>
                      {multimodalRecognition.faceDetection.multipleFaces ? `${multimodalRecognition.faceDetection.count}人` : multimodalRecognition.faceDetection.faceInFrame ? '正常' : '出框'}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#999' }}>综合:</span>
                    <span style={{ 
                      marginLeft: 4, 
                      fontWeight: 'bold',
                      padding: '2px 8px', 
                      borderRadius: 4, 
                      background: multimodalRecognition.overall === '正常' ? '#52c41a20' : multimodalRecognition.overall === '关注' ? '#faad1420' : '#ff4d4f20',
                      color: multimodalRecognition.overall === '正常' ? '#52c41a' : multimodalRecognition.overall === '关注' ? '#faad14' : '#ff4d4f'
                    }}>
                      {multimodalRecognition.overall}
                    </span>
                  </div>
                </div>
              </div>

              {/* 敏感词预警 */}
              <div style={{ flex: 1, minWidth: 200, background: 'white', padding: 15, borderRadius: 8 }}>
                <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>敏感词检测</div>
                <div style={{
                  maxHeight: 80,
                  overflowY: 'auto',
                  fontSize: 12
                }}>
                  {sensitiveWords.length === 0 ? (
                    <span style={{ color: '#999' }}>暂无风险词</span>
                  ) : (
                    sensitiveWords.slice(-5).map((item, idx) => (
                      <div key={idx} style={{
                        padding: '4px 8px',
                        marginBottom: 4,
                        borderRadius: 4,
                        background: item.level === '一级风险' ? '#ff4d4f20' : '#faad1420',
                        border: `1px solid ${item.level === '一级风险' ? '#ff4d4f' : '#faad14'}`
                      }}>
                        <span style={{ color: item.level === '一级风险' ? '#ff4d4f' : '#faad14', fontWeight: 'bold' }}>{item.word}</span>
                        <span style={{ color: '#999', marginLeft: 8, fontSize: 11 }}>（{item.level}）</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* 实时转写 */}
            <div style={{
              background: 'white',
              padding: 15,
              borderRadius: 8,
              marginTop: 15,
              height: 200,
              overflowY: 'auto'
            }}>
              <div style={{ fontSize: 14, color: '#666', marginBottom: 10, fontWeight: 'bold' }}>
                实时转写
              </div>
              {transcriptions.length === 0 ? (
                <div style={{ color: '#999', fontSize: 13 }}>
                  {transcriptionEnabled ? '等待语音输入...' : '语音转写已关闭'}
                </div>
              ) : (
                transcriptions.map(t => (
                  <div key={t.id} style={{
                    padding: '6px 10px',
                    marginBottom: 8,
                    borderRadius: 4,
                    background: t.riskLevel === 'high' ? '#ff4d4f10' : t.riskLevel === 'medium' ? '#faad1410' : (t.speaker === 'investigator' ? '#e6f7ff' : '#f6ffed'),
                    border: t.riskLevel === 'high' ? '1px solid #ff4d4f' : t.riskLevel === 'medium' ? '1px solid #faad14' : 'none',
                    fontSize: 13
                  }}>
                    <span style={{
                      color: t.speaker === 'investigator' ? '#1890ff' : '#52c41a',
                      fontWeight: 'bold',
                      marginRight: 8
                    }}>
                      {t.speaker === 'investigator' ? '尽调员' : '受访者'}:
                    </span>
                    <span>{t.text}</span>
                    {t.riskLevel !== 'low' && (
                      <span style={{ 
                        marginLeft: 8,
                        padding: '2px 6px',
                        borderRadius: 4,
                        fontSize: 11,
                        background: t.riskLevel === 'high' ? '#ff4d4f' : '#faad14',
                        color: 'white'
                      }}>
                        {t.riskLevel === 'high' ? '高风险' : '中风险'}
                      </span>
                    )}
                    <span style={{ color: '#999', fontSize: 11, marginLeft: 8 }}>{t.timestamp}</span>
                  </div>
                ))
              )}
            </div>

            {/* 智能问题推荐 */}
            <div style={{
              background: 'white',
              padding: 15,
              borderRadius: 8,
              marginTop: 15
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10
              }}>
                <div style={{ fontSize: 14, color: '#666', fontWeight: 'bold' }}>
                  智能问题推荐
                </div>
                <button
                  onClick={getRecommendedQuestions}
                  style={{
                    padding: '6px 12px',
                    fontSize: 12,
                    background: '#1890ff',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    cursor: 'pointer'
                  }}
                >
                  刷新推荐
                </button>
              </div>
              <div style={{
                maxHeight: 150,
                overflowY: 'auto'
              }}>
                {recommendedQuestions.length === 0 ? (
                  <button
                    onClick={getRecommendedQuestions}
                    style={{
                      width: '100%',
                      padding: '8px',
                      background: '#f0f2f5',
                      border: '1px dashed #d9d9d9',
                      borderRadius: 4,
                      cursor: 'pointer',
                      color: '#666'
                    }}
                  >
                    点击获取推荐问题
                  </button>
                ) : (
                  recommendedQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        // 点击问题后添加到转写中
                        addTranscription(q, 'investigator')
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        marginBottom: 6,
                        background: 'white',
                        border: '1px solid #e8e8e8',
                        borderRadius: 4,
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: 13,
                        color: '#333',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => {
                        e.target.style.background = '#f0f2f5'
                        e.target.style.borderColor = '#1890ff'
                      }}
                      onMouseOut={(e) => {
                        e.target.style.background = 'white'
                        e.target.style.borderColor = '#e8e8e8'
                      }}
                    >
                      {idx + 1}. {q}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* 音视频质量检测 */}
            <div style={{
              background: 'white',
              padding: 15,
              borderRadius: 8,
              marginTop: 15
            }}>
              <div style={{ fontSize: 14, color: '#666', marginBottom: 10, fontWeight: 'bold' }}>
                音视频质量检测
              </div>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                {/* 网络指标 */}
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>网络延迟</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: qualityMetrics.networkLatency > 80 ? '#ff4d4f' : '#52c41a' }}>
                    {qualityMetrics.networkLatency} <span style={{ fontSize: 12, fontWeight: 'normal' }}>ms</span>
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>丢包率</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: qualityMetrics.packetLoss > 2 ? '#ff4d4f' : '#52c41a' }}>
                    {qualityMetrics.packetLoss.toFixed(1)} <span style={{ fontSize: 12, fontWeight: 'normal' }}>%</span>
                  </div>
                </div>
                {/* 视频指标 */}
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>视频帧率</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: '#52c41a' }}>
                    {qualityMetrics.videoFrameRate} <span style={{ fontSize: 12, fontWeight: 'normal' }}>fps</span>
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>分辨率</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: '#52c41a' }}>
                    {qualityMetrics.videoResolution}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>视频状态</div>
                  <div style={{ 
                    fontSize: 20, 
                    fontWeight: 'bold', 
                    color: qualityMetrics.videoBlackScreen ? '#ff4d4f' : '#52c41a' 
                  }}>
                    {qualityMetrics.videoBlackScreen ? '黑屏' : '正常'}
                  </div>
                </div>
                {/* 音频指标 */}
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>音频质量</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: qualityMetrics.audioQuality === '正常' ? '#52c41a' : '#ff4d4f' }}>
                    {qualityMetrics.audioQuality}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>静音状态</div>
                  <div style={{ 
                    fontSize: 20, 
                    fontWeight: 'bold', 
                    color: qualityMetrics.audioMuted ? '#ff4d4f' : '#52c41a' 
                  }}>
                    {qualityMetrics.audioMuted ? '静音' : '正常'}
                  </div>
                </div>
                {/* 录制指标 */}
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>录制状态</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: qualityMetrics.recordingStatus === '录制中' ? '#52c41a' : '#faad14' }}>
                    {qualityMetrics.recordingStatus}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>转码状态</div>
                  <div style={{ 
                    fontSize: 20, 
                    fontWeight: 'bold', 
                    color: qualityMetrics.transcodingStatus === '正常' ? '#52c41a' : '#ff4d4f' 
                  }}>
                    {qualityMetrics.transcodingStatus}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>录制时长</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: '#52c41a' }}>
                    {formatTime(qualityMetrics.recordingDuration)}
                  </div>
                </div>
              </div>
              {/* 质量预警 */}
              {qualityWarnings.length > 0 && (
                <div style={{
                  marginTop: 12,
                  padding: 10,
                  background: '#ff4d4f10',
                  border: '1px solid #ff4d4f',
                  borderRadius: 4,
                  fontSize: 12
                }}>
                  <div style={{ fontWeight: 'bold', color: '#ff4d4f', marginBottom: 6 }}>质量预警:</div>
                  {qualityWarnings.map((warning, idx) => (
                    <div key={idx} style={{ color: '#666', marginBottom: 4 }}>
                      <span style={{ color: '#999' }}>[{warning.time}]</span> {warning.message}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 实时纪要总结 */}
            <div style={{
              background: 'white',
              padding: 15,
              borderRadius: 8,
              marginTop: 15
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: 10 
              }}>
                <div style={{ fontSize: 14, color: '#666', fontWeight: 'bold' }}>
                  实时纪要总结
                </div>
                <button
                  onClick={refreshMeetingSummary}
                  style={{
                    padding: '6px 12px',
                    fontSize: 12,
                    background: '#1890ff',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    cursor: 'pointer'
                  }}
                >
                  刷新纪要
                </button>
              </div>
              
              {/* 综合风险评级 */}
              <div style={{ marginBottom: 15 }}>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 6 }}>综合风险评级</div>
                <div style={{ 
                  padding: '10px 20px',
                  borderRadius: 6,
                  background: meetingSummary.overallRisk === '高' ? '#ff4d4f' : meetingSummary.overallRisk === '中' ? '#faad14' : '#52c41a',
                  color: 'white',
                  fontSize: 24,
                  fontWeight: 'bold',
                  textAlign: 'center'
                }}>
                  {meetingSummary.overallRisk}风险
                </div>
              </div>

              {/* 纪要文本 */}
              <div style={{ marginBottom: 15 }}>
                <div style={{ fontSize: 12, color: '#666', marginBottom: 6, fontWeight: 'bold' }}>
                  尽调纪要
                </div>
                <div style={{
                  padding: 12,
                  background: '#f9f9f9',
                  borderRadius: 6,
                  fontSize: 13,
                  lineHeight: 1.8,
                  color: '#333',
                  whiteSpace: 'pre-line'
                }}>
                  {meetingSummary.summaryText}
                </div>
              </div>

              {/* 风险分类 */}
              <div style={{ display: 'flex', gap: 15, marginBottom: 15 }}>
                <div style={{ flex: 1, background: '#f9f9f9', padding: 10, borderRadius: 6 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 6 }}>财务风险</div>
                  <div style={{ 
                    fontSize: 18,
                    fontWeight: 'bold',
                    color: meetingSummary.financialRisk === '高' ? '#ff4d4f' : meetingSummary.financialRisk === '中' ? '#faad14' : '#52c41a'
                  }}>
                    {meetingSummary.financialRisk}
                  </div>
                </div>
                <div style={{ flex: 1, background: '#f9f9f9', padding: 10, borderRadius: 6 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 6 }}>经营风险</div>
                  <div style={{ 
                    fontSize: 18,
                    fontWeight: 'bold',
                    color: meetingSummary.operationalRisk === '高' ? '#ff4d4f' : meetingSummary.operationalRisk === '中' ? '#faad14' : '#52c41a'
                  }}>
                    {meetingSummary.operationalRisk}
                  </div>
                </div>
                <div style={{ flex: 1, background: '#f9f9f9', padding: 10, borderRadius: 6 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 6 }}>合规风险</div>
                  <div style={{ 
                    fontSize: 18,
                    fontWeight: 'bold',
                    color: meetingSummary.complianceRisk === '高' ? '#ff4d4f' : meetingSummary.complianceRisk === '中' ? '#faad14' : '#52c41a'
                  }}>
                    {meetingSummary.complianceRisk}
                  </div>
                </div>
              </div>

              {/* 风险点 */}
              {meetingSummary.riskPoints.length > 0 && (
                <div style={{ marginBottom: 15 }}>
                  <div style={{ fontSize: 12, color: '#666', marginBottom: 8, fontWeight: 'bold' }}>
                    检测到的风险点
                  </div>
                  <div style={{
                    maxHeight: 100,
                    overflowY: 'auto',
                    background: '#f9f9f9',
                    borderRadius: 6,
                    padding: 10
                  }}>
                    {meetingSummary.riskPoints.map((point, idx) => (
                      <div key={idx} style={{
                        padding: '4px 8px',
                        marginBottom: 4,
                        borderRadius: 4,
                        background: point.level === '高' ? '#ff4d4f10' : '#faad1410',
                        borderLeft: `3px solid ${point.level === '高' ? '#ff4d4f' : '#faad14'}`,
                        fontSize: 12
                      }}>
                        <span style={{ color: '#666' }}>
                          <span style={{ 
                            fontWeight: 'bold',
                            color: point.level === '高' ? '#ff4d4f' : '#faad14',
                            marginRight: 6
                          }}>
                            [{point.type}]
                          </span>
                          {point.content}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 建议措施 */}
              {meetingSummary.recommendations.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, color: '#666', marginBottom: 8, fontWeight: 'bold' }}>
                    建议措施
                  </div>
                  <div style={{
                    maxHeight: 100,
                    overflowY: 'auto'
                  }}>
                    {meetingSummary.recommendations.map((rec, idx) => (
                      <div key={idx} style={{
                        padding: '4px 8px',
                        marginBottom: 4,
                        borderRadius: 4,
                        background: '#e6f7ff',
                        fontSize: 12,
                        color: '#333'
                      }}>
                        <span style={{ color: '#1890ff', marginRight: 6 }}>•</span>
                        {rec}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          onClick={onPrev}
          style={{
            marginTop: 20,
            padding: '8px 16px',
            background: 'transparent',
            border: '1px solid #d9d9d9',
            borderRadius: 8,
            cursor: 'pointer'
          }}
        >
          返回
        </button>
      </div>
    </div>
  )
}

export default VideoCallReal
