# 快速使用指南

## 🎯 当前系统状态

✅ **菜单系统**：完全重构为 4 层结构  
✅ **自动化**：20 张主数据表自动生成页面  
✅ **框架**：通用组件支持 90% 的表单  
✅ **运行**：应用已启动在 http://localhost:3001

---

## 📖 使用说明

### 1. 访问菜单
点击左侧菜单，所有 35+ 个菜单项都可访问：
- **维度管理** → **主数据管理** → 选择具体表（如"总部管理类型"）
- **预算管理** → 选择预算模块
- **其他模块** → 显示占位页面

### 2. 主数据表操作
进入任何主数据表后：
- **新增**：点击"新增"按钮 → 填表 → 保存
- **编辑**：点击每行的编辑图标 → 修改 → 保存
- **删除**：点击删除图标 → 确认
- **搜索**：在搜索框输入关键字实时过滤
- **刷新**：点击刷新按钮重新加载数据

### 3. 树结构表（部门、科目）
- 以树形展示、支持展开/收起
- 可直接在树上编辑或删除
- 自动维护父子关系

### 4. 数据存储
所有数据自动保存到浏览器的 localStorage：
- **无需后端** 即可离线工作
- **刷新页面** 数据不丢失
- **后续可集成** 后端 API

---

## 🛠️ 如何扩展系统

### 添加新的主数据表
在 `src/data/masterDataDefs.js` 中：

```javascript
export const MASTER_DATA_DEFS = {
  'md-new-table': {
    name: '新表名称',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
}
```

然后在 `src/App.jsx` 的菜单中添加：
```javascript
{ key: 'md-new-table', label: '新表名称' }
```

完成！新表自动生成页面。

### 修改表的字段
直接编辑 `masterDataDefs.js` 中的 columns 配置，立即生效。

### 从 localStorage 迁移到后端
修改 `src/pages/budget/MasterDataFactory.jsx`：

```javascript
// 修改 loadData 函数
const loadData = useCallback(() => {
  // 替换为后端 API 调用
  fetch(`/api/master-data/${pageKey}`)
    .then(res => res.json())
    .then(data => setDataSource(data))
}, [])

// 修改 saveData 函数
const saveData = useCallback((data) => {
  // 替换为后端 API 调用
  fetch(`/api/master-data/${pageKey}`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}, [])
```

---

## 📊 系统架构概览

```
App.jsx (4层菜单) 
  ↓
renderPage(selectedKey)
  ├─ 主数据表 → MasterDataFactory.jsx
  │   ├─ 自动生成页面
  │   └─ MasterDataTable.jsx 或 TreeMasterTable.jsx
  │
  ├─ 映射表 → 占位页面
  │
  ├─ 预算管理 → SalesBudgetV2 / OperationBudget / 占位页面
  │
  └─ 其他 → PlaceholderPage

数据层：localStorage (可切换为后端 API)
```

---

## 🔧 组件文件位置

| 文件 | 用途 | 位置 |
|------|------|------|
| MasterDataTable.jsx | 通用主数据表单 | `src/components/` |
| TreeMasterTable.jsx | 树结构表单 | `src/components/` |
| MappingTable.jsx | 映射表（待开发） | `src/components/` |
| PlaceholderPage.jsx | 占位页面 | `src/components/` |
| MasterDataFactory.jsx | 工业框架 | `src/pages/budget/` |
| masterDataDefs.js | 表结构定义 | `src/data/` |
| App.jsx | 主程序 + 菜单路由 | `src/` |

---

## 📝 主数据表完整列表

**已实现自动生成**（20 张）：
1. 总部管理类型
2. 总部管理团队
3. 业务模式
4. 销售模式
5. 币种
6. 产品主数据（12 字段）
7. 省份
8. 一级业务员(总部)
9. 销售办公室
10. 销售组(片区业务员1)
11. 片区管理维度
12. 实体
13. 场景
14. 版本
15. 期间
16. 年份
17. 项目主数据
18. 部门（树结构）
19. 科目（树结构）
20. 客户主数据（保留旧页面）

**映射表**（待开发，13 张）：
- 业务模式配置表
- 产品负责人配置表
- 产品架构表
- 产品-架构映射表
- 销售办公室-销售组映射表
- 片区业务员配置
- 纯销数据
- 商品名分类配置表
- 片区产品标识配置表
- 归属部门配置表
- 一级业务员配置表
- 业务员预算实体配置表
- 虚拟产品映射表

---

## 🎮 推荐操作流程

### 第一次体验
1. 打开应用
2. 进入"维度管理" → "主数据管理"
3. 点击"总部管理类型"
4. 点击"新增"，填入数据
5. 观察自动保存

### 测试树结构
1. 进入"部门"管理
2. 新增顶级部门（不填上级编码）
3. 新增子部门（填上级编码）
4. 观察树形展示

### 测试其他功能
- 搜索：输入关键字即时过滤
- 编辑：点击编辑按钮修改数据
- 删除：点击删除后需确认
- 刷新：重新加载数据

---

## ⚠️ 注意事项

1. **数据存储**：仅在浏览器本地，不同浏览器/电脑数据不共享
2. **性能**：大数据量（>10000 行）建议分页或后端数据库
3. **兼容性**：推荐使用 Chrome、Firefox 等现代浏览器
4. **备份**：重要数据建议定期导出到文件

---

## 🚀 后续开发建议

**本周**：
- [ ] 完成映射表组件
- [ ] 测试所有主数据表的 CRUD 操作

**下周**：
- [ ] 完成实际数-销售表
- [ ] 完成实际数-营销费用表
- [ ] 数据导入导出功能

**两周后**：
- [ ] 后端 API 集成
- [ ] 用户权限控制
- [ ] 性能优化

---

**问题反馈**：检查 `DEVELOPMENT_PROGRESS.md` 中的"常见问题"部分
