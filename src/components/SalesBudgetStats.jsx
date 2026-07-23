import { Row, Col, Card, Statistic, Badge, Tag } from 'antd'
import {
  FileTextOutlined,
  LockOutlined,
  UnlockOutlined,
  DollarOutlined,
  AlertOutlined,
} from '@ant-design/icons'

export default function SalesBudgetStats({
  stats,
  lockedCount,
  unlockedCount,
  entityLockInfo,
}) {
  return (
    <Row gutter={16} style={{ marginBottom: 16 }}>
      <Col xs={24} sm={12} md={6}>
        <Card size="small" hoverable>
          <Statistic
            title="预算记录数"
            value={stats.recordCount}
            prefix={<FileTextOutlined style={{ color: '#1677ff' }} />}
            suffix="条"
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Card size="small" hoverable>
          <Statistic
            title="已锁定记录"
            value={lockedCount}
            prefix={<LockOutlined style={{ color: '#ff4d4f' }} />}
            suffix="条"
            valueStyle={{ color: '#ff4d4f' }}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Card size="small" hoverable>
          <Statistic
            title="待锁定记录"
            value={unlockedCount}
            prefix={<UnlockOutlined style={{ color: '#faad14' }} />}
            suffix="条"
            valueStyle={{ color: '#faad14' }}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Card size="small" hoverable>
          <Statistic
            title="预算总额"
            value={stats.totalAmount}
            prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
            precision={2}
            valueStyle={{ color: '#52c41a' }}
          />
        </Card>
      </Col>

      {entityLockInfo && (
        <Col xs={24}>
          <Card size="small">
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <Badge status="processing" text="锁定状态：已锁定" />
              </div>
              <div>
                <span style={{ color: '#666' }}>锁定时间：{entityLockInfo.lockedAt}</span>
              </div>
              <div>
                <span style={{ color: '#666' }}>锁定人：{entityLockInfo.lockedBy}</span>
              </div>
              <div>
                <AlertOutlined style={{ marginRight: 4, color: '#ff4d4f' }} />
                <span style={{ color: '#ff4d4f' }}>锁定后该实体数据不可修改和删除</span>
              </div>
            </div>
          </Card>
        </Col>
      )}
    </Row>
  )
}
