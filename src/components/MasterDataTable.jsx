import { useState, useEffect, useMemo } from 'react'
import {
  Table, Button, Space, Modal, Form, Input, Select, Popconfirm,
  Card, Row, Col, message, Tag,
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  ReloadOutlined, ExportOutlined, ImportOutlined,
} from '@ant-design/icons'

export default function MasterDataTable({
  tableName,
  columns = [],
  dataSource = [],
  onAdd = () => {},
  onEdit = () => {},
  onDelete = () => {},
  onRefresh = () => {},
  loading = false,
  allowSearch = true,
  allowImportExport = false,
}) {
  const [data, setData] = useState(dataSource)
  const [searchText, setSearchText] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    setData(dataSource)
  }, [dataSource])

  // 搜索过滤
  const filteredData = useMemo(() => {
    if (!searchText) return data
    return data.filter(record =>
      Object.values(record).some(val =>
        String(val).toLowerCase().includes(searchText.toLowerCase())
      )
    )
  }, [data, searchText])

  // 打开新增模态框
  const handleAdd = () => {
    form.resetFields()
    setEditingRecord(null)
    setModalOpen(true)
  }

  // 打开编辑模态框
  const handleEdit = (record) => {
    form.setFieldsValue(record)
    setEditingRecord(record)
    setModalOpen(true)
  }

  // 提交表单
  const handleSave = async () => {
    const values = await form.validateFields()
    const record = {
      ...values,
      id: editingRecord?.id || `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      updatedAt: new Date().toLocaleString(),
    }

    if (editingRecord) {
      onEdit?.(record)
      message.success('更新成功')
    } else {
      onAdd?.(record)
      message.success('添加成功')
    }

    setModalOpen(false)
    form.resetFields()
  }

  // 删除行
  const handleDelete = (record) => {
    onDelete?.(record.id)
    message.success('删除成功')
  }

  // 表格列配置
  const tableColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    ...columns.map(col => ({
      ...col,
      dataIndex: col.key || col.dataIndex,
      key: col.key || col.dataIndex,
    })),
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="确认删除？"
            description="此操作不可恢复"
            onConfirm={() => handleDelete(record)}
            okText="删除"
            cancelText="取消"
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card
      title={`${tableName}管理`}
      extra={
        <Space>
          {allowSearch && (
            <Input.Search
              placeholder="搜索..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 200 }}
              allowClear
            />
          )}
          <Button icon={<ReloadOutlined />} onClick={onRefresh} loading={loading}>
            刷新
          </Button>
          {allowImportExport && (
            <>
              <Button icon={<ImportOutlined />}>导入</Button>
              <Button icon={<ExportOutlined />}>导出</Button>
            </>
          )}
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            新增
          </Button>
        </Space>
      }
    >
      <Table
        columns={tableColumns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showTotal: (total) => `共 ${total} 条`,
          showSizeChanger: true,
        }}
        scroll={{ x: 800 }}
      />

      {/* 编辑模态框 */}
      <Modal
        title={editingRecord ? '编辑' : '新增'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => {
          setModalOpen(false)
          form.resetFields()
        }}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          {columns.map(col => (
            <Form.Item
              key={col.key || col.dataIndex}
              name={col.key || col.dataIndex}
              label={col.title}
              rules={col.rules || [{ required: true, message: `请输入${col.title}` }]}
            >
              {col.inputType === 'select' ? (
                <Select
                  placeholder={`请选择${col.title}`}
                  options={col.options || []}
                />
              ) : col.inputType === 'textarea' ? (
                <Input.TextArea rows={3} />
              ) : (
                <Input placeholder={`请输入${col.title}`} />
              )}
            </Form.Item>
          ))}
        </Form>
      </Modal>
    </Card>
  )
}
