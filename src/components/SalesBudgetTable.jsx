import { Table, InputNumber, Select, Button, Space, Tooltip, Popconfirm, message, Modal, Form, Input, Tag } from 'antd'
import { EditOutlined, DeleteOutlined, LockOutlined, UnlockOutlined, PlusOutlined } from '@ant-design/icons'
import {
  MANAGEMENT_TYPES,
  MANAGEMENT_TEAMS,
  BUSINESS_MODES,
  SALES_MODES,
  MOCK_SALESPERSONS,
  BUDGET_MONTHS,
} from '../data/masterData'
import { fetchProducts } from '../api/productApi'
import { useState, useEffect, useMemo } from 'react'

const MONTH_KEYS = Array.from({ length: 12 }, (_, i) => `month_${String(i + 1).padStart(2, '0')}`)

export default function SalesBudgetTable({
  data,
  locked,
  onSave,
  onDelete,
  onLock,
  onAddRow,
  onImportTemplate,
}) {
  const [messageApi, contextHolder] = message.useMessage()
  const [editingId, setEditingId] = useState(null)
  const [editForm] = Form.useForm()
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [productOptions, setProductOptions] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)

  useEffect(() => {
    setLoadingProducts(true)
    fetchProducts()
      .then(prods => {
        // 转换产品数据格式为 Select 选项格式
        const options = prods.map(p => ({
          label: p.label || p.name || p.code || p.id,
          value: p.value || p.id || p.code,
        }))
        setProductOptions(options)
      })
      .catch(() => {
        setProductOptions([])
      })
      .finally(() => setLoadingProducts(false))
  }, [])

  // 计算行的统计数据
  const calcRowStats = (row) => {
    const months = MONTH_KEYS.map(k => parseFloat(row.metrics[k]) || 0)
    const total = months.reduce((s, v) => s + v, 0)
    const average = months.length > 0 ? total / months.length : 0
    const maxValue = Math.max(...months, 0)
    return { total, average, maxValue }
  }

  // 编辑维度
  const handleEditDimensions = (record) => {
    setEditingId(record.id)
    editForm.setFieldsValue({
      managementType: record.dimensions.managementType,
      managementTeam: record.dimensions.managementTeam,
      businessMode: record.dimensions.businessMode,
      salesMode: record.dimensions.salesMode,
      product: record.dimensions.product,
      salesperson: record.dimensions.salesperson,
    })
    setEditModalOpen(true)
  }

  // 保存维度修改
  const handleSaveDimensions = () => {
    editForm.validateFields().then(values => {
      const updated = data.find(d => d.id === editingId)
      if (updated) {
        const newRow = {
          ...updated,
          dimensions: {
            ...updated.dimensions,
            ...values,
          },
        }
        onSave(newRow)
        setEditModalOpen(false)
        messageApi.success('维度已更新')
      }
    })
  }

  // 保存月份指标
  const handleMetricChange = (record, monthKey, value) => {
    const updated = {
      ...record,
      metrics: {
        ...record.metrics,
        [monthKey]: value ?? '',
      },
    }
    onSave(updated)
  }

  // 表格列定义
  const columns = [
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'left',
      render: (_, record) => (
        <Space size="small">
          {!locked && (
            <Tooltip title="编辑维度">
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleEditDimensions(record)}
              />
            </Tooltip>
          )}
          {!locked && (
            <Popconfirm title="确认删除？" onConfirm={() => onDelete(record.id)} okText="删除" cancelText="取消">
              <Button type="link" danger size="small" icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
    {
      title: '管理类型',
      dataIndex: ['dimensions', 'managementType'],
      key: 'managementType',
      width: 120,
      render: v => v || '-',
    },
    {
      title: '管理团队',
      dataIndex: ['dimensions', 'managementTeam'],
      key: 'managementTeam',
      width: 120,
      render: v => v || '-',
    },
    {
      title: '业务模式',
      dataIndex: ['dimensions', 'businessMode'],
      key: 'businessMode',
      width: 120,
      render: v => v || '-',
    },
    {
      title: '销售模式',
      dataIndex: ['dimensions', 'salesMode'],
      key: 'salesMode',
      width: 100,
      render: v => v || '-',
    },
    {
      title: '产品',
      dataIndex: ['dimensions', 'product'],
      key: 'product',
      width: 150,
      render: v => v || '-',
    },
    {
      title: '业务员',
      dataIndex: ['dimensions', 'salesperson'],
      key: 'salesperson',
      width: 100,
      render: v => v || '-',
    },

    // 12个月的指标列
    ...MONTH_KEYS.map((monthKey, idx) => ({
      title: BUDGET_MONTHS[idx].label,
      key: monthKey,
      width: 90,
      dataIndex: ['metrics', monthKey],
      render: (val, record) => (
        locked ? (
          <span>{val || '-'}</span>
        ) : (
          <InputNumber
            value={val === '' ? null : val}
            onChange={v => handleMetricChange(record, monthKey, v)}
            placeholder="0"
            size="small"
            min={0}
            controls={false}
            style={{ width: '100%' }}
          />
        )
      ),
    })),

    // 合计列
    {
      title: '全年合计',
      key: 'total',
      width: 100,
      fixed: 'right',
      render: (_, record) => {
        const stats = calcRowStats(record)
        return <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{stats.total}</span>
      },
    },
    {
      title: '月均',
      key: 'average',
      width: 80,
      fixed: 'right',
      render: (_, record) => {
        const stats = calcRowStats(record)
        return <span>{stats.average.toFixed(1)}</span>
      },
    },
    {
      title: '最大值',
      key: 'maxValue',
      width: 80,
      fixed: 'right',
      render: (_, record) => {
        const stats = calcRowStats(record)
        return <span>{stats.maxValue}</span>
      },
    },
  ]

  // 表格数据
  const tableData = useMemo(() => {
    return data.map(item => ({
      ...item,
      key: item.id,
    }))
  }, [data])

  // 合计行
  const summary = () => (
    <Table.Summary.Row style={{ background: '#fafafa', fontWeight: 'bold' }}>
      <Table.Summary.Cell index={0} colSpan={7} fixed="left">
        合计
      </Table.Summary.Cell>
      {MONTH_KEYS.map((_, idx) => {
        const total = data.reduce((sum, row) => sum + (parseFloat(row.metrics[MONTH_KEYS[idx]]) || 0), 0)
        return (
          <Table.Summary.Cell key={`sum_${idx}`} index={7 + idx}>
            <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{total}</span>
          </Table.Summary.Cell>
        )
      })}
      <Table.Summary.Cell index={19} colSpan={3} fixed="right" />
    </Table.Summary.Row>
  )

  return (
    <>
      {contextHolder}
      <div style={{ marginBottom: 12 }}>
        {locked && (
          <Tag color="red" icon={<LockOutlined />}>
            该实体已锁定，数据只读
          </Tag>
        )}
        {!locked && (
          <Space>
            <Button type="dashed" icon={<PlusOutlined />} onClick={onAddRow}>
              新增行
            </Button>
            <Button onClick={() => onImportTemplate()}>
              导入上年数据
            </Button>
          </Space>
        )}
      </div>

      <Table
        columns={columns}
        dataSource={tableData}
        size="small"
        scroll={{ x: 3000, y: 'calc(100vh - 500px)' }}
        pagination={false}
        summary={summary}
        bordered
        rowKey="key"
      />

      {/* 维度编辑弹窗 */}
      <Modal
        title="编辑维度信息"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={handleSaveDimensions}
        okText="保存"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical">
          <Form.Item name="managementType" label="管理类型" rules={[{ required: true, message: '请选择' }]}>
            <Select options={MANAGEMENT_TYPES} placeholder="选择管理类型" />
          </Form.Item>
          <Form.Item name="managementTeam" label="管理团队" rules={[{ required: true, message: '请选择' }]}>
            <Select options={MANAGEMENT_TEAMS} placeholder="选择管理团队" />
          </Form.Item>
          <Form.Item name="businessMode" label="业务模式" rules={[{ required: true, message: '请选择' }]}>
            <Select options={BUSINESS_MODES} placeholder="选择业务模式" />
          </Form.Item>
          <Form.Item name="salesMode" label="销售模式" rules={[{ required: true, message: '请选择' }]}>
            <Select options={SALES_MODES} placeholder="选择销售模式" />
          </Form.Item>
          <Form.Item name="product" label="产品" rules={[{ required: true, message: '请选择' }]}>
            <Select
              options={productOptions}
              placeholder="搜索并选择产品"
              showSearch
              loading={loadingProducts}
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item name="salesperson" label="业务员" rules={[{ required: true, message: '请选择' }]}>
            <Select
              options={MOCK_SALESPERSONS.map(s => ({ label: s.name, value: s.name }))}
              placeholder="选择业务员"
              showSearch
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
