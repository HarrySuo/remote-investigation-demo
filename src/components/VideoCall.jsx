import React, { useState, useEffect, useRef } from 'react'
import { Card, Button, Space, Badge, Tag, Alert, Divider, Progress, Timeline, Row, Col, Typography, message, Modal } from 'antd'
import { ArrowLeftOutlined, PhoneOutlined, AudioOutlined, VideoCameraOutlined, DesktopOutlined, CommentOutlined, WarningOutlined, CustomerServiceOutlined, SafetyOutlined, StopOutlined } from '@ant-design/icons'

const { Title, Paragraph, Text } = Typography

/**
 * 视频通话组件 - 使用浏览器原生 API 调用摄像头
 * 支持真实音视频通话
 */
function VideoCall({ taskData, onComplete, onPrev, role = 'investigator' }) {
  const [isConnected, setIsConnected] = useState(false)
  const [duration, setDuration] = useState(0)
  const [transcription, setTranscription] = useState([])
  const [complianceStatus, setComplianceStatus] = useState([])
  const [emotionDetected, setEmotionDetected] = useState(false)
  const [recording, setRecording] = useState(false)
  const [micEnabled, setMicEnabled] = useState(true)
  const [cameraEnabled, setCameraEnabled] = useState(true)
  const [callStatus, setCallStatus] = useState('idle') // idle, calling, connected, ended
  const [incomingCall, setIncomingCall] = useState(false)

  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)

  // 当流创建后，确保 video 元素正确显示
  useEffect(() => {
    if (streamRef.current && localVideoRef.current) {
      console.log('绑定本地流到 video 元素')
      localVideoRef.current.srcObject = streamRef.current
      localVideoRef.current.muted = true
      localVideoRef.current.play().catch(err => {
        console.error('视频播放失败:', err)
      })
    }
  }, [callStatus])

  // 创建本地音视频流（调用摄像头）
  const startCamera = async () => {
    try {
      console.log('请求摄像头权限...')
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      })

      streamRef.current = stream

      // 将本地流设置到 video 元素
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
        localVideoRef.current.muted = true // 本地视频静音，避免回音
      }

      console.log('摄像头调用成功')

      return true
    } catch (err) {
      console.error('摄像头访问失败:', err)
      message.error('无法访问摄像头或麦克风，请检查权限设置')
      return false
    }
  }

  // 停止摄像头
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop()
      })
      streamRef.current = null
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null
    }
  }

  // 发起通话（尽调工作端）
  const handleStartCall = async () => {
    try {
      setCallStatus('calling')

      // 创建本地流（调用摄像头）
      const streamCreated = await startCamera()
      if (!streamCreated) {
        setCallStatus('idle')
        return
      }

      // 模拟呼叫延迟
      setTimeout(() => {
        handleCallConnected()
      }, 3000)
    } catch (err) {
      console.error('发起通话失败:', err)
      message.error('发起通话失败')
      setCallStatus('idle')
    }
  }

  // 接听通话（客户端）
  const handleAcceptCall = async () => {
    try {
      setCallStatus('connecting')

      // 创建本地流（调用摄像头）
      const streamCreated = await startCamera()
      if (!streamCreated) {
        setCallStatus('idle')
        return
      }

      handleCallConnected()
    } catch (err) {
      console.error('接听通话失败:', err)
      message.error('接听通话失败')
      setCallStatus('idle')
    }
  }

  // 通话已连接
  const handleCallConnected = () => {
    setCallStatus('connected')
    setIsConnected(true)
    setRecording(true)

    addTranscription({
      time: formatTime(0),
      speaker: '系统',
      text: '✅ 视频通话已连接，双录录制已启动',
      emotion: 'normal'
    })

    message.success('视频通话已连接')

    // 开始计时
    timerRef.current = setInterval(() => {
      setDuration(prev => prev + 1)
    }, 1000)

    // 模拟实时转写
    simulateTranscription()

    // 模拟合规检查
    simulateComplianceCheck()
  }

  // 结束通话
  const handleEndCall = async () => {
    stopCamera()
    setCallStatus('ended')
    setIsConnected(false)
    setRecording(false)

    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    onComplete({
      duration: duration,
      transcription: transcription,
      complianceStatus: complianceStatus
    })
  }

  // 拒绝接听
  const handleRejectCall = () => {
    setIncomingCall(false)
    setCallStatus('idle')
    message.info('已拒绝通话')
  }

  // 切换麦克风
  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setMicEnabled(audioTrack.enabled)
        message.success(audioTrack.enabled ? '音频已开启' : '音频已静音')
      }
    }
  }

  // 切换摄像头
  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setCameraEnabled(videoTrack.enabled)
        message.success(videoTrack.enabled ? '视频已开启' : '视频已关闭')
      }
    }
  }

  // 添加转写记录
  const addTranscription = (item) => {
    setTranscription(prev => [...prev, item])
  }

  // 格式化时间
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // 模拟实时转写
  const simulateTranscription = () => {
    const mockTranscriptions = [
      { time: '00:10', speaker: '客户经理', text: '您好，我是恒丰银行的客户经理，现在开始远程尽调', emotion: 'normal' },
      { time: '00:25', speaker: '法人代表', text: '您好，欢迎进行尽调', emotion: 'normal' },
      { time: '00:45', speaker: '客户经理', text: '请展示一下营业执照', emotion: 'normal' },
      { time: '01:15', speaker: '法人代表', text: '好的，这是我们的营业执照', emotion: 'normal' },
      { time: '01:30', speaker: '客户经理', text: '请介绍一下公司的主营业务', emotion: 'normal' },
      { time: '02:00', speaker: '法人代表', text: '我们公司主要从事机械加工和设备制造', emotion: 'normal' },
      { time: '02:30', speaker: '客户经理', text: '目前的设备利用率如何？', emotion: 'normal' },
      { time: '03:00', speaker: '法人代表', text: '目前设备利用率...应该还可以吧，大概有个七八成？', emotion: 'nervous' },
    ]

    mockTranscriptions.forEach((item, index) => {
      setTimeout(() => {
        addTranscription(item)
      }, (index + 1) * 5000)
    })
  }

  // 模拟合规检查
  const simulateComplianceCheck = () => {
    const mockChecks = [
      { rule: 'R-001 借款合同提示', status: '通过', time: '01:05' },
      { rule: 'R-003 身份核验提示', status: '通过', time: '01:20' },
      { rule: 'R-007 证照展示时长', status: '失败', time: '02:12', message: '营业执照展示时长3.5秒，低于要求的5秒' },
      { rule: 'R-008 面部遮挡检测', status: '通过', time: '03:00' },
      { rule: 'R-012 环境音异常', status: '通过', time: '03:30' },
    ]

    mockChecks.forEach((check, index) => {
      setTimeout(() => {
        setComplianceStatus(prev => [...prev, check])
        if (check.status === '失败') {
          message.warning(`合规检查失败: ${check.rule}`)
        }
      }, (index + 1) * 4000)
    })

    // 情绪检测
    setTimeout(() => {
      setEmotionDetected(true)
      setComplianceStatus(prev => [
        ...prev,
        {
          rule: '情绪异常',
          level: '中风险',
          type: 'alert',
          message: '检测到法人代表回答"设备利用率"问题时语气异常，表现出紧张和不确定'
        }
      ])
      message.warning('检测到情绪异常，请注意')
    }, 35000)
  }

  // 清理
  useEffect(() => {
    return () => {
      stopCamera()
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  // 待机状态
  if (callStatus === 'idle' && !incomingCall) {
    return (
      <div style={{ padding: 20 }}>
        <Card className="step-card" style={{ borderRadius: 12, marginBottom: 20 }}>
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <PhoneOutlined style={{ fontSize: 80, color: '#1890ff', marginBottom: 24 }} />
            <Title level={3} style={{ marginBottom: 12 }}>
              {role === 'investigator' ? '发起远程视频尽调' : '等待尽调人员联系'}
            </Title>
            <Paragraph type="secondary" style={{ marginBottom: 32, fontSize: 16 }}>
              {role === 'investigator'
                ? '点击下方按钮发起视频通话，与客户进行远程尽调'
                : '等待尽调人员发起视频通话'}
            </Paragraph>
            {role === 'investigator' ? (
              <Button
                type="primary"
                size="large"
                icon={<VideoCameraOutlined />}
                onClick={handleStartCall}
                style={{
                  height: 56,
                  fontSize: 18,
                  padding: '0 48px',
                  borderRadius: 28
                }}
              >
                发起视频通话
              </Button>
            ) : (
              <div>
                <CustomerServiceOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                <div style={{ color: '#8c8c8c', fontSize: 16 }}>等待来电中...</div>
                <Button
                  type="primary"
                  onClick={() => setIncomingCall(true)}
                  style={{ marginTop: 16 }}
                >
                  模拟来电（测试）
                </Button>
              </div>
            )}
          </div>

          <Divider />

          <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={onPrev}>
              返回
            </Button>
          </Space>
        </Card>

        {/* 功能说明卡片 */}
        <Card
          style={{
            background: 'linear-gradient(135deg, #f093fb15 0%, #f5576c15 100%)',
            border: '1px solid rgba(240, 147, 251, 0.3)'
          }}
        >
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <div style={{ textAlign: 'center' }}>
                <VideoCameraOutlined style={{ fontSize: 32, color: '#1890ff', marginBottom: 8 }} />
                <div style={{ fontWeight: 600, marginBottom: 4 }}>高清视频</div>
                <div style={{ fontSize: 12, color: '#8c8c8c' }}>支持 720P/1080P 高清视频通话</div>
              </div>
            </Col>
            <Col span={8}>
              <div style={{ textAlign: 'center' }}>
                <SafetyOutlined style={{ fontSize: 32, color: '#52c41a', marginBottom: 8 }} />
                <div style={{ fontWeight: 600, marginBottom: 4 }}>双录合规</div>
                <div style={{ fontSize: 12, color: '#8c8c8c' }}>实时合规检查，自动录音录像</div>
              </div>
            </Col>
            <Col span={8}>
              <div style={{ textAlign: 'center' }}>
                <CommentOutlined style={{ fontSize: 32, color: '#722ed1', marginBottom: 8 }} />
                <div style={{ fontWeight: 600, marginBottom: 4 }}>实时转写</div>
                <div style={{ fontSize: 12, color: '#8c8c8c' }}>AI 语音识别，实时生成文字记录</div>
              </div>
            </Col>
          </Row>
        </Card>
      </div>
    )
  }

  // 呼叫中状态
  if (callStatus === 'calling') {
    return (
      <div style={{ padding: 20 }}>
        <Card className="step-card" style={{ borderRadius: 12, textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ marginBottom: 24 }}>
            <PhoneOutlined style={{ fontSize: 80, color: '#52c41a', animation: 'pulse 1.5s infinite' }} />
          </div>
          <Title level={3}>正在呼叫对方...</Title>
          <Paragraph type="secondary" style={{ fontSize: 16 }}>请稍候</Paragraph>

          <Button
            danger
            size="large"
            icon={<StopOutlined />}
            onClick={() => {
              setCallStatus('idle')
              stopCamera()
            }}
            style={{ marginTop: 32 }}
          >
            取消呼叫
          </Button>
        </Card>
      </div>
    )
  }

  // 来电状态（仅客户端）
  if (incomingCall) {
    return (
      <Modal
        title="来电提醒"
        open={true}
        closable={false}
        footer={null}
        centered
        width={400}
      >
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <PhoneOutlined style={{ fontSize: 64, color: '#1890ff', marginBottom: 20 }} />
          <Title level={4}>尽调人员来电</Title>
          <Paragraph type="secondary">恒丰银行客户经理邀请您进行视频尽调</Paragraph>
          <Space style={{ marginTop: 24 }}>
            <Button
              size="large"
              danger
              onClick={handleRejectCall}
              style={{ width: 120 }}
            >
              拒绝
            </Button>
            <Button
              type="primary"
              size="large"
              icon={<PhoneOutlined />}
              onClick={handleAcceptCall}
              style={{ width: 120 }}
            >
              接听
            </Button>
          </Space>
        </div>
      </Modal>
    )
  }

  // 通话中状态
  return (
    <div style={{ padding: 20 }}>
      <Card className="step-card" style={{ borderRadius: 12 }}>
        {/* 视频显示区域 */}
        <div className="video-layout" style={{
          position: 'relative',
          width: '100%',
          height: 480,
          background: '#000',
          borderRadius: 12,
          overflow: 'hidden',
          marginBottom: 20
        }}>
          {/* 远端视频（主画面）- 模拟显示 */}
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 16,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <CustomerServiceOutlined style={{ fontSize: 80, marginBottom: 20 }} />
              <div style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>
                {taskData?.companyName || '企业客户'}
              </div>
              <div style={{ opacity: 0.8 }}>
                法人代表：{taskData?.contactName || '张总'}
              </div>
              <div style={{ marginTop: 20, fontSize: 14, opacity: 0.6 }}>
                （远端画面 - 模拟）
              </div>
            </div>
          </div>

          {/* 本地视频（画中画） */}
          <div style={{
            position: 'absolute',
            top: 20,
            right: 20,
            width: 200,
            height: 150,
            background: '#333',
            borderRadius: 12,
            overflow: 'hidden',
            border: '2px solid rgba(255,255,255,0.3)',
            transition: 'none'
          }}>
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </div>

          {/* 通话状态和时长 */}
          <div style={{
            position: 'absolute',
            top: 20,
            left: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            <Badge status="processing" />
            <span style={{ color: 'white', fontSize: 16, fontWeight: 600 }}>
              {formatTime(duration)}
            </span>
            {recording && (
              <Tag color="red" style={{ marginLeft: 8 }}>● 录制中</Tag>
            )}
          </div>
        </div>

        {/* 控制按钮 */}
        <Space style={{ justifyContent: 'center', width: '100%', marginBottom: 20 }}>
          <Button
            size="large"
            icon={micEnabled ? <AudioOutlined /> : <AudioOutlined style={{ color: '#ff4d4f' }} />}
            onClick={toggleMic}
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: micEnabled ? '#1890ff' : '#ff4d4f',
              color: 'white',
              border: 'none'
            }}
          />
          <Button
            size="large"
            icon={cameraEnabled ? <VideoCameraOutlined /> : <VideoCameraOutlined style={{ color: '#ff4d4f' }} />}
            onClick={toggleCamera}
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: cameraEnabled ? '#1890ff' : '#ff4d4f',
              color: 'white',
              border: 'none'
            }}
          />
          <Button
            danger
            size="large"
            icon={<StopOutlined />}
            onClick={handleEndCall}
            style={{
              width: 70,
              height: 70,
              borderRadius: 35
            }}
          >
            挂断
          </Button>
          <Button
            size="large"
            icon={<DesktopOutlined />}
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: '#52c41a',
              color: 'white',
              border: 'none'
            }}
          >
            屏幕共享
          </Button>
          <Button
            size="large"
            icon={<CommentOutlined />}
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: '#722ed1',
              color: 'white',
              border: 'none'
            }}
          >
            聊天
          </Button>
        </Space>

        <Divider />

        {/* 实时转写和合规检查 */}
        <Row gutter={16}>
          <Col span={12}>
            <Title level={5}>
              <CommentOutlined /> 实时语音转写
              {transcription.length > 0 && (
                <Tag style={{ marginLeft: 8 }}>{transcription.length} 条</Tag>
              )}
            </Title>
            <div
              style={{
                height: 300,
                overflowY: 'auto',
                background: '#f5f7fa',
                padding: 16,
                borderRadius: 8
              }}
            >
              {transcription.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#8c8c8c', padding: 40 }}>
                  等待语音输入...
                </div>
              ) : (
                transcription.map((item, index) => (
                  <div key={index} style={{ marginBottom: 12 }}>
                    <span style={{ color: '#1890ff', fontWeight: 600 }}>
                      [{item.time}] {item.speaker}:
                    </span>
                    <span style={{ marginLeft: 8 }}>{item.text}</span>
                    {item.emotion === 'nervous' && (
                      <Tag color="orange" style={{ marginLeft: 8 }}>
                        <WarningOutlined /> 情绪异常
                      </Tag>
                    )}
                  </div>
                ))
              )}
            </div>
          </Col>

          <Col span={12}>
            <Title level={5}>
              <SafetyOutlined /> 双录合规稽核（实时）
              {complianceStatus.length > 0 && (
                <Tag style={{ marginLeft: 8 }}>{complianceStatus.length} 项检查</Tag>
              )}
            </Title>
            <div
              style={{
                height: 300,
                overflowY: 'auto',
                background: '#f5f7fa',
                padding: 16,
                borderRadius: 8
              }}
            >
              {complianceStatus.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#8c8c8c', padding: 40 }}>
                  等待合规检查...
                </div>
              ) : (
                <Timeline>
                  {complianceStatus.map((item, index) => (
                    <Timeline.Item
                      key={index}
                      color={item.status === '失败' || item.type === 'alert' ? 'red' : 'green'}
                    >
                      <div style={{ marginBottom: 4 }}>
                        {item.status === '失败' || item.type === 'alert' ? (
                          <WarningOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
                        ) : (
                          <SafetyOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                        )}
                        <Text strong>{item.rule}</Text>
                      </div>
                      <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>
                        时间: {item.time}
                      </div>
                      {item.message && (
                        <div style={{ fontSize: 12, color: '#faad14' }}>
                          {item.message}
                        </div>
                      )}
                      {item.level && (
                        <Tag color={item.level === '高风险' ? 'red' : 'orange'} style={{ marginTop: 4 }}>
                          {item.level}
                        </Tag>
                      )}
                    </Timeline.Item>
                  ))}
                </Timeline>
              )}
            </div>
          </Col>
        </Row>

        <Divider />

        <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={onPrev}>
            返回
          </Button>
        </Space>
      </Card>
    </div>
  )
}

export default VideoCall
