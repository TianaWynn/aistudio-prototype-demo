import React, { useState, useEffect } from 'react';
import { VariantData, LogisticsAttributes } from '../types';
import { 
  BATTERY_TYPES, 
  BATTERY_MODELS, 
  BATTERY_ATTRIBUTES, 
  BATTERY_CELL_OR_PACKS,
  POWER_SUPPLY_TYPES_V2,
  POWER_SUPPLY_METHODS, 
  PLUG_SPECIFICATIONS,
  VOLTAGE_RANGES
} from '../data/mockData';
import { ClearableSelect } from './ClearableSelect';
import { 
  X, 
  RotateCw, 
  ChevronRight, 
  ChevronUp, 
  ChevronDown, 
  Info, 
  Edit2, 
  History, 
  Eye,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface ProductDetailPageProps {
  variants: VariantData[];
  selectedVariantId: string;
  onSelectVariant: (id: string) => void;
  onUpdateVariant: (updated: VariantData) => void;
  showToast: (msg: string, type?: 'success' | 'info') => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  variants,
  selectedVariantId,
  onSelectVariant,
  onUpdateVariant,
  showToast
}) => {
  const currentVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];
  const [isElectricalModalOpen, setIsElectricalModalOpen] = useState(false);

  // 单位切换
  const [dimensionUnit, setDimensionUnit] = useState<'cm' | 'inch'>('cm');

  // Modal 表单本地临时状态
  const [modalForm, setModalForm] = useState<Partial<LogisticsAttributes>>({});

  useEffect(() => {
    if (isElectricalModalOpen && currentVariant) {
      const log = currentVariant.logistics;
      const isElect = log.specialAttributes.includes('产品用电') ? '是' : (log.isElectrical || '是');
      let initialPowerType = log.powerTypeV2 || log.powerSupplyTypeV2;
      if (!initialPowerType) {
        if (log.isBatteryPowered === '是') {
          initialPowerType = log.batteryAttribute === '不可充电' ? '不可充电电池供电' : '可充电电池供电';
        } else {
          initialPowerType = '仅外部电源供电';
        }
      }
      setModalForm({
        isElectrical: isElect,
        powerTypeV2: initialPowerType,
        batteryAttribute: log.batteryAttribute || (initialPowerType === '不可充电电池供电' ? '不可充电' : '可充电'),
        batteryCellOrPack: log.batteryCellOrPack || '电池组',
        batteryType: log.batteryType || (initialPowerType === '不可充电电池供电' ? '碱性电池' : '锂离子电池'),
        batteryModel: log.batteryModel || '',
        batteryCount: log.batteryCount !== undefined ? log.batteryCount : 1,
        batteryCapacity: log.batteryCapacity !== undefined ? log.batteryCapacity : 2500,
        batteryNominalVoltage: log.batteryNominalVoltage !== undefined ? log.batteryNominalVoltage : 3.7,
        powerSupplyMethod: log.powerSupplyMethod || (initialPowerType === '可充电电池供电' ? 'USB供电' : '插头供电'),
        plugSpecification: log.plugSpecification !== undefined ? log.plugSpecification : '',
        workingVoltage: log.workingVoltage !== undefined ? log.workingVoltage : (initialPowerType === '可充电电池供电' ? 5 : 110),
        workingCurrent: log.workingCurrent !== undefined ? log.workingCurrent : 1,
        voltageRange: log.voltageRange || (initialPowerType === '可充电电池供电' ? '50V以下' : '110V-240V'),
        powerWattage: log.powerWattage !== undefined ? log.powerWattage : (initialPowerType === '可充电电池供电' ? 5 : 50),
      });
    }
  }, [isElectricalModalOpen, currentVariant]);

  const handleModalPowerTypeChange = (newType: string) => {
    const isRechargeable = newType === '可充电电池供电' || newType === '双模式供电';

    setModalForm((prev) => {
      const currentMethod = prev.powerSupplyMethod || (newType === '可充电电池供电' ? 'USB供电' : '插头供电');
      return {
        ...prev,
        powerTypeV2: newType,
        batteryAttribute: isRechargeable ? '可充电' : (newType === '不可充电电池供电' ? '不可充电' : '不需要电池'),
        batteryType: newType === '不可充电电池供电' && (prev.batteryType === '锂离子电池' || !prev.batteryType) ? '碱性电池' : (prev.batteryType || '锂离子电池'),
        batteryModel: prev.batteryModel || '',
        powerSupplyMethod: currentMethod,
        plugSpecification: prev.plugSpecification !== undefined ? prev.plugSpecification : (currentMethod.includes('插头') ? '美规' : ''),
        workingVoltage: prev.workingVoltage !== undefined ? prev.workingVoltage : (newType === '可充电电池供电' ? 5 : 110),
        workingCurrent: prev.workingCurrent !== undefined ? prev.workingCurrent : 1,
        powerWattage: prev.powerWattage !== undefined ? prev.powerWattage : (newType === '可充电电池供电' ? 5 : (newType === '双模式供电' ? 50 : 100)),
        voltageRange: prev.voltageRange || (newType === '可充电电池供电' ? '50V以下' : '110V-240V'),
      };
    });
  };

  if (!currentVariant) return null;

  const log = currentVariant.logistics;

  // 保存弹窗设置（规则与前置页面完全一致）
  const handleSaveElectricalModal = () => {
    let updatedSpecialAttrs = [...log.specialAttributes];
    const isElect = modalForm.isElectrical === '是';
    const hasMainBattery = isElect && (modalForm.powerTypeV2 !== '仅外部电源供电' && modalForm.powerTypeV2 !== '仅由外部供电');
    const existingAccBatteries = log.accessoryBatteries || [];
    const hasAnyBattery = hasMainBattery || existingAccBatteries.length > 0;

    if (isElect) {
      if (!updatedSpecialAttrs.includes('产品用电')) {
        updatedSpecialAttrs.push('产品用电');
      }
    } else {
      updatedSpecialAttrs = updatedSpecialAttrs.filter((a) => a !== '产品用电');
    }

    if (hasAnyBattery) {
      if (!updatedSpecialAttrs.includes('发货带电池')) {
        updatedSpecialAttrs.push('发货带电池');
      }
    } else {
      updatedSpecialAttrs = updatedSpecialAttrs.filter((a) => a !== '发货带电池');
    }

    const updatedVariant: VariantData = {
      ...currentVariant,
      logistics: {
        ...log,
        specialAttributes: updatedSpecialAttrs,
        isElectrical: modalForm.isElectrical,
        powerTypeV2: modalForm.powerTypeV2,
        powerSupplyTypeV2: modalForm.powerTypeV2,
        hasMainBatteryShipped: hasMainBattery,
        isBatteryPowered: hasMainBattery ? '是' : '否',
        isExternalPowerSupported: (modalForm.powerTypeV2 === '仅外部电源供电' || modalForm.powerTypeV2 === '可充电电池供电' || modalForm.powerTypeV2 === '双模式供电') ? '是' : '否',
        batteryAttribute: hasMainBattery ? (modalForm.batteryAttribute || '可充电') : '不需要电池',
        batteryCellOrPack: hasMainBattery ? (modalForm.batteryCellOrPack || '电池组') : undefined,
        batteryType: hasMainBattery ? (modalForm.batteryType || '锂离子电池') : undefined,
        batteryModel: hasMainBattery ? (modalForm.batteryModel || '18650') : undefined,
        batteryCount: hasMainBattery ? Number(modalForm.batteryCount ?? 1) : 0,
        batteryCapacity: hasMainBattery ? Number(modalForm.batteryCapacity ?? 2500) : 0,
        batteryNominalVoltage: hasMainBattery ? Number(modalForm.batteryNominalVoltage ?? 3.7) : 0,
        powerSupplyMethod: modalForm.powerSupplyMethod || (modalForm.powerTypeV2 === '可充电电池供电' ? 'USB供电' : '插头供电'),
        plugSpecification: modalForm.plugSpecification,
        workingVoltage: Number(modalForm.workingVoltage ?? 110),
        workingCurrent: Number(modalForm.workingCurrent ?? 1),
        voltageRange: modalForm.voltageRange || '110V-240V',
        powerWattage: Number(modalForm.powerWattage ?? 50),
      }
    };

    onUpdateVariant(updatedVariant);
    setIsElectricalModalOpen(false);
    showToast('修改成功', 'success');
  };

  return (
    <div className="bg-[#f0f2f5] min-h-screen p-3 text-slate-700 text-[12px] font-sans select-none">
      
      {/* 顶部面包屑与全局按钮 */}
      <div className="flex flex-col gap-2 bg-white p-3 rounded-xs border border-slate-200 mb-3 shadow-2xs">
        
        {/* 面包屑 + 右侧状态与操作栏 */}
        <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-1 text-slate-500 text-[12px]">
            <span className="hover:text-[#20b2aa] cursor-pointer">QD576</span>
            <ChevronRight size={13} className="text-slate-400" />
            <span className="hover:text-[#20b2aa] cursor-pointer">B20251229379B</span>
            <ChevronRight size={13} className="text-slate-400" />
            <span className="hover:text-[#20b2aa] cursor-pointer">PLS_3478</span>
            <ChevronRight size={13} className="text-slate-400" />
            <span className="text-slate-700 font-medium">{currentVariant.sku}</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* 信息质量 0 待优化 */}
            <div className="flex items-center gap-2 border border-red-200 bg-red-50/50 px-2.5 py-1 rounded-sm">
              <div className="w-5 h-5 rounded-full border border-red-500 text-red-500 text-[11px] font-bold flex items-center justify-center">
                0
              </div>
              <div className="text-[11px] leading-tight">
                <div className="text-red-400">信息质量</div>
                <div className="text-red-500 font-bold">待优化</div>
              </div>
            </div>

            <div className="text-slate-500 text-[12px]">
              目标市场:<span className="text-slate-700 font-medium">无</span>
            </div>

            {/* 顶栏操作按钮 */}
            <div className="flex items-center gap-1.5">
              <button className="px-3 py-1 bg-[#20b2aa] hover:bg-[#199d96] text-white rounded-xs text-[12px] cursor-pointer">
                编辑
              </button>
              <button className="px-3 py-1 bg-[#20b2aa] hover:bg-[#199d96] text-white rounded-xs text-[12px] cursor-pointer">
                生命周期日志
              </button>
              <button className="px-3 py-1 bg-[#20b2aa] hover:bg-[#199d96] text-white rounded-xs text-[12px] cursor-pointer">
                更多数据
              </button>
              <button className="px-3 py-1 bg-slate-200/80 hover:bg-slate-300/80 text-slate-700 rounded-xs text-[12px] cursor-pointer">
                说明
              </button>
              <button className="px-3 py-1 bg-slate-200/80 hover:bg-slate-300/80 text-slate-700 rounded-xs text-[12px] cursor-pointer">
                翻译
              </button>
              <button className="px-3 py-1 bg-[#20b2aa] hover:bg-[#199d96] text-white rounded-xs text-[12px] cursor-pointer">
                添加配件
              </button>
            </div>
          </div>
        </div>

        {/* 第二行：SKU 编号与商品名称标签 */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-900 text-[13px] flex items-center gap-1">
              SKU:{currentVariant.sku}
              <RotateCw size={12} className="text-[#20b2aa] cursor-pointer hover:rotate-180 transition-transform" />
            </span>
            <span className="text-[#20b2aa] font-medium text-[12px]">
              【Garvee Cooler 700 X】DHE开门柜单门700L，美规，110-120V/60Hz，{currentVariant.color}
            </span>
            
            {/* 标签列 */}
            <div className="flex items-center gap-1 text-[10px]">
              <span className="px-1.5 py-0.2 bg-cyan-50 text-cyan-600 border border-cyan-200 rounded-xs">一件代发</span>
              <span className="px-1.5 py-0.2 bg-amber-50 text-amber-600 border border-amber-200 rounded-xs font-semibold">GARVEE包装</span>
              <span className="px-1.5 py-0.2 bg-amber-50 text-amber-600 border border-amber-200 rounded-xs">厂测</span>
              <span className="px-1.5 py-0.2 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-xs">星商 特大件</span>
              <span className="px-1.5 py-0.2 bg-teal-50 text-teal-600 border border-teal-200 rounded-xs">美区保护期</span>
            </div>
          </div>

          <a href="#more" className="text-[#20b2aa] hover:underline text-[11px] font-medium">
            查看更多信息
          </a>
        </div>
      </div>

      {/* 主体 4 大信息栏（完全一模一样复刻图片1） */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        
        {/* 1. 尺寸信息区块 */}
        <div className="bg-white rounded-xs border border-slate-200 p-3 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
              <div className="flex items-center gap-1">
                <span className="font-bold text-slate-800 text-[12px]">尺寸信息</span>
                <span className="text-[#20b2aa] text-[11px] cursor-pointer hover:underline flex items-center gap-0.5">
                  图例 <HelpCircle size={10} />
                </span>
              </div>
              <div className="flex items-center border border-slate-200 rounded-xs overflow-hidden text-[11px]">
                <button
                  onClick={() => setDimensionUnit('cm')}
                  className={`px-1.5 py-0.2 ${dimensionUnit === 'cm' ? 'bg-[#20b2aa] text-white' : 'bg-slate-50 text-slate-600'}`}
                >
                  cm
                </button>
                <button
                  onClick={() => setDimensionUnit('inch')}
                  className={`px-1.5 py-0.2 ${dimensionUnit === 'inch' ? 'bg-[#20b2aa] text-white' : 'bg-slate-50 text-slate-600'}`}
                >
                  inch
                </button>
              </div>
            </div>

            {/* 产品小图片及尺寸列表 */}
            <div className="flex gap-2 mb-2">
              <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-xs overflow-hidden flex-shrink-0 relative">
                <img
                  src="https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=200&auto=format&fit=crop&q=80"
                  alt="Product"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-0 left-0 bg-[#20b2aa] text-white text-[8px] px-0.5">白底图</span>
              </div>
              <div className="text-slate-600 text-[11px] space-y-0.5">
                <div>装箱方式：<span className="text-slate-800">一件一箱</span></div>
                <div>单套 尺寸：<span className="text-slate-800">83.8*86.7*220 cm</span></div>
                <div className="pl-7">重量：<span className="text-slate-800">171 kg/376.99 lb</span></div>
                <div className="pl-7">展开尺寸：<span className="text-slate-800">78.4*72.5*200 cm</span></div>
              </div>
            </div>

            <div className="text-slate-600 text-[11px] space-y-1 pt-1 border-t border-slate-100">
              <div>外箱 尺寸：<span className="text-slate-800">83.8*86.7*220 cm</span></div>
              <div className="pl-7">重量：<span className="text-slate-800">171 kg/376.99 lb</span></div>
              <div>星商大件属性<Info size={10} className="inline text-slate-400 mx-0.5" />：<span className="text-slate-800">特大件</span></div>
              <div>Amazon大件属性<Info size={10} className="inline text-slate-400 mx-0.5" />：<span className="text-slate-800">超大件/重型大件 (美国)</span> <a href="#" className="text-[#20b2aa] hover:underline">详情</a></div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 mt-2 border-t border-slate-100 text-[#20b2aa] text-[11px]">
            <span className="hover:underline cursor-pointer">批量修改尺寸</span>
            <span className="hover:underline cursor-pointer">尺寸重量详情</span>
          </div>
        </div>

        {/* 2. 基础信息区块 */}
        <div className="bg-white rounded-xs border border-slate-200 p-3 shadow-2xs text-[11px] space-y-1.5 text-slate-600">
          <div className="font-bold text-slate-800 text-[12px] border-b border-slate-100 pb-2 mb-1">
            基础信息
          </div>
          <div>品线：<span className="text-slate-800">电器&gt;售货机</span></div>
          <div>品类：<span className="text-slate-800 truncate inline-block max-w-[170px] align-bottom">工业与科研用品&gt;食物供应设备和用品...</span></div>
          <div>项目编号：<a href="#" className="text-[#20b2aa] hover:underline font-medium">B20251229379B</a> <span className="bg-slate-100 px-1 text-slate-500 rounded-xs text-[10px]">B级 精品 QD576项目组</span></div>
          <div>当前开发：<span className="text-slate-800">徐锐 (智能硬件部-市场部)</span></div>
          <div>SKU立项运营<Info size={10} className="inline text-slate-400 mx-0.5" />：<span className="text-slate-800">邓小情1</span> <Edit2 size={10} className="inline text-[#20b2aa] cursor-pointer ml-1" /> <History size={10} className="inline text-slate-400 cursor-pointer ml-0.5" /></div>
          <div>SKU运营负责人<Info size={10} className="inline text-slate-400 mx-0.5" />：<span className="text-slate-800">邓小情1</span> <Edit2 size={10} className="inline text-[#20b2aa] cursor-pointer ml-1" /> <History size={10} className="inline text-slate-400 cursor-pointer ml-0.5" /></div>
          <div>产品标签：<span className="px-1 py-0.2 border border-emerald-300 text-emerald-600 rounded-xs text-[10px]">GARVEE包装</span> <span className="text-slate-400 text-[10px]">+1</span></div>
          <div>侵权标签：<span className="text-slate-800">无</span></div>
          <div>是否可单独售卖：<span className="text-[#20b2aa] font-medium">是</span></div>
          <div>产品规格书：<a href="#" className="text-[#20b2aa] hover:underline">下载</a></div>
        </div>

        {/* 3. 采购信息及价格区块 */}
        <div className="bg-white rounded-xs border border-slate-200 p-3 shadow-2xs text-[11px] space-y-1.5 text-slate-600">
          <div className="font-bold text-slate-800 text-[12px] border-b border-slate-100 pb-2 mb-1">
            采购信息及价格
          </div>
          <div>采购价<Info size={10} className="inline text-slate-400 mx-0.5" />：<span className="text-slate-800">6025.3716(￥) 20台起订</span></div>
          <div>星商成本价<Info size={10} className="inline text-slate-400 mx-0.5" />：<span className="text-slate-800">8336.7($)美区</span></div>
          <div>星商分销价<Info size={10} className="inline text-slate-400 mx-0.5" />：<span className="text-slate-800">9264.1($)美区</span> <ChevronDown size={10} className="inline text-slate-400" /></div>
          <div>供应状态：<span className="text-emerald-600 font-bold">• 正常</span> <button className="px-1 border border-[#20b2aa] text-[#20b2aa] rounded-xs text-[10px] hover:bg-[#20b2aa] hover:text-white transition-colors cursor-pointer ml-1">修改状态</button></div>
          <div>采购状态：<span className="text-slate-800">可采购 邹丽珍负责采购</span></div>
          <div>产品类型：<span className="text-[#20b2aa]">星商产品</span></div>
          <div>产品状态：<span className="text-[#20b2aa]">开发中</span></div>
          <div>可售区域：<span className="text-slate-800">美区,Spreetail</span></div>
          <div>可备货国别<Info size={10} className="inline text-slate-400 mx-0.5" />：<span className="bg-slate-100 px-1 text-slate-600 rounded-xs text-[10px]">美区</span></div>
          <div>运营生命周期期：<span className="text-slate-800">美区保护期</span></div>
          <div>sku创建时间：<span className="text-slate-400 font-mono">2026/05/20 19:16:43</span></div>
        </div>

        {/* 4. 产品属性信息区块（完全匹配截图1右侧，用电属性带按钮与对应修改） */}
        <div className="bg-white rounded-xs border border-slate-200 p-3 shadow-2xs text-[11px] space-y-1.5 text-slate-600">
          <div className="font-bold text-slate-800 text-[12px] border-b border-slate-100 pb-2 mb-1">
            产品属性信息
          </div>
          <div>SKU属性：<span className="text-slate-800">specs : POS region : 10.1-inch touch screen color : White</span></div>
          <div>面料成分/材质：<a href="#" className="text-[#20b2aa] hover:underline">钣金</a></div>
          <div>季节：<span className="text-slate-800">无</span></div>
          
          {/* 用电属性与触发弹窗 */}
          <div className="py-0.5">
            用电属性：<span className="text-slate-800 font-bold">{currentVariant.logistics.specialAttributes.includes('产品用电') || currentVariant.logistics.isElectrical === '是' ? '是' : '否'}</span>{' '}
            <button
              onClick={() => setIsElectricalModalOpen(true)}
              className="text-[#20b2aa] hover:underline cursor-pointer font-medium ml-2"
            >
              查看更多
            </button>
          </div>

          <div>
            特殊品属性：<span className="text-slate-800">{currentVariant.logistics.specialAttributes.length > 0 ? currentVariant.logistics.specialAttributes.join('，') : '无'}</span>
          </div>

          <div>异形：<span className="text-slate-800">否</span></div>
          <div>开票单位：<span className="text-slate-800">台</span></div>
          <div>
            申报名称：<span className="text-slate-800">大黄蜂售货柜 / vending machine</span>{' '}
            <span className="bg-slate-100 text-slate-400 px-1 py-0.2 rounded-xs text-[10px]">已审核</span>
          </div>
          <div>海关编码：<span className="text-slate-800 font-mono">8476810000</span></div>
        </div>

      </div>

      {/* 底部 SKU 关联变体选择横滑条 */}
      <div className="mt-3 bg-white p-2 rounded-xs border border-slate-200 flex items-center gap-3 overflow-x-auto">
        {variants.map((v) => {
          const isSelected = v.id === selectedVariantId;
          return (
            <div
              key={v.id}
              onClick={() => onSelectVariant(v.id)}
              className={`flex items-center gap-2 p-1.5 rounded-xs border transition-all cursor-pointer min-w-[220px] ${
                isSelected
                  ? 'border-[#20b2aa] bg-teal-50/30'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="w-10 h-10 bg-slate-100 rounded-xs overflow-hidden border border-slate-200 flex-shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=100&auto=format&fit=crop&q=80"
                  alt="SKU"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-[11px] leading-tight">
                <div className="font-bold text-[#20b2aa]">{v.sku}</div>
                <div className="text-slate-500 truncate max-w-[140px]">POS_10.1寸触摸屏</div>
                <div className="text-slate-400 text-[10px]">{v.color}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 弹窗：“产品用电属性” 选项字段与规则同前置变体卡片页面完全一致 */}
      {isElectricalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xs shadow-xl w-full max-w-[760px] max-h-[90vh] flex flex-col overflow-hidden border border-slate-300 animate-in fade-in zoom-in-95 duration-100">
            
            {/* 弹窗 Header */}
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
              <h3 className="text-[14px] font-bold text-slate-800 flex items-center gap-2">
                <span>产品用电属性</span>
                <span className="text-xs font-normal text-slate-400">({currentVariant.sku})</span>
              </h3>
              <button
                onClick={() => setIsElectricalModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* 弹窗 表单 Body (无需分组，一行两个字段直接排列下来) */}
            <div className="p-6 text-[12px] text-slate-700 bg-white overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                {/* 1. 是否用电 */}
                <div className="flex items-center">
                  <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                    <span className="text-red-500 font-bold mr-0.5">*</span>是否用电
                  </label>
                  <select
                    value={modalForm.isElectrical || '是'}
                    onChange={(e) => {
                      const val = e.target.value;
                      setModalForm({
                        ...modalForm,
                        isElectrical: val,
                      });
                    }}
                    className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                  >
                    <option value="是">是</option>
                    <option value="否">否</option>
                  </select>
                </div>

                {/* 2. 产品供电方式 */}
                {modalForm.isElectrical === '是' ? (
                  <div className="flex items-center">
                    <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                      <span className="text-red-500 font-bold mr-0.5">*</span>产品供电方式
                    </label>
                    <select
                      value={modalForm.powerTypeV2 || '可充电电池供电'}
                      onChange={(e) => handleModalPowerTypeChange(e.target.value)}
                      className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                    >
                      {POWER_SUPPLY_TYPES_V2.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="flex items-center text-slate-400 text-[11px]">
                    （未启用产品用电）
                  </div>
                )}

                {/* 双模式供电定义提示 Banner (跨两列) */}
                {modalForm.isElectrical === '是' && modalForm.powerTypeV2 === '双模式供电' && (
                  <div className="col-span-1 sm:col-span-2 text-[11px] text-[#0f766e] bg-[#e6f4f2] p-2.5 rounded-[2px] border border-[#ccfbf1] flex items-center gap-1">
                    <span>💡 <strong>双模式说明：</strong>产品既能靠电池运行，也能由外部电源独立供电运行；外接电源仅用于给电池充电的，不属于双模式。</span>
                  </div>
                )}

                {modalForm.isElectrical === '否' && (
                  <div className="col-span-1 sm:col-span-2 text-[11px] text-slate-500 bg-slate-100 p-2.5 rounded-[2px] border border-slate-200">
                    产品不属于用电产品，保存后将清除用电相关标记与参数。
                  </div>
                )}

                {/* 电池属性与能量参数（规则：供电方式不为“仅外部电源供电”且“是否用电”为是） */}
                {modalForm.isElectrical === '是' && modalForm.powerTypeV2 !== '仅外部电源供电' && (
                  <>
                    {/* 3. 电池属性 */}
                    <div className="flex items-center">
                      <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                        <span className="text-red-500 font-bold mr-0.5">*</span>电池属性
                      </label>
                      <select
                        value={modalForm.batteryAttribute || (modalForm.powerTypeV2 === '不可充电电池供电' ? '不可充电' : '可充电')}
                        onChange={(e) => setModalForm({ ...modalForm, batteryAttribute: e.target.value })}
                        className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                      >
                        {BATTERY_ATTRIBUTES.map((item) => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </select>
                    </div>

                    {/* 4. 电池芯/组 */}
                    <div className="flex items-center">
                      <label className="w-28 text-right pr-2 text-slate-700 font-normal flex items-center justify-end gap-1">
                        <span className="text-red-500 font-bold mr-0.5">*</span>
                        <span>电池芯/组</span>
                        <HelpCircle size={11} className="text-slate-400 cursor-help" title="电池芯：SKU内使用的是单个独立电芯，未由多个电芯组合。电池组：SKU内使用的电池由多个电芯组合而成，如电池包、电池组。" />
                      </label>
                      <select
                        value={modalForm.batteryCellOrPack || '电池组'}
                        onChange={(e) => setModalForm({ ...modalForm, batteryCellOrPack: e.target.value })}
                        className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                      >
                        {BATTERY_CELL_OR_PACKS.map((item) => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </select>
                    </div>

                    {/* 5. 电池类型 */}
                    <div className="flex items-center">
                      <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                        <span className="text-red-500 font-bold mr-0.5">*</span>电池类型
                      </label>
                      <select
                        value={modalForm.batteryType || (modalForm.powerTypeV2 === '不可充电电池供电' ? '碱性电池' : '锂离子电池')}
                        onChange={(e) => setModalForm({ ...modalForm, batteryType: e.target.value })}
                        className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                      >
                        {BATTERY_TYPES.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    {/* 6. 电池规格 (不必填，可叉掉，同UN编码) */}
                    <div className="flex items-center">
                      <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                        电池规格
                      </label>
                      <ClearableSelect
                        value={modalForm.batteryModel || ''}
                        onChange={(val) => setModalForm({ ...modalForm, batteryModel: val })}
                        options={BATTERY_MODELS}
                        placeholder=""
                        className="h-7"
                        dropdownClassName="min-w-[150px] max-w-[220px]"
                      />
                    </div>

                    {/* 7. 电池数量 */}
                    <div className="flex items-center">
                      <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                        <span className="text-red-500 font-bold mr-0.5">*</span>电池数量
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={modalForm.batteryCount !== undefined ? modalForm.batteryCount : 1}
                        onChange={(e) => setModalForm({ ...modalForm, batteryCount: Number(e.target.value) || 0 })}
                        className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                      />
                    </div>

                    {/* 8. 容量 (mAh) */}
                    <div className="flex items-center">
                      <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                        <span className="text-red-500 font-bold mr-0.5">*</span>容量 (mAh)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={modalForm.batteryCapacity !== undefined ? modalForm.batteryCapacity : 2500}
                        onChange={(e) => setModalForm({ ...modalForm, batteryCapacity: Number(e.target.value) || 0 })}
                        className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                      />
                    </div>

                    {/* 9. 标称电压 (V) */}
                    <div>
                      <div className="flex items-center">
                        <label className="w-28 text-right pr-2 text-slate-700 font-normal flex items-center justify-end gap-1 shrink-0">
                          <span className="text-red-500 font-bold mr-0.5">*</span>
                          <span>标称电压 (V)</span>
                          <div className="relative group/vtip inline-flex items-center">
                            <HelpCircle
                              size={12}
                              className="text-slate-400 hover:text-slate-600 cursor-pointer transition-colors"
                            />
                            <div className="absolute bottom-full right-0 mb-1.5 hidden group-hover/vtip:block z-50 w-[260px] p-2.5 bg-[#1f2937] text-white text-[11px] leading-relaxed rounded shadow-xl pointer-events-none text-left whitespace-normal break-words font-normal">
                              填写电池本身的标称电压，单位为 V。电池组/电池包填写整组标称电压，非单颗电芯电压。
                              <div className="absolute top-full right-2 border-4 border-transparent border-t-[#1f2937]" />
                            </div>
                          </div>
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          value={modalForm.batteryNominalVoltage !== undefined ? modalForm.batteryNominalVoltage : 3.7}
                          onChange={(e) => setModalForm({ ...modalForm, batteryNominalVoltage: Number(e.target.value) || 0 })}
                          className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 pl-28 pt-0.5 leading-tight">
                        填写电池本身的标称电压，单位为 V。电池组/电池包填写整组标称电压，非单颗电芯电压。
                      </div>
                    </div>

                    {/* 10. 单个能量 (WH) */}
                    <div className="flex items-center">
                      <label className="w-28 text-right pr-2 text-slate-500 font-normal flex items-center justify-end gap-1">
                        <span>单个能量 (WH)</span>
                        <HelpCircle size={11} className="text-slate-400 cursor-help" title="系统计算公式：(容量 mAh × 标称电压 V) / 1000" />
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={(((Number(modalForm.batteryCapacity) || 0) * (Number(modalForm.batteryNominalVoltage) || 0)) / 1000).toFixed(2)}
                        className="flex-1 h-7 px-2 border border-slate-200 rounded-xs bg-slate-100 text-slate-500 cursor-not-allowed select-none"
                      />
                    </div>

                    {/* 11. 总能量 (WH) */}
                    <div className="flex items-center">
                      <label className="w-28 text-right pr-2 text-slate-500 font-normal flex items-center justify-end gap-1">
                        <span>总能量 (WH)</span>
                        <HelpCircle size={11} className="text-slate-400 cursor-help" title="系统计算公式：单个电池能量 × 电池数量" />
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={((((Number(modalForm.batteryCapacity) || 0) * (Number(modalForm.batteryNominalVoltage) || 0)) / 1000) * (Number(modalForm.batteryCount) || 0)).toFixed(2)}
                        className="flex-1 h-7 px-2 border border-slate-200 rounded-xs bg-slate-100 text-slate-500 cursor-not-allowed select-none"
                      />
                    </div>
                  </>
                )}

                {/* 供电与充电参数配置（在可充电电池供电、仅外部电源供电、双模式供电时依次排列） */}
                {modalForm.isElectrical === '是' && (
                  modalForm.powerTypeV2 === '可充电电池供电' ||
                  modalForm.powerTypeV2 === '仅外部电源供电' ||
                  modalForm.powerTypeV2 === '双模式供电'
                ) && (() => {
                  const isRechargeable = modalForm.powerTypeV2 === '可充电电池供电';
                  const selectedMethod = modalForm.powerSupplyMethod || (isRechargeable ? 'USB供电' : '插头供电');
                  const isPlugSelected = selectedMethod.includes('插头');

                  return (
                    <>
                      {/* 12. 供电方式 / 充电方式 (以供电方式选项为主) */}
                      <div className="flex items-center">
                        <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                          <span className="text-red-500 font-bold mr-0.5">*</span>
                          <span>{isRechargeable ? '充电方式' : '供电方式'}</span>
                        </label>
                        <select
                          value={selectedMethod}
                          onChange={(e) => {
                            const newMethod = e.target.value;
                            if (newMethod.includes('插头') && !modalForm.plugSpecification) {
                              setModalForm({
                                ...modalForm,
                                powerSupplyMethod: newMethod,
                                plugSpecification: '美规',
                              });
                            } else {
                              setModalForm({
                                ...modalForm,
                                powerSupplyMethod: newMethod,
                              });
                            }
                          }}
                          className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                        >
                          {POWER_SUPPLY_METHODS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 13. 插头规格 (正常框框，无不必填字样，无选填注释，选插头供电时红星必填，平时无星号) */}
                      <div className="flex items-center">
                        <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                          {isPlugSelected && (
                            <span className="text-red-500 font-bold mr-0.5">*</span>
                          )}
                          <span>插头规格</span>
                        </label>
                        <select
                          value={modalForm.plugSpecification || '美规'}
                          onChange={(e) => setModalForm({ ...modalForm, plugSpecification: e.target.value })}
                          className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                        >
                          {PLUG_SPECIFICATIONS.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                      </div>

                      {/* 14. 额定输入电压 (V) */}
                      <div className="flex items-center">
                        <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                          <span className="text-red-500 font-bold mr-0.5">*</span>额定输入电压 (V)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={modalForm.workingVoltage !== undefined ? modalForm.workingVoltage : (isRechargeable ? 5 : 110)}
                          onChange={(e) => setModalForm({ ...modalForm, workingVoltage: Number(e.target.value) || 0 })}
                          className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                        />
                      </div>

                      {/* 15. 额定输入电流 (A) */}
                      <div className="flex items-center">
                        <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                          <span className="text-red-500 font-bold mr-0.5">*</span>额定输入电流 (A)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={modalForm.workingCurrent !== undefined ? modalForm.workingCurrent : 1}
                          onChange={(e) => setModalForm({ ...modalForm, workingCurrent: Number(e.target.value) || 0 })}
                          className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                        />
                      </div>

                      {/* 16. 额定功率 (W) */}
                      <div className="flex items-center">
                        <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                          <span className="text-red-500 font-bold mr-0.5">*</span>额定功率 (W)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={modalForm.powerWattage !== undefined ? modalForm.powerWattage : (isRechargeable ? 5 : 50)}
                          onChange={(e) => setModalForm({ ...modalForm, powerWattage: Number(e.target.value) || 0 })}
                          className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                        />
                      </div>

                      {/* 17. 可承受电压范围 */}
                      <div className="flex items-center">
                        <label className="w-28 text-right pr-2 text-slate-700 font-normal">
                          <span className="text-red-500 font-bold mr-0.5">*</span>可承受电压范围
                        </label>
                        <select
                          value={modalForm.voltageRange || (isRechargeable ? '50V以下' : '110V-240V')}
                          onChange={(e) => setModalForm({ ...modalForm, voltageRange: e.target.value })}
                          className="flex-1 h-7 px-2 border border-slate-300 rounded-xs bg-white text-slate-800 focus:outline-none focus:border-[#20b2aa]"
                        >
                          {VOLTAGE_RANGES.map((range) => (
                            <option key={range} value={range}>{range}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* 弹窗 Footer */}
            <div className="px-6 py-3 border-t border-slate-200 flex items-center justify-end gap-2 bg-white shrink-0">
              <button
                onClick={() => setIsElectricalModalOpen(false)}
                className="px-4 py-1.5 border border-slate-300 text-slate-700 rounded-xs text-[12px] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={handleSaveElectricalModal}
                className="px-4 py-1.5 bg-[#20b2aa] hover:bg-[#199d96] text-white rounded-xs text-[12px] font-medium transition-colors cursor-pointer shadow-2xs"
              >
                确定
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
