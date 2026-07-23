import { useState, useMemo } from 'react'
import { Card, Table, Tag, Input, Select, Typography, Space, Badge } from 'antd'
import { SearchOutlined, TeamOutlined } from '@ant-design/icons'
import { MOCK_CUSTOMERS } from '../../data/masterData'

const { Text } = Typography

const levelColors = { S: 'red', A: 'blue', B: 'green', C: 'default' }

export default function CustomerMaster() {
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)

  const filtered = useMemo(() => {
    return MOCK_CUSTOMERS.filter(c => {
      if (search && !c.name.includes(search) && !c.code.includes(search) && !c.industry.includes(search)) return false
      if (levelFilter && c.level !== levelFilter) return false
      if (statusFilter && c.status !== statusFilter) return false
      return true
    })
  }, [search, levelFilter, statusFilter])

  const columns = [
    { title: '客户编码', dataIndex: 'code', key: 'code', width: 100, fixed: 'left' },
    { title: '客户名称', dataIndex: 'name', key: 'name', width: 150, fixed: 'left', render: v => <Text strong>{v}</Text> },
    { title: '所属行业', dataIndex: 'industry', key: 'industry', width: 100 },
    { title: '区域', dataIndex: 'region', key: 'region', width: 80 },
    {
      title: '等级', dataIndex: 'level', key: 'level', width: 70,
      render: v => <Tag color={levelColors[v] || 'default'}>{v}</Tag>,
    },
    { title: '联系人', dataIndex: 'contact', key: 'contact', width: 90 },
    { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 120 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: v => <Badge status={v === '正常' ? 'success' : 'error'} text={v} />,
    },
  ]

  return (
    <Card
      title={<span><TeamOutlined style={{ marginRight: 8 }} />客户主数据</span>}
      extra={<Tag color="blue">来源：外部系统同步（只读）</Tag>}
    >
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          prefix={<SearchOutlined />}
          placeholder="搜索客户名称/编码/行业"
          allowClear
          style={{ width: 240 }}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <Select
          placeholder="客户等级"
          allowClear
          style={{ width: 120 }}
          value={levelFilter}
          onChange={setLevelFilter}
          options={[
            { label: 'S级', value: 'S' },
            { label: 'A级', value: 'A' },
            { label: 'B级', value: 'B' },
          ]}
        />
        <Select
          placeholder="状态"
          allowClear
          style={{ width: 100 }}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: '正常', value: '正常' },
            { label: '停用', value: '停用' },
          ]}
        />
        <Text type="secondary">共 {filtered.length} 条</Text>
      </Space>

      <Table
        columns={columns}
        dataSource={filtered}
        rowKey="id"
        size="small"
        scroll={{ x: 900 }}
        pagination={{ pageSize: 10, showSizeChanger: true, showTotal: t => `共 ${t} 条` }}
      />
    </Card>
  )
}
