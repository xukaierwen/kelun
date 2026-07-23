// 读取 SQLite 数据库的 product 表，导出为前端可用的 JSON
import initSqlJs from 'sql.js'
import { readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const DB_PATH = 'C:\\Users\\许凯文\\AppData\\Roaming\\DBeaverData\\workspace6\\.metadata\\sample-database-sqlite-1\\Chinook.db'
const OUTPUT_PATH = join(__dirname, '..', 'src', 'data', 'productOptions.json')

async function main() {
  const SQL = await initSqlJs()
  const buffer = readFileSync(DB_PATH)
  const db = new SQL.Database(buffer)

  // 查询所有 product 数据
  const result = db.exec('SELECT product_name, product_type FROM product')

  if (result.length === 0) {
    console.log('product 表为空')
    return
  }

  const rows = result[0].values
  const columns = result[0].columns

  // 提取去重的产品大类
  const typeSet = new Set()
  const products = []

  for (const row of rows) {
    const name = row[0] // product_name
    const type = row[1] // product_type
    if (type) typeSet.add(type)
    if (name) products.push({ name, type })
  }

  const productCategories = [...typeSet].sort().map(t => ({ label: t, value: t }))
  const productList = products.map(p => ({ label: p.name, value: p.name, type: p.type }))

  const output = { productCategories, productList }

  writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf-8')
  console.log(`导出成功: ${productCategories.length} 个产品大类, ${productList.length} 个产品`)
  console.log('产品大类:', productCategories.map(c => c.label).join(', '))

  db.close()
}

main().catch(err => {
  console.error('读取数据库失败:', err.message)
  process.exit(1)
})
