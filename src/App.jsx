import { useState } from 'react'
import { Layout, Menu, Typography } from 'antd'
import {
  WalletOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  SettingOutlined,
  EditOutlined,
  BgColorsOutlined,
  ControlOutlined,
  TeamOutlined,
  AppstoreOutlined,
  BankOutlined,
  ShopOutlined,
  UserOutlined,
  DollarOutlined,
  FileProtectOutlined,
  FileTextOutlined,
  RiseOutlined,
  FundOutlined,
  LineChartOutlined,
} from '@ant-design/icons'

// 旧页面（保留）
import ExpensePage from './pages/ExpensePage'
import BudgetPage from './pages/BudgetPage'
import BudgetDashboard from './pages/budget/BudgetDashboard'
import CustomerMaster from './pages/budget/CustomerMaster'
import ProductMaster from './pages/budget/ProductMaster'
import DepartmentMaster from './pages/budget/DepartmentMaster'
import BusinessModeConfig from './pages/budget/BusinessModeConfig'
import ProductOwnerConfig from './pages/budget/ProductOwnerConfig'
import SalesBudgetV2 from './pages/budget/SalesBudgetV2'
import OperationBudget from './pages/budget/OperationBudget'

// 新组件
import PlaceholderPage from './components/PlaceholderPage'
import masterDataPages, { createMasterDataPage } from './pages/budget/MasterDataFactory'
import './App.css'

const { Header, Sider, Content } = Layout
const { Title, Text } = Typography

// 4层菜单结构
const menuItems = [
  {
    key: 'home',
    icon: <DashboardOutlined />,
    label: '首页概览',
  },
  {
    key: 'dimension-mgmt',
    icon: <DatabaseOutlined />,
    label: '维度管理',
    children: [
      {
        key: 'master-data-mgmt',
        icon: <AppstoreOutlined />,
        label: '主数据管理',
        children: [
          // 基础维度表 - 第4层
          { key: 'md-mgmt-type', label: '总部管理类型' },
          { key: 'md-mgmt-team', label: '总部管理团队' },
          { key: 'md-business-mode', label: '业务模式' },
          { key: 'md-sales-mode', label: '销售模式' },
          { key: 'md-currency', label: '币种' },
          // 产品及维度
          { key: 'md-product', label: '产品主数据' },
          { key: 'md-province', label: '省份' },
          { key: 'md-sales-officer-hq', label: '一级业务员(总部)' },
          { key: 'md-sales-office', label: '销售办公室' },
          { key: 'md-sales-group', label: '销售组(片区业务员1)' },
          { key: 'md-region-dimension', label: '片区管理维度' },
          // 其他主数据
          { key: 'md-customer', label: '客户主数据' },
          { key: 'md-entity', label: '实体' },
          { key: 'md-department', label: '部门' },
          { key: 'md-scenario', label: '场景' },
          { key: 'md-version', label: '版本' },
          { key: 'md-period', label: '期间' },
          { key: 'md-year', label: '年份' },
          { key: 'md-subject', label: '科目' },
          { key: 'md-project', label: '项目主数据' },
        ],
      },
      {
        key: 'mapping-table-mgmt',
        icon: <FileTextOutlined />,
        label: '映射表管理',
        children: [
          { key: 'map-business-mode-config', label: '业务模式配置表' },
          { key: 'map-product-owner-config', label: '产品负责人配置表' },
          { key: 'map-product-arch', label: '产品架构表' },
          { key: 'map-product-arch-mapping', label: '产品-架构映射表' },
          { key: 'map-office-group', label: '销售办公室-销售组映射表' },
          { key: 'map-region-salesman', label: '片区业务员(片区业务员2)' },
          { key: 'map-pure-sales', label: '纯销数据' },
          { key: 'map-commodity-class', label: '商品名分类配置表' },
          { key: 'map-product-tag', label: '片区产品标识配置表' },
          { key: 'map-dept-belong', label: '归属部门配置表' },
          { key: 'map-hq-salesman', label: '一级业务员配置表' },
          { key: 'map-salesman-entity', label: '业务员预算实体配置表' },
          { key: 'map-customer-sap', label: '客户主数据映射表' },
          { key: 'map-virtual-product', label: '虚拟产品映射表' },
        ],
      },
    ],
  },
  {
    key: 'budget-mgmt',
    icon: <DollarOutlined />,
    label: '预算管理',
    children: [
      {
        key: 'actual-data',
        icon: <LineChartOutlined />,
        label: '实际数',
        children: [
          { key: 'actual-data-before', label: '实际数调整前' },
          { key: 'actual-data-adjust', label: '实际数调整' },
          { key: 'actual-data-after', label: '实际数调整后' },
        ],
      },
      { key: 'budget-planned-complete', icon: <RiseOutlined />, label: '预计完成数' },
      { key: 'budget-annual', icon: <FundOutlined />, label: '年度预算' },
      { key: 'budget-adjust-plan', icon: <EditOutlined />, label: '预算调整6+6' },
      { key: 'budget-rolling-forecast', icon: <LineChartOutlined />, label: '滚动预测' },
      { key: 'budget-analysis', icon: <FileProtectOutlined />, label: '预实分析' },
      { key: 'budget-calc-program', icon: <ControlOutlined />, label: '计算程序' },
    ],
  },
  {
    key: 'ml-mgmt',
    icon: <BgColorsOutlined />,
    label: '机器学习管理',
  },
  {
    key: 'system-mgmt',
    icon: <SettingOutlined />,
    label: '系统管理',
  },
]

// 页面标题映射
const pageTitles = {
  'home': '首页概览',
  // 维度管理
  'md-mgmt-type': '总部管理类型',
  'md-mgmt-team': '总部管理团队',
  'md-business-mode': '业务模式',
  'md-sales-mode': '销售模式',
  'md-currency': '币种',
  'md-product': '产品主数据',
  'md-province': '省份',
  'md-sales-officer-hq': '一级业务员(总部)',
  'md-sales-office': '销售办公室',
  'md-sales-group': '销售组(片区业务员1)',
  'md-region-dimension': '片区管理维度',
  'md-customer': '客户主数据',
  'md-entity': '实体',
  'md-department': '部门',
  'md-scenario': '场景',
  'md-version': '版本',
  'md-period': '期间',
  'md-year': '年份',
  'md-subject': '科目',
  'md-project': '项目主数据',
  // 映射表
  'map-business-mode-config': '业务模式配置表',
  'map-product-owner-config': '产品负责人配置表',
  'map-product-arch': '产品架构表',
  'map-product-arch-mapping': '产品-架构映射表',
  'map-office-group': '销售办公室-销售组映射表',
  'map-region-salesman': '片区业务员',
  'map-pure-sales': '纯销数据',
  'map-commodity-class': '商品名分类配置表',
  'map-product-tag': '片区产品标识配置表',
  'map-dept-belong': '归属部门配置表',
  'map-hq-salesman': '一级业务员配置表',
  'map-salesman-entity': '业务员预算实体配置表',
  'map-customer-sap': '客户主数据映射表',
  'map-virtual-product': '虚拟产品映射表',
  // 预算管理
  'actual-data-before': '实际数调整前',
  'actual-data-adjust': '实际数调整',
  'actual-data-after': '实际数调整后',
  'budget-planned-complete': '预计完成数',
  'budget-annual': '年度预算',
  'budget-adjust-plan': '预算调整6+6',
  'budget-rolling-forecast': '滚动预测',
  'budget-analysis': '预实分析',
  'budget-calc-program': '计算程序',
  'ml-mgmt': '机器学习管理',
  'system-mgmt': '系统管理',
}

// 页面渲染函数
function renderPage(selectedKey) {
  // 首页
  if (selectedKey === 'home') return <BudgetDashboard />

  // 主数据管理 - 使用工厂生成
  if (masterDataPages[selectedKey]) {
    const PageComponent = masterDataPages[selectedKey]
    return <PageComponent />
  }

  // 保留旧的特定页面
  if (selectedKey === 'md-customer') return <CustomerMaster />
  if (selectedKey === 'md-department') return <DepartmentMaster />

  // 映射表管理 - 保留部分旧页面
  if (selectedKey === 'map-business-mode-config') return <BusinessModeConfig />
  if (selectedKey === 'map-product-owner-config') return <ProductOwnerConfig />

  // 预算管理
  if (selectedKey === 'actual-data-before') return <SalesBudgetV2 />
  if (selectedKey === 'budget-annual') return <OperationBudget />

  // 其他旧页面（保持兼容）
  if (selectedKey === 'budget-dashboard') return <BudgetDashboard />
  if (selectedKey === 'budget-sales') return <SalesBudgetV2 />
  if (selectedKey === 'budget-operation') return <OperationBudget />
  if (selectedKey === 'expense-query') return <ExpensePage />
  if (selectedKey === 'budget-region') return <BudgetPage />

  // 所有其他菜单项使用占位页面
  return <PlaceholderPage title={pageTitles[selectedKey]} />
}

export default function App() {
  const [selectedKey, setSelectedKey] = useState('home')
  const [collapsed, setCollapsed] = useState(false)

  const pageTitle = pageTitles[selectedKey] || ''

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        width={220}
        style={{ position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100 }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? 0 : '0 20px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
        }}>
          <WalletOutlined style={{ fontSize: 20, color: '#1677ff', flexShrink: 0 }} />
          {!collapsed && (
            <Text strong style={{ color: '#fff', marginLeft: 10, fontSize: 14 }}>
              财务管理系统
            </Text>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={['dimension-mgmt', 'budget-mgmt']}
          items={menuItems}
          onClick={({ key }) => setSelectedKey(key)}
          style={{ marginTop: 8, borderRight: 0 }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 220, transition: 'margin-left 0.2s' }}>
        <Header style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid #f0f0f0',
          position: 'sticky',
          top: 0,
          zIndex: 99,
        }}>
          <Title level={5} style={{ margin: 0 }}>
            {pageTitle}
          </Title>
        </Header>

        <Content style={{
          padding: 24,
          background: '#f0f2f5',
          minHeight: 'calc(100vh - 64px)',
        }}>
          {renderPage(selectedKey)}
        </Content>
      </Layout>
    </Layout>
  )
}
