import React from 'react'
import { Button, Card, Row, Col, Space, Typography, Divider, Tag } from 'antd'
import { BankOutlined, UserOutlined, VideoCameraOutlined, SafetyOutlined, CheckCircleOutlined, ArrowRightOutlined } from '@ant-design/icons'

const { Title, Paragraph, Text } = Typography

/**
 * 首页入口组件
 * 提供清晰的角色区分，引导不同用户进入对应体验端
 */
function RoleSelectionPage({ onRoleSelect }) {
  const handleSelectRole = (role) => {
    if (role === 'investigator') {
      // 跳转银行端
      onRoleSelect('investigator')
    } else if (role === 'customer') {
      // 跳转客户端
      window.location.href = '/customer'
    }
  }

  return (
    <div style={{
      width: '100vw',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{ maxWidth: 1200, width: '100%' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={{
            display: 'inline-block',
            padding: '12px 24px',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: 24,
            marginBottom: 24,
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <span style={{ color: 'white', fontSize: 14, fontWeight: 500 }}>
              ✨ 网易云信远程尽调 AI 辅助能力演示平台
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(32px, 5vw, 48px)',
            fontWeight: 700,
            color: 'white',
            marginBottom: 20,
            lineHeight: 1.2,
            letterSpacing: '-0.02em'
          }}>
            智能远程尽调解决方案
          </h1>

          <p style={{
            fontSize: 18,
            color: 'rgba(255,255,255,0.85)',
            marginBottom: 40,
            maxWidth: 600,
            margin: '0 auto 40px',
            lineHeight: 1.6
          }}>
            基于人工智能和实时音视频技术的远程尽调全流程解决方案
          </p>
        </div>

        {/* 角色选择卡片 */}
        <Row gutter={[32, 32]} justify="center">
          {/* 银行端入口 */}
          <Col xs={24} sm={24} md={12}>
            <Card
              hoverable
              onClick={() => handleSelectRole('investigator')}
              style={{
                height: '100%',
                borderRadius: 20,
                border: '2px solid rgba(255,255,255,0.1)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                transition: 'all 0.3s ease',
                background: 'white',
                cursor: 'pointer'
              }}
              bodyStyle={{ padding: 32 }}
            >
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
                  margin: '0 auto 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <BankOutlined style={{ fontSize: 50, color: 'white' }} />
                </div>
                <Title level={3} style={{ marginBottom: 8, color: '#1890ff' }}>
                  尽调工作端
                </Title>
                <Text type="secondary" style={{ fontSize: 14 }}>
                  银行/金融机构使用
                </Text>
              </div>

              <Divider style={{ margin: '20px 0' }} />

              <div style={{ marginBottom: 24 }}>
                <Title level={5} style={{ marginBottom: 12 }}>核心功能</Title>
                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>智能证照核验与验真</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>远程视频尽调通话</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>AI 智能风险分析</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>自动生成尽调报告</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>双录合规稽核</Text>
                  </div>
                </Space>
              </div>

              <Button
                type="primary"
                size="large"
                block
                icon={<ArrowRightOutlined />}
                style={{
                  height: 48,
                  fontSize: 16,
                  borderRadius: 24,
                  background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
                  border: 'none'
                }}
              >
                进入银行端
              </Button>
            </Card>
          </Col>

          {/* 客户端入口 */}
          <Col xs={24} sm={24} md={12}>
            <Card
              hoverable
              onClick={() => handleSelectRole('customer')}
              style={{
                height: '100%',
                borderRadius: 20,
                border: '2px solid rgba(255,255,255,0.1)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                transition: 'all 0.3s ease',
                background: 'white',
                cursor: 'pointer'
              }}
              bodyStyle={{ padding: 32 }}
            >
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #722ed1 0%, #531dab 100%)',
                  margin: '0 auto 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <UserOutlined style={{ fontSize: 50, color: 'white' }} />
                </div>
                <Title level={3} style={{ marginBottom: 8, color: '#722ed1' }}>
                  客户体验端
                </Title>
                <Text type="secondary" style={{ fontSize: 14 }}>
                  企业/客户使用
                </Text>
              </div>

              <Divider style={{ margin: '20px 0' }} />

              <div style={{ marginBottom: 24 }}>
                <Title level={5} style={{ marginBottom: 12 }}>核心功能</Title>
                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>接收视频通话邀请</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>实时音视频沟通</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>设备控制（摄像头/麦克风）</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>双录合规配合</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8, marginTop: 4 }} />
                    <Text style={{ fontSize: 14 }}>简洁易用的操作界面</Text>
                  </div>
                </Space>
              </div>

              <Button
                type="primary"
                size="large"
                block
                icon={<ArrowRightOutlined />}
                style={{
                  height: 48,
                  fontSize: 16,
                  borderRadius: 24,
                  background: 'linear-gradient(135deg, #722ed1 0%, #531dab 100%)',
                  border: 'none'
                }}
              >
                进入客户端
              </Button>
            </Card>
          </Col>
        </Row>

        {/* 特性标签 */}
        <div style={{ marginTop: 60, textAlign: 'center' }}>
          <Space wrap size="large">
            <Tag
              style={{
                fontSize: 14,
                padding: '8px 20px',
                borderRadius: 20,
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white'
              }}
            >
              <VideoCameraOutlined style={{ marginRight: 6 }} />
              实时音视频
            </Tag>
            <Tag
              style={{
                fontSize: 14,
                padding: '8px 20px',
                borderRadius: 20,
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white'
              }}
            >
              <SafetyOutlined style={{ marginRight: 6 }} />
              双录合规
            </Tag>
            <Tag
              style={{
                fontSize: 14,
                padding: '8px 20px',
                borderRadius: 20,
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white'
              }}
            >
              <CheckCircleOutlined style={{ marginRight: 6 }} />
              AI 智能分析
            </Tag>
          </Space>
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 60,
          textAlign: 'center',
          color: 'rgba(255,255,255,0.7)',
          fontSize: 14
        }}>
          <Space split={<span style={{ margin: '0 16px' }}>|</span>}>
            <span>🎯 演示模式 - 无需注册</span>
            <span>⏱️ 完整流程约 3-5 分钟</span>
            <span>📱 支持响应式设计</span>
          </Space>
        </div>
      </div>
    </div>
  )
}

export default RoleSelectionPage
