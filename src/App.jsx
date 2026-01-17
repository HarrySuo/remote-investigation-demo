import React, { useState, useEffect } from 'react'
import { Layout, Steps, Button, message, Card, Typography, Space, Row, Col, Tag } from 'antd'
import { HomeOutlined, FileTextOutlined, VideoCameraOutlined, BarChartOutlined, FileSearchOutlined, CheckCircleOutlined, PlayCircleOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import TaskCreate from './components/TaskCreate'
import LicenseVerify from './components/LicenseVerify'
import VideoCallReal from './components/VideoCallReal'
import AIAnalysis from './components/AIAnalysis'
import ReportGeneration from './components/ReportGeneration'
import ComplianceReport from './components/ComplianceReport'

const { Header, Content } = Layout

const { Title, Paragraph, Text } = Typography

function WelcomePage({ onStart }) {
  const [hoveredCard, setHoveredCard] = useState(null)

  const features = [
    {
      icon: '🔍',
      title: '智能证照核验',
      desc: 'OCR识别 + 多源定位校验，秒级验证企业证照',
      color: '#1890ff',
      stats: '准确率 99.5%'
    },
    {
      icon: '📹',
      title: '远程视频尽调',
      desc: '高清视频通话 + 实时双录合规稽核',
      color: '#52c41a',
      stats: '节省成本 80%'
    },
    {
      icon: '🤖',
      title: 'AI智能分析',
      desc: '情绪识别 + 建筑面积估算 + 风险评估',
      color: '#722ed1',
      stats: '分析时长 < 1分钟'
    },
    {
      icon: '📊',
      title: '自动报告生成',
      desc: '多维度数据整合，一键生成专业尽调报告',
      color: '#fa541c',
      stats: '报告 15-20页'
    }
  ]

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden'
    }}>
      <div style={{ maxWidth: 1200, width: '100%', padding: '0 20px' }}>
        {/* Hero Section */}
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
            fontSize: 'clamp(32px, 5vw, 56px)',
            fontWeight: 700,
            color: 'white',
            marginBottom: 20,
            lineHeight: 1.2,
            letterSpacing: '-0.02em'
          }}>
            让尽调更智能<br />
            让风控更精准
          </h1>

          <p style={{
            fontSize: 18,
            color: 'rgba(255,255,255,0.8)',
            marginBottom: 40,
            maxWidth: 600,
            margin: '0 auto 40px',
            lineHeight: 1.6
          }}>
            基于人工智能技术的远程尽调解决方案，涵盖证照核验、视频尽调、AI分析和报告生成全流程
          </p>

          <Button
            type="primary"
            size="large"
            icon={<PlayCircleOutlined />}
            onClick={onStart}
            style={{
              height: 56,
              fontSize: 18,
              padding: '0 48px',
              borderRadius: 28,
              background: 'white',
              color: '#667eea',
              border: 'none',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.3)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)'
            }}
          >
            开始体验 Demo
          </Button>
        </div>

        {/* Feature Cards */}
        <Row gutter={[24, 24]} justify="center">
          {features.map((feature, index) => (
            <Col xs={12} sm={12} lg={6} key={index}>
              <Card
                hoverable
                style={{
                  height: '100%',
                  borderRadius: 16,
                  border: 'none',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s ease',
                  background: 'white'
                }}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div style={{
                  fontSize: 48,
                  marginBottom: 16,
                  transform: hoveredCard === index ? 'scale(1.2)' : 'scale(1)',
                  transition: 'transform 0.3s ease'
                }}>
                  {feature.icon}
                </div>
                <h3 style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: '#262626',
                  marginBottom: 8
                }}>
                  {feature.title}
                </h3>
                <p style={{
                  fontSize: 14,
                  color: '#8c8c8c',
                  marginBottom: 12,
                  lineHeight: 1.6
                }}>
                  {feature.desc}
                </p>
                <Tag
                  color={feature.color}
                  style={{
                    fontSize: 12,
                    padding: '4px 12px',
                    borderRadius: 12,
                    background: `${feature.color}15`,
                    border: `1px solid ${feature.color}30`
                  }}
                >
                  {feature.stats}
                </Tag>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Footer Info */}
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

function App() {
  const navigate = useNavigate()
  const [showWelcome, setShowWelcome] = useState(false) // 改为 false，直接进入工作流程
  const [currentStep, setCurrentStep] = useState(0)
  const [taskData, setTaskData] = useState({
    companyName: '山东XX机械加工有限公司',
    industry: '装备制造',
    loanAmount: 5000000,
    loanPurpose: '设备采购',
    contactName: '张总',
    contactPhone: '138****8888',
    location: '济南市高新区'
  })
  const [licenseData, setLicenseData] = useState({
    ocrResult: {
      companyName: '山东XX机械加工有限公司',
      unifiedSocialCreditCode: '91370100MA3F4BQWXP',
      address: '济南市高新区',
      legalRepresentative: '张三',
      registeredCapital: '1000万元',
      establishDate: '2018-05-15',
      businessTerm: '长期',
      scope: '机械加工、设备制造、销售'
    },
    locationCheck: {
      status: '一致',
      ocrAddress: '济南市高新区',
      gpsAddress: '济南市高新区',
      accuracy: '高精度',
      warning: null
    },
    authenticity: {
      status: '真实',
      verifyResult: '工商信息一致，无异常记录'
    }
  })
  const [videoData, setVideoData] = useState({
    duration: 156,
    transcription: [
      { time: '00:10', speaker: '法人代表', text: '我们公司2024年的营业收入是3000万，净利润180万', emotion: 'normal' },
      { time: '00:25', speaker: '法人代表', text: '主要客户是济南重工集团，年采购额大概500万，账期一般是30天', emotion: 'normal' },
      { time: '00:45', speaker: '法人代表', text: '目前设备利用率...应该还可以吧，大概有个七八成？', emotion: 'nervous' }
    ],
    complianceStatus: [
      { rule: 'R-001 借款合同提示', status: '通过', time: '01:05' },
      { rule: 'R-007 证照展示时长', status: '失败', time: '02:12', message: '营业执照展示时长3.5秒，低于要求的5秒' },
      { rule: '情绪异常', level: '中风险', type: 'alert', message: '检测到法人代表回答"设备利用率"问题时语气异常，表现出紧张和不确定' }
    ]
  })
  const [analysisData, setAnalysisData] = useState({
    buildingArea: {
      estimated: 2580,
      unit: '平方米',
      confidence: 0.85,
      method: '视频空间估算'
    },
    emotionAnalysis: {
      totalDetections: 45,
      nervousCount: 12,
      nervousPercentage: 26.7,
      riskLevel: '中风险'
    },
    equipmentDetection: {
      total: 15,
      operating: 9,
      idle: 6,
      utilization: 60
    },
    riskAssessment: {
      overallScore: 72,
      riskLevel: '中风险',
      recommendations: [
        '设备利用率需核实具体数据',
        '建议现场抽查设备运行状态',
        '需提供近三年财务报表'
      ]
    }
  })
  const [reportData, setReportData] = useState(null)

  const steps = [
    {
      title: '创建任务',
      icon: <FileTextOutlined />,
      description: '创建尽调任务'
    },
    {
      title: '证照核验',
      icon: <FileSearchOutlined />,
      description: 'OCR识别 + 工商验真'
    },
    {
      title: '视频尽调',
      icon: <VideoCameraOutlined />,
      description: '定位核验 + 语音访谈'
    },
    {
      title: 'AI分析',
      icon: <BarChartOutlined />,
      description: 'AI视觉语音分析'
    },
    {
      title: '报告生成',
      icon: <CheckCircleOutlined />,
      description: '生成尽调报告'
    }
  ]

  const handleStartDemo = () => {
    setShowWelcome(false)
    setCurrentStep(0)
    message.success('演示开始')
  }

  const handleTaskCreate = (data) => {
    console.log('任务创建:', data)
    setTaskData(data)
    setCurrentStep(1)
  }

  const handleLicenseVerify = (data) => {
    console.log('证照核验完成:', data)
    setLicenseData(data)
    setCurrentStep(2)
    message.success('证照核验完成')
  }

  const handleVideoComplete = (data) => {
    console.log('视频尽调完成:', data)
    setVideoData(data)
    setCurrentStep(3)
    message.success('视频尽调完成，进入AI分析')
  }

  const handleAnalysisComplete = (data) => {
    console.log('AI分析完成:', data)
    setAnalysisData(data)
    setCurrentStep(4)
    message.success('AI分析完成')
  }

  const handleReportComplete = (data) => {
    console.log('报告生成完成:', data)
    setReportData(data)
    setCurrentStep(6)
    message.success('报告生成完成')
  }

  const handleStepChange = (step) => {
    if (step > currentStep && !taskData && step > 0) {
      message.warning('请先创建任务')
      return
    }
    if (step > currentStep && !licenseData && step > 1) {
      message.warning('请先完成证照核验')
      return
    }
    if (step > currentStep && !videoData && step > 2) {
      message.warning('请先完成视频尽调')
      return
    }
    if (step > currentStep && !analysisData && step > 3) {
      message.warning('请先完成AI分析')
      return
    }
    setCurrentStep(step)
  }

  if (showWelcome) {
    return <WelcomePage onStart={handleStartDemo} />
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header className="demo-header">
        <div className="header-content">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div className="demo-title">网易云信远程尽调 AI 辅助能力演示平台</div>
              <div className="demo-subtitle">Demo 演示版本 V1.0</div>
            </div>
            <Button
              type="link"
              icon={<HomeOutlined />}
              onClick={() => navigate('/')}
              style={{ color: 'white', fontSize: 14 }}
            >
              返回首页
            </Button>
          </div>
        </div>
      </Header>

      <Content className="demo-content">
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px' }}>
          <Steps
            current={currentStep}
            onChange={handleStepChange}
            style={{ marginBottom: 40 }}
          >
            {steps.map((step, index) => (
              <Steps.Step
                key={index}
                title={step.title}
                icon={step.icon}
                description={step.description}
              />
            ))}
          </Steps>

          {currentStep === 0 && (
            <TaskCreate
              onNext={handleTaskCreate}
              onPrev={() => setShowWelcome(true)}
              initialData={taskData}
            />
          )}

          {currentStep === 1 && (
            <LicenseVerify
              onNext={handleLicenseVerify}
              onPrev={() => setCurrentStep(0)}
              initialData={licenseData}
            />
          )}

          {currentStep === 2 && (
            <VideoCallReal
              role="investigator"
              taskData={taskData}
              onComplete={handleVideoComplete}
              onPrev={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && (
            <AIAnalysis
              onComplete={handleAnalysisComplete}
              onPrev={() => setCurrentStep(2)}
              initialData={analysisData}
            />
          )}

          {currentStep === 4 && (
            <ReportGeneration
              data={{
                task: taskData,
                license: licenseData,
                video: videoData,
                analysis: analysisData
              }}
              onComplete={handleReportComplete}
              onPrev={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 5 && (
            <ComplianceReport
              data={reportData}
              onRestart={() => {
                // 重新开始尽调，返回第一步
                setCurrentStep(0)
                message.success('已重置，可以开始新的尽调任务')
                // 重置所有状态
                setTaskData({
                  companyName: '山东XX机械加工有限公司',
                  industry: '装备制造',
                  loanAmount: 5000000,
                  loanPurpose: '设备采购',
                  contactName: '张总',
                  contactPhone: '138****8888',
                  location: '济南市高新区'
                })
                setLicenseData(null)
                setVideoData(null)
                setAnalysisData(null)
                setReportData(null)
              }}
            />
          )}
        </div>
      </Content>
    </Layout>
  )
}

export default App
