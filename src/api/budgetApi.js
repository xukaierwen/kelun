// 预算系统本地存储 API
// 使用 localStorage 模拟数据持久化，后续可替换为真实 API 调用

const PREFIX = 'budget_sys_'

function getKey(key) {
  return PREFIX + key
}

// 通用：获取列表
export function loadList(key) {
  try {
    const raw = localStorage.getItem(getKey(key))
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

// 通用：保存列表
export function saveList(key, data) {
  localStorage.setItem(getKey(key), JSON.stringify(data))
}

// 通用：添加一条记录
export function addItem(key, item) {
  const list = loadList(key)
  const newItem = { ...item, id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}` }
  list.unshift(newItem)
  saveList(key, list)
  return newItem
}

// 通用：更新一条记录
export function updateItem(key, id, updates) {
  const list = loadList(key)
  const idx = list.findIndex(item => item.id === id)
  if (idx === -1) return null
  list[idx] = { ...list[idx], ...updates }
  saveList(key, list)
  return list[idx]
}

// 通用：删除一条记录
export function deleteItem(key, id) {
  const list = loadList(key).filter(item => item.id !== id)
  saveList(key, list)
}

// 通用：批量导入（覆盖或追加）
export function batchImport(key, items, mode = 'append') {
  const existing = mode === 'overwrite' ? [] : loadList(key)
  const newItems = items.map(item => ({
    ...item,
    id: item.id || `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  }))
  const merged = [...newItems, ...existing]
  saveList(key, merged)
  return merged
}

// 存储键名常量
export const STORAGE_KEYS = {
  VIRTUAL_PRODUCTS: 'virtual_products',
  PRODUCT_MAPPINGS: 'product_mappings',
  BUSINESS_MODES: 'business_modes',
  PRODUCT_OWNERS: 'product_owners',
  SALES_BUDGETS: 'sales_budgets',
  OPERATION_BUDGETS: 'operation_budgets',
  BUDGET_VERSIONS: 'budget_versions',
  SALES_BUDGETS_V2: 'sales_budgets_v2',    // 新版多维预算
  BUDGET_LOCKS: 'budget_locks',            // 实体锁定状态
}

// ========== 销售预算 V2 相关函数 ==========

// 按条件查询预算
export function queryBudgets(filters) {
  const all = loadList(STORAGE_KEYS.SALES_BUDGETS_V2)
  return all.filter(item => {
    if (filters.year && item.year !== filters.year) return false
    if (filters.entity && item.entity !== filters.entity) return false
    if (filters.managementType && item.dimensions.managementType !== filters.managementType) return false
    if (filters.managementTeam && item.dimensions.managementTeam !== filters.managementTeam) return false
    if (filters.businessMode && item.dimensions.businessMode !== filters.businessMode) return false
    if (filters.salesMode && item.dimensions.salesMode !== filters.salesMode) return false
    if (filters.product && item.dimensions.product !== filters.product) return false
    if (filters.salesperson && item.dimensions.salesperson !== filters.salesperson) return false
    return true
  })
}

// 保存预算行
export function saveBudgetRow(row) {
  const all = loadList(STORAGE_KEYS.SALES_BUDGETS_V2)
  const idx = all.findIndex(item => item.id === row.id)
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...row, updatedAt: new Date().toLocaleString() }
  } else {
    row.id = `budget_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    row.createdAt = new Date().toLocaleString()
    row.updatedAt = row.createdAt
    all.unshift(row)
  }
  saveList(STORAGE_KEYS.SALES_BUDGETS_V2, all)
  return row
}

// 删除预算行
export function deleteBudgetRow(id) {
  const all = loadList(STORAGE_KEYS.SALES_BUDGETS_V2)
  const filtered = all.filter(item => item.id !== id)
  saveList(STORAGE_KEYS.SALES_BUDGETS_V2, filtered)
}

// 锁定实体
export function lockEntity(entity, year, lockedBy = '系统') {
  const key = `${entity}_${year}`
  const locks = loadList(STORAGE_KEYS.BUDGET_LOCKS)
  const existLock = locks.find(l => l.key === key)
  if (existLock) return existLock
  
  const lock = {
    key,
    entity,
    year,
    locked: true,
    lockedAt: new Date().toLocaleString(),
    lockedBy,
  }
  locks.unshift(lock)
  saveList(STORAGE_KEYS.BUDGET_LOCKS, locks)
  
  // 更新该实体年份的所有预算记录
  const all = loadList(STORAGE_KEYS.SALES_BUDGETS_V2)
  all.forEach(item => {
    if (item.entity === entity && item.year === year) {
      item.locked = true
      item.lockedAt = lock.lockedAt
      item.lockedBy = lockedBy
    }
  })
  saveList(STORAGE_KEYS.SALES_BUDGETS_V2, all)
  return lock
}

// 解锁实体
export function unlockEntity(entity, year) {
  const key = `${entity}_${year}`
  const locks = loadList(STORAGE_KEYS.BUDGET_LOCKS)
  saveList(STORAGE_KEYS.BUDGET_LOCKS, locks.filter(l => l.key !== key))
  
  // 更新记录状态
  const all = loadList(STORAGE_KEYS.SALES_BUDGETS_V2)
  all.forEach(item => {
    if (item.entity === entity && item.year === year) {
      item.locked = false
      item.lockedAt = null
      item.lockedBy = null
    }
  })
  saveList(STORAGE_KEYS.SALES_BUDGETS_V2, all)
}

// 检查实体是否锁定
export function isEntityLocked(entity, year) {
  const locks = loadList(STORAGE_KEYS.BUDGET_LOCKS)
  return locks.some(l => l.key === `${entity}_${year}`)
}

// 获取实体的锁定信息
export function getEntityLock(entity, year) {
  const locks = loadList(STORAGE_KEYS.BUDGET_LOCKS)
  return locks.find(l => l.key === `${entity}_${year}`) || null
}

// 批量导入预算
export function importBudgets(items, year, entity, mode = 'append') {
  const existing = mode === 'overwrite'
    ? []
    : queryBudgets({ year, entity })
  
  const newItems = items.map(item => ({
    ...item,
    year,
    entity,
    id: `budget_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toLocaleString(),
    updatedAt: new Date().toLocaleString(),
    locked: false,
  }))
  
  const all = loadList(STORAGE_KEYS.SALES_BUDGETS_V2)
  if (mode === 'overwrite') {
    // 删除该实体年份的旧数据
    const filtered = all.filter(a => !(a.entity === entity && a.year === year))
    saveList(STORAGE_KEYS.SALES_BUDGETS_V2, [...newItems, ...filtered])
  } else {
    saveList(STORAGE_KEYS.SALES_BUDGETS_V2, [...newItems, ...all])
  }
  
  return newItems
}

// 导出预算为数组
export function exportBudgets(filters) {
  return queryBudgets(filters)
}

// 获取实体的版本历史
export function getBudgetVersions(entity) {
  const all = loadList(STORAGE_KEYS.SALES_BUDGETS_V2)
  const versions = {}
  
  all.forEach(item => {
    if (item.entity === entity) {
      const year = item.year
      if (!versions[year]) {
        versions[year] = {
          year,
          entity,
          count: 0,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          locked: item.locked,
        }
      }
      versions[year].count++
      if (item.updatedAt > versions[year].updatedAt) {
        versions[year].updatedAt = item.updatedAt
      }
    }
  })
  
  return Object.values(versions).sort((a, b) => b.year - a.year)
}
