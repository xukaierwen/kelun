import { useState, useCallback, useMemo } from 'react'
import {
  queryBudgets,
  saveBudgetRow,
  deleteBudgetRow,
  lockEntity,
  unlockEntity,
  isEntityLocked,
  getEntityLock,
  importBudgets,
  getBudgetVersions,
  loadList,
  STORAGE_KEYS,
} from '../api/budgetApi'

export function useSalesBudget() {
  const [year, setYear] = useState(2025)
  const [entity, setEntity] = useState(null)
  const [filters, setFilters] = useState({})
  const [budgetData, setBudgetData] = useState([])
  const [lockedEntities, setLockedEntities] = useState({})
  const [versionHistory, setVersionHistory] = useState([])

  // 查询预算
  const queryData = useCallback(() => {
    const allFilters = { ...filters, year, entity }
    const result = queryBudgets(allFilters)
    setBudgetData(result)
  }, [filters, year, entity])

  // 重新加载锁定状态
  const reloadLocks = useCallback(() => {
    const locks = loadList(STORAGE_KEYS.BUDGET_LOCKS)
    const lockMap = {}
    locks.forEach(lock => {
      lockMap[lock.key] = lock
    })
    setLockedEntities(lockMap)
  }, [])

  // 加载版本历史
  const loadVersions = useCallback((selectedEntity) => {
    if (selectedEntity) {
      const versions = getBudgetVersions(selectedEntity)
      setVersionHistory(versions)
    }
  }, [])

  // 保存行
  const saveRow = useCallback((row) => {
    const isLocked = isEntityLocked(row.entity, row.year)
    if (isLocked) {
      throw new Error('该实体已锁定，不可修改')
    }
    const saved = saveBudgetRow(row)
    queryData()
    return saved
  }, [queryData])

  // 删除行
  const deleteRow = useCallback((id) => {
    const row = budgetData.find(r => r.id === id)
    if (row && isEntityLocked(row.entity, row.year)) {
      throw new Error('该实体已锁定，不可删除')
    }
    deleteBudgetRow(id)
    queryData()
  }, [budgetData, queryData])

  // 锁定实体
  const lock = useCallback((selectedEntity, selectedYear) => {
    lockEntity(selectedEntity, selectedYear, '用户')
    reloadLocks()
    queryData()
  }, [reloadLocks, queryData])

  // 解锁实体
  const unlock = useCallback((selectedEntity, selectedYear) => {
    unlockEntity(selectedEntity, selectedYear)
    reloadLocks()
    queryData()
  }, [reloadLocks, queryData])

  // 批量导入
  const importData = useCallback((items, importYear, importEntity, mode = 'append') => {
    if (isEntityLocked(importEntity, importYear)) {
      throw new Error('该实体已锁定，不可导入')
    }
    const imported = importBudgets(items, importYear, importEntity, mode)
    queryData()
    return imported
  }, [queryData])

  // 统计信息
  const stats = useMemo(() => {
    const recordCount = budgetData.length
    const lockedCount = budgetData.filter(d => d.locked).length
    const unlockedCount = recordCount - lockedCount
    const totalAmount = budgetData.reduce((sum, row) => {
      const months = Object.keys(row.metrics)
        .filter(k => k.startsWith('month_'))
        .reduce((s, k) => s + (parseFloat(row.metrics[k]) || 0), 0)
      return sum + months
    }, 0)

    return {
      recordCount,
      lockedCount,
      unlockedCount,
      totalAmount,
    }
  }, [budgetData])

  return {
    year,
    setYear,
    entity,
    setEntity,
    filters,
    setFilters,
    budgetData,
    setBudgetData,
    queryData,
    saveRow,
    deleteRow,
    lock,
    unlock,
    isEntityLocked,
    getEntityLock,
    importData,
    reloadLocks,
    lockedEntities,
    versionHistory,
    loadVersions,
    stats,
  }
}
