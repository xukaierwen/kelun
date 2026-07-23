import { useState, useMemo } from 'react'
import {
  Card, Form, Input, Select, DatePicker, InputNumber, Button, Space,
  Table, Tag, Typography, Row, Col, Statistic, Divider, Empty
} from 'antd'
import {
  SearchOutlined, ClearOutlined, FundOutlined,
  WalletOutlined, CalendarOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { CATEGORIES, PAYMENT_METHODS } from '../data/mockData'

const { RangePicker } = DatePicker
const { Text, Title } = Typography

export default function ExpenseQuery({ data }) {
  const [form] = Form.useForm()
  const [queryResult, setQueryResult] = useState(null)
  const [loading, setLoading] = useState(false)

  // 执行查询
  const handleQuery = () => {
    setLoading(true)
    const values = form.getFieldsValue()
    const { keyword, category, paymentMethod, dateRange, amountMin, amountMax } = values

    const result = data.filter(item => {
      // 关键词搜索（描述+备注）
      if (keyword && keyword.trim()) {
        const kw = keyword.trim()
        if (!item.description.includes(kw) && !item.remark?.includes(kw)) {
          return false
        }
      }
      // 类别筛选
      if (category && category.length > 0 && !category.includes(item.category)) {
        return false
      }
      // 支付方式筛选
      if (paymentMethod && paymentMethod.length > 0 && !paymentMethod.includes(item.paymentMethod)) {
        return false
      }
      // 日期范围筛选
      if (dateRange && dateRange[0] && dateRange[1]) {
        const itemDate = dayjs(item.date)
        if (itemDate.isBefore(dateRange[0], 'day') || itemDate.isAfter(dateRange[1], 'day')) {
          return false
        }
      }
      // 金额范围筛选
      if (amountMin != null && item.amount < amountMin) {
        return false
      }
      if (amountMax != null && item.amount > amountMax) {
        return false
      }
      return true
    })

    // 模拟查询延迟
    setTimeout(() => {
      setQueryResult(result)
      setLoading(false)
    }, 300)
  }

  // 重置
  const handleReset = () => {
    form.resetFields()
    setQueryResult(null)
  }

  // 查询结果统计
  const resultStats = useMemo(() => {
    if (!queryResult) return null
    const totalAmount = queryResult.reduce((sum, item) => sum + item.amount, 0)
    const avgAmount = queryResult.length > 0 ? totalAmount / queryResult.length : 0
    const maxItem = queryResult.reduce((max, item) => item.amount > (max?.amount || 0) ? item : max, null)
    const categoryCount = new Set(queryResult.map(item => item.category)).size
    return {
      totalAmount: Math.round(totalAmount * 100) / 100,
      avgAmount: Math.round(avgAmount * 100) / 100,
      count: queryResult.length,
      maxAmount: maxItem ? Math.round(maxItem.amount * 100) / 100 : 0,
      categoryCount,
    }
  }, [queryResult])

  // 获取类别颜色
  const getCategoryColor = (category) => {
    const cat = CATEGORIES.find(c => c.value === category)
    return cat?.color || '#8c8c8c'
  }

  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      sorter: (a, b) => a.date.localeCompare(b.date),
      defaultSortOrder: 'descend',
    },
    {
      title: '类别',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (category) => (
        <Tag color={getCategoryColor(category)}>{category}</Tag>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      sorter: (a, b) => a.amount - b.amount,
      render: (amount) => (
        <Text strong type="danger">¥ {amount.toFixed(2)}</Text>
      ),
    },
    {
      title: '支付方式',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 110,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      width: 150,
      ellipsis: true,
      render: (remark) => remark || '-',
    },
  ]

  // 快捷查询按钮
  const quickQueries = [
    {
      label: '本月消费',
      action: () => {
        form.resetFields()
        form.setFieldsValue({
          dateRange: [dayjs().startOf('month'), dayjs()],
        })
        handleQuery()
      },
    },
    {
      label: '大额消费(>500)',
      action: () => {
        form.resetFields()
        form.setFieldsValue({ amountMin: 500 })
        handleQuery()
      },
    },
    {
      label: '近7天',
      action: () => {
        form.resetFields()
        form.setFieldsValue({
          dateRange: [dayjs().subtract(7, 'day'), dayjs()],
        })
        handleQuery()
      },
    },
    {
      label: '餐饮消费',
      action: () => {
        form.resetFields()
        form.setFieldsValue({ category: ['餐饮'] })
        handleQuery()
      },
    },
  ]

  return (
    <div>
      {/* 查询表单 */}
      <Card
        title={<span><SearchOutlined style={{ marginRight: 8 }} />查询条件</span>}
        size="small"
        style={{ marginBottom: 16 }}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="keyword" label="关键词">
                <Input placeholder="搜索描述/备注" allowClear />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="category" label="费用类别">
                <Select
                  mode="multiple"
                  placeholder="选择类别（可多选）"
                  allowClear
                  maxTagCount={2}
                  options={CATEGORIES.map(c => ({ label: c.label, value: c.value }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="paymentMethod" label="支付方式">
                <Select
                  mode="multiple"
                  placeholder="选择支付方式（可多选）"
                  allowClear
                  maxTagCount={2}
                  options={PAYMENT_METHODS.map(p => ({ label: p.label, value: p.value }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="dateRange" label="日期范围">
                <RangePicker
                  style={{ width: '100%' }}
                  placeholder={['开始日期', '结束日期']}
                  presets={[
                    { label: '近7天', value: [dayjs().subtract(7, 'day'), dayjs()] },
                    { label: '近30天', value: [dayjs().subtract(30, 'day'), dayjs()] },
                    { label: '本月', value: [dayjs().startOf('month'), dayjs()] },
                    { label: '上月', value: [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')] },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={6} md={4}>
              <Form.Item name="amountMin" label="最小金额">
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="最小"
                  min={0}
                  precision={2}
                  prefix="¥"
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={6} md={4}>
              <Form.Item name="amountMax" label="最大金额">
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="最大"
                  min={0}
                  precision={2}
                  prefix="¥"
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <Space wrap>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleQuery} loading={loading}>
                查询
              </Button>
              <Button icon={<ClearOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
            <Space wrap size={4}>
              <Text type="secondary" style={{ fontSize: 12 }}>快捷查询：</Text>
              {quickQueries.map(q => (
                <Button key={q.label} size="small" type="dashed" onClick={q.action}>
                  {q.label}
                </Button>
              ))}
            </Space>
          </div>
        </Form>
      </Card>

      {/* 查询结果 */}
      {queryResult === null ? (
        <Card>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="请设置查询条件后点击查询"
          />
        </Card>
      ) : (
        <>
          {/* 结果统计 */}
          {resultStats && resultStats.count > 0 && (
            <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="查询结果"
                    value={resultStats.count}
                    suffix="笔"
                    valueStyle={{ color: '#1677ff', fontSize: 20 }}
                    prefix={<FundOutlined />}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="合计金额"
                    value={resultStats.totalAmount}
                    precision={2}
                    prefix="¥"
                    valueStyle={{ color: '#cf1322', fontSize: 20 }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="平均金额"
                    value={resultStats.avgAmount}
                    precision={2}
                    prefix="¥"
                    valueStyle={{ color: '#fa8c16', fontSize: 20 }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="最高单笔"
                    value={resultStats.maxAmount}
                    precision={2}
                    prefix="¥"
                    valueStyle={{ color: '#722ed1', fontSize: 20 }}
                  />
                </Card>
              </Col>
            </Row>
          )}

          {/* 结果表格 */}
          <Card
            title={<span>查询结果 ({queryResult.length} 条记录)</span>}
            size="small"
          >
            <Table
              columns={columns}
              dataSource={queryResult}
              rowKey="id"
              size="middle"
              loading={loading}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                pageSizeOptions: [10, 20, 50, 100],
                showTotal: (total) => `共 ${total} 条`,
                showQuickJumper: true,
              }}
              scroll={{ x: 700 }}
              locale={{ emptyText: '未找到匹配的记录' }}
            />
          </Card>
        </>
      )}
    </div>
  )
}
