import React, { useState } from 'react';
import { X, Check, Copy, Upload, AlertCircle } from 'lucide-react';
import { VariantData, LogisticsAttributes } from '../types';
import {
  PACKAGING_METHODS,
  INVOICING_UNITS,
  INVOICING_NAMES,
  ENGLISH_NAMES,
  SPECIAL_ATTRIBUTES,
} from '../data/mockData';

interface BatchSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  variants: VariantData[];
  onApply: (appliedLogistics: Partial<LogisticsAttributes>, targetSkuIds: string[]) => void;
}

export const BatchSettingsModal: React.FC<BatchSettingsModalProps> = ({
  isOpen,
  onClose,
  variants,
  onApply,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(variants.map((v) => v.id));
  const [form, setForm] = useState<Partial<LogisticsAttributes>>({
    packagingMethod: '纸盒',
    invoicingUnit: '件',
    invoicingName: '储物柜',
    englishDeclarationName: 'LOCKER',
    usage: '储物、置物',
    isTextile: false,
    hasAluminum: false,
    hasSteel: false,
  });

  if (!isOpen) return null;

  const toggleSelectAll = () => {
    if (selectedIds.length === variants.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(variants.map((v) => v.id));
    }
  };

  const toggleId = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleConfirm = () => {
    onApply(form, selectedIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-2xs p-4">
      <div className="bg-white rounded-md shadow-xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#f7f8fa] border-b border-[#e8eaec]">
          <h3 className="text-sm font-semibold text-[#262626] flex items-center gap-1.5">
            <span>批量设置规格与物流属性</span>
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Target Variant selection */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#262626] font-medium">应用目标变体:</span>
              <button
                type="button"
                onClick={toggleSelectAll}
                className="text-[#22a699] hover:underline cursor-pointer"
              >
                {selectedIds.length === variants.length ? '取消全选' : '全选所有变体'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {variants.map((v) => {
                const checked = selectedIds.includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => toggleId(v.id)}
                    className={`px-2.5 py-1 text-xs rounded-[3px] border cursor-pointer transition-colors flex items-center gap-1 ${
                      checked
                        ? 'border-[#22a699] bg-[#f0faf8] text-[#22a699] font-medium'
                        : 'border-[#d9d9d9] text-[#595959] bg-white'
                    }`}
                  >
                    {checked && <Check size={12} />}
                    <span>{v.sku} ({v.color})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form fields to batch apply */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div>
              <label className="text-[#595959] block mb-1">包装方式</label>
              <select
                value={form.packagingMethod}
                onChange={(e) => setForm({ ...form, packagingMethod: e.target.value })}
                className="w-full h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
              >
                {PACKAGING_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[#595959] block mb-1">开票单位</label>
              <select
                value={form.invoicingUnit}
                onChange={(e) => setForm({ ...form, invoicingUnit: e.target.value })}
                className="w-full h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
              >
                {INVOICING_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[#595959] block mb-1">开票品名</label>
              <select
                value={form.invoicingName}
                onChange={(e) => setForm({ ...form, invoicingName: e.target.value })}
                className="w-full h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
              >
                {INVOICING_NAMES.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[#595959] block mb-1">英文申报名</label>
              <select
                value={form.englishDeclarationName}
                onChange={(e) => setForm({ ...form, englishDeclarationName: e.target.value })}
                className="w-full h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
              >
                {ENGLISH_NAMES.map((en) => (
                  <option key={en} value={en}>{en}</option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="text-[#595959] block mb-1">用途</label>
              <input
                type="text"
                value={form.usage || ''}
                onChange={(e) => setForm({ ...form, usage: e.target.value })}
                className="w-full h-[28px] px-2 border border-[#d9d9d9] rounded-[2px]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 bg-[#fafafa] border-t border-[#e8eaec]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-[#595959] hover:bg-slate-200/60 rounded-[3px] transition-colors cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={selectedIds.length === 0}
            className="px-4 py-1.5 text-xs bg-[#22a699] hover:bg-[#1b8c80] text-white rounded-[3px] transition-colors cursor-pointer disabled:opacity-50"
          >
            应用到所选 ({selectedIds.length})
          </button>
        </div>
      </div>
    </div>
  );
};

interface BatchCopyModalProps {
  isOpen: boolean;
  onClose: () => void;
  variants: VariantData[];
  onCopyFromSku: (sourceId: string) => void;
}

export const BatchCopyModal: React.FC<BatchCopyModalProps> = ({
  isOpen,
  onClose,
  variants,
  onCopyFromSku,
}) => {
  const [sourceId, setSourceId] = useState(variants[0]?.id || '');

  if (!isOpen) return null;

  const handleCopy = () => {
    onCopyFromSku(sourceId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-2xs p-4">
      <div className="bg-white rounded-md shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#f7f8fa] border-b border-[#e8eaec]">
          <h3 className="text-sm font-semibold text-[#262626] flex items-center gap-1.5">
            <Copy size={16} className="text-[#22a699]" />
            <span>批量复制变体数据</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs">
          <p className="text-[#595959]">
            选择一个源变体，将其物流属性、包装规范、认证信息一键同步复制至其余所有颜色变体。
          </p>

          <div>
            <label className="text-[#262626] font-medium block mb-1.5">选择数据源 SKU:</label>
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full h-[32px] px-3 border border-[#d9d9d9] rounded-[3px] text-xs"
            >
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.sku} - {v.color} (评分: {v.score}分)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 bg-[#fafafa] border-t border-[#e8eaec]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-[#595959] hover:bg-slate-200/60 rounded-[3px] cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-1.5 text-xs bg-[#22a699] hover:bg-[#1b8c80] text-white rounded-[3px] cursor-pointer"
          >
            立即复制并覆盖
          </button>
        </div>
      </div>
    </div>
  );
};

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [fileSelected, setFileSelected] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleUpload = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onImportSuccess();
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-2xs p-4">
      <div className="bg-white rounded-md shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#f7f8fa] border-b border-[#e8eaec]">
          <h3 className="text-sm font-semibold text-[#262626] flex items-center gap-1.5">
            <Upload size={16} className="text-[#22a699]" />
            <span>导入产品规格与属性</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="border-2 border-dashed border-slate-200 rounded-md p-6 text-center hover:border-[#22a699] transition-colors cursor-pointer bg-slate-50/50">
            <Upload size={28} className="mx-auto text-slate-400 mb-2" />
            <p className="text-slate-700 font-medium mb-1">点击或拖拽 Excel / CSV 文件至此处</p>
            <p className="text-slate-400 text-[11px]">支持 .xlsx, .xls, .csv 格式 (单文件 ≤ 10MB)</p>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              id="import-file-input"
              onChange={() => setFileSelected(true)}
            />
            <label
              htmlFor="import-file-input"
              className="inline-block mt-3 px-3 py-1 bg-white border border-[#d9d9d9] hover:border-[#22a699] text-[#22a699] rounded-[2px] cursor-pointer"
            >
              {fileSelected ? '已选择：产品规格模板_v2.xlsx' : '选择本地文件'}
            </label>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <a
              href="#download"
              onClick={(e) => {
                e.preventDefault();
                alert('已为您下载《产品规格与物流属性标准导入模板.xlsx》');
              }}
              className="text-[#1890ff] hover:underline cursor-pointer"
            >
              下载标准 Excel 导入模板
            </a>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 bg-[#fafafa] border-t border-[#e8eaec]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-[#595959] hover:bg-slate-200/60 rounded-[3px] cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={loading}
            className="px-4 py-1.5 text-xs bg-[#22a699] hover:bg-[#1b8c80] text-white rounded-[3px] cursor-pointer disabled:opacity-50"
          >
            {loading ? '解析导入中...' : '开始导入'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ImagePreviewModalProps {
  imageUrl: string | null;
  title: string;
  onClose: () => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  imageUrl,
  title,
  onClose,
}) => {
  if (!imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 cursor-pointer"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-md shadow-2xl overflow-hidden max-w-lg w-full cursor-default animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#f7f8fa] border-b border-[#e8eaec]">
          <span className="text-xs font-semibold text-[#262626]">{title}</span>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 flex items-center justify-center bg-slate-900/5 min-h-[260px]">
          <img
            src={imageUrl}
            alt={title}
            className="max-h-[60vh] max-w-full object-contain rounded-xs shadow-xs"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </div>
  );
};
