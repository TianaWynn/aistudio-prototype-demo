import React, { useRef, useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, ChevronRight, Plus, HelpCircle, Sparkles, AlertCircle, X, Trash2, FileText, ShieldCheck, Tag, Package, BatteryCharging, Shield, Info } from 'lucide-react';
import { VariantData, InnerTabKey, AccessoryBatteryItem } from '../types';
import { BatteryDocUploader } from './BatteryDocUploader';
import { ClearableSelect } from './ClearableSelect';
import {
  SPECIAL_ATTRIBUTES,
  PACKAGING_METHODS,
  INVOICING_UNITS,
  INVOICING_NAMES,
  ENGLISH_NAMES,
  CERTIFICATIONS,
  INNER_TABS,
  POWER_SUPPLY_TYPES_V2,
  POWER_SUPPLY_METHODS,
  PLUG_SPECIFICATIONS,
  BATTERY_ATTRIBUTES,
  BATTERY_TYPES,
  BATTERY_MODELS,
  SHIPPING_BATTERY_ATTRIBUTES,
  BATTERY_ASSEMBLY_TYPES,
  BATTERY_ASSEMBLY_OPTIONS,
  BATTERY_PRODUCT_RELATIONS,
  SERVICE_PROVIDER_GOODS_TYPES,
  BATTERY_PACKAGINGS,
  BATTERY_CELL_OR_PACKS,
  HAZARD_LABELS,
  BATTERY_PACKAGING_MATERIALS,
  UN_CODES,
  SERVICE_PROVIDER_SYNC_SCOPES,
  VOLTAGE_RANGES,
  LIQUID_TYPES,
  HAZARDOUS_ATTRIBUTES,
  OTHER_SPECIAL_TYPES,
  ACCESSORY_BATTERY_NAMES,
  ACCESSORY_BATTERY_TYPES,
  ACCESSORY_BATTERY_PACKAGINGS,
  ACCESSORY_BATTERY_UN_CODES,
} from '../data/mockData';

// 电池装配方式自定义下拉选择器（支持选项注释及高亮交互）
interface BatteryAssemblySelectProps {
  value: string;
  onChange: (val: string) => void;
}

const BatteryAssemblySelect: React.FC<BatteryAssemblySelectProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const currentOption =
    BATTERY_ASSEMBLY_OPTIONS.find((opt) => opt.value === value) ||
    BATTERY_ASSEMBLY_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full h-[28px] pl-2 pr-6 text-xs bg-white border text-left flex items-center justify-between rounded-[2px] cursor-pointer transition-colors relative ${
          isOpen
            ? 'border-[#22a699] ring-2 ring-emerald-50'
            : 'border-[#d9d9d9] hover:border-[#22a699]'
        }`}
      >
        <span className="truncate text-[#262626]">
          {currentOption.label}
        </span>
        <ChevronDown
          size={13}
          className={`absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#22a699]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 w-full min-w-[270px] max-w-[320px] max-h-[220px] overflow-y-auto overscroll-contain bg-white border border-[#d9d9d9] rounded-[4px] shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100 divide-y divide-slate-100">
          {BATTERY_ASSEMBLY_OPTIONS.map((opt) => {
            const isSelected = opt.value === currentOption.value;
            return (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`px-3 py-2 cursor-pointer transition-colors text-left ${
                  isSelected
                    ? 'bg-[#e6f4f2]'
                    : 'hover:bg-[#f8fafc]'
                }`}
              >
                <div className="text-xs font-semibold leading-tight">
                  <span className={isSelected ? 'text-[#0f766e]' : 'text-[#262626]'}>
                    {opt.label}
                  </span>
                </div>
                <div
                  className={`text-[11px] mt-0.5 leading-snug ${
                    isSelected ? 'text-[#0f766e]/80' : 'text-[#595959]'
                  }`}
                >
                  {opt.desc}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// UN 编码下拉选择组件使用统一的 ClearableSelect
const UnCodeSelect = ClearableSelect;

// 根据主体电池信息智能推导UN编码
const deriveUnCodeFromMainBattery = (
  batteryType?: string,
  packaging?: string,
  assemblyType?: string
): string => {
  const isPure = assemblyType === '纯电池' || packaging?.includes('纯电池') || packaging === '纯电池';
  const type = (batteryType || '').toLowerCase();

  if (type.includes('锂金属') || type.includes('纽扣')) {
    return isPure ? 'UN3090' : 'UN3091';
  }
  if (type.includes('铅酸')) {
    return 'UN2800';
  }
  if (type.includes('干电池') || type.includes('碱性') || type.includes('碳性')) {
    return 'UN无';
  }
  if (type.includes('镍氢') || type.includes('镍镉')) {
    return 'UN3496';
  }
  // 默认为锂离子电池 (Lithium-ion)
  return isPure ? 'UN3480' : 'UN3481';
};

interface VariantCardProps {
  variant: VariantData;
  onToggleExpand: (id: string) => void;
  onUpdateVariant: (updated: VariantData) => void;
  onPreviewImage: (url: string, title: string) => void;
  onSyncBatteryDocsToOthers?: (sourceId: string) => void;
  hasOtherBatteryVariants?: boolean;
}

export const VariantCard: React.FC<VariantCardProps> = ({
  variant,
  onToggleExpand,
  onUpdateVariant,
  onPreviewImage,
  onSyncBatteryDocsToOthers,
  hasOtherBatteryVariants,
}) => {
  const cartonFileRef = useRef<HTMLInputElement>(null);
  const foamFileRef = useRef<HTMLInputElement>(null);

  const handleTabClick = (tabKey: InnerTabKey) => {
    onUpdateVariant({
      ...variant,
      activeTab: tabKey,
    });
  };

  const handleLogisticsChange = (field: keyof VariantData['logistics'], value: any) => {
    let updatedLogistics = {
      ...variant.logistics,
      [field]: value,
    };

    // 自动计算 SKU所含电池总重量 (g) = 电池数量 * 单个电池重量
    if (field === 'batteryQuantity' || field === 'singleBatteryWeight') {
      const qty = field === 'batteryQuantity' ? Number(value) || 0 : Number(variant.logistics.batteryQuantity) || 0;
      const weight = field === 'singleBatteryWeight' ? Number(value) || 0 : Number(variant.logistics.singleBatteryWeight) || 0;
      updatedLogistics.totalBatteryWeight = (qty * weight).toFixed(2);
    }

    // 自动计算 单个电池能量 (WH) = (容量 mAh * 标称电压 V) / 1000 以及 总电池能量 (WH) = 单个电池能量 * 电池数量
    if (field === 'batteryCapacity' || field === 'batteryNominalVoltage' || field === 'batteryCount') {
      const cap = field === 'batteryCapacity' ? Number(value) || 0 : Number(variant.logistics.batteryCapacity) || 0;
      const volt = field === 'batteryNominalVoltage' ? Number(value) || 0 : Number(variant.logistics.batteryNominalVoltage ?? 3.7) || 0;
      const cnt = field === 'batteryCount' ? Number(value) || 0 : Number(variant.logistics.batteryCount) || 0;
      
      const singleEnergy = Number(((cap * volt) / 1000).toFixed(2));
      updatedLogistics.singleBatteryEnergy = singleEnergy;
      updatedLogistics.totalBatteryEnergy = Number((singleEnergy * cnt).toFixed(2));
    } else if (field === 'singleBatteryEnergy') {
      const singleE = Number(value) || 0;
      const cnt = Number(variant.logistics.batteryCount) || 1;
      updatedLogistics.totalBatteryEnergy = Number((singleE * cnt).toFixed(2));
    }

    if (field === 'batteryAttribute') {
      if (value === '不可充电' && updatedLogistics.powerSupplyTypeV2 === '充电电池供电') {
        updatedLogistics.powerSupplyTypeV2 = '不可充电电池供电';
      } else if (value === '可充电' && (updatedLogistics.powerSupplyTypeV2 === '不可充电电池供电' || updatedLogistics.powerSupplyTypeV2 === '一次性电池供电')) {
        updatedLogistics.powerSupplyTypeV2 = '充电电池供电';
      }
    }

    onUpdateVariant({
      ...variant,
      logistics: updatedLogistics,
    });
  };

  const handleMultipleLogisticsChanges = (changes: Partial<VariantData['logistics']>) => {
    onUpdateVariant({
      ...variant,
      logistics: {
        ...variant.logistics,
        ...changes,
      },
    });
  };

  const handleAddAccessoryBattery = () => {
    const newAccessory: AccessoryBatteryItem = {
      id: `acc-bat-${Date.now()}`,
      name: '遥控器电池',
      batteryType: '纽扣电池',
      batteryCellOrPack: '电池芯',
      quantity: 1,
      batteryCapacity: 220,
      batteryNominalVoltage: 3.0,
      batteryPackaging: '随附并与商品同箱 (散装随盒配带)',
      unCode: 'UN3091',
      model: 'CR2032',
    };
    const currentList = variant.logistics.accessoryBatteries || [];
    handleLogisticsChange('accessoryBatteries', [...currentList, newAccessory]);
  };

  const handleUpdateAccessoryBattery = (id: string, field: keyof AccessoryBatteryItem, val: any) => {
    const currentList = variant.logistics.accessoryBatteries || [];
    const updated = currentList.map((item) => {
      if (item.id === id) {
        return { ...item, [field]: val };
      }
      return item;
    });
    handleLogisticsChange('accessoryBatteries', updated);
  };

  const handleRemoveAccessoryBattery = (id: string) => {
    const currentList = variant.logistics.accessoryBatteries || [];
    handleLogisticsChange(
      'accessoryBatteries',
      currentList.filter((item) => item.id !== id)
    );
  };

  type PowerTypeV2 = '不可充电电池供电' | '可充电电池供电' | '仅外部电源供电' | '双模式供电';

  const handlePowerTypeV2Change = (type: PowerTypeV2 | string) => {
    let normalizedType: PowerTypeV2 = (type === '双模型供电' || type === '双模供电' || type === '双模式供电') ? '双模式供电' : (type === '充电电池供电' ? '可充电电池供电' : (type === '仅由外部供电' ? '仅外部电源供电' : type as PowerTypeV2));
    let updatedLogistics = { ...variant.logistics, powerSupplyTypeV2: normalizedType };
    if (normalizedType === '不可充电电池供电') {
      updatedLogistics.isBatteryPowered = '是';
      updatedLogistics.isExternalPowerSupported = '否';
      updatedLogistics.batteryAttribute = '不可充电';
    } else if (normalizedType === '可充电电池供电') {
      updatedLogistics.isBatteryPowered = '是';
      updatedLogistics.isExternalPowerSupported = '是';
      updatedLogistics.batteryAttribute = '可充电';
      // 充电电池需要充电/供电方式，以及输入电压、电流、功率等规格
      if (!updatedLogistics.powerSupplyMethod) {
        updatedLogistics.powerSupplyMethod = 'USB供电';
      }
      if (!updatedLogistics.workingVoltage || updatedLogistics.workingVoltage === 0) {
        updatedLogistics.workingVoltage = 5;
      }
      if (!updatedLogistics.workingCurrent || updatedLogistics.workingCurrent === 0) {
        updatedLogistics.workingCurrent = 1;
      }
      if (!updatedLogistics.powerWattage || updatedLogistics.powerWattage === 0) {
        updatedLogistics.powerWattage = 5;
      }
      if (!updatedLogistics.voltageRange) {
        updatedLogistics.voltageRange = '50V以下';
      }
    } else if (normalizedType === '仅外部电源供电') {
      updatedLogistics.isBatteryPowered = '否';
      updatedLogistics.isExternalPowerSupported = '是';
      updatedLogistics.batteryAttribute = '不需要电池';
      updatedLogistics.hasMainBatteryShipped = false;
      if (updatedLogistics.specialAttributes.includes('发货带电池')) {
        const currentAccs = updatedLogistics.accessoryBatteries || [];
        if (currentAccs.length === 0) {
          updatedLogistics.accessoryBatteries = [
            {
              id: `acc_${Date.now()}`,
              name: '遥控器电池',
              batteryType: '纽扣电池',
              quantity: 1,
              batteryPackaging: '随附并与商品同箱 (散装随盒配带)',
              unCode: 'UN3091',
              model: 'CR2032',
            },
          ];
        }
      }
      if (!updatedLogistics.workingVoltage || updatedLogistics.workingVoltage === 0) {
        updatedLogistics.workingVoltage = 110;
      }
      if (!updatedLogistics.workingCurrent || updatedLogistics.workingCurrent === 0) {
        updatedLogistics.workingCurrent = 1;
      }
      if (!updatedLogistics.powerWattage || updatedLogistics.powerWattage === 0) {
        updatedLogistics.powerWattage = 100;
      }
      if (!updatedLogistics.voltageRange) {
        updatedLogistics.voltageRange = '110V-240V';
      }
    } else if (normalizedType === '双模式供电') {
      updatedLogistics.isBatteryPowered = '是';
      updatedLogistics.isExternalPowerSupported = '是';
      if (!updatedLogistics.batteryAttribute) {
        updatedLogistics.batteryAttribute = '可充电';
      }
      // 外部供电参数初始化
      if (!updatedLogistics.powerSupplyMethod) {
        updatedLogistics.powerSupplyMethod = '插头供电';
      }
      if (!updatedLogistics.workingVoltage || updatedLogistics.workingVoltage === 0) {
        updatedLogistics.workingVoltage = 110;
      }
      if (!updatedLogistics.workingCurrent || updatedLogistics.workingCurrent === 0) {
        updatedLogistics.workingCurrent = 1;
      }
      if (!updatedLogistics.powerWattage || updatedLogistics.powerWattage === 0) {
        updatedLogistics.powerWattage = 50;
      }
      if (!updatedLogistics.voltageRange) {
        updatedLogistics.voltageRange = '110V-240V';
      }
      // 电池充电参数初始化（当电池为可充电时）
      if (!updatedLogistics.chargingMethod) {
        updatedLogistics.chargingMethod = 'USB充电 (Type-C / Micro-USB)';
      }
      if (!updatedLogistics.chargingVoltage || updatedLogistics.chargingVoltage === 0) {
        updatedLogistics.chargingVoltage = 5;
      }
      if (!updatedLogistics.chargingCurrent || updatedLogistics.chargingCurrent === 0) {
        updatedLogistics.chargingCurrent = 2;
      }
      if (!updatedLogistics.chargingPower || updatedLogistics.chargingPower === 0) {
        updatedLogistics.chargingPower = 10;
      }
      if (!updatedLogistics.chargingVoltageRange) {
        updatedLogistics.chargingVoltageRange = '5V';
      }
    }
    onUpdateVariant({
      ...variant,
      logistics: updatedLogistics,
    });
  };

  const getPowerTypeV2Value = (): PowerTypeV2 => {
    if (variant.logistics.powerSupplyTypeV2) {
      if (variant.logistics.powerSupplyTypeV2 === '一次性电池供电') {
        return '不可充电电池供电';
      }
      if (variant.logistics.powerSupplyTypeV2 === '充电电池供电') {
        return '可充电电池供电';
      }
      if (variant.logistics.powerSupplyTypeV2 === '仅由外部供电') {
        return '仅外部电源供电';
      }
      if (
        variant.logistics.powerSupplyTypeV2 === '双模型供电' ||
        variant.logistics.powerSupplyTypeV2 === '双模供电' ||
        variant.logistics.powerSupplyTypeV2 === '双模式供电'
      ) {
        return '双模式供电';
      }
      if (
        ['不可充电电池供电', '可充电电池供电', '仅外部电源供电', '双模式供电'].includes(
          variant.logistics.powerSupplyTypeV2 as PowerTypeV2
        )
      ) {
        return variant.logistics.powerSupplyTypeV2 as PowerTypeV2;
      }
    }
    const batteryVal = variant.logistics.isBatteryPowered || '是';
    const externalVal = variant.logistics.isExternalPowerSupported || '否';
    const attr = variant.logistics.batteryAttribute || '可充电';

    if (batteryVal === '否' && externalVal === '是') return '仅外部电源供电';
    if (batteryVal === '是') {
      if (attr === '不可充电') return '不可充电电池供电';
      if (externalVal === '是') {
        return (variant.logistics.powerSupplyTypeV2 === '双模型供电' || variant.logistics.powerSupplyTypeV2 === '双模式供电') ? '双模式供电' : '可充电电池供电';
      }
      return '可充电电池供电';
    }
    return '仅外部电源供电';
  };

  const currentPowerTypeV2 = getPowerTypeV2Value();

  // 供电方式及输入电压/电流/功率/承受电压展示判断：
  // 在需要外部供电或具备充电能力的场景下展示：可充电电池供电、仅外部电源供电、双模式供电
  // 不可充电电池供电（纯干电池/不可充电）无需外部供电及充电参数
  const shouldShowPowerSupplyFields =
    currentPowerTypeV2 === '可充电电池供电' ||
    currentPowerTypeV2 === '仅外部电源供电' ||
    currentPowerTypeV2 === '双模式供电';

  const handleCertificationChange = (field: keyof VariantData['certification'], value: string) => {
    onUpdateVariant({
      ...variant,
      certification: {
        ...variant.certification,
        [field]: value,
      },
    });
  };

  const handlePackagingImageChange = (
    type: 'outerCarton' | 'innerFoam',
    field: 'reasonOrRemark' | 'imageUrl',
    value: string
  ) => {
    onUpdateVariant({
      ...variant,
      packaging: {
        ...variant.packaging,
        [type]: {
          ...variant.packaging[type],
          [field]: value,
          uploaded: field === 'imageUrl' ? Boolean(value) : variant.packaging[type].uploaded,
        },
      },
    });
  };

  const handleFileUpload = (
    type: 'outerCarton' | 'innerFoam',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          handlePackagingImageChange(type, 'imageUrl', event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleSpecialAttr = (attr: string) => {
    const current = variant.logistics.specialAttributes;
    let updated: string[];

    if (attr === '以上都不是') {
      updated = current.includes('以上都不是') ? [] : ['以上都不是'];
    } else {
      const filtered = current.filter((item) => item !== '以上都不是');
      if (filtered.includes(attr)) {
        updated = filtered.filter((item) => item !== attr);
      } else {
        updated = [...filtered, attr];
      }
    }

    const currentPowerType = getPowerTypeV2Value();
    const isMainProductBatteryPowered =
      updated.includes('产品用电') &&
      variant.logistics.isBatteryPowered !== '否' &&
      currentPowerType !== '仅外部电源供电';

    const changes: Partial<VariantData['logistics']> = {
      specialAttributes: updated,
    };

    if (attr === '发货带电池') {
      if (updated.includes('发货带电池')) {
        // 只有选了仅外部电源供电（或非电池供电用电产品），且勾选了发货带电池时，附属电池才会默认出来
        if (!isMainProductBatteryPowered) {
          changes.hasMainBatteryShipped = false;
          const currentAccs = variant.logistics.accessoryBatteries || [];
          if (currentAccs.length === 0) {
            changes.accessoryBatteries = [
              {
                id: `acc_${Date.now()}`,
                name: '遥控器电池',
                batteryType: '纽扣电池',
                quantity: 1,
                batteryPackaging: '随附并与商品同箱 (散装随盒配带)',
                unCode: 'UN3091',
                model: 'CR2032',
              },
            ];
          }
        } else {
          // 主体供电自带电池时，默认不出现附属电池（保持为空数组，页面仅显示添加按钮），发货电池默认为主体电池
          changes.hasMainBatteryShipped = true;
        }
      } else {
        changes.hasMainBatteryShipped = false;
      }
    }

    handleMultipleLogisticsChanges(changes);
  };

  return (
    <div
      id={`variant-card-${variant.sku}`}
      className="bg-white border border-[#e5e7eb] rounded-xs mb-3 shadow-2xs overflow-visible transition-all"
    >
      {/* Header bar */}
      <div
        id={`variant-header-${variant.sku}`}
        onClick={() => onToggleExpand(variant.id)}
        className="flex items-center justify-between px-4 py-2.5 bg-[#e6f4f1] hover:bg-[#dcf0eb] cursor-pointer transition-colors border-b border-[#d8eae5]"
      >
        <div className="flex items-center gap-3">
          <span className="font-semibold text-sm text-[#262626] tracking-wide">
            {variant.sku}
          </span>
          <span className="text-xs text-[#262626] font-medium">{variant.color}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-xs">
            <span className="text-[#595959]">评分: </span>
            <span className="text-[#22a699] font-medium">{variant.score}分</span>
          </div>

          <button
            type="button"
            className="flex items-center gap-0.5 text-xs text-[#1890ff] hover:text-[#40a9ff] font-normal cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(variant.id);
            }}
          >
            <span>查看详情</span>
            {variant.expanded ? (
              <ChevronUp size={14} className="text-[#1890ff]" />
            ) : (
              <ChevronRight size={14} className="text-[#1890ff]" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Body */}
      {variant.expanded && (
        <div className="p-4 bg-white">
          {/* Inner Sub Tabs + Upper Right Packing notes */}
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4 pb-2 border-b border-[#f0f0f0]">
            {/* Sub Tabs */}
            <div className="flex items-center gap-1">
              {INNER_TABS.map((tab) => {
                const isActive = variant.activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    id={`inner-tab-${variant.sku}-${tab.key}`}
                    onClick={() => handleTabClick(tab.key as InnerTabKey)}
                    className={`px-3 py-1 text-xs transition-colors rounded-[2px] cursor-pointer border flex items-center gap-1.5 ${
                      isActive
                        ? 'border-[#22a699] text-[#22a699] font-medium bg-[#f0faf8]'
                        : 'border-[#e8e8e8] text-[#595959] bg-white hover:border-[#22a699] hover:text-[#22a699]'
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Upper Right Packing Notes */}
            <div className="flex flex-col items-end text-xs text-[#595959] pr-2">
              <div className="border border-[#e8e8e8] bg-[#fafafa] rounded-xs px-2.5 py-1.5 min-w-[140px] text-right text-[11px] leading-relaxed shadow-2xs">
                {variant.packaging.packingList.map((item, idx) => (
                  <div key={idx} className="text-[#434343]">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tab Content: 物流属性 */}
          {variant.activeTab === 'logistics' && (
            <div className="space-y-4">
              {/* Packaging Images Row */}
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pb-3 border-b border-[#f5f5f5]">
                {/* 外箱包装图 */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#262626] whitespace-nowrap">
                    <span className="text-[#ef4444] mr-0.5">*</span>
                    外箱包装图
                  </span>
                  <input
                    type="text"
                    placeholder="请输入暂不可上传原因或上传图"
                    value={variant.packaging.outerCarton.reasonOrRemark}
                    onChange={(e) =>
                      handlePackagingImageChange('outerCarton', 'reasonOrRemark', e.target.value)
                    }
                    className="w-[200px] sm:w-[220px] h-[28px] px-2 text-xs border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] placeholder-[#bfbfbf]"
                  />
                  {variant.packaging.outerCarton.imageUrl && (
                    <div
                      className="w-[28px] h-[28px] border border-[#d9d9d9] rounded-[2px] overflow-hidden cursor-pointer hover:opacity-80 transition-opacity bg-slate-50 flex items-center justify-center"
                      onClick={() =>
                        onPreviewImage(
                          variant.packaging.outerCarton.imageUrl,
                          `${variant.sku} - 外箱包装图`
                        )
                      }
                      title="点击查看大图"
                    >
                      <img
                        src={variant.packaging.outerCarton.imageUrl}
                        alt="外箱包装图"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                  <input
                    type="file"
                    ref={cartonFileRef}
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFileUpload('outerCarton', e)}
                  />
                  <button
                    type="button"
                    onClick={() => cartonFileRef.current?.click()}
                    className="w-[28px] h-[28px] border border-[#d9d9d9] hover:border-[#22a699] rounded-[2px] flex items-center justify-center text-slate-400 hover:text-[#22a699] cursor-pointer transition-colors bg-white"
                    title="上传图片"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* 内托/泡沫图 */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#262626] whitespace-nowrap">
                    <span className="text-[#ef4444] mr-0.5">*</span>
                    内托/泡沫图
                  </span>
                  <input
                    type="text"
                    placeholder="请输入暂不可上传原因或上传图"
                    value={variant.packaging.innerFoam.reasonOrRemark}
                    onChange={(e) =>
                      handlePackagingImageChange('innerFoam', 'reasonOrRemark', e.target.value)
                    }
                    className="w-[200px] sm:w-[220px] h-[28px] px-2 text-xs border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] placeholder-[#bfbfbf]"
                  />
                  {variant.packaging.innerFoam.imageUrl && (
                    <div
                      className="w-[28px] h-[28px] border border-[#d9d9d9] rounded-[2px] overflow-hidden cursor-pointer hover:opacity-80 transition-opacity bg-slate-50 flex items-center justify-center"
                      onClick={() =>
                        onPreviewImage(
                          variant.packaging.innerFoam.imageUrl,
                          `${variant.sku} - 内托/泡沫图`
                        )
                      }
                      title="点击查看大图"
                    >
                      <img
                        src={variant.packaging.innerFoam.imageUrl}
                        alt="内托泡沫图"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                  <input
                    type="file"
                    ref={foamFileRef}
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFileUpload('innerFoam', e)}
                  />
                  <button
                    type="button"
                    onClick={() => foamFileRef.current?.click()}
                    className="w-[28px] h-[28px] border border-[#d9d9d9] hover:border-[#22a699] rounded-[2px] flex items-center justify-center text-slate-400 hover:text-[#22a699] cursor-pointer transition-colors bg-white"
                    title="上传图片"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {/* 认证信息 Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[#262626]">认证信息</h4>
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                  {/* 执行标准 */}
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#595959] w-[60px] text-right">执行标准</label>
                    <input
                      type="text"
                      placeholder="请输入"
                      value={variant.certification.standard}
                      onChange={(e) => handleCertificationChange('standard', e.target.value)}
                      className="w-[220px] h-[28px] px-2 text-xs border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] placeholder-[#bfbfbf]"
                    />
                  </div>

                  {/* 产品相关认证证书 (带正方形加号上传按钮) */}
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#595959] flex items-center gap-0.5">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      <span>产品相关认证证书</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <div className="relative">
                        <select
                          value={variant.certification.relevantCert || '无，我方申请FCC-SDOC声明'}
                          onChange={(e) => handleCertificationChange('relevantCert', e.target.value)}
                          className="appearance-none w-[200px] sm:w-[220px] h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626] truncate"
                        >
                          <option value="">请选择</option>
                          {CERTIFICATIONS.map((cert) => (
                            <option key={cert} value={cert}>
                              {cert}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={13}
                          className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                        />
                      </div>

                      {/* 未上传证书时显示正方形 [ + ] 按钮，已上传时隐藏加号直接显示文件标签 */}
                      {variant.certification.certFile ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#0f766e] bg-[#e6f4f2] h-[28px] px-2 rounded-[2px] border border-[#ccfbf1] shadow-2xs">
                          <FileText size={12} />
                          <span className="max-w-[120px] truncate" title={variant.certification.certFile}>
                            {variant.certification.certFile}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCertificationChange('certFile', '')}
                            className="text-[#0f766e]/60 hover:text-red-500 ml-0.5 cursor-pointer"
                            title="删除文件"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ) : (
                        <div className="relative">
                          <input
                            type="file"
                            id={`cert-upload-${variant.id}`}
                            className="hidden"
                            accept=".pdf,.doc,.docx,.jpg,.png"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                const fileName = e.target.files[0].name;
                                handleCertificationChange('certFile', fileName);
                              }
                            }}
                          />
                          <label
                            htmlFor={`cert-upload-${variant.id}`}
                            className="w-[28px] h-[28px] border border-[#d9d9d9] hover:border-[#22a699] hover:text-[#22a699] active:bg-slate-50 text-slate-500 rounded-[2px] bg-white flex items-center justify-center cursor-pointer transition-colors shrink-0 shadow-2xs"
                            title="点击上传认证证书/声明附件"
                          >
                            <Plus size={15} strokeWidth={1.75} />
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 物流属性 Section */}
              <div className="space-y-3 pt-1">
                <h4 className="text-xs font-semibold text-[#262626]">物流属性</h4>

                {/* Row 1: 产品型号, 报关品牌, 包装方式 */}
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#262626] w-[60px] text-right whitespace-nowrap">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      产品型号
                    </label>
                    <input
                      type="text"
                      value={variant.logistics.modelNumber}
                      onChange={(e) => handleLogisticsChange('modelNumber', e.target.value)}
                      className="w-[220px] h-[28px] px-2 text-xs border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px]"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#595959] w-[72px] text-right whitespace-nowrap">
                      报关品牌
                    </label>
                    <input
                      type="text"
                      placeholder="请输入"
                      value={variant.logistics.customsBrand}
                      onChange={(e) => handleLogisticsChange('customsBrand', e.target.value)}
                      className="w-[220px] h-[28px] px-2 text-xs border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] placeholder-[#bfbfbf]"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#262626] whitespace-nowrap">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      包装方式
                    </label>
                    <div className="relative">
                      <select
                        value={variant.logistics.packagingMethod}
                        onChange={(e) => handleLogisticsChange('packagingMethod', e.target.value)}
                        className="appearance-none w-[160px] h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                      >
                        {PACKAGING_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={13}
                        className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Row 2: 开票单位, 开票品名, 英文申报名, 海关编码 */}
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#595959] w-[60px] text-right whitespace-nowrap">
                      开票单位
                    </label>
                    <div className="relative">
                      <select
                        value={variant.logistics.invoicingUnit}
                        onChange={(e) => handleLogisticsChange('invoicingUnit', e.target.value)}
                        className="appearance-none w-[100px] h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                      >
                        {INVOICING_UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={13}
                        className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#595959] w-[72px] text-right whitespace-nowrap">
                      开票品名
                    </label>
                    <div className="relative">
                      <select
                        value={variant.logistics.invoicingName}
                        onChange={(e) => handleLogisticsChange('invoicingName', e.target.value)}
                        className="appearance-none w-[140px] h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                      >
                        {INVOICING_NAMES.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={13}
                        className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#595959] whitespace-nowrap">
                      英文申报名
                    </label>
                    <div className="relative">
                      <select
                        value={variant.logistics.englishDeclarationName}
                        onChange={(e) =>
                          handleLogisticsChange('englishDeclarationName', e.target.value)
                        }
                        className="appearance-none w-[130px] h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                      >
                        {ENGLISH_NAMES.map((en) => (
                          <option key={en} value={en}>
                            {en}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={13}
                        className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#595959] whitespace-nowrap">海关编码</label>
                    <input
                      type="text"
                      disabled
                      value={variant.logistics.customsCode}
                      className="w-[200px] h-[28px] px-2 text-xs border border-[#e5e5e5] bg-[#f5f5f5] text-[#8c8c8c] rounded-[2px] cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Row 3: 是否纺织品, 用途 */}
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                  <div className="flex items-center gap-3">
                    <label className="text-xs text-[#262626] whitespace-nowrap">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      是否纺织品
                    </label>
                    <div className="flex items-center gap-4 text-xs text-[#262626]">
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={`isTextile-${variant.sku}`}
                          checked={variant.logistics.isTextile === true}
                          onChange={() => handleLogisticsChange('isTextile', true)}
                          className="accent-[#22a699] cursor-pointer"
                        />
                        <span>是</span>
                      </label>
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={`isTextile-${variant.sku}`}
                          checked={variant.logistics.isTextile === false}
                          onChange={() => handleLogisticsChange('isTextile', false)}
                          className="accent-[#22a699] cursor-pointer"
                        />
                        <span>否</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#262626] whitespace-nowrap">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      用途
                    </label>
                    <input
                      type="text"
                      value={variant.logistics.usage}
                      onChange={(e) => handleLogisticsChange('usage', e.target.value)}
                      className="w-[240px] sm:w-[280px] h-[28px] px-2 text-xs border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px]"
                    />
                  </div>
                </div>

                {/* Row 4: 特殊品属性 */}
                <div className="flex items-start gap-3">
                  <div className="text-right">
                    <span className="text-xs text-[#262626] whitespace-nowrap">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      特殊品属性
                    </span>
                    {!variant.logistics.specialAttributes.length && (
                      <span className="text-[#ef4444] text-[11px] block mt-0.5">请选择</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5">
                    {SPECIAL_ATTRIBUTES.map((attr) => {
                      const isChecked = variant.logistics.specialAttributes.includes(attr);
                      return (
                        <label
                          key={attr}
                          className={`inline-flex items-center gap-1.5 text-xs cursor-pointer select-none ${
                            isChecked ? 'text-[#22a699] font-medium' : 'text-[#262626]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleSpecialAttr(attr)}
                            className="accent-[#22a699] rounded-[2px] cursor-pointer w-3.5 h-3.5"
                          />
                          <span>{attr}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Conditional Fields: When "产品用电" is selected */}
                {variant.logistics.specialAttributes.includes('产品用电') && (
                  <div className="bg-[#fafcfc] border border-[#d3ebe7] p-3 rounded-[3px] space-y-3.5 mt-1">
                    {/* Row 1: 供电基础信息 (产品供电方式直选) */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <label className="text-xs text-[#262626] whitespace-nowrap min-w-[90px]">
                          <span className="text-[#ef4444] mr-0.5">*</span>
                          产品供电方式
                        </label>
                        <div className="relative flex-1 min-w-[160px] max-w-[200px] group/select">
                          <select
                            value={getPowerTypeV2Value()}
                            onChange={(e) => handlePowerTypeV2Change(e.target.value as PowerTypeV2)}
                            title={
                              getPowerTypeV2Value() === '双模式供电'
                                ? '产品既能靠电池运行，也能由外部电源独立供电运行；外接电源仅用于给电池充电的，不属于双模式。'
                                : undefined
                            }
                            className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                          >
                            {POWER_SUPPLY_TYPES_V2.map((opt) => (
                              <option
                                key={opt}
                                value={opt}
                                title={
                                  opt === '双模式供电'
                                    ? '产品既能靠电池运行，也能由外部电源独立供电运行；外接电源仅用于给电池充电的，不属于双模式。'
                                    : undefined
                                }
                              >
                                {opt}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={13}
                            className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                          />

                          {/* 鼠标悬浮在选中的双模式供电下拉框上时展示浮层提示 */}
                          {getPowerTypeV2Value() === '双模式供电' && (
                            <div className="absolute left-0 bottom-full mb-1.5 hidden group-hover/select:block z-50 w-max max-w-[360px] p-2.5 bg-[#1f2937] text-white text-[11px] leading-relaxed rounded shadow-lg pointer-events-none">
                              <div className="font-semibold text-emerald-400 mb-0.5">💡 双模式供电定义：</div>
                              <div className="text-slate-200">
                                产品既能靠电池运行，也能由外部电源独立供电运行；外接电源仅用于给电池充电的，不属于双模式。
                              </div>
                              <div className="absolute top-full left-6 border-4 border-transparent border-t-[#1f2937]" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 选中双模式供电时的清晰温和提示 */}
                      {getPowerTypeV2Value() === '双模式供电' && (
                        <div className="text-[11px] text-[#0f766e] bg-[#e6f4f2] px-2.5 py-1 rounded-[2px] border border-[#ccfbf1] flex items-center gap-1 shrink-0">
                          <span>💡 <strong>双模式说明：</strong>产品既能靠电池运行，也能由外部电源独立供电运行；外接电源仅用于给电池充电的，不属于双模式。</span>
                        </div>
                      )}
                    </div>

                    {/* Battery details rows when isBatteryPowered !== '否' */}
                    {variant.logistics.isBatteryPowered !== '否' && (
                      <>
                        {/* Row 2: 电池属性, 电池芯/组, 电池类型, 电池规格, 电池数量 */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
                          {/* 电池属性 */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[65px]">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              电池属性
                            </label>
                            <div className="relative flex-1 min-w-[90px]">
                              <select
                                value={variant.logistics.batteryAttribute || '可充电'}
                                onChange={(e) =>
                                  handleLogisticsChange('batteryAttribute', e.target.value)
                                }
                                className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                              >
                                {BATTERY_ATTRIBUTES.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                size={13}
                                className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                              />
                            </div>
                          </div>

                          {/* * 电池芯 / 电池组 */}
                          <div className="flex items-center gap-1.5">
                            <label 
                              className="flex items-center text-xs text-[#262626] whitespace-nowrap min-w-[70px]"
                              title="电池芯：SKU内使用的是单个独立电芯，未由多个电芯组合。&#10;电池组：SKU内使用的电池由多个电芯组合而成，如电池包、电池组。"
                            >
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              <span>电池芯/组</span>
                              <div className="relative group ml-1 inline-flex items-center">
                                <HelpCircle 
                                  size={12} 
                                  className="text-slate-400 hover:text-[#22a699] cursor-help transition-colors" 
                                  title="电池芯：SKU内使用的是单个独立电芯，未由多个电芯组合。&#10;电池组：SKU内使用的电池由多个电芯组合而成，如电池包、电池组。"
                                />
                                {/* 悬浮提示气泡 (Hover Tooltip) */}
                                <div className="absolute left-0 bottom-full mb-1.5 hidden group-hover:block z-50 w-max max-w-[380px] p-2.5 bg-[#1f2937] text-white text-[11px] leading-relaxed rounded shadow-lg pointer-events-none whitespace-nowrap">
                                  <div className="space-y-1 text-slate-200">
                                    <p><strong className="text-white">电池芯：</strong>SKU内使用的是单个独立电芯，未由多个电芯组合。</p>
                                    <p><strong className="text-white">电池组：</strong>SKU内使用的电池由多个电芯组合而成，如电池包、电池组。</p>
                                  </div>
                                  {/* 箭头小三角 */}
                                  <div className="absolute top-full left-4 border-4 border-transparent border-t-[#1f2937]" />
                                </div>
                              </div>
                            </label>
                            <div className="relative flex-1 min-w-[90px]">
                              <select
                                value={variant.logistics.batteryCellOrPack || '电池组'}
                                onChange={(e) =>
                                  handleLogisticsChange('batteryCellOrPack', e.target.value)
                                }
                                className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                              >
                                {BATTERY_CELL_OR_PACKS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                size={13}
                                className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                              />
                            </div>
                          </div>

                          {/* 电池类型 */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[65px] flex items-center gap-1">
                              <span><span className="text-[#ef4444] mr-0.5">*</span>电池类型</span>
                            </label>
                            <div className="relative flex-1 min-w-[90px]">
                              {variant.logistics.batteryType && !BATTERY_TYPES.includes(variant.logistics.batteryType) ? (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="text"
                                    placeholder="输入电池类型"
                                    value={variant.logistics.batteryType}
                                    onChange={(e) => handleLogisticsChange('batteryType', e.target.value)}
                                    className="w-full h-[28px] px-2 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleLogisticsChange('batteryType', '锂离子电池')}
                                    className="text-[11px] text-[#22a699] hover:underline whitespace-nowrap"
                                  >
                                    列表
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <select
                                    value={variant.logistics.batteryType || '锂离子电池'}
                                    onChange={(e) => {
                                      const newType = e.target.value === '其他（请手动填写）' ? '其他类型' : e.target.value;
                                      handleLogisticsChange('batteryType', newType);
                                      // 智能协同更新 UN 编码
                                      if (newType.includes('锂金属') && (!variant.logistics.unCode || variant.logistics.unCode === 'UN3481')) {
                                        handleLogisticsChange('unCode', 'UN3091');
                                      } else if (newType.includes('铅酸') && (!variant.logistics.unCode || variant.logistics.unCode === 'UN3481' || variant.logistics.unCode === 'UN3091')) {
                                        handleLogisticsChange('unCode', 'UN2800');
                                      }
                                    }}
                                    className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626] truncate"
                                  >
                                    {BATTERY_TYPES.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDown
                                    size={13}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                                  />
                                </>
                              )}
                            </div>
                          </div>

                          {/* 电池规格 (不必填，可叉掉，同UN编码) */}
                          <div className="flex items-center gap-1.5 min-w-0">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[65px] shrink-0">
                              电池规格
                            </label>
                            <ClearableSelect
                              value={variant.logistics.batteryModel || ''}
                              onChange={(val) => handleLogisticsChange('batteryModel', val)}
                              options={BATTERY_MODELS}
                              placeholder=""
                              dropdownClassName="min-w-[140px] max-w-[200px]"
                            />
                          </div>

                          {/* 电池数量 */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[65px]">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              电池数量
                            </label>
                            <div className="relative flex-1 min-w-[80px] inline-flex items-center">
                              <input
                                type="number"
                                min="0"
                                value={variant.logistics.batteryCount ?? 1}
                                onChange={(e) =>
                                  handleLogisticsChange('batteryCount', Number(e.target.value) || 0)
                                }
                                className="w-full h-[28px] pl-2 pr-5 text-xs text-center border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <div className="absolute right-0 top-0 bottom-0 w-4 flex flex-col border-l border-[#d9d9d9]">
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'batteryCount',
                                      (Number(variant.logistics.batteryCount) || 0) + 1
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 border-b border-[#e5e5e5] cursor-pointer"
                                >
                                  <ChevronUp size={10} />
                                </button>
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'batteryCount',
                                      Math.max(0, (Number(variant.logistics.batteryCount) || 0) - 1)
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 cursor-pointer"
                                >
                                  <ChevronDown size={10} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Row 3 (在电池属性这行下面显示): 每颗电池容量, 电池标称电压, 单个电池能量(只读), 总电池能量(只读) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
                          {/* 每颗电池容量 */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[65px] flex items-center gap-0.5">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              <span>容量</span>
                              <span className="text-[#8c8c8c] text-[11px]">(mAh)</span>
                            </label>
                            <div className="relative flex-1 min-w-[80px] inline-flex items-center">
                              <input
                                type="number"
                                min="0"
                                value={variant.logistics.batteryCapacity ?? 2500}
                                onChange={(e) =>
                                  handleLogisticsChange(
                                    'batteryCapacity',
                                    Number(e.target.value) || 0
                                  )
                                }
                                className="w-full h-[28px] pl-2 pr-5 text-xs text-center border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <div className="absolute right-0 top-0 bottom-0 w-4 flex flex-col border-l border-[#d9d9d9]">
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'batteryCapacity',
                                      (Number(variant.logistics.batteryCapacity) || 0) + 100
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 border-b border-[#e5e5e5] cursor-pointer"
                                >
                                  <ChevronUp size={10} />
                                </button>
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'batteryCapacity',
                                      Math.max(
                                        0,
                                        (Number(variant.logistics.batteryCapacity) || 0) - 100
                                      )
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 cursor-pointer"
                                >
                                  <ChevronDown size={10} />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* 电池标称电压 (V) */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[65px] flex items-center gap-0.5">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              <span>标称电压</span>
                              <span className="text-[#8c8c8c] text-[11px]">(V)</span>
                              <div className="relative group/vtip inline-flex items-center">
                                <HelpCircle
                                  size={12}
                                  className="text-slate-400 hover:text-slate-600 cursor-help transition-colors"
                                />
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover/vtip:block z-50 w-[260px] p-2.5 bg-[#1f2937] text-white text-[11px] leading-relaxed rounded shadow-xl pointer-events-none text-left whitespace-normal break-words font-normal">
                                  填写电池本身的标称电压，单位为 V。电池组/电池包填写整组标称电压，非单颗电芯电压。
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1f2937]" />
                                </div>
                              </div>
                            </label>
                            <div className="relative flex-1 min-w-[80px] inline-flex items-center">
                              <input
                                type="number"
                                min="0"
                                step="0.1"
                                value={variant.logistics.batteryNominalVoltage ?? 3.7}
                                onChange={(e) =>
                                  handleLogisticsChange('batteryNominalVoltage', Number(e.target.value) || 0)
                                }
                                className="w-full h-[28px] pl-2 pr-5 text-xs text-center border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <div className="absolute right-0 top-0 bottom-0 w-4 flex flex-col border-l border-[#d9d9d9]">
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'batteryNominalVoltage',
                                      Number(((Number(variant.logistics.batteryNominalVoltage) || 0) + 0.1).toFixed(1))
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 border-b border-[#e5e5e5] cursor-pointer"
                                >
                                  <ChevronUp size={10} />
                                </button>
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'batteryNominalVoltage',
                                      Math.max(
                                        0,
                                        Number(((Number(variant.logistics.batteryNominalVoltage) || 0) - 0.1).toFixed(1))
                                      )
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 cursor-pointer"
                                >
                                  <ChevronDown size={10} />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* 单个电池能量 (WH) - 系统字段置灰只读 */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#595959] whitespace-nowrap min-w-[65px] flex items-center gap-0.5">
                              <span>单个能量</span>
                              <span className="text-[#8c8c8c] text-[11px]">(WH)</span>
                              <HelpCircle size={11} className="text-slate-400 cursor-help" title="系统计算公式：(容量 mAh × 标称电压 V) / 1000" />
                            </label>
                            <div className="relative flex-1 min-w-[80px]">
                              <input
                                type="text"
                                readOnly
                                tabIndex={-1}
                                value={
                                  (
                                    ((Number(variant.logistics.batteryCapacity ?? 2500) || 0) *
                                      (Number(variant.logistics.batteryNominalVoltage ?? 3.7) || 0)) /
                                    1000
                                  ).toFixed(2)
                                }
                                className="w-full h-[28px] px-2 text-xs text-center font-medium bg-[#f5f5f5] text-[#595959] border border-[#d9d9d9] rounded-[2px] cursor-not-allowed select-none"
                                title="系统自动计算，不可修改"
                              />
                            </div>
                          </div>

                          {/* 总电池能量 (WH) - 系统字段置灰只读 */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#595959] whitespace-nowrap min-w-[65px] flex items-center gap-0.5">
                              <span>总能量</span>
                              <span className="text-[#8c8c8c] text-[11px]">(WH)</span>
                              <HelpCircle size={11} className="text-slate-400 cursor-help" title="系统计算公式：单个电池能量 × 电池数量" />
                            </label>
                            <div className="relative flex-1 min-w-[80px]">
                              <input
                                type="text"
                                readOnly
                                tabIndex={-1}
                                value={
                                  (
                                    (((Number(variant.logistics.batteryCapacity ?? 2500) || 0) *
                                      (Number(variant.logistics.batteryNominalVoltage ?? 3.7) || 0)) /
                                      1000) *
                                    (Number(variant.logistics.batteryCount ?? 1) || 0)
                                  ).toFixed(2)
                                }
                                className="w-full h-[28px] px-2 text-xs text-center font-medium bg-[#f5f5f5] text-[#595959] border border-[#d9d9d9] rounded-[2px] cursor-not-allowed select-none"
                                title="系统自动计算，不可修改"
                              />
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Row 4 & 5: 供电与充电参数配置 */}
                    {shouldShowPowerSupplyFields && (
                      <div className="space-y-3">
                        {/* Row 4: 供电方式/充电方式, 插头规格 (插头规格常驻展示，非插头充电时不作为必填) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
                          {/* 供电方式 / 充电方式 */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[90px]">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              <span>{currentPowerTypeV2 === '可充电电池供电' ? '充电方式' : '供电方式'}</span>
                            </label>
                            <div className="relative flex-1 min-w-[100px]">
                              <select
                                value={
                                  variant.logistics.powerSupplyMethod ||
                                  (currentPowerTypeV2 === '可充电电池供电' ? 'USB供电' : '插头供电')
                                }
                                onChange={(e) => {
                                  const newMethod = e.target.value;
                                  if (newMethod.includes('插头') && !variant.logistics.plugSpecification) {
                                    handleMultipleLogisticsChanges({
                                      powerSupplyMethod: newMethod,
                                      plugSpecification: '美规',
                                    });
                                  } else {
                                    handleLogisticsChange('powerSupplyMethod', newMethod);
                                  }
                                }}
                                className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                              >
                                {POWER_SUPPLY_METHODS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                size={13}
                                className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                              />
                            </div>
                          </div>

                          {/* 插头规格 (正常框框，无不必填字样，无选填注释，选插头供电时红星必填，平时无星号) */}
                          {(() => {
                            const selectedMethod =
                              variant.logistics.powerSupplyMethod ||
                              (currentPowerTypeV2 === '可充电电池供电' ? 'USB供电' : '插头供电');
                            const isPlugSelected = selectedMethod.includes('插头');

                            return (
                              <div className="flex items-center gap-1.5">
                                <label className="text-xs text-[#262626] whitespace-nowrap min-w-[65px] flex items-center">
                                  {isPlugSelected && (
                                    <span className="text-[#ef4444] mr-0.5">*</span>
                                  )}
                                  <span>插头规格</span>
                                </label>
                                <div className="relative flex-1 min-w-[100px]">
                                  <select
                                    value={variant.logistics.plugSpecification || '美规'}
                                    onChange={(e) =>
                                      handleLogisticsChange('plugSpecification', e.target.value)
                                    }
                                    className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                                  >
                                    {PLUG_SPECIFICATIONS.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDown
                                    size={13}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                                  />
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* Row 5: 额定输入电压 (V), 额定输入电流 (A), 额定功率 (W), 可承受电压范围 */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
                          {/* 额定输入电压 (V) */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[90px] flex items-center gap-1">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              <span>额定输入电压</span>
                              <span className="text-[#8c8c8c] text-[11px]">(V)</span>
                            </label>
                            <div className="relative flex-1 min-w-[80px] inline-flex items-center">
                              <input
                                type="number"
                                min="0"
                                value={variant.logistics.workingVoltage ?? 5}
                                onChange={(e) =>
                                  handleLogisticsChange('workingVoltage', Number(e.target.value) || 0)
                                }
                                className="w-full h-[28px] pl-2 pr-5 text-xs text-center border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-[#262626]"
                              />
                              <div className="absolute right-0 top-0 bottom-0 w-4 flex flex-col border-l border-[#d9d9d9]">
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'workingVoltage',
                                      (Number(variant.logistics.workingVoltage) || 0) + 1
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 border-b border-[#e5e5e5] cursor-pointer"
                                >
                                  <ChevronUp size={10} />
                                </button>
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'workingVoltage',
                                      Math.max(0, (Number(variant.logistics.workingVoltage) || 0) - 1)
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 cursor-pointer"
                                >
                                  <ChevronDown size={10} />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* 额定输入电流 (A) */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[90px] flex items-center gap-1">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              <span>额定输入电流</span>
                              <span className="text-[#8c8c8c] text-[11px]">(A)</span>
                            </label>
                            <div className="relative flex-1 min-w-[80px] inline-flex items-center">
                              <input
                                type="number"
                                min="0"
                                step="0.1"
                                value={variant.logistics.workingCurrent ?? 1}
                                onChange={(e) =>
                                  handleLogisticsChange('workingCurrent', Number(e.target.value) || 0)
                                }
                                className="w-full h-[28px] pl-2 pr-5 text-xs text-center border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-[#262626]"
                              />
                              <div className="absolute right-0 top-0 bottom-0 w-4 flex flex-col border-l border-[#d9d9d9]">
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'workingCurrent',
                                      Number(((Number(variant.logistics.workingCurrent) || 0) + 0.5).toFixed(2))
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 border-b border-[#e5e5e5] cursor-pointer"
                                >
                                  <ChevronUp size={10} />
                                </button>
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'workingCurrent',
                                      Math.max(
                                        0,
                                        Number(((Number(variant.logistics.workingCurrent) || 0) - 0.5).toFixed(2))
                                      )
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 cursor-pointer"
                                >
                                  <ChevronDown size={10} />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* 额定功率 (W) */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[75px] flex items-center gap-1">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              <span>额定功率</span>
                              <span className="text-[#8c8c8c] text-[11px]">(W)</span>
                            </label>
                            <div className="relative flex-1 min-w-[80px] inline-flex items-center">
                              <input
                                type="number"
                                min="0"
                                value={variant.logistics.powerWattage ?? 5}
                                onChange={(e) =>
                                  handleLogisticsChange('powerWattage', Number(e.target.value) || 0)
                                }
                                className="w-full h-[28px] pl-2 pr-5 text-xs text-center border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-[#262626]"
                              />
                              <div className="absolute right-0 top-0 bottom-0 w-4 flex flex-col border-l border-[#d9d9d9]">
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'powerWattage',
                                      (Number(variant.logistics.powerWattage) || 0) + 5
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 border-b border-[#e5e5e5] cursor-pointer"
                                >
                                  <ChevronUp size={10} />
                                </button>
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() =>
                                    handleLogisticsChange(
                                      'powerWattage',
                                      Math.max(0, (Number(variant.logistics.powerWattage) || 0) - 5)
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center hover:bg-slate-100 text-slate-500 cursor-pointer"
                                >
                                  <ChevronDown size={10} />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* 可承受电压范围 */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-xs text-[#262626] whitespace-nowrap min-w-[90px] flex items-center gap-1">
                              <span className="text-[#ef4444] mr-0.5">*</span>
                              <span>可承受电压范围</span>
                            </label>
                            <div className="relative flex-1 min-w-[100px]">
                              <select
                                value={variant.logistics.voltageRange || (currentPowerTypeV2 === '可充电电池供电' ? '50V以下' : '110V-240V')}
                                onChange={(e) =>
                                  handleLogisticsChange('voltageRange', e.target.value)
                                }
                                className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                              >
                                {VOLTAGE_RANGES.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                size={13}
                                className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Conditional Fields: When "发货带电池" is selected */}
                {variant.logistics.specialAttributes.includes('发货带电池') &&
                  (() => {
                    const accessoryList = variant.logistics.accessoryBatteries || [];

                    // 当前装配方式
                    const currentAssemblyType =
                      variant.logistics.batteryAssemblyType === '纯电池' || variant.logistics.batteryProductRelation === '纯电池'
                        ? '纯电池'
                        : variant.logistics.batteryAssemblyType === '外置电池' || variant.logistics.batteryProductRelation === '外置电池'
                        ? '外置电池'
                        : variant.logistics.batteryAssemblyType === '内置电池' || variant.logistics.batteryProductRelation === '内置电池'
                        ? '内置电池'
                        : '纯电池';

                    // 根据主体电池推导当前UN编码
                    const inferredMainUnCode = deriveUnCodeFromMainBattery(
                      variant.logistics.batteryType,
                      currentAssemblyType,
                      currentAssemblyType
                    );
                    const currentUnCode =
                      variant.logistics.unCode !== undefined
                        ? variant.logistics.unCode
                        : inferredMainUnCode;

                    return (
                      <div className="bg-[#f8fafc] border border-[#d9e6e3] p-2.5 rounded-[2px] mt-1 space-y-2 text-xs">
                          {/* 1. 发货带电主要声明维度 (电池装配方式 + UN 编码 + 电池资质文件 同行展示，资质文件与说明为单字段统一设计) */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
                            {/* 1.1 * 电池装配方式 (无悬浮解释图标，整洁对齐) */}
                            <div className="flex items-center gap-1.5 min-w-0">
                              <label className="text-xs text-[#262626] whitespace-nowrap min-w-[76px] shrink-0">
                                <span className="text-[#ef4444] mr-0.5">*</span>电池装配方式
                              </label>
                              <BatteryAssemblySelect
                                value={currentAssemblyType}
                                onChange={(val) => {
                                  let packaging = '电池已组装在商品内部 (如手机/平板)';
                                  if (val === '纯电池') {
                                    packaging = '商品本身就是纯电池 (如充电宝/储能电源)';
                                  } else if (val === '外置电池') {
                                    packaging = '电池随附并与商品同箱 (如可拆除电池的玩具)';
                                  }
                                  const autoUn = deriveUnCodeFromMainBattery(
                                    variant.logistics.batteryType,
                                    val,
                                    val
                                  );
                                  handleMultipleLogisticsChanges({
                                    batteryAssemblyType: val,
                                    batteryProductRelation: val,
                                    batteryPackaging: packaging,
                                    unCode: autoUn,
                                  });
                                }}
                              />
                            </div>

                            {/* 1.2 UN 编码 (下拉选项与叉叉集成在一起，可下拉也可叉掉) */}
                            <div className="flex items-center gap-1.5 min-w-0">
                              <label
                                className="text-xs text-[#262626] whitespace-nowrap min-w-[55px] shrink-0 flex items-center gap-0.5"
                                title="UN编码用于危险品运输申报，最终以该产品的鉴定报告为准；不确定时可不填，留空不影响提交"
                              >
                                <span>UN 编码</span>
                                <div className="relative group/untip inline-flex items-center">
                                  <HelpCircle
                                    size={12}
                                    className="text-slate-400 hover:text-slate-600 cursor-help transition-colors"
                                  />
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover/untip:block z-50 w-[260px] p-2.5 bg-[#1f2937] text-white text-[11px] leading-relaxed rounded shadow-xl pointer-events-none text-left whitespace-normal break-words font-normal">
                                    UN编码用于危险品运输申报，最终以该产品的鉴定报告为准；不确定时可不填，留空不影响提交
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1f2937]" />
                                  </div>
                                </div>
                              </label>
                              <UnCodeSelect
                                value={currentUnCode}
                                onChange={(val) => handleLogisticsChange('unCode', val)}
                                options={UN_CODES}
                                placeholder="请选择UN编码"
                              />
                            </div>

                            {/* 1.3 电池资质文件 (单字段设计：资质说明输入 + 证书上传管理，与上一版设计保持一致) */}
                            <div className="flex items-center min-w-0">
                              <BatteryDocUploader
                                documents={variant.logistics.batteryDocuments || []}
                                variantId={variant.id}
                                sku={variant.sku}
                                color={variant.color}
                                batteryModel={variant.logistics.batteryModel || '18650'}
                                batteryType={variant.logistics.batteryType}
                                unCode={currentUnCode}
                                inline={true}
                                onChange={(newDocs) =>
                                  handleLogisticsChange('batteryDocuments', newDocs)
                                }
                                onSyncToOthers={
                                  onSyncBatteryDocsToOthers
                                    ? () => onSyncBatteryDocsToOthers(variant.id)
                                    : undefined
                                }
                                hasOtherBatteryVariants={hasOtherBatteryVariants}
                              />
                            </div>
                          </div>

                          {/* 2. 随货附属电池 (按需添加，不设冗余提示文案) */}
                          {accessoryList.length > 0 && (
                            <div className="space-y-2 pt-1.5 border-t border-slate-200/70">
                              {accessoryList.map((acc, index) => (
                                <div
                                  key={acc.id}
                                  className="flex flex-col sm:flex-row sm:items-center gap-2"
                                >
                                  <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-[2px] border border-slate-200 whitespace-nowrap w-[64px] min-w-[64px] text-center shrink-0">
                                    {index === 0 ? '附属电池' : `附属${index + 1}`}
                                  </span>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 items-center flex-1 min-w-0">
                                    {/* 列1: * 发货数量 */}
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <label className="text-xs text-[#262626] whitespace-nowrap w-[58px] min-w-[58px] shrink-0">
                                        <span className="text-[#ef4444] mr-0.5">*</span>发货数量
                                      </label>
                                      <div className="relative flex-1 min-w-0">
                                        <input
                                          type="number"
                                          min={1}
                                          value={acc.quantity}
                                          onChange={(e) =>
                                            handleUpdateAccessoryBattery(
                                              acc.id,
                                              'quantity',
                                              Number(e.target.value) || 1
                                            )
                                          }
                                          className="w-full h-[28px] px-2 text-center text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626]"
                                        />
                                      </div>
                                    </div>

                                    {/* 列2: * 电池类型 */}
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <label className="text-xs text-[#262626] whitespace-nowrap w-[58px] min-w-[58px] shrink-0">
                                        <span className="text-[#ef4444] mr-0.5">*</span>电池类型
                                      </label>
                                      <div className="relative flex-1 min-w-0">
                                        <select
                                          value={acc.batteryType}
                                          onChange={(e) =>
                                            handleUpdateAccessoryBattery(
                                              acc.id,
                                              'batteryType',
                                              e.target.value
                                            )
                                          }
                                          className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626] truncate"
                                        >
                                          {ACCESSORY_BATTERY_TYPES.map((t) => (
                                            <option key={t} value={t}>
                                              {t}
                                            </option>
                                          ))}
                                        </select>
                                        <ChevronDown
                                          size={13}
                                          className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                                        />
                                      </div>
                                    </div>

                                    {/* 列3: 电池规格 + 删除按钮 */}
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <label className="text-xs text-[#262626] whitespace-nowrap w-[58px] min-w-[58px] shrink-0">
                                        电池规格
                                      </label>
                                      <div className="flex items-center gap-1 flex-1 min-w-0">
                                        <div className="relative flex-1 min-w-0">
                                          <select
                                            value={acc.model || 'CR2032'}
                                            onChange={(e) =>
                                              handleUpdateAccessoryBattery(acc.id, 'model', e.target.value)
                                            }
                                            className="appearance-none w-full h-[28px] pl-2 pr-6 text-xs bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626] truncate"
                                          >
                                            {BATTERY_MODELS.map((m) => (
                                              <option key={m} value={m}>
                                                {m}
                                              </option>
                                            ))}
                                          </select>
                                          <ChevronDown
                                            size={13}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                                          />
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveAccessoryBattery(acc.id)}
                                          className="w-[26px] h-[28px] flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-[2px] shrink-0 cursor-pointer transition-colors"
                                          title="删除此附属电池"
                                        >
                                          <Trash2 size={13} />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* 添加附属电池轻量按钮 */}
                          <div className={`flex items-center ${accessoryList.length === 0 ? 'pt-1 border-t border-slate-200/50' : 'pt-0.5'}`}>
                            <button
                              type="button"
                              onClick={handleAddAccessoryBattery}
                              className="text-xs text-slate-500 hover:text-[#22a699] font-normal inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Plus size={12} />
                              <span>添加附属电池（如遥控器电池）</span>
                            </button>
                          </div>
                        </div>
                      );
                    })()}

                {/* Conditional Fields: When "危险品" is selected */}
                {variant.logistics.specialAttributes.includes('危险品') && (
                  <div className="flex items-start gap-3 pt-0.5">
                    <label className="text-xs text-[#262626] whitespace-nowrap pt-0.5">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      危险品属性
                    </label>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#262626]">
                      {HAZARDOUS_ATTRIBUTES.map((attr) => {
                        const isSelected = (variant.logistics.hazardousAttribute || HAZARDOUS_ATTRIBUTES[0]) === attr;
                        return (
                          <label
                            key={attr}
                            className={`inline-flex items-center gap-1.5 cursor-pointer select-none ${
                              isSelected ? 'text-[#22a699] font-medium' : 'text-[#262626]'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`hazardousAttribute-${variant.sku}`}
                              value={attr}
                              checked={isSelected}
                              onChange={() => handleLogisticsChange('hazardousAttribute', attr)}
                              className="accent-[#22a699] cursor-pointer w-3.5 h-3.5"
                            />
                            <span>{attr}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Conditional Fields: When "液体" is selected */}
                {variant.logistics.specialAttributes.includes('液体') && (
                  <div className="flex items-center gap-3 pt-0.5">
                    <label className="text-xs text-[#262626] whitespace-nowrap">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      液体类型
                    </label>
                    <div className="flex flex-wrap items-center gap-6 text-xs text-[#262626]">
                      {LIQUID_TYPES.map((type) => {
                        const isSelected = (variant.logistics.liquidType || '纯液体') === type;
                        return (
                          <label
                            key={type}
                            className={`inline-flex items-center gap-1.5 cursor-pointer select-none ${
                              isSelected ? 'text-[#22a699] font-medium' : 'text-[#262626]'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`liquidType-${variant.sku}`}
                              value={type}
                              checked={isSelected}
                              onChange={() => handleLogisticsChange('liquidType', type)}
                              className="accent-[#22a699] cursor-pointer w-3.5 h-3.5"
                            />
                            <span>{type}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Conditional Fields: When "其他特殊类型" is selected */}
                {variant.logistics.specialAttributes.includes('其他特殊类型') && (
                  <div className="flex items-center gap-3 pt-0.5">
                    <label className="text-xs text-[#262626] whitespace-nowrap">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      其他特殊类型
                    </label>
                    <div className="flex flex-wrap items-center gap-6 text-xs text-[#262626]">
                      {OTHER_SPECIAL_TYPES.map((type) => {
                        const isSelected = (variant.logistics.otherSpecialType || '刀具') === type;
                        return (
                          <label
                            key={type}
                            className={`inline-flex items-center gap-1.5 cursor-pointer select-none ${
                              isSelected ? 'text-[#22a699] font-medium' : 'text-[#262626]'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`otherSpecialType-${variant.sku}`}
                              value={type}
                              checked={isSelected}
                              onChange={() => handleLogisticsChange('otherSpecialType', type)}
                              className="accent-[#22a699] cursor-pointer w-3.5 h-3.5"
                            />
                            <span>{type}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Row 5: 是否含铝产品 */}
                <div className="flex items-center gap-3">
                  <label className="text-xs text-[#262626] whitespace-nowrap">
                    <span className="text-[#ef4444] mr-0.5">*</span>
                    是否含铝产品
                  </label>
                  <div className="flex items-center gap-4 text-xs text-[#262626]">
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name={`hasAluminum-${variant.sku}`}
                        checked={variant.logistics.hasAluminum === true}
                        onChange={() => handleLogisticsChange('hasAluminum', true)}
                        className="accent-[#22a699] cursor-pointer"
                      />
                      <span>是</span>
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name={`hasAluminum-${variant.sku}`}
                        checked={variant.logistics.hasAluminum === false}
                        onChange={() => handleLogisticsChange('hasAluminum', false)}
                        className="accent-[#22a699] cursor-pointer"
                      />
                      <span>否</span>
                    </label>
                  </div>
                </div>

                {/* Row 6: 是否钢铁产品 */}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-3">
                    <label className="text-xs text-[#262626] whitespace-nowrap">
                      <span className="text-[#ef4444] mr-0.5">*</span>
                      是否钢铁产品
                    </label>
                    <div className="flex items-center gap-4 text-xs text-[#262626]">
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={`hasSteel-${variant.sku}`}
                          checked={variant.logistics.hasSteel === true}
                          onChange={() => handleLogisticsChange('hasSteel', true)}
                          className="accent-[#22a699] cursor-pointer"
                        />
                        <span>是</span>
                      </label>
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={`hasSteel-${variant.sku}`}
                          checked={variant.logistics.hasSteel === false}
                          onChange={() => handleLogisticsChange('hasSteel', false)}
                          className="accent-[#22a699] cursor-pointer"
                        />
                        <span>否</span>
                      </label>
                    </div>
                  </div>
                  <div className="text-[#8c8c8c] text-[11px] pl-[84px]">
                    钢铁铝产品将加征25%关税
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Other Tabs content handlers for interactive completeness */}
          {variant.activeTab === 'info' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-20 text-[#595959]">商品条码:</span>
                <input
                  type="text"
                  value={variant.generalInfo?.barcode || ''}
                  onChange={(e) =>
                    onUpdateVariant({
                      ...variant,
                      generalInfo: { ...variant.generalInfo, barcode: e.target.value },
                    })
                  }
                  className="flex-1 h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-20 text-[#595959]">商品名称:</span>
                <input
                  type="text"
                  value={variant.generalInfo?.productName || ''}
                  onChange={(e) =>
                    onUpdateVariant({
                      ...variant,
                      generalInfo: { ...variant.generalInfo, productName: e.target.value },
                    })
                  }
                  className="flex-1 h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-20 text-[#595959]">外箱毛重:</span>
                <input
                  type="text"
                  value={variant.generalInfo?.grossWeight || ''}
                  onChange={(e) =>
                    onUpdateVariant({
                      ...variant,
                      generalInfo: { ...variant.generalInfo, grossWeight: e.target.value },
                    })
                  }
                  className="flex-1 h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-20 text-[#595959]">外箱尺寸:</span>
                <input
                  type="text"
                  value={variant.generalInfo?.packageSize || ''}
                  onChange={(e) =>
                    onUpdateVariant({
                      ...variant,
                      generalInfo: { ...variant.generalInfo, packageSize: e.target.value },
                    })
                  }
                  className="flex-1 h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
                />
              </div>
            </div>
          )}

          {variant.activeTab !== 'logistics' && variant.activeTab !== 'info' && (
            <div className="py-6 text-center text-xs text-slate-400 bg-slate-50/50 rounded-xs border border-dashed border-slate-200">
              <p>
                当前查看 <span className="font-medium text-[#22a699]">{INNER_TABS.find((t) => t.key === variant.activeTab)?.label}</span> 配置项，已自动同步全局参数。
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
