import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Card, Table, Button, Select, InputNumber, Space, Typography,
  Popconfirm, message, Tag, Tooltip, Row, Col, Statistic, Divider, Input,
} from 'antd'
import {
  PlusOutlined, DeleteOutlined, SendOutlined, DownloadOutlined,
  SaveOutlined, ClearOutlined, DollarOutlined, FileTextOutlined,
} from '@ant-design/icons'
import {
  MANAGEMENT_TYPES, MANAGEMENT_TEAMS, BUSINESS_MODES, SALES_MODES,
  MOCK_SALESPERSONS,
} from '../../data/masterData'
import { fetchProducts } from '../../api/productApi'
import { loadList, addItem, deleteItem, STORAGE_KEYS } from '../../api/budgetApi'
import dayjs from 'dayjs'

const { Text } = Typography

let rowId = 1
function createRow() {
  return {
    _rowId: rowId++,
    managementType: null, managementTeam: null, businessMode: null,
    salesMode: null, product: null, salesperson: null,
    quantity: '', unitPrice: '', locationFee: '',
  }
}

export default function SalesBudget() {
  const [messageApi, contextHolder] = message.useMessage()
  const [rows, setRows] = useState([createRow()])
  const [savedRecords, setSavedRecords] = useState([])
  const [productOptions, setProductOptions] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [search, setSearch] = useState('')

  // 加载产品列表
  const loadProducts = useCallback(() => {
    setLoadingProducts(true)
    fetchProducts()
      .then(prods => setProductOptions(prods))
      .catch(() => messageApi.error('加载产品列表失败'))
      .finally(() => setLoadingProducts(false))
  }, [])

  // 加载已保存记录
  const loadRecords = useCallback(() => {
    setSavedRecords(loadList(STORAGE_KEYS.SALES_BUDGETS))
  }, [])

  useEffect(() => { loadProducts(); loadRecords() }, [])

  const updateRow = useCallback((rowId, field, value) => {
    setRows(prev => prev.map(r => r._rowId === rowId ? { ...r, [field]: value } : r))
  }, [])

  const addRow = () => setRows(prev => [...prev, createRow()])
  const deleteRow = (id) => setRows(prev => prev.filter(r => r._rowId !== id))

  // 提交
  const handleSubmit = () => {
    for (const row of rows) {
      if (!row.managementType) { messageApi.warning('请选择所有行的总部管理类型'); return }
      if (!row.managementTeam) { messageApi.warning('请选择所有行的总部管理团队'); return }
      if (!row.businessMode) { messageApi.warning('请选择所有行的业务模式'); return }
      if (!row.salesMode) { messageApi.warning('请选择所有行的销售模式'); return }
      if (!row.product) { messageApi.warning('请选择所有行的产品'); return }
      if (!row.salesperson) { messageApi.warning('请选择所有行的业务员'); return }
    }
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const newData = rows.map(row => {
      const qty = parseFloat(row.quantity) || 0
      const price = parseFloat(row.unitPrice) || 0
      return {
        ...row,
        quantity: qty,
        unitPrice: price,
        locationFee: parseFloat(row.locationFee) || 0,
        totalAmount: qty * price,
        createdAt: now,
      }
    })
    // 逐条保存到 localStorage
    newData.forEach(item => addItem(STORAGE_KEYS.SALES_BUDGETS, item))
    loadRecords()
    messageApi.success(`成功提交 ${rows.length} 条销售预算`)
    setRows([createRow()])
  }

  const handleDeleteRecord = (id) => {
    deleteItem(STORAGE_KEYS.SALES_BUDGETS, id)
    loadRecords()
    messageApi.success('已删除')
  }

  // 导出
  const handleExport = () => {
    if (savedRecords.length === 0) { messageApi.warning('暂无数据'); return }
    const header = '总部管理类型,总部管理团队,业务模式,销售模式,产品,业务员,销量,单价,点位费,金额合计,提交时间'
    const csvRows = savedRecords.map(r =>
      `${r.managementType || ''},${r.managementTeam || ''},${r.businessMode || ''},${r.salesMode || ''},${r.product || ''},${r.salesperson || ''},${r.quantity || 0},${r.unitPrice || 0},${r.locationFee || 0},${r.totalAmount || 0},${r.createdAt || ''}`
    )
    const csv = '\uFEFF' + [header, ...csvRows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '销售预算.csv'
    link.click()
    messageApi.success('导出成功')
  }

  // 统计
  const stats = useMemo(() => {
    const totalQty = savedRecords.reduce((s, r) => s + (parseFloat(r.quantity) || 0), 0)
    const totalAmount = savedRecords.reduce((s, r) => s + ((parseFloat(r.quantity) || 0) * (parseFloat(r.unitPrice) || 0)), 0)
    const totalFee = savedRecords.reduce((s, r) => s + (parseFloat(r.locationFee) || 0), 0)
    return { totalQty, totalAmount, totalFee, count: savedRecords.length }
  }, [savedRecords])

  // 表单编辑表格列
  const editColumns = [
    {
      title: '总部管理类型', dataIndex: 'managementType', key: 'managementType', width: 140, fixed: 'left',
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'managementType', v)}
          options={MANAGEMENT_TYPES} placeholder="选择" size="small" style={{ width: '100%' }} />
      ),
    },
    {
      title: '总部管理团队', dataIndex: 'managementTeam', key: 'managementTeam', width: 130,
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'managementTeam', v)}
          options={MANAGEMENT_TEAMS} placeholder="选择" size="small" style={{ width: '100%' }} />
      ),
    },
    {
      title: '业务模式', dataIndex: 'businessMode', key: 'businessMode', width: 120,
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'businessMode', v)}
          options={BUSINESS_MODES} placeholder="选择" size="small" style={{ width: '100%' }} />
      ),
    },
    {
      title: '销售模式', dataIndex: 'salesMode', key: 'salesMode', width: 110,
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'salesMode', v)}
          options={SALES_MODES} placeholder="选择" size="small" style={{ width: '100%' }} />
      ),
    },
    {
      title: '产品', dataIndex: 'product', key: 'product', width: 200,
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'product', v)}
          options={productOptions} loading={loadingProducts} placeholder="选择产品" size="small"
          style={{ width: '100%' }} showSearch
          filterOption={(input, option) => option.label.toLowerCase().includes(input.toLowerCase())} />
      ),
    },
    {
      title: '业务员', dataIndex: 'salesperson', key: 'salesperson', width: 120,
      render: (val, record) => (
        <Select value={val} onChange={v => updateRow(record._rowId, 'salesperson', v)}
          options={MOCK_SALESPERSONS.map(s => ({ label: s.name, value: s.name }))}
          placeholder="选择" size="small" style={{ width: '100%' }} />
      ),
    },
    {
      title: '销量', dataIndex: 'quantity', key: 'quantity', width: 100,
      render: (val, record) => (
        <InputNumber value={val === '' ? null : val} onChange={v => updateRow(record._rowId, 'quantity', v ?? '')}
          placeholder="0" size="small" min={0} controls={false} style={{ width: '100%' }} />
      ),
    },
    {
      title: '单价', dataIndex: 'unitPrice', key: 'unitPrice', width: 110,
      render: (val, record) => (
        <InputNumber value={val === '' ? null : val} onChange={v => updateRow(record._rowId, 'unitPrice', v ?? '')}
          placeholder="0.00" size="small" min={0} precision={2} prefix="¥" controls={false} style={{ width: '100%' }} />
      ),
    },
    {
      title: '点位费', dataIndex: 'locationFee', key: 'locationFee', width: 110,
      render: (val, record) => (
        <InputNumber value={val === '' ? null : val} onChange={v => updateRow(record._rowId, 'locationFee', v ?? '')}
          placeholder="0.00" size="small" min={0} precision={2} prefix="¥" controls={false} style={{ width: '100%' }} />
      ),
    },
    {
      title: '金额合计', key: 'total', width: 110, fixed: 'right',
      render: (_, record) => {
        const qty = parseFloat(record.quantity) || 0
        const price = parseFloat(record.unitPrice) || 0
        const total = qty * price
        return <Text strong style={{ color: total > 0 ? '#52c41a' : undefined }}>¥{total.toLocaleString()}</Text>
      },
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
    { title: '管理类型', dataIndex: 'managementType', key: 'managementType', width: 100 },
    { title: '管理团队', dataIndex: 'managementTeam', key: 'managementTeam', width: 100 },
    { title: '业务模式', dataIndex: 'businessMode', key: 'businessMode', width: 100 },
    { title: '销售模式', dataIndex: 'salesMode', key: 'salesMode', width: 80 },
    { title: '产品', dataIndex: 'product', key: 'product', width: 150 },
    { title: '业务员', dataIndex: 'salesperson', key: 'salesperson', width: 80 },
    { title: '销量', dataIndex: 'quantity', key: 'quantity', width: 80, align: 'right' },
    { title: '单价', dataIndex: 'unitPrice', key: 'unitPrice', width: 90, align: 'right', render: v => `¥${(v || 0).toFixed(2)}` },
    { title: '点位费', dataIndex: 'locationFee', key: 'locationFee', width: 90, align: 'right', render: v => `¥${(v || 0).toFixed(2)}` },
    { title: '金额', key: 'total', width: 100, align: 'right', render: (_, r) => <Text strong>¥{((r.quantity || 0) * (r.unitPrice || 0)).toLocaleString()}</Text> },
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

  // 过滤已保存记录
  const filteredRecords = useMemo(() => {
    if (!search) return savedRecords
    return savedRecords.filter(r =>
      (r.product || '').includes(search) || (r.salesperson || '').includes(search) ||
      (r.managementTeam || '').includes(search) || (r.businessMode || '').includes(search)
    )
  }, [savedRecords, search])

  return (
    <div>
      {contextHolder}

      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="预算记录数" value={stats.count} prefix={<FileTextOutlined />} suffix="条" /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="预算总销量" value={stats.totalQty} prefix={<DollarOutlined />} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="预算总金额" value={stats.totalAmount} prefix="¥" precision={2} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="点位费合计" value={stats.totalFee} prefix="¥" precision={2} valueStyle={{ color: '#faad14' }} /></Card></Col>
      </Row>

      {/* 编辑区 */}
      <Card title={<span><FileTextOutlined style={{ marginRight: 8 }} />销售预算编制</span>} size="small" style={{ marginBottom: 16 }}>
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
          pagination={false} scroll={{ x: 1350 }} bordered />
      </Card>

      {/* 已保存记录 */}
      <Card title="已保存的销售预算" size="small"
        extra={<Space><Input prefix={<span style={{ fontSize: 12 }}>搜索</span>} placeholder="产品/业务员/团队" allowClear size="small" style={{ width: 180 }} value={search} onChange={e => setSearch(e.target.value)} />
          <Button icon={<DownloadOutlined />} size="small" onClick={handleExport}>导出</Button></Space>}>
        <Table columns={savedColumns} dataSource={filteredRecords} rowKey="id" size="small"
          scroll={{ x: 1200 }} pagination={{ pageSize: 10, showTotal: t => `共 ${t} 条` }} />
      </Card>
    </div>
  )
}
