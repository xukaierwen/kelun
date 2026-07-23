// 预算系统主数据 - 模拟从外部系统接入的数据

// 客户主数据
export const MOCK_CUSTOMERS = [
  { id: 'C001', code: 'KH-001', name: '阿里巴巴集团', industry: '互联网', region: '华东', level: 'A', contact: '张经理', phone: '13800001001', status: '正常' },
  { id: 'C002', code: 'KH-002', name: '腾讯科技', industry: '互联网', region: '华南', level: 'A', contact: '李经理', phone: '13800001002', status: '正常' },
  { id: 'C003', code: 'KH-003', name: '华为技术', industry: '通信', region: '华南', level: 'S', contact: '王经理', phone: '13800001003', status: '正常' },
  { id: 'C004', code: 'KH-004', name: '比亚迪', industry: '汽车', region: '华南', level: 'A', contact: '赵经理', phone: '13800001004', status: '正常' },
  { id: 'C005', code: 'KH-005', name: '美的集团', industry: '家电', region: '华南', level: 'B', contact: '刘经理', phone: '13800001005', status: '正常' },
  { id: 'C006', code: 'KH-006', name: '格力电器', industry: '家电', region: '华南', level: 'A', contact: '陈经理', phone: '13800001006', status: '正常' },
  { id: 'C007', code: 'KH-007', name: '海尔智家', industry: '家电', region: '华东', level: 'A', contact: '孙经理', phone: '13800001007', status: '正常' },
  { id: 'C008', code: 'KH-008', name: '京东集团', industry: '电商', region: '华北', level: 'S', contact: '周经理', phone: '13800001008', status: '正常' },
  { id: 'C009', code: 'KH-009', name: '小米集团', industry: '电子', region: '华北', level: 'A', contact: '吴经理', phone: '13800001009', status: '正常' },
  { id: 'C010', code: 'KH-010', name: '宁德时代', industry: '新能源', region: '华东', level: 'A', contact: '郑经理', phone: '13800001010', status: '正常' },
  { id: 'C011', code: 'KH-011', name: '恒瑞医药', industry: '医药', region: '华东', level: 'B', contact: '冯经理', phone: '13800001011', status: '正常' },
  { id: 'C012', code: 'KH-012', name: '迈瑞医疗', industry: '医疗器械', region: '华南', level: 'A', contact: '何经理', phone: '13800001012', status: '停用' },
]

// 部门主数据
export const MOCK_DEPARTMENTS = [
  { id: 'D001', code: 'BM-001', name: '销售部', parentDept: '-', manager: '王总', headcount: 45, status: '正常' },
  { id: 'D002', code: 'BM-002', name: '销售一部', parentDept: '销售部', manager: '张经理', headcount: 15, status: '正常' },
  { id: 'D003', code: 'BM-003', name: '销售二部', parentDept: '销售部', manager: '李经理', headcount: 15, status: '正常' },
  { id: 'D004', code: 'BM-004', name: '销售三部', parentDept: '销售部', manager: '赵经理', headcount: 12, status: '正常' },
  { id: 'D005', code: 'BM-005', name: '市场部', parentDept: '-', manager: '刘总', headcount: 20, status: '正常' },
  { id: 'D006', code: 'BM-006', name: '品牌推广组', parentDept: '市场部', manager: '陈经理', headcount: 8, status: '正常' },
  { id: 'D007', code: 'BM-007', name: '渠道拓展组', parentDept: '市场部', manager: '孙经理', headcount: 10, status: '正常' },
  { id: 'D008', code: 'BM-008', name: '财务部', parentDept: '-', manager: '周总', headcount: 10, status: '正常' },
  { id: 'D009', code: 'BM-009', name: '人力资源部', parentDept: '-', manager: '吴总', headcount: 8, status: '正常' },
  { id: 'D010', code: 'BM-010', name: '研发中心', parentDept: '-', manager: '郑总', headcount: 30, status: '正常' },
  { id: 'D011', code: 'BM-011', name: '运营部', parentDept: '-', manager: '冯总', headcount: 18, status: '正常' },
]

// 业务员列表
export const MOCK_SALESPERSONS = [
  { id: 'S001', name: '张伟', department: '销售一部', position: '高级业务员' },
  { id: 'S002', name: '李娜', department: '销售一部', position: '业务员' },
  { id: 'S003', name: '王芳', department: '销售二部', position: '高级业务员' },
  { id: 'S004', name: '刘洋', department: '销售二部', position: '业务员' },
  { id: 'S005', name: '陈静', department: '销售三部', position: '业务主管' },
  { id: 'S006', name: '赵磊', department: '销售三部', position: '业务员' },
  { id: 'S007', name: '孙丽', department: '销售一部', position: '业务员' },
  { id: 'S008', name: '周鑫', department: '销售二部', position: '业务员' },
]

// 运营费用科目类型和科目
export const EXPENSE_SUBJECT_TYPES = [
  { label: '人工费用', value: '人工费用' },
  { label: '办公费用', value: '办公费用' },
  { label: '差旅费用', value: '差旅费用' },
  { label: '市场费用', value: '市场费用' },
  { label: '固定资产', value: '固定资产' },
  { label: '其他费用', value: '其他费用' },
]

export const EXPENSE_SUBJECTS = {
  '人工费用': ['基本工资', '绩效奖金', '社保公积金', '福利补贴', '培训费用', '招聘费用'],
  '办公费用': ['办公用品', '水电物业', '通讯费用', '快递费用', '设备维护', '软件许可'],
  '差旅费用': ['交通费', '住宿费', '餐饮补贴', '出差补助', '签证费用'],
  '市场费用': ['广告投放', '展会费用', '推广活动', '品牌宣传', '客户招待'],
  '固定资产': ['办公设备', '车辆', '装修改造', '生产设备的'],
  '其他费用': ['咨询费用', '法务费用', '税费', '保险费', '杂项支出'],
}

// 总部管理类型
export const MANAGEMENT_TYPES = [
  { label: '直营管理', value: '直营管理' },
  { label: '加盟管理', value: '加盟管理' },
  { label: '合作经营', value: '合作经营' },
  { label: '委托管理', value: '委托管理' },
]

// 总部管理团队
export const MANAGEMENT_TEAMS = [
  { label: '华东团队', value: '华东团队' },
  { label: '华南团队', value: '华南团队' },
  { label: '华北团队', value: '华北团队' },
  { label: '华中团队', value: '华中团队' },
  { label: '西南团队', value: '西南团队' },
  { label: '西北团队', value: '西北团队' },
]

// 业务模式
export const BUSINESS_MODES = [
  { label: '标准销售', value: '标准销售' },
  { label: '代理分销', value: '代理分销' },
  { label: '电商直销', value: '电商直销' },
  { label: '定制开发', value: '定制开发' },
  { label: 'OEM代工', value: 'OEM代工' },
]

// 销售模式
export const SALES_MODES = [
  { label: '直销', value: '直销' },
  { label: '经销', value: '经销' },
  { label: '代销', value: '代销' },
  { label: '联合销售', value: '联合销售' },
]

// 预算实体列表（销售预算多维编制）
export const BUDGET_ENTITIES = [
  '四川嘉讯-河北片区',
  '四川嘉讯-福建片区',
  '四川嘉讯-江苏片区',
  '四川嘉讯-广东片区',
  '四川嘉讯-广西片区',
  '雅安嘉讯-北京片区',
  '雅安嘉讯-天津片区',
  '雅安嘉讯-山西片区',
  '雅安嘉讯-山东片区',
  '雅安嘉讯-江西片区',
  '雅安嘉讯-安徽片区',
  '雅安嘉讯-黑龙江片区',
  '雅安嘉讯-辽宁片区',
]

// 年份列表
export const BUDGET_YEARS = [
  { label: '2024年', value: 2024 },
  { label: '2025年', value: 2025 },
  { label: '2026年', value: 2026 },
  { label: '2027年', value: 2027 },
]

// 月份列表
export const BUDGET_MONTHS = [
  { label: '1月', value: 1 }, { label: '2月', value: 2 }, { label: '3月', value: 3 },
  { label: '4月', value: 4 }, { label: '5月', value: 5 }, { label: '6月', value: 6 },
  { label: '7月', value: 7 }, { label: '8月', value: 8 }, { label: '9月', value: 9 },
  { label: '10月', value: 10 }, { label: '11月', value: 11 }, { label: '12月', value: 12 },
]

// 产品列表
export const PRODUCTS = [
  { id: 'P001', code: 'PRD-001', name: '产品A', category: '标准产品', unit: '个', status: '在售' },
  { id: 'P002', code: 'PRD-002', name: '产品B', category: '标准产品', unit: '套', status: '在售' },
  { id: 'P003', code: 'PRD-003', name: '产品C', category: '高级产品', unit: '个', status: '在售' },
  { id: 'P004', code: 'PRD-004', name: '产品D', category: '高级产品', unit: '套', status: '在售' },
  { id: 'P005', code: 'PRD-005', name: '产品E', category: '标准产品', unit: '个', status: '在售' },
  { id: 'P006', code: 'PRD-006', name: '产品F', category: '企业版', unit: '年', status: '在售' },
  { id: 'P007', code: 'PRD-007', name: '产品G', category: '企业版', unit: '年', status: '在售' },
  { id: 'P008', code: 'PRD-008', name: '产品H', category: '标准产品', unit: '个', status: '在售' },
]

