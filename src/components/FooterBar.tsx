import React from 'react';

interface FooterBarProps {
  onSave: () => void;
  onNext: () => void;
  isSaving?: boolean;
}

export const FooterBar: React.FC<FooterBarProps> = ({ onSave, onNext, isSaving = false }) => {
  return (
    <footer
      id="app-footer-bar"
      className="fixed bottom-0 left-0 right-0 h-[48px] bg-white/95 backdrop-blur-xs border-t border-[#e8eaec] px-6 flex items-center justify-end gap-3 z-40 shadow-xs"
    >
      <button
        id="btn-next-step"
        type="button"
        onClick={onNext}
        className="px-4 py-1.5 bg-[#22a699] hover:bg-[#1b8c80] active:bg-[#16786e] text-white text-xs font-normal rounded-[3px] cursor-pointer transition-colors shadow-xs"
      >
        下一步
      </button>
      <button
        id="btn-save"
        type="button"
        onClick={onSave}
        disabled={isSaving}
        className="px-4 py-1.5 bg-[#22a699] hover:bg-[#1b8c80] active:bg-[#16786e] text-white text-xs font-normal rounded-[3px] cursor-pointer transition-colors shadow-xs disabled:opacity-50"
      >
        {isSaving ? '保存中...' : '保存'}
      </button>
    </footer>
  );
};
