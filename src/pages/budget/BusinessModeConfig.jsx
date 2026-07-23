import { useState, useEffect, useCallback } from 'react'
import {
  Card, Table, Button, Space, Typography, Upload, message, Popconfirm,
  Modal, Form, Input, Select, Tag, Tooltip, Divider,
} from 'antd'
import {
  UploadOutlined, DownloadOutlined, PlusOutlined, DeleteOutlined,
  EditOutlined, SettingOutlined, FileExcelOutlined,
} from '@ant-design/icons'
import { loadList, addItem, deleteItem, updateItem, batchImport, STORAGE_KEYS } from '../../api/budgetApi'
import { MANAGEMENT_TYPES, MANAGEMENT_TEAMS, BUSINESS_MODES, SALES_MODES } from '../../data/masterData'

const { Text } = Typography

// 默认示例数据（用于导出模板参考）
const SAMPLE_DATA = [
  { managementType: '直营管理', managementTeam: '华东团队', businessMode: '标准销售', salesMode: '直销' },
  { managementType: '加盟管理', managementTeam: '华南团队', businessMode: '代理分销', salesMode: '经销' },
]

export default function BusinessModeConfig() {
  const [messageApi, contextHolder] = message.useMessage()
  const [data, setData] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form] = Form.useForm()

  const loadData = useCallback(() => {
    setData(loadList(STORAGE_KEYS.BUSINESS_MODES))
  }, [])

  useEffect(() => { loadData() }, [])

  // 新增或编辑
  const handleSave = () => {
    form.validateFields().then(values => {
      if (editingId) {
        const updated = updateItem(STORAGE_KEYS.BUSINESS_MODES, editingId, values)
        setData(prev => prev.map(d => d.id === editingId ? updated : d))
        messageApi.success('已更新')
      } else {
        const item = addItem(STORAGE_KEYS.BUSINESS_MODES, values)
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
    deleteItem(STORAGE_KEYS.BUSINESS_MODES, id)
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
          '总部管理类型': 'managementType', 'managementType': 'managementType',
          '总部管理团队': 'managementTeam', 'managementTeam': 'managementTeam',
          '业务模式': 'businessMode', 'businessMode': 'businessMode',
          '销售模式': 'salesMode', 'salesMode': 'salesMode',
        }

        const items = []
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map(c => c.trim())
          const obj = {}
          headers.forEach((h, idx) => {
            const field = fieldMap[h]
            if (field) obj[field] = cols[idx] || ''
          })
          if (obj.managementType || obj.businessMode) items.push(obj)
        }

        if (items.length === 0) { messageApi.warning('未解析到有效数据'); return }

        const result = batchImport(STORAGE_KEYS.BUSINESS_MODES, items, 'append')
        setData(result)
        messageApi.success(`成功导入 ${items.length} 条数据`)
      } catch (err) {
        messageApi.error('导入失败：' + err.message)
      }
    }
    reader.readAsText(file, 'utf-8')
    return false // 阻止默认上传
  }

  // CSV 导出
  const handleExport = () => {
    if (data.length === 0) { messageApi.warning('暂无数据可导出'); return }
    const header = '总部管理类型,总部管理团队,业务模式,销售模式'
    const rows = data.map(d => `${d.managementType || ''},${d.managementTeam || ''},${d.businessMode || ''},${d.salesMode || ''}`)
    const csv = '\uFEFF' + [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '业务模式配置表.csv'
    link.click()
    messageApi.success('导出成功')
  }

  // 下载导入模板
  const handleDownloadTemplate = () => {
    const header = '总部管理类型,总部管理团队,业务模式,销售模式'
    const rows = SAMPLE_DATA.map(d => `${d.managementType},${d.managementTeam},${d.businessMode},${d.salesMode}`)
    const csv = '\uFEFF' + [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '业务模式配置表_模板.csv'
    link.click()
  }

  const columns = [
    { title: '总部管理类型', dataIndex: 'managementType', key: 'managementType', width: 150, render: v => <Tag color="blue">{v}</Tag> },
    { title: '总部管理团队', dataIndex: 'managementTeam', key: 'managementTeam', width: 150 },
    { title: '业务模式', dataIndex: 'businessMode', key: 'businessMode', width: 150, render: v => <Tag color="green">{v}</Tag> },
    { title: '销售模式', dataIndex: 'salesMode', key: 'salesMode', width: 120 },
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
      title={<span><SettingOutlined style={{ marginRight: 8 }} />业务模式配置表</span>}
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

      <Table columns={columns} dataSource={data} rowKey="id" size="small" scroll={{ x: 700 }}
        pagination={{ pageSize: 10, showTotal: t => `共 ${t} 条` }} />

      <Modal title={editingId ? '编辑业务模式' : '新增业务模式'} open={modalOpen} onCancel={() => { setModalOpen(false); setEditingId(null); form.resetFields() }} onOk={handleSave} okText="保存" cancelText="取消">
        <Form form={form} layout="vertical">
          <Form.Item name="managementType" label="总部管理类型" rules={[{ required: true, message: '请选择' }]}>
            <Select placeholder="选择管理类型" options={MANAGEMENT_TYPES} showSearch allowClear />
          </Form.Item>
          <Form.Item name="managementTeam" label="总部管理团队" rules={[{ required: true, message: '请选择' }]}>
            <Select placeholder="选择管理团队" options={MANAGEMENT_TEAMS} showSearch allowClear />
          </Form.Item>
          <Form.Item name="businessMode" label="业务模式" rules={[{ required: true, message: '请选择' }]}>
            <Select placeholder="选择业务模式" options={BUSINESS_MODES} showSearch allowClear />
          </Form.Item>
          <Form.Item name="salesMode" label="销售模式" rules={[{ required: true, message: '请选择' }]}>
            <Select placeholder="选择销售模式" options={SALES_MODES} showSearch allowClear />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
