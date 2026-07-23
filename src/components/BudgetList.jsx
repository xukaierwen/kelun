import { useState } from 'react'
import {
  Table, Button, Typography, Tag, Space, Empty, Popconfirm, message, Tooltip,
} from 'antd'
import { DownloadOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { MONTHS } from '../data/budgetData'
import dayjs from 'dayjs'

const { Text } = Typography

export default function BudgetList({ records, onDelete }) {
  const [expandedKeys, setExpandedKeys] = useState([])
  const [messageApi, contextHolder] = message.useMessage()

  // 导出 CSV
  const handleExport = () => {
    if (records.length === 0) {
      messageApi.warning('暂无数据可导出')
      return
    }

    const salesHeaders = MONTHS.map(m => `${m}销量`)
    const priceHeaders = MONTHS.map(m => `${m}价格`)
    const headers = ['提交时间', '部门', '产品大类', '业务员', '客户', '产品名称', ...salesHeaders, ...priceHeaders, '全年总销量', '平均价格']

    const csvRows = records.map(rec => {
      const totalSales = rec.sales.reduce((s, v) => s + v, 0)
      const validPrices = rec.prices.filter(v => v > 0)
      const avgPrice = validPrices.length ? validPrices.reduce((s, v) => s + v, 0) / validPrices.length : 0
      return [
        rec.submittedAt,
        rec.department,
        rec.productCategory,
        rec.salesperson,
        rec.customer,
        rec.productName,
        ...rec.sales,
        ...rec.prices,
        totalSales,
        avgPrice.toFixed(2),
      ]
    })

    const content = [headers, ...csvRows].map(row => row.map(v => `"${v ?? ''}"`).join(',')).join('\n')
    const bom = '\uFEFF'
    const blob = new Blob([bom + content], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `预算数据_${dayjs().format('YYYYMMDD_HHmmss')}.csv`
    link.click()
    URL.revokeObjectURL(url)
    messageApi.success('导出成功')
  }

  const columns = [
    {
      title: '提交时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      width: 160,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 90,
      render: v => <Tag color="blue">{v}</Tag>,
    },
    {
      title: '产品大类',
      dataIndex: 'productCategory',
      key: 'productCategory',
      width: 100,
    },
    {
      title: '业务员',
      dataIndex: 'salesperson',
      key: 'salesperson',
      width: 90,
    },
    {
      title: '客户',
      dataIndex: 'customer',
      key: 'customer',
      width: 110,
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 140,
      ellipsis: true,
    },
    {
      title: '全年总销量',
      key: 'totalSales',
      width: 100,
      render: (_, rec) => (
        <Text strong>{rec.sales.reduce((s, v) => s + v, 0).toLocaleString()}</Text>
      ),
    },
    {
      title: '平均价格',
      key: 'avgPrice',
      width: 100,
      render: (_, rec) => {
        const valid = rec.prices.filter(v => v > 0)
        const avg = valid.length ? valid.reduce((s, v) => s + v, 0) / valid.length : 0
        return <Text type="danger">¥{avg.toFixed(2)}</Text>
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, rec) => (
        <Popconfirm
          title="确认删除此记录？"
          onConfirm={() => onDelete(rec.id)}
          okText="删除"
          cancelText="取消"
        >
          <Button type="link" danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ]

  // 展开行：显示12个月明细
  const expandedRowRender = (record) => {
    const monthCols = [
      { title: '', dataIndex: 'label', key: 'label', width: 80, render: v => <Text strong>{v}</Text> },
      ...MONTHS.map((m, i) => ({
        title: m,
        dataIndex: `m${i}`,
        key: `m${i}`,
        width: 80,
        align: 'right',
      })),
    ]
    const monthData = [
      { key: 'sales', label: '销量', ...Object.fromEntries(MONTHS.map((_, i) => [`m${i}`, record.sales[i].toLocaleString()])) },
      { key: 'price', label: '价格(¥)', ...Object.fromEntries(MONTHS.map((_, i) => [`m${i}`, record.prices[i] > 0 ? record.prices[i].toFixed(2) : '-'])) },
    ]
    return (
      <Table
        columns={monthCols}
        dataSource={monthData}
        rowKey="key"
        size="small"
        pagination={false}
        bordered
        style={{ margin: '0 48px' }}
      />
    )
  }

  return (
    <div>
      {contextHolder}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text type="secondary">共 {records.length} 条已提交记录</Text>
        <Button icon={<DownloadOutlined />} onClick={handleExport} disabled={records.length === 0}>
          导出 CSV
        </Button>
      </div>

      {records.length === 0 ? (
        <Empty description="暂无已提交的预算记录，请在上方填写并提交" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <Table
          columns={columns}
          dataSource={records}
          rowKey="id"
          size="middle"
          scroll={{ x: 900 }}
          expandable={{
            expandedRowRender,
            expandedRowKeys: expandedKeys,
            onExpand: (expanded, record) => {
              setExpandedKeys(expanded
                ? [...expandedKeys, record.id]
                : expandedKeys.filter(k => k !== record.id)
              )
            },
            expandRowByClick: false,
          }}
          pagination={{
            pageSize: 10,
            showTotal: total => `共 ${total} 条`,
          }}
        />
      )}
    </div>
  )
}
