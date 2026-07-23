import { useState, useEffect, useCallback } from 'react'
import { Card, Button, Space, Divider, message, Modal, Upload, Tooltip, Badge, Drawer, List, Tag, Row, Col } from 'antd'
import {
  SaveOutlined,
  LockOutlined,
  UnlockOutlined,
  UploadOutlined,
  HistoryOutlined,
} from '@ant-design/icons'
import { useSalesBudget } from '../../hooks/useSalesBudget'
import SalesBudgetFilter from '../../components/SalesBudgetFilter'
import SalesBudgetTable from '../../components/SalesBudgetTable'
import SalesBudgetStats from '../../components/SalesBudgetStats'
import { BUDGET_ENTITIES } from '../../data/masterData'

const MONTH_KEYS = Array.from({ length: 12 }, (_, i) => `month_${String(i + 1).padStart(2, '0')}`)

export default function SalesBudgetV2() {
  const [messageApi, contextHolder] = message.useMessage()
  const budgetHook = useSalesBudget()
  const [versionDrawerOpen, setVersionDrawerOpen] = useState(false)
  const [templateDrawerOpen, setTemplateDrawerOpen] = useState(false)
  const [templateYear, setTemplateYear] = useState(null)

  useEffect(() => {
    budgetHook.reloadLocks()
    if (budgetHook.entity) {
      budgetHook.loadVersions(budgetHook.entity)
    }
  }, [budgetHook.entity])

  // 初始查询
  useEffect(() => {
    budgetHook.queryData()
  }, [budgetHook.year, budgetHook.entity, budgetHook.filters])

  const isEntityLocked = budgetHook.isEntityLocked(budgetHook.entity, budgetHook.year)
  const lockInfo = budgetHook.getEntityLock(budgetHook.entity, budgetHook.year)

  // 保存行
  const handleSaveRow = (row) => {
    try {
      row.year = budgetHook.year
      row.entity = budgetHook.entity
      if (!row.metrics) {
        row.metrics = {}
        MONTH_KEYS.forEach(k => {
          row.metrics[k] = ''
        })
      }
      budgetHook.saveRow(row)
      messageApi.success('已保存')
    } catch (err) {
      messageApi.error(err.message)
    }
  }

  // 删除行
  const handleDeleteRow = (id) => {
    try {
      budgetHook.deleteRow(id)
      messageApi.success('已删除')
    } catch (err) {
      messageApi.error(err.message)
    }
  }

  // 新增行
  const handleAddRow = () => {
    const newRow = {
      year: budgetHook.year,
      entity: budgetHook.entity,
      dimensions: {
        managementType: null,
        managementTeam: null,
        businessMode: null,
        salesMode: null,
        product: null,
        salesperson: null,
      },
      metrics: {},
      locked: false,
      createdAt: new Date().toLocaleString(),
      updatedAt: new Date().toLocaleString(),
    }
    MONTH_KEYS.forEach(k => {
      newRow.metrics[k] = ''
    })
    handleSaveRow(newRow)
  }

  // 锁定实体
  const handleLockEntity = () => {
    Modal.confirm({
      title: '锁定实体',
      content: `确认要锁定"${budgetHook.entity}"的${budgetHook.year}年预算吗？锁定后该实体的所有数据将不可修改。`,
      okText: '确认锁定',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        try {
          budgetHook.lock(budgetHook.entity, budgetHook.year)
          messageApi.success('实体已锁定')
        } catch (err) {
          messageApi.error(err.message)
        }
      },
    })
  }

  // 解锁实体
  const handleUnlockEntity = () => {
    Modal.confirm({
      title: '解锁实体',
      content: `确认要解锁"${budgetHook.entity}"的${budgetHook.year}年预算吗？`,
      okText: '确认解锁',
      cancelText: '取消',
      onOk: () => {
        try {
          budgetHook.unlock(budgetHook.entity, budgetHook.year)
          messageApi.success('实体已解锁')
        } catch (err) {
          messageApi.error(err.message)
        }
      },
    })
  }

  // 导入处理
  const handleImport = () => {
    Modal.confirm({
      title: '导入预算',
      content: '请选择导入模式',
      okText: '追加导入',
      cancelText: '覆盖导入',
      okButtonProps: { type: 'default' },
      cancelButtonProps: { danger: true },
      onOk: () => {
        showUploadModal('append')
      },
      onCancel: () => {
        showUploadModal('overwrite')
      },
    })
  }

  const showUploadModal = (mode) => {
    Modal.confirm({
      title: `${mode === 'append' ? '追加' : '覆盖'}导入预算`,
      content: (
        <div>
          <p>请上传 CSV 或 Excel 文件，格式如下：</p>
          <p style={{ fontSize: 12, color: '#999' }}>
            managementType,managementTeam,businessMode,salesMode,product,salesperson,month_01,month_02,...,month_12
          </p>
          <Upload
            accept=".csv,.xlsx,.xls"
            maxCount={1}
            beforeUpload={() => false}
          >
            <Button icon={<UploadOutlined />}>选择文件</Button>
          </Upload>
        </div>
      ),
      okText: '导入',
      cancelText: '取消',
    })
  }

  // 导出
  const handleExport = () => {
    if (budgetHook.budgetData.length === 0) {
      messageApi.warning('暂无数据可导出')
      return
    }

    const headers = [
      '管理类型', '管理团队', '业务模式', '销售模式', '产品', '业务员',
      '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月',
      '全年合计', '月均', '最大值',
    ]

    const rows = budgetHook.budgetData.map(record => {
      const months = MONTH_KEYS.map(k => record.metrics[k] || 0)
      const total = months.reduce((s, v) => s + (parseFloat(v) || 0), 0)
      const avg = months.length > 0 ? total / months.length : 0
      const max = Math.max(...months.map(v => parseFloat(v) || 0), 0)

      return [
        record.dimensions.managementType || '',
        record.dimensions.managementTeam || '',
        record.dimensions.businessMode || '',
        record.dimensions.salesMode || '',
        record.dimensions.product || '',
        record.dimensions.salesperson || '',
        ...months,
        total,
        avg.toFixed(1),
        max,
      ]
    })

    // 合计行
    const totalRow = [
      '合计', '', '', '', '', '',
      ...MONTH_KEYS.map((k, idx) =>
        budgetHook.budgetData.reduce((s, r) => s + (parseFloat(r.metrics[k]) || 0), 0)
      ),
      budgetHook.budgetData.reduce((s, r) =>
        s + MONTH_KEYS.reduce((ms, k) => ms + (parseFloat(r.metrics[k]) || 0), 0), 0
      ),
      '',
      '',
    ]

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(v => `"${v}"`).join(',')),
      totalRow.map(v => `"${v}"`).join(','),
    ].join('\n')

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `销售预算_${budgetHook.entity}_${budgetHook.year}.csv`
    link.click()
    messageApi.success('导出成功')
  }

  // 导入上年数据
  const handleImportTemplate = () => {
    setTemplateDrawerOpen(true)
  }

  // 确认导入上年数据
  const handleConfirmImportTemplate = (selectedYear) => {
    try {
      const templateData = budgetHook.budgetData.filter(d => d.year === selectedYear)
      if (templateData.length === 0) {
        messageApi.warning('该年份无数据')
        return
      }

      // 将上年数据复制到本年
      const newItems = templateData.map(item => {
        const newItem = { ...item }
        delete newItem.id
        newItem.year = budgetHook.year
        newItem.locked = false
        newItem.createdAt = new Date().toLocaleString()
        newItem.updatedAt = newItem.createdAt
        return newItem
      })

      budgetHook.importData(newItems, budgetHook.year, budgetHook.entity, 'append')
      messageApi.success(`已导入 ${newItems.length} 条上年数据`)
      setTemplateDrawerOpen(false)
    } catch (err) {
      messageApi.error(err.message)
    }
  }

  const lockedCount = budgetHook.budgetData.filter(d => d.locked).length
  const unlockedCount = budgetHook.budgetData.length - lockedCount

  return (
    <div>
      {contextHolder}

      <Card
        title={<span><HistoryOutlined style={{ marginRight: 8 }} />销售预算编制</span>}
        extra={
          <Space>
            {budgetHook.entity && (
              <>
                <Tooltip title="查看版本历史">
                  <Button
                    icon={<HistoryOutlined />}
                    onClick={() => setVersionDrawerOpen(true)}
                  >
                    版本历史 {budgetHook.versionHistory.length > 0 && `(${budgetHook.versionHistory.length})`}
                  </Button>
                </Tooltip>
                <Divider type="vertical" />
              </>
            )}
            {isEntityLocked ? (
              <Button danger icon={<UnlockOutlined />} onClick={handleUnlockEntity}>
                解锁实体
              </Button>
            ) : (
              <Button type="primary" icon={<LockOutlined />} onClick={handleLockEntity} disabled={budgetHook.budgetData.length === 0}>
                锁定实体
              </Button>
            )}
          </Space>
        }
      >
        <SalesBudgetFilter
          year={budgetHook.year}
          setYear={budgetHook.setYear}
          entity={budgetHook.entity}
          setEntity={budgetHook.setEntity}
          filters={budgetHook.filters}
          setFilters={budgetHook.setFilters}
          onQuery={budgetHook.queryData}
          onImport={handleImport}
          onExport={handleExport}
        />
      </Card>

      {budgetHook.entity && budgetHook.year && (
        <>
          <SalesBudgetStats
            stats={budgetHook.stats}
            lockedCount={lockedCount}
            unlockedCount={unlockedCount}
            entityLockInfo={lockInfo}
          />

          <Card size="small">
            <SalesBudgetTable
              data={budgetHook.budgetData}
              locked={isEntityLocked}
              onSave={handleSaveRow}
              onDelete={handleDeleteRow}
              onAddRow={handleAddRow}
              onImportTemplate={handleImportTemplate}
            />
          </Card>

          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <Space>
              {!isEntityLocked && (
                <Button type="primary" icon={<SaveOutlined />} onClick={() => messageApi.info('所有更改已自动保存')}>
                  保存
                </Button>
              )}
            </Space>
          </div>
        </>
      )}

      {!budgetHook.entity && (
        <Card>
          <div style={{ textAlign: 'center', color: '#999' }}>
            <p>请在上方筛选条件中选择实体和年份开始编制预算</p>
          </div>
        </Card>
      )}

      {/* 版本历史 Drawer */}
      <Drawer
        title={`版本历史 - ${budgetHook.entity}`}
        onClose={() => setVersionDrawerOpen(false)}
        open={versionDrawerOpen}
        width={500}
      >
        <List
          dataSource={budgetHook.versionHistory}
          renderItem={version => (
            <List.Item>
              <List.Item.Meta
                avatar={version.locked ? <Badge status="error" /> : <Badge status="success" />}
                title={`${version.year}年 (${version.count}条记录)`}
                description={
                  <div>
                    <div>最后更新：{version.updatedAt}</div>
                    {version.locked && <Tag color="red">已锁定</Tag>}
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Drawer>

      {/* 导入上年数据 Drawer */}
      <Drawer
        title="导入上年数据"
        onClose={() => setTemplateDrawerOpen(false)}
        open={templateDrawerOpen}
        width={400}
      >
        <p>选择要导入的年份（仅显示当前实体已有数据的年份）：</p>
        <List
          dataSource={budgetHook.versionHistory.filter(v => v.year !== budgetHook.year)}
          renderItem={version => (
            <List.Item
              extra={
                <Button
                  size="small"
                  onClick={() => handleConfirmImportTemplate(version.year)}
                >
                  导入
                </Button>
              }
            >
              <List.Item.Meta
                title={`${version.year}年`}
                description={`${version.count}条记录，最后更新：${version.updatedAt}`}
              />
            </List.Item>
          )}
        />
      </Drawer>
    </div>
  )
}
