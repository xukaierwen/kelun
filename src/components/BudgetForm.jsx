import { useState, useCallback, useEffect } from 'react'
import {
  Button, Select, InputNumber, Input, Table, Space, Tooltip,
  Typography, Popconfirm, message, Tag,
} from 'antd'
import {
  PlusOutlined, DeleteOutlined, SendOutlined, ClearOutlined, ReloadOutlined,
} from '@ant-design/icons'
import {
  DEPARTMENTS, PROVINCES, SALESPERSONS, CUSTOMERS, MONTHS, createEmptyRow,
} from '../data/budgetData'
import { fetchProductCategories, fetchProducts } from '../api/productApi'

const { Text } = Typography

// 计算一行的合计销量和平均价格
function calcRowSummary(row) {
  const totalSales = row.sales.reduce((s, v) => s + (parseFloat(v) || 0), 0)
  const validPrices = row.prices.filter(v => parseFloat(v) > 0)
  const avgPrice = validPrices.length
    ? validPrices.reduce((s, v) => s + parseFloat(v), 0) / validPrices.length
    : 0
  return { totalSales, avgPrice }
}

export default function BudgetForm({ onSubmit }) {
  const [rows, setRows] = useState([createEmptyRow()])
  const [messageApi, contextHolder] = message.useMessage()

  // 从 API 加载的数据
  const [productCategories, setProductCategories] = useState([])
  const [productsByCategory, setProductsByCategory] = useState({}) // { 大类: [产品...] }
  const [loadingCategories, setLoadingCategories] = useState(false)
  const [loadingProducts, setLoadingProducts] = useState({}) // { rowId: boolean }

  // 加载产品大类（供初始化和手动刷新复用）
  const loadCategories = useCallback((isRefresh = false) => {
    setLoadingCategories(true)
    fetchProductCategories()
      .then(data => {
        setProductCategories(data)
        if (isRefresh) {
          // 刷新时清空产品缓存，并清空所有行的产品大类和产品名
          setProductsByCategory({})
          setRows(prev => prev.map(r => ({ ...r, productCategory: null, productName: null })))
          messageApi.success('产品数据已从数据库重新加载')
        }
      })
      .catch(() => messageApi.error('加载产品大类失败，请确认 API 服务已启动'))
      .finally(() => setLoadingCategories(false))
  }, [])

  // 初始化加载产品大类
  useEffect(() => {
    loadCategories(false)
  }, [])

  // 按大类加载产品（带缓存）
  const loadProductsByCategory = useCallback(async (category) => {
    if (!category || productsByCategory[category]) return
    try {
      const data = await fetchProducts(category)
      setProductsByCategory(prev => ({ ...prev, [category]: data }))
    } catch {
      messageApi.error(`加载"${category}"产品列表失败`)
    }
  }, [productsByCategory])

  // 更新某行某字段
  const updateRow = useCallback((rowId, field, value) => {
    setRows(prev => prev.map(r => {
      if (r._rowId !== rowId) return r
      // 产品大类改变时清空产品名称，并预加载该大类产品
      if (field === 'productCategory') {
        loadProductsByCategory(value)
        return { ...r, [field]: value, productName: null }
      }
      return { ...r, [field]: value }
    }))
  }, [loadProductsByCategory])

  // 更新销量/价格的某个月
  const updateMonthField = useCallback((rowId, field, monthIdx, value) => {
    setRows(prev => prev.map(r => {
      if (r._rowId !== rowId) return r
      const arr = [...r[field]]
      arr[monthIdx] = value
      return { ...r, [field]: arr }
    }))
  }, [])

  const addRow = () => setRows(prev => [...prev, createEmptyRow()])
  const deleteRow = (rowId) => setRows(prev => prev.filter(r => r._rowId !== rowId))

  const handleClear = () => {
    setRows([createEmptyRow()])
    messageApi.info('已清空')
  }

  const handleSubmit = () => {
    for (const row of rows) {
      if (!row.department) { messageApi.warning('请填写所有行的部门'); return }
      if (!row.team) { messageApi.warning('请填写所有行的团队'); return }
      if (!row.province) { messageApi.warning('请选择所有行的省份'); return }
      if (!row.productCategory) { messageApi.warning('请填写所有行的产品大类'); return }
      if (!row.salesperson) { messageApi.warning('请填写所有行的业务员'); return }
      if (!row.customer) { messageApi.warning('请填写所有行的客户'); return }
      if (!row.productName) { messageApi.warning('请选择所有行的产品名称'); return }
    }
    const submitData = rows.map(row => ({
      ...row,
      sales: row.sales.map(v => parseFloat(v) || 0),
      prices: row.prices.map(v => parseFloat(v) || 0),
    }))
    onSubmit(submitData)
    messageApi.success(`成功提交 ${rows.length} 条预算记录`)
    setRows([createEmptyRow()])
  }

  // 合计行
  const totalSalesPerMonth = MONTHS.map((_, i) =>
    rows.reduce((s, r) => s + (parseFloat(r.sales[i]) || 0), 0)
  )
  const totalSales = totalSalesPerMonth.reduce((s, v) => s + v, 0)

  const fixedColumns = [
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 110,
      fixed: 'left',
      render: (val, record) => (
        <Select
          value={val}
          onChange={v => updateRow(record._rowId, 'department', v)}
          options={DEPARTMENTS}
          placeholder="选择部门"
          size="small"
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '团队',
      dataIndex: 'team',
      key: 'team',
      width: 120,
      fixed: 'left',
      render: (val, record) => (
        <Input
          value={val}
          onChange={e => updateRow(record._rowId, 'team', e.target.value)}
          placeholder="输入团队"
          size="small"
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '省份',
      dataIndex: 'province',
      key: 'province',
      width: 100,
      fixed: 'left',
      render: (val, record) => (
        <Select
          value={val}
          onChange={v => updateRow(record._rowId, 'province', v)}
          options={PROVINCES}
          placeholder="选择省份"
          size="small"
          style={{ width: '100%' }}
          showSearch
          filterOption={(input, option) => option.label.includes(input)}
        />
      ),
    },
    {
      title: '产品大类',
      dataIndex: 'productCategory',
      key: 'productCategory',
      width: 120,
      fixed: 'left',
      render: (val, record) => (
        <Select
          value={val}
          onChange={v => updateRow(record._rowId, 'productCategory', v)}
          options={productCategories}
          placeholder="选择大类"
          size="small"
          style={{ width: '100%' }}
          loading={loadingCategories}
        />
      ),
    },
    {
      title: '业务员',
      dataIndex: 'salesperson',
      key: 'salesperson',
      width: 110,
      fixed: 'left',
      render: (val, record) => (
        <Select
          value={val}
          onChange={v => updateRow(record._rowId, 'salesperson', v)}
          options={SALESPERSONS}
          placeholder="选择业务员"
          size="small"
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '客户',
      dataIndex: 'customer',
      key: 'customer',
      width: 130,
      fixed: 'left',
      render: (val, record) => (
        <Select
          value={val}
          onChange={v => updateRow(record._rowId, 'customer', v)}
          options={CUSTOMERS}
          placeholder="选择客户"
          size="small"
          style={{ width: '100%' }}
          showSearch
          filterOption={(input, option) => option.label.includes(input)}
        />
      ),
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 260,
      fixed: 'left',
      render: (val, record) => {
        const options = productsByCategory[record.productCategory] || []
        return (
          <Select
            value={val}
            onChange={v => updateRow(record._rowId, 'productName', v)}
            options={options}
            placeholder={record.productCategory ? '选择产品' : '先选产品大类'}
            size="small"
            style={{ width: '100%' }}
            disabled={!record.productCategory}
            loading={!!loadingProducts[record._rowId]}
            showSearch
            filterOption={(input, option) =>
              option.label.toLowerCase().includes(input.toLowerCase())
            }
            notFoundContent={record.productCategory && options.length === 0 ? '暂无产品' : undefined}
          />
        )
      },
    },
  ]

  const salesColumns = MONTHS.map((month, idx) => ({
    title: <span style={{ fontSize: 11 }}>{month}销量</span>,
    key: `sales_${idx}`,
    width: 78,
    render: (_, record) => (
      <InputNumber
        value={record.sales[idx] === '' ? null : record.sales[idx]}
        onChange={v => updateMonthField(record._rowId, 'sales', idx, v ?? '')}
        placeholder="0"
        size="small"
        min={0}
        style={{ width: '100%' }}
        controls={false}
      />
    ),
  }))

  const priceColumns = MONTHS.map((month, idx) => ({
    title: <span style={{ fontSize: 11 }}>{month}价格</span>,
    key: `price_${idx}`,
    width: 82,
    render: (_, record) => (
      <InputNumber
        value={record.prices[idx] === '' ? null : record.prices[idx]}
        onChange={v => updateMonthField(record._rowId, 'prices', idx, v ?? '')}
        placeholder="0.00"
        size="small"
        min={0}
        precision={2}
        prefix="¥"
        style={{ width: '100%' }}
        controls={false}
      />
    ),
  }))

  const summaryColumn = {
    title: '合计',
    key: 'summary',
    width: 130,
    fixed: 'right',
    render: (_, record) => {
      const { totalSales, avgPrice } = calcRowSummary(record)
      return (
        <div style={{ fontSize: 12, lineHeight: '18px' }}>
          <div>销量: <Text strong>{totalSales.toLocaleString()}</Text></div>
          <div>均价: <Text strong type="danger">¥{avgPrice.toFixed(2)}</Text></div>
        </div>
      )
    },
  }

  const actionColumn = {
    title: '操作',
    key: 'action',
    width: 60,
    fixed: 'right',
    render: (_, record) => (
      rows.length > 1 ? (
        <Popconfirm
          title="确认删除此行？"
          onConfirm={() => deleteRow(record._rowId)}
          okText="删除"
          cancelText="取消"
        >
          <Button type="link" danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      ) : (
        <Tooltip title="至少保留一行">
          <Button type="link" danger size="small" icon={<DeleteOutlined />} disabled />
        </Tooltip>
      )
    ),
  }

  const allColumns = [...fixedColumns, ...salesColumns, ...priceColumns, summaryColumn, actionColumn]

  const summaryRow = () => (
    <Table.Summary fixed="bottom">
      <Table.Summary.Row style={{ background: '#fafafa', fontWeight: 500 }}>
        <Table.Summary.Cell index={0} colSpan={7} fixed="left">
          <Text strong>合计</Text>
        </Table.Summary.Cell>
        {totalSalesPerMonth.map((val, idx) => (
          <Table.Summary.Cell key={`ts_${idx}`} index={7 + idx}>
            <Text strong style={{ fontSize: 12 }}>{val > 0 ? val.toLocaleString() : '-'}</Text>
          </Table.Summary.Cell>
        ))}
        {MONTHS.map((_, idx) => (
          <Table.Summary.Cell key={`tp_${idx}`} index={19 + idx} />
        ))}
        <Table.Summary.Cell index={31} fixed="right">
          <Text strong style={{ fontSize: 12 }}>{totalSales.toLocaleString()}</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={32} fixed="right" />
      </Table.Summary.Row>
    </Table.Summary>
  )

  return (
    <div>
      {contextHolder}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <Space>
          <Button type="dashed" icon={<PlusOutlined />} onClick={addRow}>新增行</Button>
          <Tag color="blue">{rows.length} 行记录</Tag>
        </Space>
        <Space>
          <Tooltip title="从数据库重新加载产品大类和产品列表，数据库有更新时点击同步">
            <Button
              icon={<ReloadOutlined />}
              loading={loadingCategories}
              onClick={() => loadCategories(true)}
            >
              刷新产品数据
            </Button>
          </Tooltip>
          <Popconfirm title="确认清空所有行？" onConfirm={handleClear} okText="清空" cancelText="取消">
            <Button icon={<ClearOutlined />}>清空</Button>
          </Popconfirm>
          <Button type="primary" icon={<SendOutlined />} onClick={handleSubmit}>提交预算</Button>
        </Space>
      </div>

      <div style={{ fontSize: 13 }}>
        <Table
          columns={allColumns}
          dataSource={rows}
          rowKey="_rowId"
          size="small"
          pagination={false}
          scroll={{ x: 2440, y: 420 }}
          summary={summaryRow}
          bordered
        />
      </div>

      <div style={{ marginTop: 8, color: '#8c8c8c', fontSize: 12 }}>
        提示：产品大类和产品名称数据来自数据库，选择大类后自动加载对应产品。
      </div>
    </div>
  )
}
