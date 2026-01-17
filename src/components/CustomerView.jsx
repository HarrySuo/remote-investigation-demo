import React, { useState, useEffect } from 'react'
import { Card, Button, Typography, Row, Col, Space, Tag, Divider, Modal, message, Alert } from 'antd'
import { PhoneOutlined, SafetyOutlined, CommentOutlined, ArrowLeftOutlined, HomeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import VideoCallReal from './VideoCallReal'

const { Title, Paragraph, Text } = Typography

/**
 * 客户端视图组件
 * 企业侧使用的远程尽调客户端界面
 */
function CustomerView({ onExit }) {
  const navigate = useNavigate()
  const [currentView, setCurrentView] = useState('welcome') // welcome, waiting, call
  const [incomingCall, setIncomingCall] = useState(false)
  const [callData, setCallData] = useState(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // 确保组件已挂载
    setMounted(true)
    console.log('CustomerView mounted successfully')
  }, [])

  // 模拟接收到来电
  const handleSimulateIncomingCall = () => {
    setIncomingCall(true)
    setCallData({
      callId: 'call_demo_' + Date.now(),
      investigatorName: '李经理',
      bankName: '恒丰银行',
      company: '山东XX机械加工有限公司'
    })
  }

  // 接听电话
  const handleAcceptCall = () => {
    setIncomingCall(false)
    setCurrentView('call')
  }

  // 拒绝电话
  const handleRejectCall = () => {
    setIncomingCall(false)
    message.info('已拒绝通话')
  }

  // 结束通话
  const handleCallComplete = (data) => {
    console.log('通话结束:', data)
    setCurrentView('welcome')
    message.success('远程尽调已完成')
  }

  // 返回欢迎页
  const handleBack = () => {
    if (currentView === 'call') {
      Modal.confirm({
        title: '确认退出',
        content: '视频通话进行中，确认要退出吗？',
        okText: '确认',
        cancelText: '取消',
        onOk: () => {
          setCurrentView('welcome')
        }
      })
    } else {
      setCurrentView('welcome')
    }
  }

  // 退出应用 - 返回首页
  const handleExit = () => {
    message.success('已退出客户端')
    navigate('/')
  }

  // 返回首页
  const handleBackToHome = () => {
    if (currentView === 'call') {
      Modal.confirm({
        title: '确认退出',
        content: '视频通话进行中，确认要退出吗？',
        okText: '确认',
        cancelText: '取消',
        onOk: () => {
          navigate('/')
        }
      })
    } else {
      navigate('/')
    }
  }

  // 欢迎页
  if (currentView === 'welcome' && !incomingCall) {
    return (
      <div style={{
        width: '100vw',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        position: 'relative'
      }}>
        {/* 返回首页按钮 */}
        <Button
          type="text"
          icon={<HomeOutlined />}
          onClick={handleBackToHome}
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            color: 'white',
            fontSize: 16,
            zIndex: 10
          }}
        >
          返回首页
        </Button>

        <div style={{ maxWidth: 800, width: '100%', marginTop: 40 }}>
          <Card style={{
            borderRadius: 20,
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
          }}>
            {/* 头部 */}
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
              <div style={{
                display: 'inline-block',
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                borderRadius: 24,
                marginBottom: 20
              }}>
                <span style={{ color: '#667eea', fontSize: 14, fontWeight: 500 }}>
                  客户端
                </span>
              </div>
              <Title level={2} style={{ color: '#262626', marginBottom: 12 }}>
                欢迎使用远程尽调服务
              </Title>
              <Paragraph type="secondary" style={{ fontSize: 16 }}>
                网易云信远程尽调 AI 辅助能力演示平台 · 客户端
              </Paragraph>
            </div>

            {/* 企业信息 */}
            <Card
              style={{
                background: 'linear-gradient(135deg, #f093fb15 0%, #f5576c15 100%)',
                border: '1px solid rgba(240, 147, 251, 0.3)',
                marginBottom: 24
              }}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>企业名称</Text>
                    <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>
                      山东XX机械加工有限公司
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>统一社会信用代码</Text>
                    <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>
                      91370100MA3F4BQWXP
                    </div>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* 功能说明 */}
            <div style={{ marginBottom: 24 }}>
              <Title level={4}>服务流程</Title>
              <Row gutter={16}>
                <Col span={8}>
                  <Card
                    hoverable
                    style={{ textAlign: 'center', height: '100%' }}
                  >
                    <PhoneOutlined style={{ fontSize: 40, color: '#1890ff', marginBottom: 12 }} />
                    <div style={{ fontWeight: 600, marginBottom: 8 }}>视频接听</div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                      收到银行尽调人员的视频通话邀请后，点击接听即可开始
                    </div>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card
                    hoverable
                    style={{ textAlign: 'center', height: '100%' }}
                  >
                    <SafetyOutlined style={{ fontSize: 40, color: '#52c41a', marginBottom: 12 }} />
                    <div style={{ fontWeight: 600, marginBottom: 8 }}>合规检查</div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                      系统会自动进行双录合规检查，确保尽调过程规范
                    </div>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card
                    hoverable
                    style={{ textAlign: 'center', height: '100%' }}
                  >
                    <CommentOutlined style={{ fontSize: 40, color: '#722ed1', marginBottom: 12 }} />
                    <div style={{ fontWeight: 600, marginBottom: 8 }}>智能分析</div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                      AI 实时分析语音和视频，生成智能尽调报告
                    </div>
                  </Card>
                </Col>
              </Row>
            </div>

            {/* 提示信息 */}
            <Alert
              message="等待来电"
              description="请保持网络连接畅通，等待银行尽调人员发起视频通话。在通话过程中，请确保环境安静、光线充足，并准备好相关证照资料。"
              type="info"
              showIcon
              style={{ marginBottom: 24 }}
            />

            {/* 操作按钮 */}
            <Space style={{ justifyContent: 'center', width: '100%' }}>
              <Button
                type="primary"
                size="large"
                icon={<PhoneOutlined />}
                onClick={handleSimulateIncomingCall}
                style={{
                  height: 48,
                  fontSize: 16,
                  padding: '0 32px',
                  borderRadius: 24,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none'
                }}
              >
                模拟来电（测试用）
              </Button>
              <Button
                size="large"
                icon={<HomeOutlined />}
                onClick={handleBackToHome}
                style={{
                  height: 48,
                  fontSize: 16,
                  padding: '0 32px',
                  borderRadius: 24
                }}
              >
                返回首页
              </Button>
            </Space>

            <Divider />

            {/* 页脚信息 */}
            <div style={{ textAlign: 'center', color: '#8c8c8c', fontSize: 12 }}>
              <Space split={<span>|</span>}>
                <span>网易云信提供技术支持</span>
                <span>视频通话 · 双录合规 · AI 辅助</span>
                <span>版本 V1.0</span>
              </Space>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // 来电弹窗
  if (incomingCall && callData) {
    return (
      <div style={{
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
      }}>
        <Modal
          title=""
          open={true}
          closable={false}
          footer={null}
          centered
          width={480}
          style={{ top: 20 }}
        >
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)',
              margin: '0 auto 24',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <PhoneOutlined style={{ fontSize: 60, color: 'white' }} />
            </div>
            <Title level={3} style={{ marginBottom: 12 }}>
              尽调人员来电
            </Title>
            <Paragraph type="secondary" style={{ fontSize: 16, marginBottom: 8 }}>
              {callData.investigatorName} · {callData.bankName}
            </Paragraph>
            <Tag color="blue" style={{ marginBottom: 24 }}>
              {callData.company}
            </Tag>

            <Space style={{ justifyContent: 'center', width: '100%', marginBottom: 16 }}>
              <Button
                danger
                size="large"
                onClick={handleRejectCall}
                style={{ width: 120, height: 56, borderRadius: 28 }}
              >
                拒绝
              </Button>
              <Button
                type="primary"
                size="large"
                icon={<PhoneOutlined />}
                onClick={handleAcceptCall}
                style={{
                  width: 160,
                  height: 56,
                  borderRadius: 28,
                  background: '#52c41a',
                  border: 'none'
                }}
              >
                接听
              </Button>
            </Space>

            <div style={{ fontSize: 12, color: '#8c8c8c' }}>
              通话将进行录音录像，请确保光线充足、环境安静
            </div>
          </div>
        </Modal>
      </div>
    )
  }

  // 通话页面
  if (currentView === 'call') {
    return (
      <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        {/* 顶部导航 */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '16px 24px',
          color: 'white'
        }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center' }}>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={handleBack}
              style={{ color: 'white', border: 'none', background: 'transparent' }}
            >
              返回
            </Button>
            <Button
              icon={<HomeOutlined />}
              onClick={handleBackToHome}
              style={{ color: 'white', border: 'none', background: 'transparent', marginLeft: 8 }}
            >
              首页
            </Button>
            <div style={{ marginLeft: 24, flex: 1 }}>
              <Text style={{ color: 'white', fontSize: 18, fontWeight: 600 }}>
                企业客户端 - 视频尽调中
              </Text>
            </div>
            <Tag color="success" style={{ color: 'white' }}>
              <SafetyOutlined /> 双录进行中
            </Tag>
          </div>
        </div>

        {/* 视频通话组件 */}
        <div style={{ padding: 20 }}>
          <VideoCallReal
            role="customer"
            onComplete={handleCallComplete}
            onPrev={handleBack}
            taskData={{
              companyName: '山东XX机械加工有限公司',
              contactName: '张总'
            }}
            buttonText="接通尽调视频"
          />
        </div>
      </div>
    )
  }

  return null
}

export default CustomerView
