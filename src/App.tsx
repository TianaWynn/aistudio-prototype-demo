import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { ActionToolbar } from './components/ActionToolbar';
import { VariantCard } from './components/VariantCard';
import { ProductDetailPage } from './components/ProductDetailPage';
import {
  BatchSettingsModal,
  BatchCopyModal,
  ImportModal,
  ImagePreviewModal,
} from './components/BatchModals';
import { FooterBar } from './components/FooterBar';
import { INITIAL_VARIANTS } from './data/mockData';
import { VariantData, SidebarMenuKey, LogisticsAttributes } from './types';
import { CheckCircle2, AlertCircle, Check } from 'lucide-react';

export default function App() {
  const [variants, setVariants] = useState<VariantData[]>(INITIAL_VARIANTS);
  const [activeSidebarMenu, setActiveSidebarMenu] = useState<SidebarMenuKey>('specs');
  const [colorFilter, setColorFilter] = useState<string>('');
  const [selectedDetailVariantId, setSelectedDetailVariantId] = useState<string>(INITIAL_VARIANTS[0]?.id || '');

  // Modals state
  const [isBatchSettingsOpen, setIsBatchSettingsOpen] = useState(false);
  const [isBatchCopyOpen, setIsBatchCopyOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' } | null>(
    null
  );
  const [isSaving, setIsSaving] = useState(false);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Toggle accordion expand
  const handleToggleExpand = (id: string) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, expanded: !v.expanded } : v))
    );
  };

  // Update a single variant
  const handleUpdateVariant = (updated: VariantData) => {
    setVariants((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
  };

  // Batch Settings
  const handleApplyBatchSettings = (
    appliedLogistics: Partial<LogisticsAttributes>,
    targetSkuIds: string[]
  ) => {
    setVariants((prev) =>
      prev.map((v) => {
        if (targetSkuIds.includes(v.id)) {
          return {
            ...v,
            logistics: {
              ...v.logistics,
              ...appliedLogistics,
            },
          };
        }
        return v;
      })
    );
    showToast(`已成功将规格设置批量应用到 ${targetSkuIds.length} 个变体`);
  };

  // Batch Copy
  const handleBatchCopy = (sourceId: string) => {
    const source = variants.find((v) => v.id === sourceId);
    if (!source) return;

    setVariants((prev) =>
      prev.map((v) => {
        if (v.id === sourceId) return v;
        return {
          ...v,
          logistics: { ...source.logistics },
          certification: { ...source.certification },
          packaging: {
            ...v.packaging,
            packingList: [...source.packaging.packingList],
          },
        };
      })
    );
    showToast(`已从 ${source.sku} (${source.color}) 复制全部规格至其他变体`);
  };

  // Sync battery documents across variants
  const handleSyncBatteryDocs = (sourceId: string) => {
    const source = variants.find((v) => v.id === sourceId);
    if (!source || !source.logistics.batteryDocuments || source.logistics.batteryDocuments.length === 0) {
      showToast('当前变体暂无已上传的电池资质文件可供同步', 'info');
      return;
    }

    const docsToSync = [...source.logistics.batteryDocuments];
    let syncCount = 0;

    setVariants((prev) =>
      prev.map((v) => {
        if (v.id !== sourceId && v.logistics.specialAttributes.includes('发货带电池')) {
          syncCount++;
          return {
            ...v,
            logistics: {
              ...v.logistics,
              batteryDocuments: docsToSync,
            },
          };
        }
        return v;
      })
    );

    if (syncCount > 0) {
      showToast(`已将 ${source.color} 的 ${docsToSync.length} 份电池合规文件同步至其他 ${syncCount} 个带电变体`);
    } else {
      showToast(`当前其他变体未勾选“发货带电池”，勾选后即可接收同步文件`, 'info');
    }
  };

  // Import success
  const handleImportSuccess = () => {
    showToast('Excel 产品规格模板导入成功，已更新变体数据');
  };

  // Save handler
  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      showToast('保存成功，产品规格及物流属性已更新！');
    }, 400);
  };

  // Next step handler
  const handleNext = () => {
    showToast('正在前往下一步：销售信息配置...');
    setTimeout(() => {
      setActiveSidebarMenu('sales');
    }, 600);
  };

  // Filtered variants
  const colorOptions = Array.from(new Set(INITIAL_VARIANTS.map((v) => v.color)));
  const filteredVariants = colorFilter
    ? variants.filter((v) => v.color === colorFilter)
    : variants;

  return (
    <div id="erp-app-container" className="min-h-screen bg-white text-[#262626] font-sans antialiased flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-6 z-50 flex items-center gap-2 px-4 py-2.5 bg-white border border-[#d9d9d9] shadow-lg rounded-sm animate-in slide-in-from-top-2 duration-200">
          <CheckCircle2 size={16} className="text-[#22a699]" />
          <span className="text-xs text-[#262626] font-medium">{toastMessage.text}</span>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="flex flex-1 pb-[52px]">
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeMenu={activeSidebarMenu}
          onSelectMenu={(menu) => setActiveSidebarMenu(menu)}
        />

        {/* Right Content Area */}
        <main className="flex-1 min-w-0 bg-white">
          {activeSidebarMenu === 'specs' ? (
            <div className="p-2 sm:p-4 max-w-full">
              {/* Action Toolbar */}
              <ActionToolbar
                onBatchSettings={() => setIsBatchSettingsOpen(true)}
                onBatchCopy={() => setIsBatchCopyOpen(true)}
                onImport={() => setIsImportOpen(true)}
                selectedColorFilter={colorFilter}
                onSelectColorFilter={(c) => setColorFilter(c)}
                colorOptions={colorOptions}
              />

              {/* Variant Cards List */}
              <div className="mt-2 space-y-2">
                {filteredVariants.map((variant) => (
                  <VariantCard
                    key={variant.id}
                    variant={variant}
                    onToggleExpand={handleToggleExpand}
                    onUpdateVariant={handleUpdateVariant}
                    onPreviewImage={(url, title) => setPreviewImage({ url, title })}
                    onSyncBatteryDocsToOthers={handleSyncBatteryDocs}
                    hasOtherBatteryVariants={variants.length > 1}
                  />
                ))}

                {filteredVariants.length === 0 && (
                  <div className="py-12 text-center text-xs text-slate-400">
                    暂无符合该颜色筛选条件的产品规格
                  </div>
                )}
              </div>
            </div>
          ) : activeSidebarMenu === 'detail' ? (
            <ProductDetailPage
              variants={variants}
              selectedVariantId={selectedDetailVariantId || variants[0]?.id || ''}
              onSelectVariant={(id) => setSelectedDetailVariantId(id)}
              onUpdateVariant={handleUpdateVariant}
              showToast={showToast}
            />
          ) : (
            /* Secondary tabs content for ERP completeness */
            <div className="p-8 text-center">
              <div className="max-w-md mx-auto py-12 px-6 bg-slate-50 border border-slate-200 rounded-sm">
                <h3 className="text-sm font-semibold text-slate-700 mb-2">
                  {activeSidebarMenu === 'basic' && '基本信息管理'}
                  {activeSidebarMenu === 'sales' && '销售信息配置'}
                  {activeSidebarMenu === 'docs' && '产品资料库'}
                  {activeSidebarMenu === 'purchase' && '采购信息 (只读权限)'}
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  您可以在左侧菜单切换回「产品规格」查看与编辑主配置视图。
                </p>
                <button
                  onClick={() => setActiveSidebarMenu('specs')}
                  className="px-3.5 py-1.5 bg-[#22a699] text-white text-xs rounded-[3px] hover:bg-[#1b8c80] transition-colors cursor-pointer"
                >
                  返回产品规格
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Sticky Bottom Action Footer */}
      <FooterBar onSave={handleSave} onNext={handleNext} isSaving={isSaving} />

      {/* Batch Operation Modals */}
      <BatchSettingsModal
        isOpen={isBatchSettingsOpen}
        onClose={() => setIsBatchSettingsOpen(false)}
        variants={variants}
        onApply={handleApplyBatchSettings}
      />

      <BatchCopyModal
        isOpen={isBatchCopyOpen}
        onClose={() => setIsBatchCopyOpen(false)}
        variants={variants}
        onCopyFromSku={handleBatchCopy}
      />

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportSuccess={handleImportSuccess}
      />

      {/* High-res Image Preview Modal */}
      <ImagePreviewModal
        imageUrl={previewImage?.url || null}
        title={previewImage?.title || '图片预览'}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
}
