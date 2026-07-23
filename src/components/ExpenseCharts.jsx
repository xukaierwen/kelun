import { Row, Col, Card } from 'antd'
import { Pie, Column } from '@ant-design/charts'
import { CATEGORIES } from '../data/mockData'

export default function ExpenseCharts({ stats }) {
  const { categoryData, monthlyData } = stats

  // 饼图 - 类别分布
  const pieConfig = {
    data: categoryData,
    angleField: 'value',
    colorField: 'name',
    radius: 0.9,
    innerRadius: 0.5,
    label: {
      text: 'name',
      position: 'outside',
    },
    legend: {
      color: {
        position: 'right',
      },
    },
    tooltip: {
      title: 'name',
      formatter: (datum) => ({
        name: datum.name,
        value: `¥ ${datum.value.toFixed(2)}`,
      }),
    },
    color: CATEGORIES.map(c => c.color),
  }

  // 柱状图 - 月度趋势
  const columnConfig = {
    data: monthlyData,
    xField: 'month',
    yField: 'amount',
    colorField: 'amount',
    label: {
      text: (datum) => `¥${Math.round(datum.amount)}`,
      textBaseline: 'bottom',
    },
    axis: {
      x: {
        label: {
          formatter: (val) => {
            const parts = val.split('-')
            return `${parts[1]}月`
          },
        },
      },
      y: {
        label: {
          formatter: (val) => `¥${Number(val).toLocaleString()}`,
        },
      },
    },
    tooltip: {
      title: 'month',
      formatter: (datum) => ({
        name: `${datum.month}`,
        value: `¥ ${datum.amount.toFixed(2)}`,
      }),
    },
    style: {
      fill: '#1677ff',
    },
  }

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} lg={12}>
        <Card title="类别分布" size="small" styles={{ body: { height: 320 } }}>
          <Pie {...pieConfig} />
        </Card>
      </Col>
      <Col xs={24} lg={12}>
        <Card title="月度趋势" size="small" styles={{ body: { height: 320 } }}>
          <Column {...columnConfig} />
        </Card>
      </Col>
    </Row>
  )
}
