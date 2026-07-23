import { useState } from 'react'
import { Table, Tag, Input, Select, DatePicker, Button, Space, Popconfirm, Typography } from 'antd'
import { SearchOutlined, ReloadOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { CATEGORIES } from '../data/mockData'

const { RangePicker } = DatePicker
const { Text } = Typography

export default function ExpenseList({ data, onEdit, onDelete }) {
  const [searchText, setSearchText] = useState('')
  const [categoryFilter, setCategoryFilter] = useState(null)
  const [dateRange, setDateRange] = useState(null)

  // 筛选数据
  const filteredData = data.filter(item => {
    // 关键词搜索
    if (searchText && !item.description.includes(searchText) && !item.remark?.includes(searchText)) {
      return false
    }
    // 类别筛选
    if (categoryFilter && item.category !== categoryFilter) {
      return false
    }
    // 日期范围筛选
    if (dateRange && dateRange[0] && dateRange[1]) {
      const itemDate = dayjs(item.date)
      if (itemDate.isBefore(dateRange[0], 'day') || itemDate.isAfter(dateRange[1], 'day')) {
        return false
      }
    }
    return true
  })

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
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => onEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description={`确定要删除"${record.description}"这条记录吗？`}
            onConfirm={() => onDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const handleReset = () => {
    setSearchText('')
    setCategoryFilter(null)
    setDateRange(null)
  }

  return (
    <div>
      {/* 筛选区域 */}
      <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <Input
          placeholder="搜索描述/备注"
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ width: 220 }}
          allowClear
        />
        <Select
          placeholder="选择类别"
          value={categoryFilter}
          onChange={setCategoryFilter}
          style={{ width: 140 }}
          allowClear
          options={CATEGORIES.map(c => ({ label: c.label, value: c.value }))}
        />
        <RangePicker
          value={dateRange}
          onChange={setDateRange}
          style={{ width: 280 }}
          placeholder={['开始日期', '结束日期']}
        />
        <Button icon={<ReloadOutlined />} onClick={handleReset}>
          重置
        </Button>
        <Text type="secondary" style={{ marginLeft: 'auto' }}>
          共 {filteredData.length} 条记录，合计 ¥{filteredData.reduce((s, i) => s + i.amount, 0).toFixed(2)}
        </Text>
      </div>

      {/* 表格 */}
      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        size="middle"
        pagination={{
          pageSize: 15,
          showSizeChanger: true,
          pageSizeOptions: [10, 15, 30, 50],
          showTotal: (total) => `共 ${total} 条`,
        }}
        scroll={{ x: 800 }}
      />
    </div>
  )
}
