import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Card, Table, Tag, Input, Button, Space, Typography, Modal, Form,
  Select, message, Popconfirm, Tabs, Badge, Tooltip, Divider,
} from 'antd'
import {
  PlusOutlined, SearchOutlined, LinkOutlined, DeleteOutlined,
  ReloadOutlined, AppstoreOutlined,
} from '@ant-design/icons'
import { fetchProductCategories, fetchProducts } from '../../api/productApi'
import { loadList, addItem, deleteItem, STORAGE_KEYS } from '../../api/budgetApi'

const { Text } = Typography

export default function ProductMaster() {
  const [messageApi, contextHolder] = message.useMessage()

  // === 产品主数据（来自数据库） ===
  const [categories, setCategories] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState(null)

  // === 虚拟产品 ===
  const [virtualProducts, setVirtualProducts] = useState([])
  const [virtualModalOpen, setVirtualModalOpen] = useState(false)
  const [virtualForm] = Form.useForm()

  // === 产品映射 ===
  const [mappings, setMappings] = useState([])
  const [mappingModalOpen, setMappingModalOpen] = useState(false)
  const [mappingForm] = Form.useForm()
  const [mappingVirtual, setMappingVirtual] = useState(null)

  // 加载数据库产品
  const loadDbProducts = useCallback(() => {
    setLoading(true)
    Promise.all([fetchProductCategories(), fetchProducts()])
      .then(([cats, prods]) => {
        // 转换分类格式
        const categoryOptions = cats.map(cat => ({
          label: cat.name || cat.id,
          value: cat.id || cat.name,
        }))
        setCategories(categoryOptions)
        
        // 转换产品格式为 Select 选项格式
        const productOptions = prods.map(p => ({
          label: p.label || p.name || p.code || p.id,
          value: p.value || p.id || p.code,
        }))
        setAllProducts(productOptions)
      })
      .catch(() => {
        // 出错时不显示提示，因为已经有 fallback 了
        setCategories([])
        setAllProducts([])
      })
      .finally(() => setLoading(false))
  }, [messageApi])

  // 加载虚拟产品和映射
  const loadLocalData = useCallback(() => {
    setVirtualProducts(loadList(STORAGE_KEYS.VIRTUAL_PRODUCTS))
    setMappings(loadList(STORAGE_KEYS.PRODUCT_MAPPINGS))
  }, [])

  useEffect(() => { loadDbProducts(); loadLocalData() }, [])

  // 过滤数据库产品
  const filteredProducts = useMemo(() => {
    return allProducts.filter(p => {
      if (search && !p.label.includes(search) && !(p.type || p.value || '').includes(search)) return false
      if (categoryFilter && (p.type || p.value) !== categoryFilter) return false
      return true
    })
  }, [allProducts, search, categoryFilter])

  // 新增虚拟产品
  const handleAddVirtual = () => {
    virtualForm.validateFields().then(values => {
      const item = addItem(STORAGE_KEYS.VIRTUAL_PRODUCTS, {
        ...values,
        createdAt: new Date().toLocaleString(),
        status: '未映射',
      })
      setVirtualProducts(prev => [item, ...prev])
      setVirtualModalOpen(false)
      virtualForm.resetFields()
      messageApi.success('虚拟产品已添加')
    })
  }

  const handleDeleteVirtual = (id) => {
    deleteItem(STORAGE_KEYS.VIRTUAL_PRODUCTS, id)
    // 同时删除相关映射
    const relatedMappings = mappings.filter(m => m.virtualProductId === id)
    relatedMappings.forEach(m => deleteItem(STORAGE_KEYS.PRODUCT_MAPPINGS, m.id))
    setVirtualProducts(prev => prev.filter(p => p.id !== id))
    setMappings(prev => prev.filter(m => m.virtualProductId !== id))
    messageApi.success('已删除虚拟产品及相关映射')
  }

  // 创建映射
  const handleCreateMapping = () => {
    mappingForm.validateFields().then(values => {
      const mapping = addItem(STORAGE_KEYS.PRODUCT_MAPPINGS, {
        virtualProductId: mappingVirtual,
        virtualProductName: virtualProducts.find(p => p.id === mappingVirtual)?.name || '',
        formalProduct: values.formalProduct,
        createdAt: new Date().toLocaleString(),
      })
      setMappings(prev => [mapping, ...prev])
      // 更新虚拟产品状态
      setVirtualProducts(prev => prev.map(p =>
        p.id === mappingVirtual ? { ...p, status: '已映射' } : p
      ))
      setMappingModalOpen(false)
      mappingForm.resetFields()
      messageApi.success('映射关系已创建')
    })
  }

  const handleDeleteMapping = (id) => {
    const mapping = mappings.find(m => m.id === id)
    deleteItem(STORAGE_KEYS.PRODUCT_MAPPINGS, id)
    setMappings(prev => prev.filter(m => m.id !== id))
    // 如果该虚拟产品没有其他映射，更新状态为未映射
    if (mapping) {
      const remaining = mappings.filter(m => m.id !== id && m.virtualProductId === mapping.virtualProductId)
      if (remaining.length === 0) {
        setVirtualProducts(prev => prev.map(p =>
          p.id === mapping.virtualProductId ? { ...p, status: '未映射' } : p
        ))
      }
    }
    messageApi.success('映射已删除')
  }

  // === 数据库产品表格列 ===
  const dbColumns = [
    { title: '产品名称', dataIndex: 'label', key: 'label', width: 200 },
    { 
      title: '产品大类', 
      dataIndex: 'type', 
      key: 'type', 
      width: 120, 
      render: (v, record) => <Tag color="blue">{record.type || record.value || '-'}</Tag> 
    },
    { title: '数据来源', key: 'source', width: 100, render: () => <Tag color="green">数据库</Tag> },
  ]

  // === 虚拟产品表格列 ===
  const virtualColumns = [
    { title: '虚拟产品编码', dataIndex: 'code', key: 'code', width: 130 },
    { title: '产品名称', dataIndex: 'name', key: 'name', width: 180, render: v => <Text strong>{v}</Text> },
    { title: '产品大类', dataIndex: 'category', key: 'category', width: 120 },
    { title: '规格描述', dataIndex: 'spec', key: 'spec', width: 180, render: v => v || '-' },
    {
      title: '映射状态', dataIndex: 'status', key: 'status', width: 90,
      render: v => v === '已映射'
        ? <Badge status="success" text="已映射" />
        : <Badge status="warning" text="未映射" />,
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    {
      title: '操作', key: 'action', width: 160, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link" size="small" icon={<LinkOutlined />}
            onClick={() => { setMappingVirtual(record.id); setMappingModalOpen(true) }}
          >
            映射
          </Button>
          <Popconfirm title="确认删除？关联映射也会被删除" onConfirm={() => handleDeleteVirtual(record.id)} okText="删除" cancelText="取消">
            <Button type="link" danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  // === 映射表表格列 ===
  const mappingColumns = [
    { title: '虚拟产品名称', dataIndex: 'virtualProductName', key: 'virtualProductName', width: 180 },
    { title: '正式产品名称', dataIndex: 'formalProduct', key: 'formalProduct', width: 180, render: v => <Tag color="green">{v}</Tag> },
    { title: '映射时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    {
      title: '操作', key: 'action', width: 80,
      render: (_, record) => (
        <Popconfirm title="确认删除此映射？" onConfirm={() => handleDeleteMapping(record.id)} okText="删除" cancelText="取消">
          <Button type="link" danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ]

  const tabItems = [
    {
      key: 'db',
      label: <span><AppstoreOutlined /> 产品主数据（{allProducts.length}）</span>,
      children: (
        <div>
          <Space style={{ marginBottom: 12 }} wrap>
            <Input prefix={<SearchOutlined />} placeholder="搜索产品名称" allowClear style={{ width: 200 }} value={search} onChange={e => setSearch(e.target.value)} />
            <Select placeholder="产品大类" allowClear style={{ width: 150 }} value={categoryFilter} onChange={setCategoryFilter} options={categories} loading={loading} />
            <Tooltip title="从数据库重新加载"><Button icon={<ReloadOutlined />} onClick={loadDbProducts} loading={loading}>刷新</Button></Tooltip>
            <Text type="secondary">共 {filteredProducts.length} 条</Text>
          </Space>
          <Table columns={dbColumns} dataSource={filteredProducts} rowKey="label" size="small" loading={loading}
            pagination={{ pageSize: 10, showTotal: t => `共 ${t} 条` }} scroll={{ x: 500 }} />
        </div>
      ),
    },
    {
      key: 'virtual',
      label: <span><PlusOutlined /> 虚拟产品（{virtualProducts.length}）</span>,
      children: (
        <div>
          <Space style={{ marginBottom: 12 }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setVirtualModalOpen(true)}>新增虚拟产品</Button>
            <Text type="secondary">用于尚未有正式编码的临时产品</Text>
          </Space>
          <Table columns={virtualColumns} dataSource={virtualProducts} rowKey="id" size="small"
            pagination={{ pageSize: 10 }} scroll={{ x: 1000 }} />
        </div>
      ),
    },
    {
      key: 'mapping',
      label: <span><LinkOutlined /> 产品映射（{mappings.length}）</span>,
      children: (
        <div>
          <Space style={{ marginBottom: 12 }}>
            <Text type="secondary">虚拟产品与正式产品的关联映射，用于后续替换</Text>
          </Space>
          <Table columns={mappingColumns} dataSource={mappings} rowKey="id" size="small"
            pagination={{ pageSize: 10 }} scroll={{ x: 600 }} />
        </div>
      ),
    },
  ]

  return (
    <Card title={<span><AppstoreOutlined style={{ marginRight: 8 }} />产品主数据管理</span>}>
      {contextHolder}
      <Tabs items={tabItems} />

      {/* 新增虚拟产品弹窗 */}
      <Modal title="新增虚拟产品" open={virtualModalOpen} onCancel={() => { setVirtualModalOpen(false); virtualForm.resetFields() }} onOk={handleAddVirtual} okText="确认" cancelText="取消">
        <Form form={virtualForm} layout="vertical">
          <Form.Item name="code" label="虚拟产品编码" rules={[{ required: true, message: '请输入编码' }]}>
            <Input placeholder="如 VP-001" />
          </Form.Item>
          <Form.Item name="name" label="产品名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="产品名称" />
          </Form.Item>
          <Form.Item name="category" label="产品大类">
            <Select placeholder="选择大类（可选）" allowClear options={categories} />
          </Form.Item>
          <Form.Item name="spec" label="规格描述">
            <Input.TextArea rows={2} placeholder="产品规格、用途等描述" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 创建映射弹窗 */}
      <Modal title="创建产品映射" open={mappingModalOpen} onCancel={() => { setMappingModalOpen(false); mappingForm.resetFields() }} onOk={handleCreateMapping} okText="确认" cancelText="取消">
        <div style={{ marginBottom: 12 }}>
          <Text>虚拟产品：</Text>
          <Tag color="orange">{virtualProducts.find(p => p.id === mappingVirtual)?.name || '-'}</Tag>
        </div>
        <Form form={mappingForm} layout="vertical">
          <Form.Item name="formalProduct" label="关联正式产品" rules={[{ required: true, message: '请选择正式产品' }]}>
            <Select
              placeholder="搜索并选择正式产品"
              showSearch
              allowClear
              options={allProducts}
              filterOption={(input, option) => option.label.toLowerCase().includes(input.toLowerCase())}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
