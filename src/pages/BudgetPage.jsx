import { useState } from 'react'
import { Card, message } from 'antd'
import { FundProjectionScreenOutlined } from '@ant-design/icons'
import BudgetForm from '../components/BudgetForm'
import BudgetList from '../components/BudgetList'
import dayjs from 'dayjs'

export default function BudgetPage() {
  const [budgetRecords, setBudgetRecords] = useState([])
  const [messageApi, contextHolder] = message.useMessage()

  const handleBudgetSubmit = (rows) => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const newRecords = rows.map((row, i) => ({
      ...row,
      id: `${Date.now()}_${i}`,
      submittedAt: now,
    }))
    setBudgetRecords(prev => [...newRecords, ...prev])
    messageApi.success(`成功提交 ${rows.length} 条预算记录`)
  }

  const handleBudgetDelete = (id) => {
    setBudgetRecords(prev => prev.filter(r => r.id !== id))
  }

  return (
    <div>
      {contextHolder}
      <Card
        title={<span><FundProjectionScreenOutlined style={{ marginRight: 8 }} />预算填报表单</span>}
        style={{ marginBottom: 16 }}
      >
        <BudgetForm onSubmit={handleBudgetSubmit} />
      </Card>
      <Card title="已提交记录">
        <BudgetList records={budgetRecords} onDelete={handleBudgetDelete} />
      </Card>
    </div>
  )
}
