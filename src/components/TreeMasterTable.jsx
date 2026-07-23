import { useState, useEffect, useMemo } from 'react'
import {
  Table, Button, Space, Modal, Form, Input, Select, Popconfirm,
  Card, Tree, message, InputNumber,
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  ReloadOutlined, ExportOutlined, ImportOutlined,
} from '@ant-design/icons'

export default function TreeMasterTable({
  tableName,
  columns = [],
  dataSource = [],
  onAdd = () => {},
  onEdit = () => {},
  onDelete = () => {},
  onRefresh = () => {},
  loading = false,
}) {
  const [data, setData] = useState(dataSource)
  const [expandedKeys, setExpandedKeys] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    setData(dataSource)
  }, [dataSource])

  // 构建树形结构
  const treeData = useMemo(() => {
    const map = {}
    const roots = []

    data.forEach(item => {
      map[item.id || item.code] = { ...item, children: [] }
    })

    data.forEach(item => {
      const key = item.id || item.code
      if (item.parent_code && map[item.parent_code]) {
        map[item.parent_code].children.push(map[key])
      } else {
        roots.push(map[key])
      }
    })

    return roots
  }, [data])

  const handleAdd = () => {
    form.resetFields()
    setEditingRecord(null)
    setModalOpen(true)
  }

  const handleEdit = (record) => {
    form.setFieldsValue(record)
    setEditingRecord(record)
    setModalOpen(true)
  }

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

  const handleDelete = (record) => {
    onDelete?.(record.id || record.code)
    message.success('删除成功')
  }

  const renderTreeTitle = (node) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
      <span>{node.name} ({node.code})</span>
      <Space size="small" onClick={(e) => e.stopPropagation()}>
        <Button
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => handleEdit(node)}
        />
        <Popconfirm
          title="确认删除？"
          description="此操作不可恢复"
          onConfirm={() => handleDelete(node)}
          okText="删除"
          cancelText="取消"
        >
          <Button type="link" size="small" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      </Space>
    </div>
  )

  const convertToTreeNode = (nodes) => {
    return nodes.map(node => ({
      title: renderTreeTitle(node),
      key: node.id || node.code,
      children: node.children && node.children.length > 0 ? convertToTreeNode(node.children) : undefined,
      data: node,
    }))
  }

  return (
    <Card
      title={`${tableName}管理`}
      extra={
        <Space>
          <Button icon={<ReloadOutlined />} onClick={onRefresh} loading={loading}>
            刷新
          </Button>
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
      <div style={{ border: '1px solid #d9d9d9', borderRadius: '2px', padding: '10px' }}>
        <Tree
          blockNode
          expandedKeys={expandedKeys}
          onExpand={setExpandedKeys}
          treeData={convertToTreeNode(treeData)}
          showIcon={false}
        />
      </div>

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
              ) : col.inputType === 'number' ? (
                <InputNumber />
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
