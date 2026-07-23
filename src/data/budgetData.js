// 部门列表
export const DEPARTMENTS = [
  { label: '华东区', value: '华东区' },
  { label: '华南区', value: '华南区' },
  { label: '华北区', value: '华北区' },
  { label: '华中区', value: '华中区' },
  { label: '西南区', value: '西南区' },
  { label: '西北区', value: '西北区' },
  { label: '东北区', value: '东北区' },
]

// 业务员列表
export const SALESPERSONS = [
  { label: '张伟', value: '张伟' },
  { label: '李娜', value: '李娜' },
  { label: '王芳', value: '王芳' },
  { label: '刘洋', value: '刘洋' },
  { label: '陈静', value: '陈静' },
  { label: '赵磊', value: '赵磊' },
  { label: '孙丽', value: '孙丽' },
  { label: '周鑫', value: '周鑫' },
]

// 客户列表
export const CUSTOMERS = [
  { label: '阿里巴巴', value: '阿里巴巴' },
  { label: '腾讯科技', value: '腾讯科技' },
  { label: '华为技术', value: '华为技术' },
  { label: '比亚迪', value: '比亚迪' },
  { label: '美的集团', value: '美的集团' },
  { label: '格力电器', value: '格力电器' },
  { label: '海尔智家', value: '海尔智家' },
  { label: '京东集团', value: '京东集团' },
  { label: '小米集团', value: '小米集团' },
  { label: '宁德时代', value: '宁德时代' },
]

// 12个月标签
export const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

// 省份列表（34个省级行政区划）
export const PROVINCES = [
  { label: '北京', value: '北京' },
  { label: '天津', value: '天津' },
  { label: '河北', value: '河北' },
  { label: '山西', value: '山西' },
  { label: '内蒙古', value: '内蒙古' },
  { label: '辽宁', value: '辽宁' },
  { label: '吉林', value: '吉林' },
  { label: '黑龙江', value: '黑龙江' },
  { label: '上海', value: '上海' },
  { label: '江苏', value: '江苏' },
  { label: '浙江', value: '浙江' },
  { label: '安徽', value: '安徽' },
  { label: '福建', value: '福建' },
  { label: '江西', value: '江西' },
  { label: '山东', value: '山东' },
  { label: '河南', value: '河南' },
  { label: '湖北', value: '湖北' },
  { label: '湖南', value: '湖南' },
  { label: '广东', value: '广东' },
  { label: '广西', value: '广西' },
  { label: '海南', value: '海南' },
  { label: '重庆', value: '重庆' },
  { label: '四川', value: '四川' },
  { label: '贵州', value: '贵州' },
  { label: '云南', value: '云南' },
  { label: '西藏', value: '西藏' },
  { label: '陕西', value: '陕西' },
  { label: '甘肃', value: '甘肃' },
  { label: '青海', value: '青海' },
  { label: '宁夏', value: '宁夏' },
  { label: '新疆', value: '新疆' },
  { label: '台湾', value: '台湾' },
  { label: '香港', value: '香港' },
  { label: '澳门', value: '澳门' },
]

// 创建空白预算行
let rowIdCounter = 1
export function createEmptyRow() {
  return {
    _rowId: rowIdCounter++,
    department: null,
    team: null,
    province: null,
    productCategory: null,
    salesperson: null,
    customer: null,
    productName: null,
    sales: Array(12).fill(''),
    prices: Array(12).fill(''),
  }
}
