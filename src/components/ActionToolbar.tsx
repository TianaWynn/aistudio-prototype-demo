import React from 'react';
import { Info, ChevronDown } from 'lucide-react';

interface ActionToolbarProps {
  onBatchSettings: () => void;
  onBatchCopy: () => void;
  onImport: () => void;
  selectedColorFilter: string;
  onSelectColorFilter: (color: string) => void;
  colorOptions: string[];
}

export const ActionToolbar: React.FC<ActionToolbarProps> = ({
  onBatchSettings,
  onBatchCopy,
  onImport,
  selectedColorFilter,
  onSelectColorFilter,
  colorOptions,
}) => {
  return (
    <div
      id="action-toolbar"
      className="flex items-center gap-3 py-3 px-4 bg-white border-b border-transparent"
    >
      {/* 批量设置 */}
      <button
        id="btn-batch-settings"
        onClick={onBatchSettings}
        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#22a699] hover:bg-[#1b8c80] active:bg-[#16786e] text-white text-xs font-normal rounded-[3px] cursor-pointer transition-colors shadow-xs"
      >
        <span>批量设置</span>
        <Info size={13} className="opacity-90" />
      </button>

      {/* 批量复制 */}
      <button
        id="btn-batch-copy"
        onClick={onBatchCopy}
        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#22a699] hover:bg-[#1b8c80] active:bg-[#16786e] text-white text-xs font-normal rounded-[3px] cursor-pointer transition-colors shadow-xs"
      >
        <span>批量复制</span>
        <Info size={13} className="opacity-90" />
      </button>

      {/* 导入 */}
      <button
        id="btn-import"
        onClick={onImport}
        className="px-3.5 py-1.5 bg-[#22a699] hover:bg-[#1b8c80] active:bg-[#16786e] text-white text-xs font-normal rounded-[3px] cursor-pointer transition-colors shadow-xs"
      >
        导入
      </button>

      {/* 颜色筛选下拉 */}
      <div className="relative inline-block ml-1">
        <select
          id="color-filter-select"
          value={selectedColorFilter}
          onChange={(e) => onSelectColorFilter(e.target.value)}
          className="appearance-none h-[28px] pl-3 pr-7 bg-white border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden text-xs text-[#595959] rounded-[3px] cursor-pointer transition-colors min-w-[84px]"
        >
          <option value="">颜色</option>
          {colorOptions.map((c) => (
            <option key={c} value={c}>
              {c}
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
};
