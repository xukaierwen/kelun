// 主数据表结构定义
export const MASTER_DATA_DEFS = {
  // 基础维度表
  'md-mgmt-type': {
    name: '总部管理类型',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-mgmt-team': {
    name: '总部管理团队',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-business-mode': {
    name: '业务模式',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'description', title: '描述', key: 'description', inputType: 'textarea' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-sales-mode': {
    name: '销售模式',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-currency': {
    name: '币种',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'symbol', title: '符号', key: 'symbol' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },

  // 产品主数据（12字段）
  'md-product': {
    name: '产品主数据',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'spec', title: '规格', key: 'spec' },
      { dataIndex: 'packaging_spec', title: '包装规格', key: 'packaging_spec' },
      { dataIndex: 'type', title: '类型', key: 'type', inputType: 'select', options: [
        { label: '制药', value: '制药' },
        { label: '医疗', value: '医疗' },
        { label: '日化', value: '日化' },
      ]},
      { dataIndex: 'packaging_class', title: '包装分类', key: 'packaging_class' },
      { dataIndex: 'unit', title: '计量单位', key: 'unit' },
      { dataIndex: 'approval_factory', title: '批文厂家', key: 'approval_factory' },
      { dataIndex: 'mfg_factory', title: '生产厂家', key: 'mfg_factory' },
      { dataIndex: 'min_unit_rate', title: '最小单位转换率', key: 'min_unit_rate' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },

  // 其他维度表
  'md-province': {
    name: '省份',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'shortName', title: '简称', key: 'shortName' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-sales-officer-hq': {
    name: '一级业务员(总部)',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'dept', title: '部门', key: 'dept' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-sales-office': {
    name: '销售办公室',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'region', title: '地区', key: 'region' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-sales-group': {
    name: '销售组(片区业务员1)',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'office_code', title: '办公室编码', key: 'office_code' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-region-dimension': {
    name: '片区管理维度',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-entity': {
    name: '实体',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'type', title: '类型', key: 'type' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-scenario': {
    name: '场景',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'description', title: '描述', key: 'description', inputType: 'textarea' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-version': {
    name: '版本',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'description', title: '描述', key: 'description', inputType: 'textarea' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-period': {
    name: '期间',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'start_date', title: '开始日期', key: 'start_date' },
      { dataIndex: 'end_date', title: '结束日期', key: 'end_date' },
    ],
  },
  'md-year': {
    name: '年份',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-project': {
    name: '项目主数据',
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'type', title: '类型', key: 'type' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },

  // 树结构表
  'md-department': {
    name: '部门',
    isTree: true,
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'parent_code', title: '上级部门编码', key: 'parent_code' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
  'md-subject': {
    name: '科目',
    isTree: true,
    columns: [
      { dataIndex: 'code', title: '编码', key: 'code', rules: [{ required: true }] },
      { dataIndex: 'name', title: '名称', key: 'name', rules: [{ required: true }] },
      { dataIndex: 'type', title: '科目类型', key: 'type' },
      { dataIndex: 'parent_code', title: '上级科目编码', key: 'parent_code' },
      { dataIndex: 'status', title: '状态', key: 'status', inputType: 'select', options: [
        { label: '启用', value: '启用' },
        { label: '禁用', value: '禁用' },
      ]},
    ],
  },
}

// 映射表定义
export const MAPPING_TABLE_DEFS = {
  'map-business-mode-config': {
    name: '业务模式配置表',
    columns: [
      { dataIndex: 'mgmt_type', title: '总部管理类型', key: 'mgmt_type' },
      { dataIndex: 'mgmt_team', title: '总部管理团队', key: 'mgmt_team' },
      { dataIndex: 'business_mode', title: '业务模式', key: 'business_mode' },
      { dataIndex: 'sales_mode', title: '销售模式', key: 'sales_mode' },
      { dataIndex: 'product_cat', title: '产品类别', key: 'product_cat' },
    ],
  },
  'map-product-owner-config': {
    name: '产品负责人配置表',
    columns: [
      { dataIndex: 'level', title: '层级', key: 'level', inputType: 'select', options: [
        { label: '总部', value: '总部' },
        { label: '片区', value: '片区' },
      ]},
      { dataIndex: 'product_cat', title: '产品类别', key: 'product_cat' },
      { dataIndex: 'user_code', title: '用户编码', key: 'user_code' },
      { dataIndex: 'user_name', title: '姓名', key: 'user_name' },
    ],
  },
}

export default MASTER_DATA_DEFS
