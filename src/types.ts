export interface LogisticsAttributes {
  modelNumber: string; // 产品型号
  customsBrand: string; // 报关品牌
  packagingMethod: string; // 包装方式 (纸盒, 木架, 袋装, etc.)
  invoicingUnit: string; // 开票单位 (件, 套, 个, etc.)
  invoicingName: string; // 开票品名 (储物柜, 桌面, 桌架, etc.)
  englishDeclarationName: string; // 英文申报名 (LOCKER, CABINET, etc.)
  customsCode: string; // 海关编码 (9403609990)
  isTextile: boolean; // 是否纺织品
  usage: string; // 用途 (储物、置物)
  specialAttributes: string[]; // 特殊品属性 (产品用电, 发货带电池, 带磁, 危险品, 电机, 液体, 异形, 易碎, 以上都不是)
  hasAluminum: boolean; // 是否含铝产品
  hasSteel: boolean; // 是否钢铁产品
  
  // 产品用电相关属性
  isBatteryPowered?: string; // 是否由电池供电
  isExternalPowerSupported?: string; // 是否支持外部供电
  powerSupplyTypeV2?: string; // V2产品供电方式 (不可充电电池供电, 可充电电池供电, 仅外部电源供电, 双模式供电)
  batteryAttribute?: string; // 电池属性
  batteryType?: string; // 电池类型
  batteryCount?: number | string; // 电池数量
  batteryCapacity?: number | string; // 每颗电池容量 (mAh)
  shippingBatteryAttribute?: string; // 发货带电池属性 (不带电池, 纯电池, 带电池, 内置电池, 外置电池)

  // 扩展发货带电池深度参数
  batteryProductRelation?: string; // * 电池与商品关系 / 电池装配类型 (内置电池, 纯电池, 外置电池)
  batteryAssemblyType?: string; // * 电池装配方式 (纯电池, 内置电池, 外置电池)
  shippingBatteryType?: string; // 发货电池类型 (默认继承产品用电电池类型，支持独立修改)
  shippingBatteryModel?: string; // 发货电池规格 (默认继承产品用电电池规格，支持独立修改)
  serviceProviderGoodsType?: string; // 服务商货物属性 (含电池, 纯电, 弱电等)
  batteryPackaging?: string; // * 电池包装 (电池已组装在商品内部, 单独包装等)
  batteryCellOrPack?: string; // * 电池芯 / 电池组 (电池组, 电池芯)
  batteryQuantity?: number | string; // * 电池数量（个）
  singleBatteryWeight?: number | string; // * 单个电池重量 (g)
  totalBatteryWeight?: number | string; // SKU所含电池总重量 (g)
  batteryChargeStatus?: string; // 电池充电状态 (电量低于额定容量的30%, 电量在30%-50%等)
  batteryModel?: string; // 电池规格 (18650等)
  unCode?: string; // UN编码 (UN3480, UN3481, UN3171, UN3536, UN2800, UN3557, UN3556, UN无, UN3496, UN3090, UN3091)
  serviceProviderSyncScope?: string; // 服务商同步范围 (可选保留兼容)

  // 历史数据迁移推导标记（用于提醒复核不确定性字段）
  isBatteryTypeInferred?: boolean; // 电池类型是否由系统推导（待核对）
  batteryTypeInferredReason?: string; // 电池类型推导依据
  isUnCodeInferred?: boolean; // UN编码是否由系统推导（待核对）
  unCodeInferredReason?: string; // UN编码推导依据

  // 危险品相关属性
  hazardousAttribute?: string; // * 危险品属性 (爆炸品(炸药), 压缩气体(氧气、氢气), 易燃液体(汽油、柴油), 易燃固体, 氧化物有机过氧化物, 有毒物质(氰化物), 放射性物质, 腐蚀品(硫酸), 其他危险品(电池组))

  // 液体相关属性
  liquidType?: string; // * 液体类型 (纯液体, 带液体, 膏状, 制冷剂)

  // 其他特殊类型相关属性
  otherSpecialType?: string; // * 其他特殊类型 (刀具, 电子烟, 粉末, 玩具枪弹弓之类的)

  // 产品用电相关属性
  powerSupplyMethod?: string; // 供电方式
  plugSpecification?: string; // 插头规格
  workingVoltage?: number | string; // 工作电压 (V)
  workingCurrent?: number | string; // 工作电流 (A)
  powerWattage?: number | string; // 功率 (W)
  voltageRange?: string; // 可承受电压范围
  batteryNominalVoltage?: number | string; // 电池标称电压 (V)
  singleBatteryEnergy?: number | string; // 单个电池能量 (WH)
  totalBatteryEnergy?: number | string; // 总电池能量 (WH)

  // 双模式/可充电电池专有充电参数（充电方式与外部供电方式分离）
  chargingMethod?: string; // 电池充电方式 (USB充电, Type-C充电, 专用充电底座, 磁吸充电等)
  chargingVoltage?: number | string; // 充电输入电压 (V)
  chargingCurrent?: number | string; // 充电输入电流 (A)
  chargingPower?: number | string; // 充电功率 (W)
  chargingVoltageRange?: string; // 充电可承受电压范围

  // 电池资质与运输安全文件 (SDS / UN38.3 等)
  batteryDocuments?: BatteryDocumentItem[];

  // 发货电池明细控制
  hasMainBatteryShipped?: boolean; // 发货包裹是否包含主体商品电池 (当主体为纯插电/外部供电或无电商品时默认为 false)

  // 随附配件电池明细 (如遥控器电池、备用电池、手柄电池等)
  accessoryBatteries?: AccessoryBatteryItem[];
}

export interface AccessoryBatteryItem {
  id: string;
  name: string; // 配件用途/名称 (如: '遥控器电池', '备用电池', '无线手柄', '感应配件')
  batteryType: string; // 电池类型 (如: '普通干电池 / 碱性电池', '纽扣电池 (锂金属)', '锂电池 (锂离子电池)', '镍氢电池')
  batteryCellOrPack?: string; // 电池芯/组 (如: '电池芯', '电池组')
  batteryPackaging: string; // 电池包装 (如: '已装在配件内部', '随附同箱包装 (与商品包装在一起)', '单独包装')
  unCode: string; // UN编码 (如: 'UN无 (非危普货)', 'UN3091', 'UN3481', 'UN3496')
  quantity: number | string; // 数量 (节/个)
  batteryCapacity?: number | string; // 容量 (mAh)
  batteryNominalVoltage?: number | string; // 标称电压 (V)
  model?: string; // 规格型号 (如: 'AAA (7号)', 'AA (5号)', 'CR2032')
  singleWeight?: number | string; // 单个重量 (g)
}

export type BatteryDocCategory =
  | 'un38_3'
  | 'sds'
  | 'transport_appraisal'
  | 'drop_test'
  | 'cell_spec'
  | 'other';

export interface BatteryDocumentItem {
  id: string;
  category: BatteryDocCategory; // 文件分类
  categoryName: string; // 分类名称
  name: string; // 文件名
  size?: string; // 大小
  uploadTime: string; // 上传时间
  expiryYear?: string; // 有效期限 / 认证年度
  isRequired?: boolean; // 是否为海关/货代必检项
  fileUrl?: string; // 预览地址
  fileType?: 'pdf' | 'image' | 'doc';
  issuer?: string; // 报告签发检测机构
  reportNumber?: string; // 检测报告编号
  status?: 'valid' | 'expiring' | 'pending';
}

export interface CertificationInfo {
  standard: string; // 执行标准
  relevantCert: string; // 产品相关认证
  certFile?: string; // 产品相关认证证书文件名
}

export interface PackagingImageItem {
  reasonOrRemark: string; // 请输入暂不可上传原因或上传图
  imageUrl: string; // 缩略图
  uploaded: boolean;
}

export interface PackagingInfo {
  outerCarton: PackagingImageItem;
  innerFoam: PackagingImageItem;
  packingList: string[]; // 1 x 工具箱, 1 x 用户手册
  remarks: string;
}

export interface VariantData {
  id: string;
  sku: string;
  color: string;
  score: number;
  expanded: boolean;
  activeTab: string;
  packaging: PackagingInfo;
  certification: CertificationInfo;
  logistics: LogisticsAttributes;
  generalInfo?: {
    barcode?: string;
    productName?: string;
    grossWeight?: string;
    netWeight?: string;
    packageSize?: string;
  };
}

export type SidebarMenuKey = 'basic' | 'specs' | 'detail' | 'sales' | 'docs' | 'purchase';
export type InnerTabKey = 'info' | 'structure' | 'performance' | 'label' | 'packaging' | 'certification' | 'logistics';
