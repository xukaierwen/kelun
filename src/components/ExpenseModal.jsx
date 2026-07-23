import { useEffect } from 'react'
import { Modal, Form, Input, Select, DatePicker, InputNumber } from 'antd'
import dayjs from 'dayjs'
import { CATEGORIES, PAYMENT_METHODS } from '../data/mockData'

export default function ExpenseModal({ open, editingRecord, onSave, onCancel }) {
  const [form] = Form.useForm()
  const isEdit = !!editingRecord

  useEffect(() => {
    if (open) {
      if (editingRecord) {
        form.setFieldsValue({
          ...editingRecord,
          date: dayjs(editingRecord.date),
        })
      } else {
        form.resetFields()
        form.setFieldsValue({
          date: dayjs(),
        })
      }
    }
  }, [open, editingRecord, form])

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      const expenseData = {
        ...values,
        date: values.date.format('YYYY-MM-DD'),
        id: editingRecord?.id || Date.now(),
        remark: values.remark || '',
      }
      onSave(expenseData)
      form.resetFields()
    } catch (err) {
      // validation failed
    }
  }

  return (
    <Modal
      title={isEdit ? '编辑费用' : '新增费用'}
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      okText="保存"
      cancelText="取消"
      destroyOnClose
      width={520}
    >
      <Form
        form={form}
        layout="vertical"
        style={{ marginTop: 16 }}
      >
        <Form.Item
          name="date"
          label="日期"
          rules={[{ required: true, message: '请选择日期' }]}
        >
          <DatePicker style={{ width: '100%' }} placeholder="选择日期" />
        </Form.Item>

        <Form.Item
          name="category"
          label="类别"
          rules={[{ required: true, message: '请选择类别' }]}
        >
          <Select
            placeholder="选择费用类别"
            options={CATEGORIES.map(c => ({ label: c.label, value: c.value }))}
          />
        </Form.Item>

        <Form.Item
          name="description"
          label="描述"
          rules={[{ required: true, message: '请输入描述' }]}
        >
          <Input placeholder="例如：午餐-工厂的食堂" maxLength={50} showCount />
        </Form.Item>

        <Form.Item
          name="amount"
          label="金额"
          rules={[{ required: true, message: '请输入金额' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="输入金额"
            min={0.01}
            max={999999}
            precision={2}
            prefix="¥"
          />
        </Form.Item>

        <Form.Item
          name="paymentMethod"
          label="支付方式"
          rules={[{ required: true, message: '请选择支付方式' }]}
        >
          <Select
            placeholder="选择支付方式"
            options={PAYMENT_METHODS.map(p => ({ label: p.label, value: p.value }))}
          />
        </Form.Item>

        <Form.Item
          name="remark"
          label="备注"
        >
          <Input.TextArea placeholder="备注信息（选填）" rows={2} maxLength={100} showCount />
        </Form.Item>
      </Form>
    </Modal>
  )
}
