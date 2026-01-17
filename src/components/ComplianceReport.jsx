import React from 'react'
import { Card, Button, Space, Result, Row, Col, Tag, Progress, Divider, Timeline, Alert, Statistic } from 'antd'
import { CheckCircleOutlined, DownloadOutlined, PrinterOutlined } from '@ant-design/icons'

function ComplianceReport({ data, onRestart }) {
  return (
    <div>
      <Result
        status="success"
        title="尽调任务完成"
        subTitle="AI辅助远程尽调已成功完成，所有报告已生成"
        extra={[
          <Button type="primary" key="console" onClick={onRestart}>
            开始新的尽调
          </Button>,
        ]}
      />

      <Card title="尽调总结" className="step-card">
        <Row gutter={[24, 24]}>
          <Col span={6}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 600, color: '#1890ff' }}>30分钟</div>
              <div style={{ color: '#8c8c8c', marginTop: 4 }}>总耗时</div>
            </div>
          </Col>
          <Col span={6}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 600, color: '#52c41a' }}>1000元</div>
              <div style={{ color: '#8c8c8c', marginTop: 4 }}>总成本</div>
            </div>
          </Col>
          <Col span={6}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 600, color: '#1890ff' }}>99.5%</div>
              <div style={{ color: '#8c8c8c', marginTop: 4 }}>信息完整性</div>
            </div>
          </Col>
          <Col span={6}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 600, color: '#52c41a' }}>98%</div>
              <div style={{ color: '#8c8c8c', marginTop: 4 }}>合规通过率</div>
            </div>
          </Col>
        </Row>

        <Divider />

        <Row gutter={[16, 16]}>
          <Col span={6}>
            <Tag color="blue">OCR识别</Tag>
            <div style={{ marginTop: 4, color: '#8c8c8c', fontSize: 12 }}>
              3秒完成，准确率99.5%
            </div>
          </Col>
          <Col span={6}>
            <Tag color="green">证照验真</Tag>
            <div style={{ marginTop: 4, color: '#8c8c8c', fontSize: 12 }}>
              2.3秒完成，验真通过
            </div>
          </Col>
          <Col span={6}>
            <Tag color="geekblue">定位校验</Tag>
            <div style={{ marginTop: 4, color: '#8c8c8c', fontSize: 12 }}>
              匹配度95%，基本一致
            </div>
          </Col>
          <Col span={6}>
            <Tag color="cyan">设备识别</Tag>
            <div style={{ marginTop: 4, color: '#8c8c8c', fontSize: 12 }}>
              15台设备，估值130-150万
            </div>
          </Col>
          <Col span={6}>
            <Tag color="orange">智能盘点</Tag>
            <div style={{ marginTop: 4, color: '#8c8c8c', fontSize: 12 }}>
              1小时完成，准确率95%+
            </div>
          </Col>
          <Col span={6}>
            <Tag color="purple">3D重建</Tag>
            <div style={{ marginTop: 4, color: '#8c8c8c', fontSize: 12 }}>
              建筑面积1145.7㎡
            </div>
          </Col>
          <Col span={6}>
            <Tag color="red">双录稽核</Tag>
            <div style={{ marginTop: 4, color: '#8c8c8c', fontSize: 12 }}>
              9项规则，8项通过
            </div>
          </Col>
          <Col span={6}>
            <Tag color="lime">报告生成</Tag>
            <div style={{ marginTop: 4, color: '#8c8c8c', fontSize: 12 }}>
              30秒生成15-20页
            </div>
          </Col>
        </Row>

        <Divider />

        <div style={{ marginBottom: 16 }}>
          <h4>双录合规检查报告</h4>
        </div>

        <div style={{ marginBottom: 24 }}>
          <Progress percent={92.5} status="success" />
          <div style={{ marginTop: 8, color: '#8c8c8c' }}>
            合规评分：92.5分（满分100分）
          </div>
        </div>

        <Timeline>
          <Timeline.Item color="green" dot={<CheckCircleOutlined />}>
            <div>
              <strong>R-001 借款合同提示</strong>
              <div style={{ color: '#8c8c8c', fontSize: 12, marginTop: 4 }}>
                状态：通过 | 时间：01:05
              </div>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                证据："我已阅读并理解借款合同的全部内容"
              </div>
            </div>
          </Timeline.Item>

          <Timeline.Item color="green" dot={<CheckCircleOutlined />}>
            <div>
              <strong>R-004 法人身份核实</strong>
              <div style={{ color: '#8c8c8c', fontSize: 12, marginTop: 4 }}>
                状态：通过 | 时间：01:30
              </div>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                证据：活体检测通过
              </div>
            </div>
          </Timeline.Item>

          <Timeline.Item color="red">
            <div>
              <strong>R-007 证照展示时长</strong>
              <div style={{ color: '#8c8c8c', fontSize: 12, marginTop: 4 }}>
                状态：失败 | 时间：02:12
              </div>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                营业执照展示时长3.5秒，低于要求的5秒
              </div>
            </div>
          </Timeline.Item>
        </Timeline>

        <Alert
          message="合规结论"
          description="整体合规性良好，仅1项轻微违规，建议补充说明后通过"
          type="success"
          showIcon
          style={{ marginTop: 24 }}
        />

        <Divider />

        <div style={{ textAlign: 'center' }}>
          <Space>
            <Button icon={<DownloadOutlined />}>下载尽调报告</Button>
            <Button icon={<DownloadOutlined />}>下载合规报告</Button>
            <Button icon={<PrinterOutlined />}>打印报告</Button>
          </Space>
        </div>
      </Card>

      <Card title="效率对比" style={{ background: '#f6f8fa' }}>
        <Row gutter={[16, 24]}>
          <Col span={12}>
            <div style={{ marginBottom: 8 }}>
              <strong>传统方式</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>耗时：</span>
              <span style={{ color: '#ff4d4f', fontWeight: 600 }}>8天</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>成本：</span>
              <span style={{ color: '#ff4d4f', fontWeight: 600 }}>1.1-1.4万元</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>人员：</span>
              <span style={{ color: '#ff4d4f', fontWeight: 600 }}>2人</span>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: 8 }}>
              <strong>AI赋能</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>耗时：</span>
              <span style={{ color: '#52c41a', fontWeight: 600 }}>0.5天 ↓ 87.5%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>成本：</span>
              <span style={{ color: '#52c41a', fontWeight: 600 }}>0.1万元 ↓ 91-93%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>人员：</span>
              <span style={{ color: '#52c41a', fontWeight: 600 }}>1人 ↓ 50%</span>
            </div>
          </Col>
        </Row>
      </Card>

      <Card title="新增功能亮点" style={{ background: '#f0f5ff' }}>
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>🎯</div>
              <strong>双录合规稽核</strong>
              <div style={{ color: '#8c8c8c', fontSize: 12, marginTop: 4 }}>
                实时检测，规范客户经理行为
              </div>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>📍</div>
              <strong>精准定位校验</strong>
              <div style={{ color: '#8c8c8c', fontSize: 12, marginTop: 4 }}>
                多源定位，验证位置真实性
              </div>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>📐</div>
              <strong>建筑面积估算</strong>
              <div style={{ color: '#8c8c8c', fontSize: 12, marginTop: 4 }}>
                3D重建，精度±3-5%
              </div>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

export default ComplianceReport
