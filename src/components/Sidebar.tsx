import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { SidebarMenuKey } from '../types';

interface SidebarProps {
  activeMenu: SidebarMenuKey;
  onSelectMenu: (key: SidebarMenuKey) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeMenu, onSelectMenu }) => {
  const menuItems: { key: SidebarMenuKey; label: string; badge?: string }[] = [
    { key: 'basic', label: '基本信息' },
    { key: 'specs', label: '产品规格' },
    { key: 'detail', label: '产品详情', badge: 'NEW' },
    { key: 'sales', label: '销售信息' },
    { key: 'docs', label: '产品资料' },
    { key: 'purchase', label: '采购信息', badge: '只读' },
  ];

  return (
    <aside
      id="sidebar-navigation"
      className="w-[100px] flex-shrink-0 bg-[#f7f8fa] border-r border-[#e8eaec] flex flex-col justify-between select-none min-h-[calc(100vh-60px)]"
    >
      <div className="flex flex-col">
        {/* Up arrow indicator */}
        <div className="h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer border-b border-slate-100">
          <ChevronUp size={16} />
        </div>

        {/* Menu list */}
        <nav className="flex flex-col">
          {menuItems.map((item) => {
            const isActive = activeMenu === item.key;
            return (
              <button
                key={item.key}
                id={`menu-item-${item.key}`}
                onClick={() => onSelectMenu(item.key)}
                className={`relative px-2 py-3.5 text-xs text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  isActive
                    ? 'bg-white text-[#22a699] font-medium border-l-[3px] border-[#22a699] shadow-xs'
                    : 'text-[#595959] hover:bg-[#ebedf0] hover:text-[#262626]'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] px-1 py-0.2 border border-[#d9d9d9] text-[#8c8c8c] rounded-xs bg-[#fafafa] scale-90 leading-tight">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Down arrow indicator */}
      <div className="h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer border-t border-slate-100 mb-14">
        <ChevronDown size={16} />
      </div>
    </aside>
  );
};
