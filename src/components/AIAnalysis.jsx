import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Button, Space, message, Progress, Tag, Alert, Divider, Tabs, Descriptions, Typography, Statistic, Badge } from 'antd'
import { ArrowLeftOutlined, ArrowRightOutlined, BulbOutlined, CheckCircleOutlined, WarningOutlined, AreaChartOutlined } from '@ant-design/icons'

const { TabPane } = Tabs
const { Title, Text, Paragraph } = Typography

function AIAnalysis({ onComplete, onPrev, initialData }) {
  const [step, setStep] = useState(0)
  const [completed, setCompleted] = useState(false)

  // 自动演示流程
  useEffect(() => {
    const demoSteps = [
      // 显示建筑面积估算
      () => {
        console.log('显示建筑面积估算结果')
        setStep(1)
      },
      // 显示情绪分析
      () => {
        console.log('显示情绪分析结果')
        setStep(2)
      },
      // 显示设备检测
      () => {
        console.log('显示设备检测结果')
        setStep(3)
      },
      // 完成但不自动跳转
      () => {
        console.log('AI分析完成')
        setCompleted(true)
      }
    ]

    // 按顺序执行演示步骤
    const executeSteps = async () => {
      for (let i = 0; i < demoSteps.length; i++) {
        await new Promise(resolve => {
          setTimeout(() => {
            demoSteps[i]()
            resolve()
          }, i === 0 ? 500 : 2000) // 第一步稍快，后续步骤间隔2秒
        })
      }
    }

    executeSteps()

    return () => {
      // 清理
    }
  }, [initialData, onComplete])

  return (
    <div>
      <Card className="step-card" style={{ borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <Title level={3} style={{ marginBottom: 8 }}>🤖 AI 视觉与语音分析</Title>
            <Paragraph type="secondary">建筑面积估算 · 情绪识别 · 设备检测 · 风险评估</Paragraph>
          </div>
          {completed && (
            <Badge
              count={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              style={{ backgroundColor: '#f6ffed', padding: '8px 16px', borderRadius: 20 }}
            >
              <Text style={{ color: '#52c41a', fontWeight: 600 }}>分析完成</Text>
            </Badge>
          )}
        </div>

        {!completed && (
          <Alert
            message="AI正在分析中..."
            description={`已完成分析步骤 ${step}/3，请等待...`}
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <Tabs defaultActiveKey="1">
          <TabPane tab={<span><AreaChartOutlined /> 建筑面积估算（新增）</span>} key="1">
            {step >= 1 && (
              <div style={{ marginBottom: 24 }}>
                <Card style={{
                  background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                  border: '1px solid rgba(102, 126, 234, 0.2)',
                  marginBottom: 24
                }}>
                  <Title level={5} style={{ marginBottom: 16 }}>
                    <AreaChartOutlined style={{ marginRight: 8, color: '#667eea' }} />
                    视频空间重建与建筑面积估算
                  </Title>

                  <Row gutter={24}>
                    <Col xs={24} sm={8}>
                      <Card size="small" style={{ textAlign: 'center', padding: '24px 16px' }}>
                        <div style={{ fontSize: 48, marginBottom: 8, color: '#667eea' }}>📐</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>估算建筑面积</div>
                        <Statistic
                          value={initialData?.buildingArea?.estimated || 2580}
                          suffix={initialData?.buildingArea?.unit || '㎡'}
                          valueStyle={{ color: '#667eea', fontSize: 32, fontWeight: 700 }}
                        />
                        <div style={{ marginTop: 8, fontSize: 12, color: '#8c8c8c' }}>
                          置信度：{(initialData?.buildingArea?.confidence || 0.85) * 100}%
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card size="small" style={{ textAlign: 'center', padding: '24px 16px' }}>
                        <div style={{ fontSize: 48, marginBottom: 8 }}>🔬</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>估算方法</div>
                        <div style={{ marginTop: 16 }}>
                          <Tag color="blue" style={{ marginBottom: 8 }}>视频空间重建</Tag>
                          <Tag color="green" style={{ marginBottom: 8 }}>多视角几何</Tag>
                          <Tag color="orange">深度学习估算</Tag>
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card size="small" style={{ padding: 16 }}>
                        <div style={{ fontSize: 32, marginBottom: 12 }}>💼</div>
                        <div style={{ fontWeight: 600, marginBottom: 12 }}>业务价值</div>
                        <ul style={{ paddingLeft: 20, marginBottom: 0, fontSize: 14 }}>
                          <li style={{ marginBottom: 6 }}>✓ 验证厂房规模真实性</li>
                          <li style={{ marginBottom: 6 }}>✓ 辅助资产估值</li>
                          <li style={{ marginBottom: 0 }}>✓ 评估还款能力</li>
                        </ul>
                      </Card>
                    </Col>
                  </Row>
                </Card>

                <Alert
                  message="面积估算完成"
                  description="通过视频空间重建技术，结合已知参照物尺寸，估算厂房建筑面积约2580平方米，置信度85%。"
                  type="success"
                  showIcon
                  style={{ marginBottom: 24 }}
                />
              </div>
            )}
          </TabPane>

          <TabPane tab={<span><BulbOutlined /> 情绪与风险分析</span>} key="2">
            {step >= 2 && (
              <div style={{ marginBottom: 24 }}>
                <Card style={{
                  background: 'linear-gradient(135deg, #f093fb15 0%, #f5576c15 100%)',
                  border: '1px solid rgba(240, 147, 251, 0.2)',
                  marginBottom: 24
                }}>
                  <Title level={5} style={{ marginBottom: 16 }}>
                    <BulbOutlined style={{ marginRight: 8, color: '#f5576c' }} />
                    语音情绪分析与风险识别
                  </Title>

                  <Row gutter={[16, 16]}>
                    <Col xs={12} sm={6}>
                      <Card size="small" style={{ textAlign: 'center', padding: '16px 8px' }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>🎭</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>情绪检测总数</div>
                        <Statistic
                          value={initialData?.emotionAnalysis?.totalDetections || 45}
                          valueStyle={{ color: '#1890ff', fontSize: 24 }}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card size="small" style={{ textAlign: 'center', padding: '16px 8px' }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>😰</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>紧张情绪次数</div>
                        <Statistic
                          value={initialData?.emotionAnalysis?.nervousCount || 12}
                          valueStyle={{ color: '#ff4d4f', fontSize: 24 }}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card size="small" style={{ textAlign: 'center', padding: '16px 8px' }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>紧张情绪比例</div>
                        <Statistic
                          value={(initialData?.emotionAnalysis?.nervousPercentage || 26.7).toFixed(1)}
                          suffix="%"
                          valueStyle={{ color: '#fa541c', fontSize: 24 }}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card size="small" style={{ textAlign: 'center', padding: '16px 8px' }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>⚠️</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>综合风险等级</div>
                        <div style={{
                          fontSize: 20,
                          fontWeight: 700,
                          color: initialData?.emotionAnalysis?.riskLevel === '中风险' ? '#fa541c' : '#ff4d4f',
                          marginTop: 8
                        }}>
                          {initialData?.emotionAnalysis?.riskLevel || '中风险'}
                        </div>
                      </Card>
                    </Col>
                  </Row>
                </Card>

                <Alert
                  message="情绪异常检测"
                  description='检测到法人代表回答"设备利用率"问题时语气异常，表现出紧张和不确定，建议进一步核实。'
                  type="warning"
                  icon={<WarningOutlined />}
                  showIcon
                  style={{ marginBottom: 24 }}
                />
              </div>
            )}

            {step >= 3 && (
              <div>
                <Card style={{
                  background: 'linear-gradient(135deg, #4facfe15 0%, #00f2fe15 100%)',
                  border: '1px solid rgba(79, 172, 254, 0.2)',
                  marginBottom: 24
                }}>
                  <Title level={5} style={{ marginBottom: 16 }}>
                    🏭 设备运行状态分析
                  </Title>

                  <Row gutter={[24, 16]}>
                    <Col xs={24} sm={8}>
                      <Card size="small" style={{ textAlign: 'center', padding: '24px 16px' }}>
                        <div style={{ fontSize: 48, marginBottom: 8 }}>⚙️</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>设备总数</div>
                        <Statistic
                          value={initialData?.equipmentDetection?.total || 15}
                          suffix="台"
                          valueStyle={{ color: '#1890ff', fontSize: 36 }}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card size="small" style={{ textAlign: 'center', padding: '24px 16px' }}>
                        <div style={{ fontSize: 48, marginBottom: 8 }}>✅</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>运行设备</div>
                        <Statistic
                          value={initialData?.equipmentDetection?.operating || 9}
                          suffix="台"
                          valueStyle={{ color: '#52c41a', fontSize: 36 }}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card size="small" style={{ textAlign: 'center', padding: '24px 16px' }}>
                        <div style={{ fontSize: 48, marginBottom: 8 }}>📈</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>设备利用率</div>
                        <Statistic
                          value={initialData?.equipmentDetection?.utilization || 60}
                          suffix="%"
                          valueStyle={{ color: '#fa541c', fontSize: 36 }}
                        />
                      </Card>
                    </Col>
                  </Row>
                </Card>

                <Card style={{ background: 'linear-gradient(135deg, #ff9a9e15 0%, #fecfef15 100%)' }}>
                  <Title level={5} style={{ marginBottom: 16 }}>📊 风险评估</Title>
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="综合评分">
                      <Progress
                        percent={initialData?.riskAssessment?.overallScore || 72}
                        status="active"
                        strokeColor={{
                          '0%': '#108ee9',
                          '100%': '#87d068'
                        }}
                      />
                      <div style={{ marginTop: 8, textAlign: 'right' }}>
                        <Tag color="blue" style={{ fontSize: 16, padding: '4px 12px' }}>
                          {initialData?.riskAssessment?.overallScore || 72}/100
                        </Tag>
                      </div>
                    </Descriptions.Item>
                    <Descriptions.Item label="风险等级">
                      <Tag
                        color={initialData?.riskAssessment?.riskLevel === '中风险' ? 'orange' : 'red'}
                        style={{ fontSize: 16, padding: '4px 12px' }}
                      >
                        {initialData?.riskAssessment?.riskLevel || '中风险'}
                      </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="建议措施" span={2}>
                      <ul style={{ paddingLeft: 20, marginBottom: 0, fontSize: 14 }}>
                        {(initialData?.riskAssessment?.recommendations || [
                          '设备利用率需核实具体数据',
                          '建议现场抽查设备运行状态',
                          '需提供近三年财务报表'
                        ]).map((item, idx) => (
                          <li key={idx} style={{ marginBottom: 6 }}>{item}</li>
                        ))}
                      </ul>
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              </div>
            )}
          </TabPane>
        </Tabs>

        <Divider />

        <Row justify="space-between" align="middle">
          <Col>
            <Button icon={<ArrowLeftOutlined />} onClick={onPrev}>
              返回
            </Button>
          </Col>
          <Col>
            <div style={{ textAlign: 'center' }}>
              <Progress
                type="circle"
                percent={Math.min(step * 33, 100)}
                width={60}
                format={() => `${step}/3`}
                strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#8c8c8c' }}>
                {completed ? '分析完成' : '正在分析...'}
              </div>
            </div>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              size="large"
              onClick={() => onComplete(initialData)}
              loading={!completed}
              disabled={!completed}
              style={{ minWidth: 180, height: 40, borderRadius: 20 }}
            >
              {completed ? '下一步：报告生成' : '正在分析...'}
            </Button>
          </Col>
        </Row>
      </Card>

      <Card style={{
        background: 'linear-gradient(135deg, #ffecd215 0%, #fcb69f15 100%)',
        border: '1px solid rgba(252, 182, 159, 0.3)'
      }}>
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: 32, marginRight: 12 }}>⚖️</span>
              <div>
                <div style={{ fontWeight: 600 }}>双录合规稽核（新增）</div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  基于恒丰设定规则实时检核视频、音频、文档合规性
                </Text>
              </div>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: 32, marginRight: 12 }}>📍</span>
              <div>
                <div style={{ fontWeight: 600 }}>精准定位显示（新增）</div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  多源定位融合辅助判定客户信息真伪
                </Text>
              </div>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

export default AIAnalysis