import React, { useState, useEffect } from 'react'
import { Button, Card, Row, Col, Space, Divider, Tag, Descriptions, Typography, Alert, Progress, Statistic } from 'antd'
import { ArrowLeftOutlined, ArrowRightOutlined, CheckCircleOutlined, RightOutlined, ThunderboltOutlined } from '@ant-design/icons'

const { Title, Text, Paragraph } = Typography

function TaskCreate({ onNext, onPrev, initialData }) {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [completed, setCompleted] = useState(false)

  const aiCapabilities = [
    { name: 'OCR识别', icon: '🔍', desc: '识别营业执照、身份证等证照', time: '< 2秒' },
    { name: '证照验真', icon: '✅', desc: '核验证照真实性和有效性', time: '2-3秒' },
    { name: '设备识别', icon: '🏭', desc: '识别厂房设备数量和状态', time: '实时' },
    { name: '智能盘点', icon: '📦', desc: '自动盘点库存和资产', time: '实时' },
    { name: '实时转写', icon: '🎤', desc: '语音实时转写，支持15种方言', time: '实时' },
    { name: '双录稽核', icon: '⚖️', desc: '实时检测流程合规性', time: '实时', highlight: true },
    { name: '定位校验', icon: '📍', desc: '多源定位融合校验', time: '< 5秒', highlight: true },
    { name: '建筑面积估算', icon: '📐', desc: '视频空间重建估算', time: '< 10秒', highlight: true }
  ]

  const handleNext = () => {
    setLoading(true)
    setProgress(0)

    // 模拟AI能力初始化过程
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setLoading(false)
          setCompleted(true)
          return 100
        }
        return prev + 5
      })
    }, 50)
  }

  useEffect(() => {
    if (completed) {
      const timer = setTimeout(() => {
        onNext(initialData)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [completed, initialData, onNext])

  return (
    <div>
      <Card className="step-card" style={{ borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <Title level={3} style={{ marginBottom: 8 }}>📋 尽调任务创建</Title>
            <Paragraph type="secondary">系统已自动配置尽调任务信息，请确认后继续</Paragraph>
          </div>
          {!completed && (
            <Tag color="processing" icon={<ThunderboltOutlined />}>AI能力准备中</Tag>
          )}
          {completed && (
            <Tag color="success" icon={<CheckCircleOutlined />}>准备就绪</Tag>
          )}
        </div>

        {/* 任务信息卡片 */}
        <Card
          style={{
            background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
            border: '1px solid rgba(102, 126, 234, 0.2)',
            marginBottom: 24
          }}
        >
          <Row gutter={24}>
            <Col xs={24} sm={12} style={{ marginBottom: 16 }}>
              <Text type="secondary">尽调场景</Text>
              <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>企业贷款尽调</div>
            </Col>
            <Col xs={24} sm={12} style={{ marginBottom: 16 }}>
              <Text type="secondary">企业名称</Text>
              <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4, color: '#667eea' }}>
                {initialData?.companyName}
              </div>
            </Col>
            <Col xs={12} sm={8}>
              <Statistic
                title="所属行业"
                value={initialData?.industry}
                valueStyle={{ fontSize: 16 }}
              />
            </Col>
            <Col xs={12} sm={8}>
              <Statistic
                title="申请金额"
                value={initialData?.loanAmount}
                suffix="万元"
                valueStyle={{ fontSize: 16, color: '#52c41a' }}
              />
            </Col>
            <Col xs={12} sm={8}>
              <Statistic
                title="贷款用途"
                value={initialData?.loanPurpose}
                valueStyle={{ fontSize: 16 }}
              />
            </Col>
          </Row>
        </Card>

        {/* AI能力配置 */}
        <Title level={5} style={{ marginBottom: 16 }}>
          <ThunderboltOutlined style={{ color: '#faad14', marginRight: 8 }} />
          AI能力自动配置
        </Title>

        {loading && (
          <Alert
            message="正在初始化AI能力模块"
            description={`已完成 ${progress}% 的能力配置，预计需要 1-2 秒`}
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <Row gutter={[16, 16]}>
          {aiCapabilities.map((capability, index) => (
            <Col xs={12} sm={8} md={6} key={index}>
              <Card
                size="small"
                hoverable
                style={{
                  height: '100%',
                  transition: 'all 0.3s',
                  border: capability.highlight ? '2px solid #faad14' : undefined,
                  background: capability.highlight ? '#fffbe6' : undefined
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>{capability.icon}</div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{capability.name}</div>
                <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>
                  {capability.desc}
                </div>
                <Tag color="blue" style={{ fontSize: 11 }}>{capability.time}</Tag>
                {capability.highlight && (
                  <Tag color="orange" style={{ fontSize: 11, marginLeft: 4 }}>新增</Tag>
                )}
              </Card>
            </Col>
          ))}
        </Row>

        {/* 功能亮点 */}
        <Divider />
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <Card size="small" style={{ background: 'linear-gradient(135deg, #ff9a9e15 0%, #fecfef15 100%)' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>⚖️</div>
              <div style={{ fontWeight: 600 }}>双录合规稽核</div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                基于恒丰设定规则实时检核视频、音频、文档合规性
              </Text>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" style={{ background: 'linear-gradient(135deg, #a18cd115 0%, #fbc2eb15 100%)' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>📍</div>
              <div style={{ fontWeight: 600 }}>精准定位显示</div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                多源定位融合（GPS/WiFi/基站/IP）辅助判定信息真伪
              </Text>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" style={{ background: 'linear-gradient(135deg, #84fab015 0%, #8fd3f415 100%)' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>📐</div>
              <div style={{ fontWeight: 600 }}>建筑面积估算</div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                基于视频空间重建技术估算厂房建筑面积
              </Text>
            </Card>
          </Col>
        </Row>

        {/* 操作按钮 */}
        <Divider />
        <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={onPrev}>
            返回
          </Button>
          {!completed && (
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              size="large"
              onClick={handleNext}
              loading={loading}
              style={{ minWidth: 180 }}
            >
              {loading ? '初始化中...' : '确认并继续'}
            </Button>
          )}
          {completed && (
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              size="large"
              onClick={() => onNext(initialData)}
              style={{ minWidth: 180 }}
            >
              进入证照核验
            </Button>
          )}
        </Space>
      </Card>
    </div>
  )
}

export default TaskCreate
