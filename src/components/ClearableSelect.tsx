import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, X } from 'lucide-react';

interface ClearableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  className?: string;
  dropdownClassName?: string;
}

export const ClearableSelect: React.FC<ClearableSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = '请选择',
  className = 'h-[28px]',
  dropdownClassName = 'min-w-[150px] max-w-[240px]',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isIconHovered, setIsIconHovered] = useState(false);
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

  const hasValue = Boolean(value);

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      {/* 触发主框：点击输入框主体自动展开/收起下拉 */}
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full ${className} pl-2 pr-1.5 text-xs bg-white border text-left flex items-center justify-between rounded-[2px] cursor-pointer transition-colors ${
          isOpen
            ? 'border-[#22a699] ring-2 ring-emerald-50'
            : 'border-[#d9d9d9] hover:border-[#22a699]'
        }`}
      >
        <span
          className={`truncate select-none ${
            hasValue ? 'text-[#262626]' : 'text-slate-400'
          }`}
        >
          {hasValue ? value : (placeholder || '\u00A0')}
        </span>

        {/* 下拉标与叉叉共用同一位置：有值且鼠标悬停在标上时变为相同颜色的叉叉，点击直接清空；点击框框自动展开下拉 */}
        <div
          className="flex items-center justify-center w-5 h-5 shrink-0 ml-1 rounded cursor-pointer transition-colors"
          onMouseEnter={() => setIsIconHovered(true)}
          onMouseLeave={() => setIsIconHovered(false)}
          onClick={(e) => {
            if (hasValue && isIconHovered) {
              e.stopPropagation();
              onChange('');
              setIsIconHovered(false);
            }
          }}
          title={hasValue && isIconHovered ? '清空' : '展开下拉选项'}
        >
          {hasValue && isIconHovered ? (
            <X size={12} className="text-slate-400" />
          ) : (
            <ChevronDown
              size={13}
              className={`text-slate-400 transition-transform duration-150 ${
                isOpen ? 'rotate-180 text-[#22a699]' : ''
              }`}
            />
          )}
        </div>
      </div>

      {/* 下拉选项面板：纯净列表，无清空项 */}
      {isOpen && (
        <div
          className={`absolute top-[calc(100%+4px)] left-0 w-full ${dropdownClassName} bg-white border border-[#d9d9d9] rounded-[4px] shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100 max-h-56 overflow-y-auto`}
        >
          {options.map((opt) => {
            const isSelected = opt === value;
            return (
              <div
                key={opt}
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#e6f4f2] text-[#0f766e] font-semibold'
                    : 'text-[#262626] hover:bg-[#f8fafc]'
                }`}
              >
                <span>{opt}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
