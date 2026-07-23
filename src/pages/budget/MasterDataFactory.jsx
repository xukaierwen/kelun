import { useState, useEffect, useCallback } from 'react'
import { message } from 'antd'
import MasterDataTable from '../../components/MasterDataTable'
import { MASTER_DATA_DEFS } from '../../data/masterDataDefs'

// 动态主数据页面生成器
export function createMasterDataPage(pageKey) {
  return function DynamicMasterDataPage() {
    const def = MASTER_DATA_DEFS[pageKey]
    const [dataSource, setDataSource] = useState([])
    const [loading, setLoading] = useState(false)

    if (!def) {
      return <div>页面配置错误: {pageKey}</div>
    }

    // 从 localStorage 加载数据
    const loadData = useCallback(() => {
      setLoading(true)
      try {
        const key = `master_data_${pageKey}`
        const stored = localStorage.getItem(key)
        if (stored) {
          setDataSource(JSON.parse(stored))
        }
      } catch (err) {
        message.error('加载数据失败')
      } finally {
        setLoading(false)
      }
    }, [])

    // 保存数据到 localStorage
    const saveData = useCallback((data) => {
      try {
        const key = `master_data_${pageKey}`
        localStorage.setItem(key, JSON.stringify(data))
      } catch (err) {
        message.error('保存数据失败')
      }
    }, [])

    // 添加
    const handleAdd = (record) => {
      const newData = [record, ...dataSource]
      setDataSource(newData)
      saveData(newData)
    }

    // 编辑
    const handleEdit = (record) => {
      const newData = dataSource.map(item =>
        item.id === record.id ? record : item
      )
      setDataSource(newData)
      saveData(newData)
    }

    // 删除
    const handleDelete = (id) => {
      const newData = dataSource.filter(item => item.id !== id)
      setDataSource(newData)
      saveData(newData)
    }

    // 刷新
    const handleRefresh = () => {
      loadData()
    }

    useEffect(() => {
      loadData()
    }, [])

    return (
      <MasterDataTable
        tableName={def.name}
        columns={def.columns}
        dataSource={dataSource}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRefresh={handleRefresh}
        loading={loading}
        allowSearch={true}
        allowImportExport={true}
      />
    )
  }
}

// 生成所有主数据页面
const masterDataPages = {}
Object.keys(MASTER_DATA_DEFS).forEach(key => {
  masterDataPages[key] = createMasterDataPage(key)
})

export default masterDataPages
