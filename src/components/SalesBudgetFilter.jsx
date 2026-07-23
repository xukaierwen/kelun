import { Select, Space, Button, Input, message } from 'antd'
import { SearchOutlined, ClearOutlined, UploadOutlined, DownloadOutlined } from '@ant-design/icons'
import {
  BUDGET_ENTITIES,
  BUDGET_YEARS,
  MANAGEMENT_TYPES,
  MANAGEMENT_TEAMS,
  BUSINESS_MODES,
  SALES_MODES,
  MOCK_SALESPERSONS,
} from '../data/masterData'
import { fetchProducts } from '../api/productApi'
import { useState, useEffect } from 'react'

export default function SalesBudgetFilter({
  year, setYear,
  entity, setEntity,
  filters, setFilters,
  onQuery,
  onImport,
  onExport,
}) {
  const [productOptions, setProductOptions] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)

  useEffect(() => {
    setLoadingProducts(true)
    fetchProducts()
      .then(prods => {
        // 转换产品数据格式为 Select 选项格式
        const options = prods.map(p => ({
          label: p.label || p.name || p.code || p.id,
          value: p.value || p.id || p.code,
        }))
        setProductOptions(options)
      })
      .catch(() => {
        // 即使出错也不显示错误提示，因为已经有 fallback 了
        setProductOptions([])
      })
      .finally(() => setLoadingProducts(false))
  }, [])

  // 获取管理团队（按管理类型过滤）
  const filteredTeams = filters.managementType
    ? MANAGEMENT_TEAMS
    : MANAGEMENT_TEAMS

  return (
    <div style={{ marginBottom: 16 }}>
      <Space wrap size="large" style={{ marginBottom: 12 }}>
        {/* 实体 */}
        <div>
          <label style={{ marginRight: 8 }}>实体：</label>
          <Select
            style={{ width: 160 }}
            placeholder="选择实体"
            value={entity}
            onChange={v => {
              setEntity(v)
              setFilters({})
            }}
            options={BUDGET_ENTITIES.map(e => ({ label: e, value: e }))}
            allowClear
          />
        </div>

        {/* 年份 */}
        <div>
          <label style={{ marginRight: 8 }}>年份：</label>
          <Select
            style={{ width: 100 }}
            value={year}
            onChange={setYear}
            options={BUDGET_YEARS}
          />
        </div>

        {/* 管理类型 */}
        <div>
          <label style={{ marginRight: 8 }}>管理类型：</label>
          <Select
            style={{ width: 120 }}
            placeholder="选择"
            value={filters.managementType || undefined}
            onChange={v => setFilters({ ...filters, managementType: v })}
            options={MANAGEMENT_TYPES}
            allowClear
          />
        </div>

        {/* 管理团队 */}
        <div>
          <label style={{ marginRight: 8 }}>管理团队：</label>
          <Select
            style={{ width: 120 }}
            placeholder="选择"
            value={filters.managementTeam || undefined}
            onChange={v => setFilters({ ...filters, managementTeam: v })}
            options={filteredTeams}
            allowClear
          />
        </div>
      </Space>

      <Space wrap size="large" style={{ marginBottom: 12 }}>
        {/* 业务模式 */}
        <div>
          <label style={{ marginRight: 8 }}>业务模式：</label>
          <Select
            style={{ width: 120 }}
            placeholder="选择"
            value={filters.businessMode || undefined}
            onChange={v => setFilters({ ...filters, businessMode: v })}
            options={BUSINESS_MODES}
            allowClear
          />
        </div>

        {/* 销售模式 */}
        <div>
          <label style={{ marginRight: 8 }}>销售模式：</label>
          <Select
            style={{ width: 120 }}
            placeholder="选择"
            value={filters.salesMode || undefined}
            onChange={v => setFilters({ ...filters, salesMode: v })}
            options={SALES_MODES}
            allowClear
          />
        </div>

        {/* 产品 */}
        <div>
          <label style={{ marginRight: 8 }}>产品：</label>
          <Select
            style={{ width: 200 }}
            placeholder="搜索产品"
            value={filters.product || undefined}
            onChange={v => setFilters({ ...filters, product: v })}
            options={productOptions}
            loading={loadingProducts}
            allowClear
            showSearch
            filterOption={(input, option) =>
              option.label.toLowerCase().includes(input.toLowerCase())
            }
          />
        </div>

        {/* 业务员 */}
        <div>
          <label style={{ marginRight: 8 }}>业务员：</label>
          <Select
            style={{ width: 120 }}
            placeholder="选择"
            value={filters.salesperson || undefined}
            onChange={v => setFilters({ ...filters, salesperson: v })}
            options={MOCK_SALESPERSONS.map(s => ({ label: s.name, value: s.name }))}
            allowClear
            showSearch
          />
        </div>
      </Space>

      <Space>
        <Button type="primary" icon={<SearchOutlined />} onClick={onQuery}>
          查询
        </Button>
        <Button icon={<ClearOutlined />} onClick={() => {
          setFilters({})
          setEntity(null)
        }}>
          重置
        </Button>
        <Button icon={<UploadOutlined />} onClick={onImport}>
          导入
        </Button>
        <Button icon={<DownloadOutlined />} onClick={onExport}>
          导出
        </Button>
      </Space>
    </div>
  )
}
