import { useState, useMemo } from 'react'
import { Card, Table, Tag, Input, Typography, Space, Badge } from 'antd'
import { SearchOutlined, BankOutlined } from '@ant-design/icons'
import { MOCK_DEPARTMENTS } from '../../data/masterData'

const { Text } = Typography

export default function DepartmentMaster() {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search) return MOCK_DEPARTMENTS
    return MOCK_DEPARTMENTS.filter(d =>
      d.name.includes(search) || d.code.includes(search) || d.manager.includes(search)
    )
  }, [search])

  const columns = [
    { title: '部门编码', dataIndex: 'code', key: 'code', width: 100 },
    { title: '部门名称', dataIndex: 'name', key: 'name', width: 150, render: v => <Text strong>{v}</Text> },
    {
      title: '上级部门', dataIndex: 'parentDept', key: 'parentDept', width: 120,
      render: v => v === '-' ? <Text type="secondary">-</Text> : <Tag color="blue">{v}</Tag>,
    },
    { title: '负责人', dataIndex: 'manager', key: 'manager', width: 100 },
    { title: '编制人数', dataIndex: 'headcount', key: 'headcount', width: 100, align: 'right' },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: v => <Badge status={v === '正常' ? 'success' : 'error'} text={v} />,
    },
  ]

  return (
    <Card
      title={<span><BankOutlined style={{ marginRight: 8 }} />部门主数据</span>}
      extra={<Tag color="blue">来源：外部系统同步（只读）</Tag>}
    >
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          prefix={<SearchOutlined />}
          placeholder="搜索部门名称/编码/负责人"
          allowClear
          style={{ width: 260 }}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <Text type="secondary">共 {filtered.length} 条</Text>
      </Space>

      <Table
        columns={columns}
        dataSource={filtered}
        rowKey="id"
        size="small"
        scroll={{ x: 700 }}
        pagination={{ pageSize: 10, showTotal: t => `共 ${t} 条` }}
      />
    </Card>
  )
}
