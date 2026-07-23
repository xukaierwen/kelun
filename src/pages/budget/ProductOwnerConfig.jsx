import { useState, useEffect, useCallback } from 'react'
import {
  Card, Table, Button, Space, Typography, Upload, message, Popconfirm,
  Modal, Form, Input, Select, Tag, Tooltip, Divider,
} from 'antd'
import {
  DownloadOutlined, PlusOutlined, DeleteOutlined, EditOutlined,
  UserOutlined, FileExcelOutlined, ReloadOutlined,
} from '@ant-design/icons'
import { loadList, addItem, deleteItem, updateItem, batchImport, STORAGE_KEYS } from '../../api/budgetApi'
import { fetchProducts } from '../../api/productApi'

const { Text } = Typography

export default function ProductOwnerConfig() {
  const [messageApi, contextHolder] = message.useMessage()
  const [data, setData] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form] = Form.useForm()
  const [productOptions, setProductOptions] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)

  const loadData = useCallback(() => {
    setData(loadList(STORAGE_KEYS.PRODUCT_OWNERS))
  }, [])

  const loadProducts = useCallback(() => {
    setLoadingProducts(true)
    fetchProducts()
      .then(prods => setProductOptions(prods))
      .catch(() => messageApi.error('加载产品列表失败'))
      .finally(() => setLoadingProducts(false))
  }, [])

  useEffect(() => { loadData(); loadProducts() }, [])

  const handleSave = () => {
    form.validateFields().then(values => {
      if (editingId) {
        const updated = updateItem(STORAGE_KEYS.PRODUCT_OWNERS, editingId, values)
        setData(prev => prev.map(d => d.id === editingId ? updated : d))
        messageApi.success('已更新')
      } else {
        const item = addItem(STORAGE_KEYS.PRODUCT_OWNERS, values)
        setData(prev => [item, ...prev])
        messageApi.success('已添加')
      }
      setModalOpen(false)
      setEditingId(null)
      form.resetFields()
    })
  }

  const handleEdit = (record) => {
    setEditingId(record.id)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleDelete = (id) => {
    deleteItem(STORAGE_KEYS.PRODUCT_OWNERS, id)
    setData(prev => prev.filter(d => d.id !== id))
    messageApi.success('已删除')
  }

  // CSV 导入
  const handleImport = (file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target.result
        const lines = text.split('\n').filter(l => l.trim())
        if (lines.length < 2) { messageApi.warning('文件为空或格式不正确'); return }

        const headers = lines[0].split(',').map(h => h.trim())
        const fieldMap = {
          '产品': 'product', 'product': 'product',
          '产品负责人': 'owner', 'owner': 'owner',
        }

        const items = []
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map(c => c.trim())
          const obj = {}
          headers.forEach((h, idx) => {
            const field = fieldMap[h]
            if (field) obj[field] = cols[idx] || ''
          })
          if (obj.product && obj.owner) items.push(obj)
        }

        if (items.length === 0) { messageApi.warning('未解析到有效数据'); return }
        const result = batchImport(STORAGE_KEYS.PRODUCT_OWNERS, items, 'append')
        setData(result)
        messageApi.success(`成功导入 ${items.length} 条数据`)
      } catch (err) {
        messageApi.error('导入失败：' + err.message)
      }
    }
    reader.readAsText(file, 'utf-8')
    return false
  }

  const handleExport = () => {
    if (data.length === 0) { messageApi.warning('暂无数据可导出'); return }
    const header = '产品,产品负责人'
    const rows = data.map(d => `${d.product || ''},${d.owner || ''}`)
    const csv = '\uFEFF' + [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '产品负责人配置表.csv'
    link.click()
    messageApi.success('导出成功')
  }

  const handleDownloadTemplate = () => {
    const csv = '\uFEFF产品,产品负责人\n示例产品A,张三\n示例产品B,李四'
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '产品负责人配置表_模板.csv'
    link.click()
  }

  const columns = [
    { title: '产品', dataIndex: 'product', key: 'product', width: 250, render: v => <Tag color="blue">{v}</Tag> },
    { title: '产品负责人', dataIndex: 'owner', key: 'owner', width: 150, render: v => <span><UserOutlined style={{ marginRight: 4 }} />{v}</span> },
    {
      title: '操作', key: 'action', width: 120, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)} okText="删除" cancelText="取消">
            <Button type="link" danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card
      title={<span><UserOutlined style={{ marginRight: 8 }} />产品负责人配置表</span>}
      extra={<Tag color="orange">基础配置（支持导入）</Tag>}
    >
      {contextHolder}
      <Space style={{ marginBottom: 16 }} wrap>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingId(null); form.resetFields(); setModalOpen(true) }}>新增</Button>
        <Upload accept=".csv,.txt" beforeUpload={handleImport} showUploadList={false}>
          <Button icon={<FileExcelOutlined />}>导入 CSV</Button>
        </Upload>
        <Button icon={<DownloadOutlined />} onClick={handleExport}>导出</Button>
        <Tooltip title="下载 CSV 导入模板">
          <Button type="link" onClick={handleDownloadTemplate}>下载模板</Button>
        </Tooltip>
        <Divider type="vertical" />
        <Text type="secondary">共 {data.length} 条</Text>
      </Space>

      <Table columns={columns} dataSource={data} rowKey="id" size="small" scroll={{ x: 550 }}
        pagination={{ pageSize: 10, showTotal: t => `共 ${t} 条` }} />

      <Modal title={editingId ? '编辑产品负责人' : '新增产品负责人'} open={modalOpen} onCancel={() => { setModalOpen(false); setEditingId(null); form.resetFields() }} onOk={handleSave} okText="保存" cancelText="取消">
        <Form form={form} layout="vertical">
          <Form.Item name="product" label="产品" rules={[{ required: true, message: '请选择产品' }]}>
            <Select
              placeholder="搜索并选择产品"
              showSearch
              allowClear
              options={productOptions}
              loading={loadingProducts}
              filterOption={(input, option) => option.label.toLowerCase().includes(input.toLowerCase())}
              notFoundContent={<span>无数据 <Button type="link" size="small" icon={<ReloadOutlined />} onClick={loadProducts}>刷新</Button></span>}
            />
          </Form.Item>
          <Form.Item name="owner" label="产品负责人" rules={[{ required: true, message: '请输入负责人' }]}>
            <Input placeholder="负责人姓名" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
