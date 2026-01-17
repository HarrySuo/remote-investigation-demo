import React, { useState } from 'react'
import { Card, Button, Space, Tabs, Row, Col, Alert, Divider, Tag, Typography, Timeline, Statistic, Badge, Progress } from 'antd'
import { ArrowLeftOutlined, ArrowRightOutlined, FileTextOutlined, CheckCircleOutlined, WarningOutlined } from '@ant-design/icons'

const { TabPane } = Tabs
const { Title, Paragraph, Text } = Typography

function ReportGeneration({ data, onComplete, onPrev }) {
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)

  // 如果数据不存在，显示加载状态
  if (!data) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '80px 20px',
        background: '#f5f7fa',
        borderRadius: 12
      }}>
        <p style={{ color: '#8c8c8c' }}>数据加载中...</p>
      </div>
    )
  }

  const handleGenerate = () => {
    setGenerating(true)
    setTimeout(() => {
      setGenerating(false)
      setGenerated(true)
    }, 3000)
  }

  const handleComplete = () => {
    onComplete({
      generated: true,
      timestamp: new Date().toISOString()
    })
  }

  return (
    <div>
      <Card className="step-card" style={{ borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <Title level={3} style={{ marginBottom: 8 }}>📄 尽调报告生成</Title>
            <Paragraph type="secondary">基于尽调数据自动生成结构化尽调报告</Paragraph>
          </div>
          {generated && (
            <Badge
              count={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              style={{ backgroundColor: '#f6ffed', padding: '8px 16px', borderRadius: 20 }}
            >
              <Text style={{ color: '#52c41a', fontWeight: 600 }}>报告已生成</Text>
            </Badge>
          )}
        </div>

        {!generated && !generating && (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            background: 'linear-gradient(135deg, #e0c3fc15 0%, #8ec5fc15 100%)',
            borderRadius: 12,
            marginBottom: 24
          }}>
            <FileTextOutlined style={{ fontSize: 80, color: '#1890ff', marginBottom: 24 }} />
            <Title level={4} style={{ marginBottom: 12 }}>准备生成尽调报告</Title>
            <Paragraph type="secondary" style={{ fontSize: 16, marginBottom: 32 }}>
              基于尽调过程中收集的所有数据，AI将自动生成结构化尽调报告
            </Paragraph>
            <Button
              type="primary"
              size="large"
              onClick={handleGenerate}
              style={{
                height: 48,
                fontSize: 16,
                padding: '0 40px',
                borderRadius: 24,
                boxShadow: '0 4px 16px rgba(24, 144, 255, 0.3)'
              }}
            >
              生成报告
            </Button>
          </div>
        )}

        {generating && (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
            borderRadius: 12,
            marginBottom: 24
          }}>
            <div style={{ marginBottom: 24 }}>
              <FileTextOutlined style={{ fontSize: 80, color: '#1890ff' }} />
            </div>
            <Title level={4} style={{ marginBottom: 12 }}>AI 正在生成报告...</Title>
            <Progress
              percent={75}
              status="active"
              strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
              style={{ maxWidth: 400, margin: '0 auto' }}
            />
            <Paragraph type="secondary" style={{ marginTop: 16, fontSize: 16 }}>
              预计耗时：30-60 秒 · 报告页数：15-20 页
            </Paragraph>
          </div>
        )}

        {generated && (
          <Tabs defaultActiveKey="1">
            <TabPane tab={<span><FileTextOutlined /> 尽调报告预览</span>} key="1">
              <Card
                style={{
                  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                  border: 'none',
                  marginBottom: 24
                }}
              >
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                  <Title level={2} style={{ marginBottom: 8, color: '#1890ff' }}>企业尽调报告</Title>
                  <Tag color="success" icon={<CheckCircleOutlined />}>AI 自动生成</Tag>
                </div>

                <Divider />

                <Title level={4}>一、企业基本情况</Title>
                <Paragraph>
                  <Text strong>企业名称：</Text>山东XX机械加工有限公司<br />
                  <Text strong>统一社会信用代码：</Text>91370100MA3F4BQWXP<br />
                  <Text strong>法人代表：</Text>张三<br />
                  <Text strong>注册资本：</Text>1000万元人民币<br />
                  <Text strong>成立日期：</Text>2018-05-15<br />
                  <Text strong>经营范围：</Text>机械加工、设备制造、销售
                </Paragraph>

                <Divider />

                <Title level={4}>二、经营场所情况</Title>
                <Paragraph>
                  该企业位于山东省济南市高新区，拥有钢结构厂房一座，建筑面积约2580平方米（通过视频空间重建技术估算）。厂房采用水泥地面，整体结构完好，照明、通风设施齐全，5S管理水平良好，符合机械加工行业的生产要求。
                </Paragraph>

                <Card size="small" style={{ background: '#f6ffed', border: '1px solid #b7eb8f', marginBottom: 16 }}>
                  <Title level={5}>2.1 厂房情况</Title>
                  <Row gutter={16}>
                    <Col span={8}>
                      <Statistic
                        title="建筑面积"
                        value={2580}
                        suffix="㎡"
                        valueStyle={{ fontSize: 20, color: '#1890ff' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="申报面积"
                        value={2800}
                        suffix="㎡"
                        valueStyle={{ fontSize: 20, color: '#8c8c8c' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="差异率"
                        value={-7.9}
                        suffix="%"
                        valueStyle={{ fontSize: 20, color: '#52c41a' }}
                        prefix={<CheckCircleOutlined />}
                      />
                    </Col>
                  </Row>
                </Card>

                <Card size="small" style={{ marginBottom: 16 }}>
                  <Title level={5}>2.2 设备情况</Title>
                  <Row gutter={16}>
                    <Col span={8}>
                      <Statistic
                        title="设备总数"
                        value={15}
                        suffix="台"
                        valueStyle={{ fontSize: 20, color: '#1890ff' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="运行设备"
                        value={9}
                        suffix="台"
                        valueStyle={{ fontSize: 20, color: '#52c41a' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="设备利用率"
                        value={60}
                        suffix="%"
                        valueStyle={{ fontSize: 20, color: '#fa541c' }}
                      />
                    </Col>
                  </Row>
                  <Alert
                    message="风险提示"
                    description="6台设备闲置，反映出企业订单不足、产能过剩问题，需重点关注"
                    type="warning"
                    showIcon
                    style={{ marginTop: 16 }}
                  />
                </Card>

                <Divider />

                <Title level={4}>三、财务状况分析</Title>
                <Row gutter={16}>
                  <Col span={6}>
                    <Card size="small">
                      <Statistic
                        title="2024年营业收入"
                        value={3000}
                        suffix="万元"
                        valueStyle={{ fontSize: 18, color: '#1890ff' }}
                      />
                    </Card>
                  </Col>
                  <Col span={6}>
                    <Card size="small">
                      <Statistic
                        title="净利润"
                        value={180}
                        suffix="万元"
                        valueStyle={{ fontSize: 18, color: '#52c41a' }}
                      />
                    </Card>
                  </Col>
                  <Col span={6}>
                    <Card size="small">
                      <Statistic
                        title="净利润率"
                        value={6}
                        suffix="%"
                        valueStyle={{ fontSize: 18, color: '#fa541c' }}
                      />
                    </Card>
                  </Col>
                  <Col span={6}>
                    <Card size="small">
                      <Statistic
                        title="资产负债率"
                        value={54.5}
                        suffix="%"
                        valueStyle={{ fontSize: 18, color: '#1890ff' }}
                      />
                    </Card>
                  </Col>
                </Row>

                <Divider />

                <Title level={4}>四、视频尽调风险异常汇总</Title>
                <Alert
                  message="基于视频通话中的多模态识别、音视频质量检测和合规检查结果"
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
                <Card style={{ background: '#fff7e6', border: '1px solid #ffd591', marginBottom: 16 }}>
                  <Title level={5} style={{ marginBottom: 12 }}>📍 定位核验结果</Title>
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="证照地址">
                      {data?.license?.ocrResult?.address || '济南市高新区'}
                    </Descriptions.Item>
                    <Descriptions.Item label="GPS 定位">
                      {data?.video?.locationCheck?.gpsAddress || '济南市高新区'}
                    </Descriptions.Item>
                    <Descriptions.Item label="位置差异">
                      <Tag color="success">{'< 10米'}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="核验结果">
                      <Tag color="success">通过</Tag>
                    </Descriptions.Item>
                  </Descriptions>
                </Card>

                <Card style={{ background: '#e6f7ff', border: '1px solid #91d5ff', marginBottom: 16 }}>
                  <Title level={5} style={{ marginBottom: 12 }}>😊 多模态识别结果</Title>
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="表情识别">
                      <Tag color="success">正常</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="肢体语言">
                      <Tag color="success">放松</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="环境识别">
                      <Tag color="success">整洁有序</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="人脸检测">
                      <Tag color="success">正常（1人）</Tag>
                    </Descriptions.Item>
                  </Descriptions>
                  <div style={{ marginTop: 12, fontSize: 13, color: '#666' }}>
                    <span style={{ fontWeight: 600 }}>综合评估：</span>
                    <Tag color="success" style={{ marginLeft: 8 }}>无异常</Tag>
                  </div>
                </Card>

                <Card style={{ background: '#fff1f0', border: '1px solid #ffccc7', marginBottom: 16 }}>
                  <Title level={5} style={{ marginBottom: 12 }}>⚠️ 音视频质量检测结果</Title>
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="网络延迟">
                      <Tag color="success">35ms（正常）</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="丢包率">
                      <Tag color="success">0.5%（正常）</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="视频帧率">
                      <Tag color="success">30fps（正常）</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="录制状态">
                      <Tag color="success">录制中（156秒）</Tag>
                    </Descriptions.Item>
                  </Descriptions>
                  <div style={{ marginTop: 12, fontSize: 13, color: '#666' }}>
                    <span style={{ fontWeight: 600 }}>质量评估：</span>
                    <Tag color="success" style={{ marginLeft: 8 }}>良好</Tag>
                  </div>
                </Card>

                <Card style={{ background: '#f6ffed', border: '1px solid #b7eb8f', marginBottom: 16 }}>
                  <Title level={5} style={{ marginBottom: 12 }}>📋 双录合规稽核结果</Title>
                  <Timeline size="small" style={{ marginTop: 12 }}>
                    <Timeline.Item color="green">R-001 借款合同提示（通过）</Timeline.Item>
                    <Timeline.Item color="green">R-002 法人确认（通过）</Timeline.Item>
                    <Timeline.Item color="green">R-003 证照展示（通过）</Timeline.Item>
                    <Timeline.Item color="red">R-007 证照展示时长（失败）</Timeline.Item>
                    <Timeline.Item color="green">R-008 语音清晰度（通过）</Timeline.Item>
                  </Timeline>
                  <Alert
                    message="合规检查通过率：80%"
                    description="5项合规检查中，1项未通过，需重点关注证照展示时长是否符合要求（≥5秒）"
                    type="warning"
                    showIcon
                    style={{ marginTop: 12 }}
                  />
                </Card>

                <Divider />

                <Title level={4}>五、综合风险点分析</Title>
                <Timeline>
                  <Timeline.Item color="red" dot={<WarningOutlined style={{ fontSize: 16 }} />}>
                    <Text strong style={{ fontSize: 16 }}>【高风险】产能过剩，订单不足</Text>
                    <br />
                    <Text type="secondary">15台设备中6台闲置，产能利用率仅60%</Text>
                  </Timeline.Item>
                  <Timeline.Item color="orange">
                    <Text strong>【中风险】情绪异常风险</Text>
                    <br />
                    <Text type="secondary">尽调过程中检测到回答"设备利用率"问题时语气异常，表现出紧张和不确定</Text>
                  </Timeline.Item>
                  <Timeline.Item color="orange">
                    <Text strong>【中风险】客户集中度较高</Text>
                    <br />
                    <Text type="secondary">主要客户济南重工集团占营收约16.7%</Text>
                  </Timeline.Item>
                </Timeline>

                <Divider />

                <Title level={4}>六、授信建议</Title>
                <Card style={{ background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)' }}>
                  <Row gutter={[24, 24]}>
                    <Col xs={24} sm={8}>
                      <Title level={5}>授信额度</Title>
                      <Text style={{ fontSize: 32, color: '#1890ff', fontWeight: 600 }}>300万元</Text>
                      <div style={{ marginTop: 8, color: '#8c8c8c' }}>
                        为申请额度的60%
                      </div>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Title level={5}>贷款期限</Title>
                      <Text style={{ fontSize: 32, color: '#52c41a', fontWeight: 600 }}>1年</Text>
                      <div style={{ marginTop: 8, color: '#8c8c8c' }}>
                        到期根据经营改善情况续贷
                      </div>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Title level={5}>利率建议</Title>
                      <Text style={{ fontSize: 32, color: '#fa541c', fontWeight: 600 }}>基准+10%</Text>
                      <div style={{ marginTop: 8, color: '#8c8c8c' }}>
                        中等偏高风险
                      </div>
                    </Col>
                  </Row>

                  <Divider />

                  <Title level={5}>担保方式</Title>
                  <Space wrap style={{ marginBottom: 16 }}>
                    <Tag color="blue" style={{ fontSize: 14, padding: '6px 16px' }}>设备抵押（130-150万）</Tag>
                    <Tag color="green" style={{ fontSize: 14, padding: '6px 16px' }}>法人个人房产抵押</Tag>
                    <Tag color="orange" style={{ fontSize: 14, padding: '6px 16px' }}>保证金30万元</Tag>
                  </Space>

                  <Title level={5}>贷款条件</Title>
                  <ul style={{ paddingLeft: 20 }}>
                    <li>要求企业整改财务管理，建立规范的库存台账和发票管理制度</li>
                    <li>要求企业提供每月经营数据（营收、订单、应收账款）</li>
                    <li>每季度进行一次贷后检查</li>
                    <li>若发现经营状况恶化，有权要求提前还款</li>
                  </ul>
                </Card>
              </Card>

              <Space style={{ justifyContent: 'center', width: '100%', marginTop: 24 }}>
                <Button
                  size="large"
                  icon={<FileTextOutlined />}
                  style={{
                    height: 48,
                    fontSize: 16,
                    padding: '0 32px',
                    borderRadius: 24
                  }}
                >
                  下载 PDF
                </Button>
                <Button
                  size="large"
                  icon={<FileTextOutlined />}
                  style={{
                    height: 48,
                    fontSize: 16,
                    padding: '0 32px',
                    borderRadius: 24
                  }}
                >
                  下载 Word
                </Button>
              </Space>
            </TabPane>

            <TabPane tab={<span><WarningOutlined /> 风险点总结</span>} key="2">
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card
                    style={{
                      border: '2px solid #ff4d4f',
                      borderRadius: 12
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                      <Tag color="red" style={{ fontSize: 16, padding: '6px 16px', marginRight: 12 }}>高风险</Tag>
                      <Text strong style={{ fontSize: 18 }}>产能过剩，订单不足</Text>
                    </div>
                    <Row gutter={16}>
                      <Col span={6}>
                        <Text type="secondary">表现</Text>
                        <div>15台设备中6台闲置，产能利用率仅60%</div>
                      </Col>
                      <Col span={6}>
                        <Text type="secondary">原因</Text>
                        <div>客户表示"订单减少30%"</div>
                      </Col>
                      <Col span={6}>
                        <Text type="secondary">影响</Text>
                        <div>营收下降，固定成本摊销压力大</div>
                      </Col>
                      <Col span={6}>
                        <Text type="secondary">建议</Text>
                        <div>下调授信额度，加强贷后监控</div>
                      </Col>
                    </Row>
                  </Card>
                </Col>

                <Col span={12}>
                  <Card
                    style={{
                      border: '2px solid #faad14',
                      borderRadius: 12
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                      <Tag color="orange" style={{ fontSize: 16, padding: '6px 16px', marginRight: 12 }}>中风险</Tag>
                      <Text strong style={{ fontSize: 18 }}>情绪异常风险</Text>
                    </div>
                    <Paragraph>
                      <Text strong>表现：</Text>尽调过程中检测到回答"设备利用率"问题时语气异常，表现出紧张和不确定<br />
                      <Text strong>影响：</Text>财务数据可信度存疑<br />
                      <Text strong>建议：</Text>要求企业整改财务管理，提供第三方审计报告
                    </Paragraph>
                  </Card>
                </Col>

                <Col span={12}>
                  <Card
                    style={{
                      border: '2px solid #faad14',
                      borderRadius: 12
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                      <Tag color="orange" style={{ fontSize: 16, padding: '6px 16px', marginRight: 12 }}>中风险</Tag>
                      <Text strong style={{ fontSize: 18 }}>客户集中度较高</Text>
                    </div>
                    <Paragraph>
                      <Text strong>表现：</Text>主要客户济南重工集团占营收约16.7%<br />
                      <Text strong>影响：</Text>若该客户流失，对营收影响较大<br />
                      <Text strong>建议：</Text>关注该客户的合作稳定性
                    </Paragraph>
                  </Card>
                </Col>
              </Row>
            </TabPane>

            <TabPane tab={<span><CheckCircleOutlined /> 授信建议</span>} key="3">
              <Card style={{
                background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                borderRadius: 12
              }}>
                <Row gutter={[24, 32]}>
                  <Col xs={24} sm={8}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 48, marginBottom: 16 }}>💰</div>
                      <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>授信额度</div>
                      <Text style={{ fontSize: 36, color: '#1890ff', fontWeight: 700 }}>300万元</Text>
                      <div style={{ marginTop: 8, color: '#8c8c8c' }}>为申请额度的60%</div>
                    </div>
                  </Col>
                  <Col xs={24} sm={8}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 48, marginBottom: 16 }}>📅</div>
                      <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>贷款期限</div>
                      <Text style={{ fontSize: 36, color: '#52c41a', fontWeight: 700 }}>1年</Text>
                      <div style={{ marginTop: 8, color: '#8c8c8c' }}>到期根据经营改善情况续贷</div>
                    </div>
                  </Col>
                  <Col xs={24} sm={8}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
                      <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>利率建议</div>
                      <Text style={{ fontSize: 36, color: '#fa541c', fontWeight: 700 }}>基准+10%</Text>
                      <div style={{ marginTop: 8, color: '#8c8c8c' }}>中等偏高风险</div>
                    </div>
                  </Col>
                </Row>

                <Divider />

                <Title level={5}>担保方式</Title>
                <Space wrap style={{ justifyContent: 'center', width: '100%', marginBottom: 24 }}>
                  <Tag
                    color="blue"
                    style={{
                      fontSize: 16,
                      padding: '12px 24px',
                      borderRadius: 20
                    }}
                  >
                    设备抵押（130-150万）
                  </Tag>
                  <Tag
                    color="green"
                    style={{
                      fontSize: 16,
                      padding: '12px 24px',
                      borderRadius: 20
                    }}
                  >
                    法人个人房产抵押
                  </Tag>
                  <Tag
                    color="orange"
                    style={{
                      fontSize: 16,
                      padding: '12px 24px',
                      borderRadius: 20
                    }}
                  >
                    保证金30万元
                  </Tag>
                </Space>

                <Title level={5}>贷款条件</Title>
                <Card size="small">
                  <ul style={{ paddingLeft: 20, marginBottom: 0 }}>
                    <li style={{ marginBottom: 8 }}>要求企业整改财务管理，建立规范的库存台账和发票管理制度</li>
                    <li style={{ marginBottom: 8 }}>要求企业提供每月经营数据（营收、订单、应收账款）</li>
                    <li style={{ marginBottom: 8 }}>每季度进行一次贷后检查</li>
                    <li>若发现经营状况恶化，有权要求提前还款</li>
                  </ul>
                </Card>
              </Card>
            </TabPane>
          </Tabs>
        )}

        <Divider />

        <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={onPrev}>
            返回
          </Button>
          {!generated && (
            <Button
              type="primary"
              size="large"
              onClick={handleGenerate}
              loading={generating}
              style={{
                height: 40,
                borderRadius: 20,
                padding: '0 32px'
              }}
            >
              生成报告
            </Button>
          )}
          {generated && (
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              size="large"
              onClick={handleComplete}
              style={{
                height: 40,
                borderRadius: 20,
                padding: '0 32px'
              }}
            >
              完成尽调
            </Button>
          )}
        </Space>
      </Card>

      <Card style={{
        background: 'linear-gradient(135deg, #f093fb15 0%, #f5576c15 100%)',
        border: '1px solid rgba(240, 147, 251, 0.3)'
      }}>
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🤖</div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>AI自动生成</div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>30-60秒生成15-20页报告</div>
            </div>
          </Col>
          <Col xs={12} sm={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>⚠️</div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>风险自动归纳</div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>自动识别风险点并分级</div>
            </div>
          </Col>
          <Col xs={12} sm={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💡</div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>智能授信建议</div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>基于分析结果智能建议</div>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

export default ReportGeneration
