import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Card, Table, Button, Select, InputNumber, Space, Typography,
  Popconfirm, message, Tag, Row, Col, Statistic, Input, Tooltip,
} from 'antd'
import {
  PlusOutlined, DeleteOutlined, SendOutlined, DownloadOutlined,
  ClearOutlined, DollarOutlined, FileTextOutlined, BankOutlined,
} from '@ant-design/icons'
import {
  MOCK_DEPARTMENTS, EXPENSE_SUBJECT_TYPES, EXPENSE_SUBJECTS,
} from '../../data/masterData'
import { loadList, addItem, deleteItem, STORAGE_KEYS } from '../../api/budgetApi'
import dayjs from 'dayjs'

const { Text } = Typography

let rowId = 1
function createRow() {
  return { _rowId: rowId++, department: null, subjectType: null, subject: null, amount: '' }
}

export default function OperationBudget() {
  const [messageApi, contextHolder] = message.useMessage()
  const [rows, setRows] = useState([createRow()])
  const [savedRecords, setSavedRecords] = useState([])
  const [search, setSearch] = useState('')

  const loadRecords = useCallback(() => {
    setSavedRecords(loadList(STORAGE_KEYS.OPERATION_BUDGETS))
  }, [])

  useEffect(() => { loadRecords() }, [])

  const updateRow = useCallback((rowId, field, value) => {
    setRows(prev => prev.map(r => {
      if (r._rowId !== rowId) return r
      // 科目类型改变时清空科目
      if (field === 'subjectType') return { ...r, [field]: value, subject: null }
      return { ...r, [field]: value }
    }))
  }, [])

  const addRow = () => setRows(prev => [...prev, createRow()])
  const deleteRow = (id) => setRows(prev => prev.filter(r => r._rowId !== id))

  // 获取科目选项（根据科目类型联动）
  const getSubjectOptions = useCallback((subjectType) => {
    if (!subjectType) return []
    const subjects = EXPENSE_SUBJECTS[subjectType] || []
    return subjects.map(s => ({ label: s, value: s }))
  }, [])

  // 提交
  const handleSubmit = () => {
    for (const row of rows) {
      if (!row.department) { messageApi.warning('请选择所有行的部门'); return }
      if (!row.subjectType) { messageApi.warning('请选择所有行的科目类型'); return }
      if (!row.subject) { messageApi.warning('请选择所有行的科目'); return }
      if (!row.amount && row.amount !== 0) { messageApi.warning('请填写所有行的金额'); return }
    }
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    rows.forEach(row => {
      addItem(STORAGE_KEYS.OPERATION_BUDGETS, {
        ...row,
        amount: parseFloat(row.amount) || 0,
        createdAt: now,
      })
    })
    loadRecords()
    messageApi.success(`成功提交 ${rows.length} 条运营费用预算`)
    setRows([createRow()])
  }

  const handleDeleteRecord = (id) => {
    deleteItem(STORAGE_KEYS.OPERATION_BUDGETS, id)
    loadRecords()
    messageApi.success('已删除')
  }

  // 导出
  const handleExport = () => {
    if (savedRecords.length === 0) { messageApi.warning('暂无数据'); return }
    const header = '部门,科目类型,科目,金额,提交时间'
    const csvRows = savedRecords.map(r =>
      `${r.department || ''},${r.subjectType || ''},${r.subject || ''},${r.amount || 0},${r.createdAt || ''}`
    )
    const csv = '\uFEFF' + [header, ...csvRows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '运营费用预算.csv'
    link.click()
    messageApi.success('导出成功')
  }

  // 统计
  const stats = useMemo(() => {
    const totalAmount = savedRecords.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0)
    // 按科目类型分组
    const byType = {}
    savedRecords.forEach(r => {
      const type = r.subjectType || '未分类'
      byType[type] = (byType[type] || 0) + (parseFloat(r.amount) || 0)
    })
    return { totalAmount, count: savedRecords.length, byType }
  }, [savedRecords])

  // 编辑表格列
  const editColumns = [
    {
      title: '部门', dataIndex: 'department', key: 'department', width: 160, fixed: 'left',
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'department', v)}
          options={MOCK_DEPARTMENTS.map(d => ({ label: d.name, value: d.name }))}
          placeholder="选择部门" size="small" style={{ width: '100%' }} showSearch
          filterOption={(input, option) => option.label.includes(input)} />
      ),
    },
    {
      title: '科目类型', dataIndex: 'subjectType', key: 'subjectType', width: 150,
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'subjectType', v)}
          options={EXPENSE_SUBJECT_TYPES} placeholder="选择类型" size="small" style={{ width: '100%' }} />
      ),
    },
    {
      title: '科目', dataIndex: 'subject', key: 'subject', width: 180,
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'subject', v)}
          options={getSubjectOptions(record.subjectType)}
          placeholder={record.subjectType ? '选择科目' : '先选科目类型'} size="small"
          style={{ width: '100%' }} disabled={!record.subjectType} />
      ),
    },
    {
      title: '金额', dataIndex: 'amount', key: 'amount', width: 150,
      render: (val, record) => (
        <InputNumber value={val === '' ? null : val} onChange={v => updateRow(record._rowId, 'amount', v ?? '')}
          placeholder="0.00" size="small" min={0} precision={2} prefix="¥" controls={false} style={{ width: '100%' }} />
      ),
    },
    {
      title: '操作', key: 'action', width: 60, fixed: 'right',
      render: (_, record) => (
        rows.length > 1 ? (
          <Popconfirm title="确认删除？" onConfirm={() => deleteRow(record._rowId)} okText="删除" cancelText="取消">
            <Button type="link" danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        ) : <Tooltip title="至少保留一行"><Button type="link" danger size="small" icon={<DeleteOutlined />} disabled /></Tooltip>
      ),
    },
  ]

  // 已保存记录列
  const savedColumns = [
    { title: '部门', dataIndex: 'department', key: 'department', width: 130 },
    { title: '科目类型', dataIndex: 'subjectType', key: 'subjectType', width: 120, render: v => <Tag color="blue">{v}</Tag> },
    { title: '科目', dataIndex: 'subject', key: 'subject', width: 140 },
    { title: '金额', dataIndex: 'amount', key: 'amount', width: 120, align: 'right', render: v => <Text strong>¥{(v || 0).toLocaleString()}</Text> },
    { title: '提交时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    {
      title: '操作', key: 'action', width: 60,
      render: (_, record) => (
        <Popconfirm title="确认删除？" onConfirm={() => handleDeleteRecord(record.id)} okText="删除" cancelText="取消">
          <Button type="link" danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ]

  const filteredRecords = useMemo(() => {
    if (!search) return savedRecords
    return savedRecords.filter(r =>
      (r.department || '').includes(search) || (r.subjectType || '').includes(search) ||
      (r.subject || '').includes(search)
    )
  }, [savedRecords, search])

  return (
    <div>
      {contextHolder}

      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="费用记录数" value={stats.count} prefix={<FileTextOutlined />} suffix="条" /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="费用总金额" value={stats.totalAmount} prefix="¥" precision={2} valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
        {Object.entries(stats.byType).slice(0, 2).map(([type, amount]) => (
          <Col span={6} key={type}><Card size="small"><Statistic title={type} value={amount} prefix="¥" precision={2} /></Card></Col>
        ))}
      </Row>

      {/* 编辑区 */}
      <Card title={<span><BankOutlined style={{ marginRight: 8 }} />运营费用预算编制</span>} size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <Space>
            <Button type="dashed" icon={<PlusOutlined />} onClick={addRow}>新增行</Button>
            <Tag color="blue">{rows.length} 行</Tag>
          </Space>
          <Space>
            <Popconfirm title="清空所有行？" onConfirm={() => { setRows([createRow()]); messageApi.info('已清空') }} okText="清空" cancelText="取消">
              <Button icon={<ClearOutlined />}>清空</Button>
            </Popconfirm>
            <Button type="primary" icon={<SendOutlined />} onClick={handleSubmit}>提交保存</Button>
          </Space>
        </div>
        <Table columns={editColumns} dataSource={rows} rowKey="_rowId" size="small"
          pagination={false} scroll={{ x: 700 }} bordered />
      </Card>

      {/* 已保存记录 */}
      <Card title="已保存的运营费用预算" size="small"
        extra={<Space><Input prefix={<span style={{ fontSize: 12 }}>搜索</span>} placeholder="部门/科目" allowClear size="small" style={{ width: 180 }} value={search} onChange={e => setSearch(e.target.value)} />
          <Button icon={<DownloadOutlined />} size="small" onClick={handleExport}>导出</Button></Space>}>
        <Table columns={savedColumns} dataSource={filteredRecords} rowKey="id" size="small"
          scroll={{ x: 750 }} pagination={{ pageSize: 10, showTotal: t => `共 ${t} 条` }} />
      </Card>
    </div>
  )
}
