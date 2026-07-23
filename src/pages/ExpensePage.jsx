import { useState, useMemo } from 'react'
import { Card, Row, Col, Button, Statistic, Tabs, message } from 'antd'
import { TransactionOutlined, PlusOutlined } from '@ant-design/icons'
import ExpenseList from '../components/ExpenseList'
import ExpenseCharts from '../components/ExpenseCharts'
import ExpenseQuery from '../components/ExpenseQuery'
import ExpenseModal from '../components/ExpenseModal'
import { generateMockData, calculateStats } from '../data/mockData'

export default function ExpensePage() {
  const [expenses, setExpenses] = useState(() => generateMockData())
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)
  const [messageApi, contextHolder] = message.useMessage()

  const stats = useMemo(() => calculateStats(expenses), [expenses])

  const handleSave = (record) => {
    if (editingRecord) {
      setExpenses(prev => prev.map(item => item.id === record.id ? record : item))
      messageApi.success('编辑成功')
    } else {
      setExpenses(prev => [...prev, record])
      messageApi.success('新增成功')
    }
    setModalOpen(false)
    setEditingRecord(null)
  }

  const handleDelete = (id) => {
    setExpenses(prev => prev.filter(item => item.id !== id))
    messageApi.success('删除成功')
  }

  const handleEdit = (record) => {
    setEditingRecord(record)
    setModalOpen(true)
  }

  const handleAdd = () => {
    setEditingRecord(null)
    setModalOpen(true)
  }

  const tabItems = [
    {
      key: 'list',
      label: '费用列表',
      children: (
        <ExpenseList data={expenses} onEdit={handleEdit} onDelete={handleDelete} />
      ),
    },
    {
      key: 'query',
      label: '费用查询',
      children: <ExpenseQuery data={expenses} />,
    },
    {
      key: 'charts',
      label: '数据统计',
      children: <ExpenseCharts stats={stats} />,
    },
  ]

  return (
    <div>
      {contextHolder}

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="总支出"
              value={stats.totalAmount}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#cf1322' }}
              suffix="元"
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="日均消费"
              value={stats.avgDaily}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#fa8c16' }}
              suffix="元"
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="消费笔数"
              value={stats.totalCount}
              prefix={<TransactionOutlined />}
              valueStyle={{ color: '#1677ff' }}
              suffix="笔"
            />
          </Card>
        </Col>
      </Row>

      {/* 主内容 */}
      <Card
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增费用
          </Button>
        }
      >
        <Tabs defaultActiveKey="list" items={tabItems} size="large" />
      </Card>

      <ExpenseModal
        open={modalOpen}
        editingRecord={editingRecord}
        onSave={handleSave}
        onCancel={() => { setModalOpen(false); setEditingRecord(null) }}
      />
    </div>
  )
}
