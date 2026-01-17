import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Button, Space, message, Progress, Tag, Alert, Divider, Tabs, Descriptions, Typography, Timeline, Badge, Steps } from 'antd'
import { ArrowLeftOutlined, ArrowRightOutlined, CheckCircleOutlined, ScanOutlined, SafetyOutlined, InfoCircleOutlined } from '@ant-design/icons'

const { TabPane } = Tabs
const { Title, Paragraph, Text } = Typography

function LicenseVerify({ onNext, onPrev, initialData }) {
  const [activeTab, setActiveTab] = useState('1')
  const [currentStep, setCurrentStep] = useState(0)
  const [completed, setCompleted] = useState(false)

  const steps = [
    {
      title: 'OCR识别',
      icon: <ScanOutlined />,
      desc: '智能识别证照信息',
      status: 'wait'
    },
    {
      title: '证照验真',
      icon: <SafetyOutlined />,
      desc: '核验工商信息',
      status: 'wait'
    }
  ]

  useEffect(() => {
    if (!initialData) return

    // 模拟逐步处理（两个步骤）
    const timers = [
      setTimeout(() => {
        setCurrentStep(0)
        steps[0].status = 'process'
        setTimeout(() => { steps[0].status = 'finish'; setCurrentStep(1); }, 1500)
      }, 500),
      setTimeout(() => {
        steps[1].status = 'process'
        setTimeout(() => { steps[1].status = 'finish'; setCompleted(true); }, 1500)
      }, 2000)
    ]

    return () => timers.forEach(t => clearTimeout(t))
  }, [initialData])

  return (
    <div>
      <Card className="step-card" style={{ borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <Title level={3} style={{ marginBottom: 8 }}>🔍 证照核验</Title>
            <Paragraph type="secondary">AI智能识别 + 工商系统验真</Paragraph>
          </div>
          {completed ? (
            <Badge
              count={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              style={{ backgroundColor: '#f6ffed', padding: '8px 16px', borderRadius: 20 }}
            >
              <Text style={{ color: '#52c41a', fontWeight: 600 }}>核验通过</Text>
            </Badge>
          ) : (
            <Badge
              count={<ScanOutlined />}
              style={{ backgroundColor: '#e6f7ff', padding: '8px 16px', borderRadius: 20 }}
            >
              <Text style={{ color: '#1890ff', fontWeight: 600 }}>处理中...</Text>
            </Badge>
          )}
        </div>

        {/* 处理步骤进度 */}
        <Card style={{ background: 'linear-gradient(135deg, #f6ffed15 0%, #e6f7ff15 100%)', marginBottom: 24 }}>
          <Steps current={currentStep} size="small">
            <Steps.Step
              title="OCR识别"
              description="智能识别"
              icon={<ScanOutlined />}
            />
            <Steps.Step
              title="证照验真"
              description="工商核验"
              icon={<SafetyOutlined />}
            />
          </Steps>
          {!completed && (
            <div style={{ marginTop: 16 }}>
              <Progress
                percent={Math.min((currentStep + 1) * 50, 100)}
                status="active"
                strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
              />
            </div>
          )}
        </Card>

        <Alert
          message="定位校验将在视频通话中进行"
          description="为验证企业经营地址真实性，定位校验将在视频通话阶段实时进行。系统将通过客户端 GPS 位置与证照注册地址进行比对。"
          type="info"
          icon={<InfoCircleOutlined />}
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab={<span><ScanOutlined /> OCR识别结果</span>} key="1">
            {currentStep >= 0 && (
              <div>
                <Alert
                  message="AI识别完成"
                  description={`准确率 ${(initialData?.ocrResult?.confidence || 0.995) * 100}%，耗时 1.2 秒`}
                  type="success"
                  showIcon
                  style={{ marginBottom: 16 }}
                />

                <Descriptions bordered column={2} size="small">
                  <Descriptions.Item label="企业名称" span={2}>
                    {initialData?.ocrResult?.companyName}
                  </Descriptions.Item>
                  <Descriptions.Item label="统一社会信用代码">
                    {initialData?.ocrResult?.unifiedSocialCreditCode}
                  </Descriptions.Item>
                  <Descriptions.Item label="注册资本">
                    {initialData?.ocrResult?.registeredCapital}
                  </Descriptions.Item>
                  <Descriptions.Item label="法人代表">
                    {initialData?.ocrResult?.legalRepresentative}
                  </Descriptions.Item>
                  <Descriptions.Item label="成立日期">
                    {initialData?.ocrResult?.establishDate}
                  </Descriptions.Item>
                  <Descriptions.Item label="经营范围" span={2}>
                    {initialData?.ocrResult?.scope}
                  </Descriptions.Item>
                </Descriptions>

                {currentStep >= 1 && (
                  <Alert
                    message="工商系统验真通过"
                    description={
                      <Timeline size="small" style={{ marginTop: 8 }}>
                        <Timeline.Item color="green">企业名称一致</Timeline.Item>
                        <Timeline.Item color="green">信用代码一致</Timeline.Item>
                        <Timeline.Item color="green">法人代表一致</Timeline.Item>
                        <Timeline.Item color="green">无异常记录</Timeline.Item>
                      </Timeline>
                    }
                    type="success"
                    icon={<CheckCircleOutlined />}
                    showIcon
                    style={{ marginTop: 16 }}
                  />
                )}
              </div>
            )}
          </TabPane>

          <TabPane tab={<span><InfoCircleOutlined /> 说明</span>} key="2">
            <Alert
              message="定位校验流程说明"
              description={
                <div style={{ marginTop: 12 }}>
                  <Paragraph style={{ marginBottom: 8 }}>
                    <strong>为什么定位校验在视频通话中进行？</strong>
                  </Paragraph>
                  <Paragraph style={{ marginBottom: 8 }}>
                    定位校验需要通过客户端实时获取 GPS 位置信息，只有在建立视频通话后才能确保客户在线并授权获取位置信息。
                  </Paragraph>
                  <Paragraph style={{ marginBottom: 8 }}>
                    <strong>定位校验将在视频通话阶段完成：</strong>
                  </Paragraph>
                  <ul style={{ marginLeft: 20, marginTop: 8 }}>
                    <li>GPS 位置获取</li>
                    <li>证照地址比对</li>
                    <li>多源定位融合（GPS + WiFi + 基站 + IP）</li>
                    <li>位置真实性判定</li>
                  </ul>
                </div>
              }
              type="info"
              showIcon
            />
          </TabPane>
        </Tabs>

        <Divider />

        <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={onPrev}>
            返回
          </Button>
          <Button
            type="primary"
            icon={<ArrowRightOutlined />}
            size="large"
            onClick={() => onNext(initialData)}
            loading={!completed}
            disabled={!completed}
          >
            下一步：视频尽调
          </Button>
        </Space>
      </Card>

      <Card style={{ background: 'linear-gradient(135deg, #ff9a9e15 0%, #fecfef15 100%)' }}>
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: 32, marginRight: 12 }}>⚖️</span>
              <div>
                <div style={{ fontWeight: 600 }}>双录合规稽核</div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  基于恒丰设定规则实时检核视频、音频、文档合规性
                </Text>
              </div>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: 32, marginRight: 12 }}>📍</span>
              <div>
                <div style={{ fontWeight: 600 }}>精准定位核验</div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  视频通话中通过客户端 GPS 验证地址真实性
                </Text>
              </div>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: 32, marginRight: 12 }}>📐</span>
              <div>
                <div style={{ fontWeight: 600 }}>建筑面积估算</div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  根据视频空间重建估算建筑面积
                </Text>
              </div>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

export default LicenseVerify