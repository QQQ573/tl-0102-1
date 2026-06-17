import { useState, useEffect } from 'react'
import { Form, Input, Button, Card, Row, Col, Steps, message, Space, Divider, Alert, Tag, Statistic } from 'antd'
import { UserOutlined, IdcardOutlined, PhoneOutlined, MailOutlined, CalendarOutlined, TeamOutlined, CheckCircleOutlined, WarningOutlined } from '@ant-design/icons'
import { useNavigate, Navigate } from 'react-router-dom'
import { orderApi, campScheduleApi } from '../services/api'
import CampCalendar from '../components/CampCalendar'
import dayjs from 'dayjs'

const { Step } = Steps

function CheckoutPage({ cartItems, clearCart }) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [campDate, setCampDate] = useState(null)
  const [showCalendar, setShowCalendar] = useState(false)
  const [selectedSchedule, setSelectedSchedule] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (campDate) {
      fetchScheduleDetail(campDate.format('YYYY-MM-DD'))
    } else {
      setSelectedSchedule(null)
    }
  }, [campDate])

  const fetchScheduleDetail = async (date) => {
    try {
      const data = await campScheduleApi.getScheduleByDate(date)
      setSelectedSchedule(data)
    } catch (e) {
      console.error('获取排期详情失败:', e)
    }
  }

  if (cartItems.length === 0) {
    return <Navigate to="/cart" />
  }

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const handleSubmit = async (values) => {
    if (!campDate) {
      message.warning('请选择开营日期')
      return
    }
    setLoading(true)
    try {
      const orderData = {
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        studentName: values.studentName,
        studentIdCard: values.studentIdCard,
        studentPhone: values.studentPhone,
        studentEmail: values.studentEmail,
        guardianName: values.guardianName,
        guardianIdCard: values.guardianIdCard,
        guardianPhone: values.guardianPhone,
        campStartDate: campDate.format('YYYY-MM-DD'),
      }

      const order = await orderApi.createOrder(orderData)
      clearCart()
      message.success('订单创建成功')
      navigate(`/payment/${order.outTradeNo}`)
    } catch (e) {
      message.error(e.message || '创建订单失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>📝 填写订单信息</h1>
        <p>请准确填写学员及监护人信息，用于生成保险凭证和电子协议</p>
      </div>

      <Steps current={1} style={{ marginBottom: '30px' }}>
        <Step title="选购产品" />
        <Step title="填写信息" />
        <Step title="支付" />
        <Step title="完成" />
      </Steps>

      <Row gutter={24}>
        <Col span={16}>
          <Card title="学员及监护人信息">
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
            >
              <Divider orientation="left">学员信息</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="studentName"
                    label="学员姓名"
                    rules={[{ required: true, message: '请输入学员姓名' }]}
                  >
                    <Input prefix={<UserOutlined />} placeholder="请输入学员姓名" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="studentIdCard"
                    label="学员身份证号"
                    rules={[
                      { required: true, message: '请输入学员身份证号' },
                      { len: 18, message: '身份证号应为18位' },
                    ]}
                  >
                    <Input prefix={<IdcardOutlined />} placeholder="请输入18位身份证号" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="studentPhone"
                    label="学员电话（可选）"
                    rules={[{ pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }]}
                  >
                    <Input prefix={<PhoneOutlined />} placeholder="请输入手机号" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="studentEmail"
                    label="学员邮箱（可选）"
                    rules={[{ type: 'email', message: '请输入正确的邮箱' }]}
                  >
                    <Input prefix={<MailOutlined />} placeholder="请输入邮箱" />
                  </Form.Item>
                </Col>
              </Row>

              <Divider orientation="left">监护人信息</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="guardianName"
                    label="监护人姓名"
                    rules={[{ required: true, message: '请输入监护人姓名' }]}
                  >
                    <Input prefix={<UserOutlined />} placeholder="请输入监护人姓名" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="guardianIdCard"
                    label="监护人身份证号"
                    rules={[
                      { required: true, message: '请输入监护人身份证号' },
                      { len: 18, message: '身份证号应为18位' },
                    ]}
                  >
                    <Input prefix={<IdcardOutlined />} placeholder="请输入18位身份证号" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="guardianPhone"
                    label="监护人电话"
                    rules={[
                      { required: true, message: '请输入监护人电话' },
                      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                    ]}
                  >
                    <Input prefix={<PhoneOutlined />} placeholder="请输入手机号" />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <div className="form-item">
                    <label className="ant-form-item-required" style={{ display: 'block', marginBottom: '8px' }}>
                      开营日期
                    </label>
                    <div
                      style={{
                        padding: '16px',
                        border: '2px solid',
                        borderColor: campDate ? '#52c41a' : '#d9d9d9',
                        borderRadius: '8px',
                        backgroundColor: campDate ? '#f6ffed' : '#fafafa',
                        cursor: 'pointer',
                        minHeight: '60px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'all 0.3s',
                      }}
                      onClick={() => setShowCalendar(!showCalendar)}
                    >
                      <div style={{ flex: 1 }}>
                        {campDate ? (
                          <div>
                            <div style={{ color: '#52c41a', fontWeight: 'bold', fontSize: '16px', marginBottom: '8px' }}>
                              <CalendarOutlined style={{ marginRight: '8px' }} />
                              {campDate.format('YYYY年MM月DD日')} 开营
                            </div>
                            {selectedSchedule && (
                              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <TeamOutlined style={{ color: '#1890ff' }} />
                                  <span style={{ fontSize: '13px', color: '#666' }}>
                                    总名额：<span style={{ fontWeight: 'bold', color: '#333' }}>{selectedSchedule.totalQuota}</span>
                                  </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <CheckCircleOutlined style={{ color: '#fa8c16' }} />
                                  <span style={{ fontSize: '13px', color: '#666' }}>
                                    已报名：<span style={{ fontWeight: 'bold', color: '#333' }}>{selectedSchedule.usedQuota}</span>
                                  </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <WarningOutlined style={{ color: selectedSchedule.stockStatus === 'LOW' ? '#fa8c16' : '#52c41a' }} />
                                  <span style={{ fontSize: '13px', color: '#666' }}>
                                    剩余：<span style={{ fontWeight: 'bold', color: selectedSchedule.stockStatus === 'LOW' ? '#fa8c16' : '#52c41a' }}>
                                      {selectedSchedule.remainingQuota}
                                    </span>
                                  </span>
                                </div>
                                <Tag 
                                  color={selectedSchedule.stockStatus === 'LOW' ? 'orange' : 'green'}
                                  style={{ margin: 0 }}
                                >
                                  {selectedSchedule.stockStatus === 'LOW' ? '即将满员' : '可报名'}
                                </Tag>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#bfbfbf', fontSize: '15px' }}>
                            <CalendarOutlined style={{ marginRight: '8px' }} />
                            点击选择开营日期（每期 120 人）
                          </span>
                        )}
                      </div>
                      <span style={{ color: '#1890ff', fontSize: '13px', marginLeft: '12px', whiteSpace: 'nowrap' }}>
                        {showCalendar ? '收起日历 ▲' : '展开日历 ▼'}
                      </span>
                    </div>
                    {!campDate && (
                      <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
                        请选择开营日期
                      </div>
                    )}
                  </div>
                </Col>
              </Row>

              {showCalendar && (
                <div style={{ marginTop: '16px', marginBottom: '16px' }}>
                  <Alert
                    message="名额有限，先到先得"
                    description="绿色=可报名，橙色=余量≤10% 预警，灰色=已满员/已开营。每个日期最多120人。"
                    type="info"
                    showIcon
                    style={{ marginBottom: '12px' }}
                  />
                  <CampCalendar
                    value={campDate}
                    onChange={(date) => {
                      setCampDate(date)
                      setShowCalendar(false)
                    }}
                  />
                </div>
              )}

              <Form.Item style={{ marginTop: '20px' }}>
                <Button type="primary" htmlType="submit" loading={loading} size="large" block>
                  提交订单
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={8}>
          <Card title="订单商品">
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {cartItems.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{item.name} x{item.quantity}</span>
                  <span className="price-tag" style={{ fontSize: '14px' }}>
                    {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <Divider />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '16px' }}>合计：</span>
                <span className="price-tag" style={{ fontSize: '24px' }}>
                  {totalAmount.toFixed(2)}
                </span>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default CheckoutPage
