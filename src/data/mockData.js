import dayjs from 'dayjs'

// 费用类别配置
export const CATEGORIES = [
  { label: '餐饮', value: '餐饮', color: '#f56a00' },
  { label: '交通', value: '交通', color: '#7265e6' },
  { label: '购物', value: '购物', color: '#ffbf00' },
  { label: '娱乐', value: '娱乐', color: '#00a2ae' },
  { label: '居住', value: '居住', color: '#2db7f5' },
  { label: '医疗', value: '医疗', color: '#f5317f' },
  { label: '教育', value: '教育', color: '#52c41a' },
  { label: '通讯', value: '通讯', color: '#eb2f96' },
  { label: '其他', value: '其他', color: '#8c8c8c' },
]

// 支付方式
export const PAYMENT_METHODS = [
  { label: '微信支付', value: '微信支付' },
  { label: '支付宝', value: '支付宝' },
  { label: '银行卡', value: '银行卡' },
  { label: '现金', value: '现金' },
  { label: '信用卡', value: '信用卡' },
]

// 生成模拟数据
const descriptions = {
  '餐饮': ['早餐-豆浆油条', '午餐-公司食堂', '晚餐-火锅聚餐', '下午茶-咖啡', '外卖-麻辣烫', '水果-超市采购', '夜宵-烧烤'],
  '交通': ['地铁通勤', '公交出行', '打车-回家', '加油', '停车费', '共享单车', '高铁票'],
  '购物': ['日用品-超市', '衣服-双十一', '电子产品', '护肤品', '家具-宜家', '书籍-当当'],
  '娱乐': ['电影票', 'KTV聚会', '游戏充值', '旅游门票', '健身房月卡', '音乐会员'],
  '居住': ['房租', '水电费', '物业费', '网费', '燃气费', '家电维修'],
  '医疗': ['体检费用', '感冒药', '牙科治疗', '眼科检查', '中药调理'],
  '教育': ['网课费用', '书籍购买', '培训班', '考试报名费', '文具用品'],
  '通讯': ['手机话费', '宽带续费', '云存储会员', '视频会员'],
  '其他': ['红包-朋友结婚', '捐赠', '快递费', '宠物用品', '理发'],
}

let idCounter = 1000

function randomBetween(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100
}

function generateSingleExpense(date) {
  const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)].value
  const descList = descriptions[category]
  const description = descList[Math.floor(Math.random() * descList.length)]
  const paymentMethod = PAYMENT_METHODS[Math.floor(Math.random() * PAYMENT_METHODS.length)].value

  // 不同类别有不同的价格范围
  const priceRanges = {
    '餐饮': [8, 300],
    '交通': [2, 200],
    '购物': [20, 2000],
    '娱乐': [30, 500],
    '居住': [50, 5000],
    '医疗': [15, 1000],
    '教育': [30, 3000],
    '通讯': [10, 200],
    '其他': [5, 500],
  }
  const [min, max] = priceRanges[category]
  const amount = randomBetween(min, max)

  return {
    id: idCounter++,
    date: date.format('YYYY-MM-DD'),
    category,
    description,
    amount,
    paymentMethod,
    remark: '',
  }
}

export function generateMockData() {
  const data = []
  // 生成最近6个月的数据
  for (let i = 180; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day')
    // 每天随机1-4笔消费
    const count = Math.floor(Math.random() * 4) + 1
    for (let j = 0; j < count; j++) {
      data.push(generateSingleExpense(date))
    }
  }
  return data
}

// 计算统计数据
export function calculateStats(data) {
  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0)
  const avgDaily = totalAmount / Math.max(new Set(data.map(d => d.date)).size, 1)
  
  const categoryMap = {}
  data.forEach(item => {
    if (!categoryMap[item.category]) {
      categoryMap[item.category] = 0
    }
    categoryMap[item.category] += item.amount
  })
  
  const categoryData = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value)

  // 按月汇总
  const monthlyMap = {}
  data.forEach(item => {
    const month = item.date.substring(0, 7)
    if (!monthlyMap[month]) {
      monthlyMap[month] = 0
    }
    monthlyMap[month] += item.amount
  })
  const monthlyData = Object.entries(monthlyMap)
    .map(([month, amount]) => ({ month, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => a.month.localeCompare(b.month))

  return {
    totalAmount: Math.round(totalAmount * 100) / 100,
    avgDaily: Math.round(avgDaily * 100) / 100,
    totalCount: data.length,
    categoryData,
    monthlyData,
  }
}
