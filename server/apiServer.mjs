// 本地 SQLite API 服务
// 使用 sql.js（纯JS，无需编译）读取 SQLite 数据库，提供 HTTP 接口供前端调用
// 每次请求时重新读取数据库文件，确保获取最新数据
import { createServer } from 'http'
import { readFileSync } from 'fs'
import initSqlJs from 'sql.js'

const DB_PATH = 'C:\\Users\\许凯文\\AppData\\Roaming\\DBeaverData\\workspace6\\.metadata\\sample-database-sqlite-1\\Chinook.db'
const PORT = 3001

let SQL = null

async function initSql() {
  SQL = await initSqlJs()
  console.log('[API] sql.js 初始化完成')
}

// 每次查询都重新读取数据库文件，确保数据最新
function query(sql, params) {
  const buffer = readFileSync(DB_PATH)
  const db = new SQL.Database(buffer)
  const result = db.exec(sql, params)
  db.close()
  if (result.length === 0) return []
  const { columns, values } = result[0]
  return values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  )
}

function sendJson(res, data) {
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  })
  res.end(JSON.stringify(data))
}

function sendError(res, code, message) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  })
  res.end(JSON.stringify({ error: message }))
}

const server = createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*' })
    res.end()
    return
  }

  const url = new URL(req.url, `http://localhost:${PORT}`)
  const path = url.pathname

  try {
    // GET /api/product-categories  → 所有产品大类
    if (path === '/api/product-categories') {
      const rows = query('SELECT DISTINCT product_type FROM product WHERE product_type IS NOT NULL ORDER BY product_type')
      const data = rows.map(r => ({ label: r.product_type, value: r.product_type }))
      return sendJson(res, data)
    }

    // GET /api/products?type=xxx   → 按大类查产品，不传则返回全部
    if (path === '/api/products') {
      const type = url.searchParams.get('type')
      let rows
      if (type) {
        rows = query('SELECT product_name, product_type FROM product WHERE product_type = $type ORDER BY product_name', { $type: type })
      } else {
        rows = query('SELECT product_name, product_type FROM product ORDER BY product_type, product_name')
      }
      const data = rows.map(r => ({ label: r.product_name, value: r.product_name, type: r.product_type }))
      return sendJson(res, data)
    }

    sendError(res, 404, 'Not found')
  } catch (err) {
    console.error('[API] Error:', err.message)
    sendError(res, 500, err.message)
  }
})

initSql().then(() => {
  server.listen(PORT, () => {
    console.log(`[API] 服务已启动: http://localhost:${PORT}`)
    console.log(`[API] 数据库路径: ${DB_PATH}`)
    console.log(`[API] 每次请求实时读取数据库，确保数据最新`)
    console.log(`[API] 接口列表:`)
    console.log(`  GET http://localhost:${PORT}/api/product-categories`)
    console.log(`  GET http://localhost:${PORT}/api/products?type=<大类>`)
  })
}).catch(err => {
  console.error('[API] 启动失败:', err.message)
  process.exit(1)
})
