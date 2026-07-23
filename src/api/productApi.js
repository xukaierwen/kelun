const API_BASE = 'http://localhost:3000'

// 导入本地产品数据作为 fallback
import { PRODUCTS } from '../data/masterData.js'

// 获取所有产品大类
export async function fetchProductCategories() {
  try {
    const res = await fetch(`${API_BASE}/api/product-categories`)
    if (!res.ok) throw new Error('获取产品大类失败')
    return res.json()
  } catch (err) {
    // Fallback: 从本地 PRODUCTS 数据中提取分类
    const categories = [...new Set(PRODUCTS.map(p => p.category))]
    return categories.map(cat => ({ id: cat, name: cat }))
  }
}

// 获取产品列表，可按大类过滤
export async function fetchProducts(type = null) {
  try {
    const url = type
      ? `${API_BASE}/api/products?type=${encodeURIComponent(type)}`
      : `${API_BASE}/api/products`
    const res = await fetch(url)
    if (!res.ok) throw new Error('获取产品列表失败')
    return res.json()
  } catch (err) {
    // Fallback: 使用本地 PRODUCTS 数据
    if (type) {
      return PRODUCTS.filter(p => p.category === type)
    }
    return PRODUCTS
  }
}

