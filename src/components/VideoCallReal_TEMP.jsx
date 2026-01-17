import React, { useState, useRef, useEffect } from 'react'
import { message } from 'antd'

function VideoCallReal({ taskData, onComplete, onPrev, role = 'investigator' }) {
  const [callStatus, setCallStatus] = useState('idle')
  const [duration, setDuration] = useState(0)
  const [micEnabled, setMicEnabled] = useState(true)
  const [cameraEnabled, setCameraEnabled] = useState(true)
  const [remoteUsers, setRemoteUsers] = useState([])

  const localVideoRef = useRef(null)
  const timerRef = useRef(null)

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

  useEffect(() => {
    const initRTC = async () => {
      try {
        const NERTC = await import('nertc-web-sdk')
        const client = NERTC.default.createClient({
          appkey: config.appKey,
          debug: true
        })
        setNertc(client)
        message.success('RTC SDK 初始化成功')
      } catch (error) {
        console.error('RTC SDK 初始化失败:', error)
        message.error('RTC SDK 初始化失败: ' + error.message)
      }
    }
    initRTC()
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!nertc) return

    const handleUserJoined = (user) => {
      console.log('远端用户加入:', user)
      message.info(`用户 ${user.uid} 已加入房间`)
      setRemoteUsers(prev => [...prev, user.uid])
    }

    const handleUserLeft = (user) => {
      console.log('远端用户离开:', user)
      message.info(`用户 ${user.uid} 已离开房间`)
      setRemoteUsers(prev => prev.filter(uid => uid !== user.uid))
    }

    const handleError = (error) => {
      console.error('RTC 错误:', error)
      message.error('RTC 错误: ' + error.message)
    }

    nertc.on('user-joined', handleUserJoined)
    nertc.on('user-left', handleUserLeft)
    nertc.on('error', handleError)

    return () => {
      nertc.off('user-joined', handleUserJoined)
      nertc.off('user-left', handleUserLeft)
      nertc.off('error', handleError)
    }
  }, [nertc])

  const handleStartCall = async () => {
    try {
      if (!nertc) {
        throw new Error('SDK 未初始化')
      }
      setCallStatus('connecting')
      message.info('正在连接音视频房间...')

      const NERTC = await import('nertc-web-sdk')

      await nertc.join({
        channelName: config.channelName,
        uid: config.uid,
        token: config.token || undefined
      })

      const stream = NERTC.default.createStream({
        audio: true,
        video: {
          width: 1280,
          height: 720,
          frameRate: 30
        }
      })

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

      if (localVideoRef.current) {
        stream.play(localVideoRef.current)
      }

      await nertc.publish(stream)

      setCallStatus('connected')
      message.success('已加入房间，可以开始视频通话')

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
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}>
            {remoteUsers.length > 0 ? '对方已加入' : '等待对方加入...'}
          </div>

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
              border: '2px solid rgba(255,255,255,0.3)'
            }}
          />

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
              发起通话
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
