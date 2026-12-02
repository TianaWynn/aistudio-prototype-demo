import { VariantData } from '../types';

export const INITIAL_VARIANTS: VariantData[] = [
  {
    id: '1',
    sku: 'PHK_3BVUBFA6',
    color: '灰色',
    score: 100,
    expanded: true,
    activeTab: 'logistics',
    packaging: {
      outerCarton: {
        reasonOrRemark: '',
        imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=120&auto=format&fit=crop&q=80',
        uploaded: true,
      },
      innerFoam: {
        reasonOrRemark: '',
        imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&auto=format&fit=crop&q=80',
        uploaded: true,
      },
      packingList: ['1 x 工具箱', '1 x 用户手册'],
      remarks: '',
    },
    certification: {
      standard: '',
      relevantCert: '',
    },
    logistics: {
      modelNumber: '无',
      customsBrand: '',
      packagingMethod: '纸盒',
      invoicingUnit: '件',
      invoicingName: '储物柜',
      englishDeclarationName: 'LOCKER',
      customsCode: '9403609990',
      isTextile: false,
      usage: '储物、置物',
      specialAttributes: ['产品用电', '发货带电池'],
      hasAluminum: false,
      hasSteel: false,
      isBatteryPowered: '是',
      batteryAttribute: '可充电',
      powerSupplyTypeV2: '可充电电池供电',
      isExternalPowerSupported: '是',
      batteryType: '锂离子电池',
      batteryCount: 1,
      batteryCapacity: 2600,
      powerSupplyMethod: 'USB供电',
      plugSpecification: '',
      workingVoltage: 5,
      workingCurrent: 2,
      powerWattage: 10,
      voltageRange: '50V以下',
      batteryNominalVoltage: 3.7,
      singleBatteryEnergy: 9.62,
      totalBatteryEnergy: 9.62,
      shippingBatteryAttribute: '内置电池',
      batteryProductRelation: '内置电池',
      serviceProviderGoodsType: '含电池',
      batteryPackaging: '电池已组装在商品内部',
      batteryCellOrPack: '电池组',
      batteryQuantity: 1,
      singleBatteryWeight: 42.5,
      totalBatteryWeight: 42.50,
      batteryChargeStatus: '电量低于额定容量的30%',
      batteryModel: '18650',
      unCode: 'UN3481',
      isBatteryTypeInferred: false,
      isUnCodeInferred: false,
      accessoryBatteries: [],
      batteryDocuments: [
        {
          id: 'doc-1',
          category: 'un38_3',
          categoryName: 'UN38.3 试验概要/检测报告',
          name: 'UN38.3_Lithium_Battery_Test_Report_18650_2026.pdf',
          size: '2.45 MB',
          uploadTime: '2026-01-18',
          expiryYear: '2026年度有效',
          isRequired: true,
          fileType: 'pdf',
          issuer: '中国赛宝实验室 (CEPREI) / CMA & CNAS',
          reportNumber: 'RZUN2026-08129-U8',
          status: 'valid',
        },
        {
          id: 'doc-2',
          category: 'sds',
          categoryName: 'SDS / MSDS 安全数据表',
          name: 'MSDS_Safety_Data_Sheet_Li-ion_Cell_v16.pdf',
          size: '1.82 MB',
          uploadTime: '2026-01-10',
          expiryYear: '符合 GHS Rev.10 (长期有效)',
          isRequired: true,
          fileType: 'pdf',
          issuer: '谱尼测试集团 (PONY Testing Group)',
          reportNumber: 'MSDS-2026-PN0948',
          status: 'valid',
        },
      ],
    },
    generalInfo: {
      barcode: '6974829104812',
      productName: '北欧简约多功能储物收纳柜 (灰色款)',
      grossWeight: '24.5 kg',
      netWeight: '22.0 kg',
      packageSize: '105 x 45 x 20 cm',
    },
  },
  {
    id: '2',
    sku: 'PHK_3BVUBJJ3',
    color: '蓝色',
    score: 95,
    expanded: false,
    activeTab: 'logistics',
    packaging: {
      outerCarton: {
        reasonOrRemark: '',
        imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=120&auto=format&fit=crop&q=80',
        uploaded: true,
      },
      innerFoam: {
        reasonOrRemark: '',
        imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&auto=format&fit=crop&q=80',
        uploaded: true,
      },
      packingList: ['1 x 工具箱', '1 x 用户手册'],
      remarks: '',
    },
    certification: {
      standard: 'GB/T 3324-2017',
      relevantCert: 'CE认证',
    },
    logistics: {
      modelNumber: 'BLU-2024',
      customsBrand: 'OEM',
      packagingMethod: '纸盒',
      invoicingUnit: '件',
      invoicingName: '储物柜',
      englishDeclarationName: 'LOCKER',
      customsCode: '9403609990',
      isTextile: false,
      usage: '储物、置物',
      specialAttributes: [],
      hasAluminum: false,
      hasSteel: false,
    },
    generalInfo: {
      barcode: '6974829104829',
      productName: '北欧简约多功能储物收纳柜 (蓝色款)',
      grossWeight: '24.5 kg',
      netWeight: '22.0 kg',
      packageSize: '105 x 45 x 20 cm',
    },
  },
  {
    id: '3',
    sku: 'PHK_3BVUUYSD',
    color: '白色',
    score: 100,
    expanded: false,
    activeTab: 'logistics',
    packaging: {
      outerCarton: {
        reasonOrRemark: '',
        imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=120&auto=format&fit=crop&q=80',
        uploaded: true,
      },
      innerFoam: {
        reasonOrRemark: '',
        imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&auto=format&fit=crop&q=80',
        uploaded: true,
      },
      packingList: ['1 x 工具箱', '1 x 用户手册'],
      remarks: '',
    },
    certification: {
      standard: 'GB/T 3324-2017',
      relevantCert: 'CE认证',
    },
    logistics: {
      modelNumber: 'WHT-2024',
      customsBrand: 'OEM',
      packagingMethod: '纸盒',
      invoicingUnit: '件',
      invoicingName: '储物柜',
      englishDeclarationName: 'LOCKER',
      customsCode: '9403609990',
      isTextile: false,
      usage: '储物、置物',
      specialAttributes: [],
      hasAluminum: false,
      hasSteel: false,
    },
    generalInfo: {
      barcode: '6974829104836',
      productName: '北欧简约多功能储物收纳柜 (白色款)',
      grossWeight: '24.5 kg',
      netWeight: '22.0 kg',
      packageSize: '105 x 45 x 20 cm',
    },
  },
  {
    id: '4',
    sku: 'PHK_3BVUY38P',
    color: '黑色',
    score: 91,
    expanded: false,
    activeTab: 'logistics',
    packaging: {
      outerCarton: {
        reasonOrRemark: '',
        imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=120&auto=format&fit=crop&q=80',
        uploaded: true,
      },
      innerFoam: {
        reasonOrRemark: '',
        imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&auto=format&fit=crop&q=80',
        uploaded: true,
      },
      packingList: ['1 x 工具箱', '1 x 用户手册'],
      remarks: '',
    },
    certification: {
      standard: 'GB/T 3324-2017',
      relevantCert: 'FCC认证',
    },
    logistics: {
      modelNumber: 'BLK-2024',
      customsBrand: 'OEM',
      packagingMethod: '纸盒',
      invoicingUnit: '件',
      invoicingName: '储物柜',
      englishDeclarationName: 'LOCKER',
      customsCode: '9403609990',
      isTextile: false,
      usage: '储物、置物',
      specialAttributes: [],
      hasAluminum: false,
      hasSteel: false,
    },
    generalInfo: {
      barcode: '6974829104843',
      productName: '北欧简约多功能储物收纳柜 (黑色款)',
      grossWeight: '24.5 kg',
      netWeight: '22.0 kg',
      packageSize: '105 x 45 x 20 cm',
    },
  },
];

export const SPECIAL_ATTRIBUTES = [
  '产品用电',
  '发货带电池',
  '带磁',
  '危险品',
  '电机',
  '液体',
  '异形',
  '易碎',
  '其他特殊类型',
  '以上都不是',
];

export const PACKAGING_METHODS = ['纸盒', '木箱', '托盘', '编织袋', '真空包装', '纸袋'];
export const INVOICING_UNITS = ['件', '套', '个', '箱', '台', '把', '米'];
export const INVOICING_NAMES = ['储物柜', '置物架', '收纳盒', '办公桌', '床头柜', '椅子'];
export const ENGLISH_NAMES = ['LOCKER', 'STORAGE CABINET', 'ORGANIZER', 'DESK', 'SHELF'];
export const CERTIFICATIONS = ['无，我方申请FCC-SDOC声明', 'CE认证', 'FCC认证', 'RoHS认证', 'UL认证', 'FDA认证', 'PSE认证', '无'];

// 电池与用电相关选项
export const BATTERY_POWERED_OPTIONS = ['是', '否'];
export const EXTERNAL_POWER_SUPPORT_OPTIONS = ['是', '否'];
export const POWER_SUPPLY_TYPES_V2 = ['不可充电电池供电', '可充电电池供电', '仅外部电源供电', '双模式供电'];
export const POWER_SUPPLY_METHODS = ['插头供电', '太阳能供电', 'USB供电', '接室电/硬接线', 'DC供电'];
export const CHARGING_METHODS = ['USB充电 (Type-C / Micro-USB)', 'DC圆孔充电', '专用充电底座 / 触点充电', '无线/磁吸充电', '专用适配器充电', '其他充电方式'];
export const PLUG_SPECIFICATIONS = ['美规', '英规', '日规', '南非规', '澳规', '巴西规', '欧规', '以色列规'];
export const BATTERY_ATTRIBUTES = ['可充电', '不可充电'];
export const BATTERY_TYPES = [
  '锂离子电池',
  '锂金属电池',
  '纽扣电池',
  '碱性电池',
  '铅酸电池',
  '镍系电池',
  '其他',
];
export const BATTERY_MODELS = [
  'AA（5号电池）',
  'AAA（7号电池）',
  'CR2025',
  'CR2032',
  'LR44',
  '18650',
  '21700',
  '其他',
];
export const SHIPPING_BATTERY_ATTRIBUTES = ['不带电池', '纯电池', '带电池', '内置电池', '外置电池'];

// 电池装配方式选项及注释
export interface BatteryAssemblyOption {
  value: string;
  label: string;
  desc: string;
}

export const BATTERY_ASSEMBLY_OPTIONS: BatteryAssemblyOption[] = [
  {
    value: '纯电池',
    label: '纯电池',
    desc: '产品本身就是电池',
  },
  {
    value: '内置电池',
    label: '内置电池',
    desc: '电池已组装在产品内部 (如手机)',
  },
  {
    value: '外置电池',
    label: '外置电池',
    desc: '电池未组装在产品内部，与产品在同一包装内 (如电钻 + 电池包)',
  },
];

export const BATTERY_ASSEMBLY_TYPES = ['纯电池', '内置电池', '外置电池'];
export const BATTERY_PRODUCT_RELATIONS = ['纯电池', '内置电池', '外置电池'];
export const SERVICE_PROVIDER_GOODS_TYPES = ['含电池', '纯电池', '弱电产品', '普货'];
export const BATTERY_PACKAGINGS = [
  '电池已组装在商品内部 (如手机/平板)',
  '电池随附并与商品同箱 (如可拆除电池的玩具)',
  '商品本身就是纯电池 (如充电宝/储能电源)',
];
export const BATTERY_CELL_OR_PACKS = ['电池组', '电池芯'];
export const BATTERY_CHARGE_STATUSES = [
  '电量低于额定容量的30%',
  '电量在30%-50%之间',
  '电量高于50%',
  '满电',
];
export const HAZARD_LABELS = ['9类危险品标签', '仅限全货机标签', '锂电池操作标记 (UN3481)', '锂电池标记 (UN3480)', '无标签'];
export const BATTERY_PACKAGING_MATERIALS = ['纸箱', '木箱', '塑料箱', 'UN合规包装箱', '金属箱'];
export const UN_CODES = [
  'UN3480',
  'UN3481',
  'UN3171',
  'UN3536',
  'UN2800',
  'UN3557',
  'UN3556',
  'UN无',
  'UN3496',
  'UN3090',
  'UN3091',
];
export const SERVICE_PROVIDER_SYNC_SCOPES = [
  '统一底座字段，后续按服务商规则映射',
  '全平台服务商同步',
  '仅海外仓服务商同步',
  '不向外部服务商同步',
];

// 配件电池常量选项
export const ACCESSORY_BATTERY_NAMES = [
  '遥控器电池',
  '无线手柄/外设电池',
  '备用替换电池',
  '感应配件电池',
  '麦克风/音频附件电池',
  '赠品附件电池',
  '其他配件',
];

export const ACCESSORY_BATTERY_TYPES = [
  '锂离子电池',
  '锂金属电池',
  '纽扣电池',
  '碱性电池',
  '铅酸电池',
  '镍系电池',
  '其他',
];

export const ACCESSORY_BATTERY_PACKAGINGS = [
  '已装在配件内部 (如装在遥控器里)',
  '随附并与商品同箱 (散装随盒配带)',
  '独立单独包装',
];

export const ACCESSORY_BATTERY_UN_CODES = [
  'UN无 (非危普货/干电池)',
  'UN3091 (锂金属电池安装在设备中/同包装)',
  'UN3481 (锂离子电池安装在设备中/同包装)',
  'UN3090 (纯锂金属电池)',
  'UN3480 (纯锂离子电池)',
  'UN3496 (镍系电池)',
];

export const VOLTAGE_RANGES = ['110V-240V', '100V', '110V', '120V', '220V', '110V-130V', '50V以下'];

// 液体类型选项 (含制冷剂)
export const LIQUID_TYPES = ['纯液体', '带液体', '膏状', '制冷剂'];

// 危险品属性选项 (来自图片)
export const HAZARDOUS_ATTRIBUTES = [
  '爆炸品(炸药)',
  '压缩气体(氧气、氢气)',
  '易燃液体(汽油、柴油)',
  '易燃固体',
  '氧化物有机过氧化物',
  '有毒物质(氰化物)',
  '放射性物质',
  '腐蚀品(硫酸)',
  '其他危险品(电池组)',
];

// 其他特殊类型选项
export const OTHER_SPECIAL_TYPES = ['刀具', '电子烟', '粉末', '玩具枪弹弓之类的'];

export const INNER_TABS = [
  { key: 'info', label: '产品信息' },
  { key: 'structure', label: '产品结构' },
  { key: 'performance', label: '产品性能' },
  { key: 'label', label: '产品标贴' },
  { key: 'packaging', label: '产品包装' },
  { key: 'certification', label: '认证信息' },
  { key: 'logistics', label: '物流属性' },
];

export const BATTERY_DOC_CATEGORIES = [
  {
    key: 'un38_3' as const,
    label: 'UN38.3 试验概要 / 检测报告',
    shortLabel: 'UN38.3',
    required: true,
    desc: '8项严格测试报告或试验概要 (高度模拟/温度循环/振动/冲击等)',
    standard: 'ST/SG/AC.10/11/Rev.7/Section 38.3',
    color: 'emerald',
  },
  {
    key: 'sds' as const,
    label: 'SDS / MSDS 化学品安全数据表',
    shortLabel: 'SDS / MSDS',
    required: true,
    desc: 'GHS 规范 16 项说明书，重点核验第14项运输信息 (UN3480/3481 类别与包装规范)',
    standard: 'GHS Rev.10 / ISO 11014',
    color: 'teal',
  },
  {
    key: 'transport_appraisal' as const,
    label: '航空 / 海运货物运输条件鉴定书',
    shortLabel: '运输鉴定书',
    required: false,
    desc: 'DGM 或上海化工院等认可机构出具，通常每年换版 (自然年有效)',
    standard: 'IATA DGR 67th / IMDG Code 41-22',
    color: 'blue',
  },
  {
    key: 'drop_test' as const,
    label: '1.2米包装跌落测试报告',
    shortLabel: '1.2m 跌落测试',
    required: false,
    desc: '锂电池包装抗摔抗压合格证明文件',
    standard: 'IATA DGR 包装说明 PI965-PI970',
    color: 'purple',
  },
  {
    key: 'cell_spec' as const,
    label: '电芯规格书 (Cell Specification)',
    shortLabel: '电芯规格书',
    required: false,
    desc: '原厂电芯技术参数规格书 (容量/充放电限制/尺寸)',
    standard: '厂商技术规格',
    color: 'amber',
  },
  {
    key: 'other' as const,
    label: '其他辅助证明 (保函/危包证)',
    shortLabel: '其他材料',
    required: false,
    desc: '危包证、电池原厂一致性声明或授权保函',
    standard: '通用材料',
    color: 'slate',
  },
];

