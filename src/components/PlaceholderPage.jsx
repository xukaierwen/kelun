import { Card, Empty, Button, Space } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'

export default function PlaceholderPage({ title, description, onBack }) {
  return (
    <Card
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 500,
      }}
    >
      <Empty
        description={description || '功能开发中，敬请期待'}
        style={{ marginBottom: 24 }}
      >
        {onBack && (
          <Button
            type="primary"
            icon={<ArrowLeftOutlined />}
            onClick={onBack}
          >
            返回
          </Button>
        )}
      </Empty>
      <div style={{ textAlign: 'center', color: '#999', marginTop: 16 }}>
        <p>【{title || '功能模块'}】</p>
        <p style={{ fontSize: 12 }}>该功能暂未开放，请稍候...</p>
      </div>
    </Card>
  )
}
