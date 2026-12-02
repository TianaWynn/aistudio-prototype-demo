import React, { useRef, useState } from 'react';
import {
  FileText,
  Upload,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Tag,
  ChevronDown,
  ChevronRight,
  X,
  Plus,
  FileCheck,
  Download,
} from 'lucide-react';
import { BatteryDocumentItem, BatteryDocCategory } from '../types';
import { BATTERY_DOC_CATEGORIES } from '../data/mockData';

interface BatteryDocUploaderProps {
  documents: BatteryDocumentItem[];
  variantId: string;
  sku: string;
  color: string;
  batteryModel?: string;
  batteryType?: string;
  unCode?: string;
  inline?: boolean;
  onChange: (docs: BatteryDocumentItem[]) => void;
  onSyncToOthers?: () => void;
  hasOtherBatteryVariants?: boolean;
}

// Color and badge mapping for categories
const CATEGORY_TAG_STYLES: Record<
  BatteryDocCategory,
  { bg: string; text: string; border: string; activeBg: string }
> = {
  un38_3: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    activeBg: 'bg-emerald-600 text-white border-emerald-600',
  },
  sds: {
    bg: 'bg-teal-50',
    text: 'text-teal-700',
    border: 'border-teal-200',
    activeBg: 'bg-teal-600 text-white border-teal-600',
  },
  transport_appraisal: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    activeBg: 'bg-blue-600 text-white border-blue-600',
  },
  drop_test: {
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    activeBg: 'bg-purple-600 text-white border-purple-600',
  },
  cell_spec: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    activeBg: 'bg-amber-600 text-white border-amber-600',
  },
  other: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    activeBg: 'bg-slate-600 text-white border-slate-600',
  },
};

export const BatteryDocUploader: React.FC<BatteryDocUploaderProps> = ({
  documents = [],
  variantId,
  sku,
  color,
  batteryModel = '18650',
  batteryType,
  unCode = 'UN3481',
  inline = false,
  onChange,
  onSyncToOthers,
  hasOtherBatteryVariants = false,
}) => {
  // Modal open state: outside is just a single clean box, clicking opens this modal
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDocForPreview, setSelectedDocForPreview] = useState<BatteryDocumentItem | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [editingTagDocId, setEditingTagDocId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [uploadRemark, setUploadRemark] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  // Check compliance tags
  const hasUn38 = documents.some((d) => d.category === 'un38_3');
  const hasSds = documents.some((d) => d.category === 'sds');
  const isFullyCompliant = hasUn38 && hasSds;

  // Guess category by filename
  const autoDetectCategory = (filename: string): BatteryDocCategory => {
    const lower = filename.toLowerCase();
    if (lower.includes('un38') || lower.includes('38.3') || lower.includes('概要') || lower.includes('un_report')) {
      return 'un38_3';
    }
    if (lower.includes('sds') || lower.includes('msds') || lower.includes('安全技术说明')) {
      return 'sds';
    }
    if (lower.includes('鉴定') || lower.includes('dgm') || lower.includes('运输条件') || lower.includes('appraisal')) {
      return 'transport_appraisal';
    }
    if (lower.includes('跌落') || lower.includes('drop')) {
      return 'drop_test';
    }
    if (lower.includes('规格') || lower.includes('spec') || lower.includes('电芯') || lower.includes('cell')) {
      return 'cell_spec';
    }
    return 'other';
  };

  // Handle files upload
  const handleFiles = (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    const newItems: BatteryDocumentItem[] = [];
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;

    Array.from(files).forEach((file) => {
      const category = autoDetectCategory(file.name);
      const catConfig = BATTERY_DOC_CATEGORIES.find((c) => c.key === category);
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
      const isPdf = file.name.toLowerCase().endsWith('.pdf');
      const isImg = file.type.startsWith('image/');

      const item: BatteryDocumentItem = {
        id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        category,
        categoryName: catConfig?.label || '合规文件',
        name: file.name,
        size: sizeMb,
        uploadTime: dateStr,
        expiryYear: category === 'transport_appraisal' ? `${now.getFullYear()}年度有效` : '长期有效',
        isRequired: catConfig?.required ?? false,
        fileUrl: URL.createObjectURL(file),
        fileType: isPdf ? 'pdf' : isImg ? 'image' : 'doc',
        issuer:
          category === 'un38_3'
            ? '中国赛宝实验室 / CNAS 认证'
            : category === 'sds'
            ? 'PONY 谱尼测试技术中心'
            : '检测认证机构',
        reportNumber: `${category.toUpperCase().replace('.', '')}-${now.getFullYear()}-${Math.floor(
          1000 + Math.random() * 9000
        )}`,
        status: 'valid',
      };
      newItems.push(item);
    });

    onChange([...documents, ...newItems]);
    showNotice(`成功上传 ${newItems.length} 个文件，已按文件名自动打标签`);
  };

  // Update a single document's category tag
  const handleUpdateCategoryTag = (docId: string, newCat: BatteryDocCategory) => {
    const catConfig = BATTERY_DOC_CATEGORIES.find((c) => c.key === newCat);
    const updated = documents.map((doc) => {
      if (doc.id === docId) {
        return {
          ...doc,
          category: newCat,
          categoryName: catConfig?.label || '合规文件',
          isRequired: catConfig?.required ?? false,
        };
      }
      return doc;
    });
    onChange(updated);
    setEditingTagDocId(null);
    showNotice(`已切换标签为：${catConfig?.shortLabel || '新标签'}`);
  };

  const handleDelete = (id: string, name: string) => {
    onChange(documents.filter((d) => d.id !== id));
    showNotice(`已移除文件：${name}`);
  };

  // Drag & drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <>
      {/* 外部展示：单字段设计 (包含资质文件说明输入与证书上传管理按钮，与上一版设计保持一致) */}
      <div className={inline ? "flex items-center w-full min-w-0" : "mt-2.5 pt-2 border-t border-[#e2efe9]"}>
        <div className="flex items-center gap-1.5 h-[28px] w-full min-w-0">
          <label className="text-xs text-[#262626] whitespace-nowrap shrink-0">
            <span>电池资质文件</span>
          </label>

          <input
            type="text"
            placeholder="说明/无法上传原因..."
            value={uploadRemark}
            onChange={(e) => setUploadRemark(e.target.value)}
            className="flex-1 min-w-[50px] h-[28px] px-2 text-xs border border-[#d9d9d9] hover:border-[#22a699] focus:border-[#22a699] focus:outline-hidden rounded-[2px] text-[#262626] transition-colors bg-white placeholder:text-slate-400 truncate"
          />

          <div className="flex items-center shrink-0">
            {documents.length > 0 ? (
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-1 px-2 h-[28px] bg-[#e6f4ff] border border-[#91caff] text-[#1677ff] text-xs rounded-[2px] hover:bg-[#bae0ff] transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
                title="点击管理/查看电池资质文件"
              >
                <FileText size={12} />
                <span className="text-[11px] font-medium">已传 {documents.length} 份</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="w-[28px] h-[28px] border border-[#d9d9d9] hover:border-[#22a699] hover:text-[#22a699] active:bg-slate-50 text-slate-500 rounded-[2px] bg-white flex items-center justify-center cursor-pointer transition-colors shrink-0 shadow-2xs"
                title="点击选择上传电池资质证书"
              >
                <Plus size={15} strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 点击进入后展开的完整管理弹窗 */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
          onClick={() => {
            setIsOpen(false);
            setEditingTagDocId(null);
          }}
        >
          <div
            className="bg-white shadow-2xl max-w-4xl w-full min-h-[400px] max-h-[88vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-xs"
            onClick={(e) => {
              e.stopPropagation();
              setEditingTagDocId(null);
            }}
          >
            {/* Hidden file input supporting multiple files */}
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              onChange={(e) => {
                if (e.target.files) {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }
              }}
            />

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f0f0f0]">
              <div>
                <h3 className="text-base text-[#262626] font-medium">
                  上传电池资质与运输合规文件
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} strokeWidth={1} />
              </button>
            </div>

            {/* 提示条 */}
            <div className="px-6 py-2.5 bg-[#fafafa] border-b border-[#f0f0f0] text-xs text-[#595959] leading-relaxed">
              <div className="text-[#262626] font-medium mb-0.5">
                请按实际情况勾选对应的电池类型，并根据电池类型，按以下要求提供必要附件用于SKU审核：
              </div>
              <div className="space-y-0.5 text-[11.5px] text-[#595959]">
                <div>• 锂离子电池：电池最新版 SDS + 电池UN38.3 报告（不限功率）+ 整机运输鉴定报告（＞100Wh时必须提供）</div>
                <div>• 锂金属电池：电池最新版 SDS + 电池UN38.3 报告（不限功率）</div>
                <div>• 铅酸电池：电池最新版 SDS + 整机运输鉴定报告</div>
              </div>
            </div>

            {/* Notice banner (if any) */}
            {notice && (
              <div className="flex items-center gap-1.5 px-6 py-2 bg-teal-50 border-b border-teal-200 text-[#1b8c80] text-[11px]">
                <CheckCircle2 size={14} />
                <span>{notice}</span>
              </div>
            )}

            {/* Modal Body: Wrap Grid Layout */}
            <div className="flex-1 overflow-y-auto p-6 bg-white">
              <div className="flex flex-wrap gap-x-8 gap-y-10">
                
                {/* Upload Button */}
                <div className="flex flex-col items-center gap-3">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`w-[110px] h-[110px] border border-dashed rounded-[4px] flex items-center justify-center cursor-pointer transition-colors ${
                      isDragOver
                        ? 'border-[#40bda5] bg-teal-50 text-[#40bda5]'
                        : 'border-slate-300 hover:border-[#40bda5] hover:text-[#40bda5] bg-white text-slate-400'
                    }`}
                  >
                    <Plus size={40} strokeWidth={1} />
                  </div>
                  <span className="text-[12px] text-slate-500">不限制文件类型。</span>
                </div>

                {/* Uploaded Files Grid */}
                {documents.map((doc) => {
                   const isEditingThisTag = editingTagDocId === doc.id;
                   const catConfig = BATTERY_DOC_CATEGORIES.find(
                     (c) => c.key === doc.category
                   );
                   
                   return (
                     <div key={doc.id} className="flex flex-col items-center w-[110px] group relative">
                       {/* The Blue Circle Icon */}
                       <div 
                         className="w-[110px] h-[110px] rounded-full bg-gradient-to-b from-[#3ba2f2] to-[#0e75c6] shadow-md flex items-center justify-center relative cursor-pointer hover:opacity-95"
                         onClick={() => setSelectedDocForPreview(doc)}
                       >
                         <FileText size={50} className="text-white" strokeWidth={1.5} />
                         
                         {/* Category Badge overlaying the icon */}
                         <div 
                           className="absolute -bottom-2.5 px-2.5 py-0.5 bg-white border border-[#40bda5] text-[#40bda5] text-[11px] rounded-full shadow-sm whitespace-nowrap cursor-pointer z-10 hover:bg-[#40bda5] hover:text-white transition-colors max-w-[120px] truncate"
                           onClick={(e) => {
                             e.stopPropagation();
                             setEditingTagDocId(isEditingThisTag ? null : doc.id);
                           }}
                           title="点击更改分类"
                         >
                           {catConfig?.shortLabel || doc.categoryName}
                         </div>
                       </div>
                       
                       {/* Filename */}
                       <span className="text-[11px] text-slate-600 truncate w-full text-center mt-5 px-1" title={doc.name}>
                         {doc.name}
                       </span>
                       
                       {/* Action Icons under the filename */}
                       <div className="flex items-center justify-center gap-3.5 mt-2 text-slate-500">
                         <button 
                           onClick={() => setSelectedDocForPreview(doc)}
                           className="hover:text-[#40bda5] cursor-pointer"
                           title="预览"
                         >
                           <Eye size={14} strokeWidth={1.5} />
                         </button>
                         <button 
                           onClick={() => alert(`下载：${doc.name}`)}
                           className="hover:text-blue-500 cursor-pointer"
                           title="下载"
                         >
                           <Download size={14} strokeWidth={1.5} />
                         </button>
                         <button 
                           onClick={() => handleDelete(doc.id, doc.name)}
                           className="hover:text-red-500 cursor-pointer"
                           title="删除"
                         >
                           <Trash2 size={14} strokeWidth={1.5} />
                         </button>
                       </div>

                       {/* Tag Dropdown Menu */}
                       {isEditingThisTag && (
                          <div
                            className="absolute top-[125px] left-1/2 -translate-x-1/2 mt-1 z-30 bg-white border border-[#d9d9d9] rounded-[3px] shadow-xl p-1.5 w-48 text-xs animate-in fade-in zoom-in-95 duration-100"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#f0f0f0] text-[10px] text-[#8c8c8c]">
                              <span>更改文件分类</span>
                              <button
                                type="button"
                                onClick={() => setEditingTagDocId(null)}
                                className="p-0.5 hover:text-slate-600 cursor-pointer"
                              >
                                <X size={12} />
                              </button>
                            </div>
                            <div className="space-y-0.5">
                              {BATTERY_DOC_CATEGORIES.map((cat) => {
                                const isSelected = doc.category === cat.key;
                                return (
                                  <button
                                    key={cat.key}
                                    type="button"
                                    onClick={() =>
                                      handleUpdateCategoryTag(doc.id, cat.key)
                                    }
                                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-[2px] text-left cursor-pointer transition-colors ${
                                      isSelected
                                        ? 'bg-teal-50 text-teal-700 font-medium'
                                        : 'hover:bg-slate-50 text-slate-700'
                                    }`}
                                  >
                                    <span>{cat.shortLabel}</span>
                                    {isSelected && <CheckCircle2 size={12} />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                       )}

                     </div>
                   );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end px-6 py-3 border-t border-[#f0f0f0]">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-6 py-1.5 bg-[#40bda5] hover:bg-[#349e8a] text-white text-[13px] rounded-[2px] cursor-pointer transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Detailed Preview Modal on top (z-[70]) */}
      {selectedDocForPreview && (
        <BatteryDocPreviewModal
          doc={selectedDocForPreview}
          sku={sku}
          color={color}
          batteryModel={batteryModel}
          unCode={unCode}
          onClose={() => setSelectedDocForPreview(null)}
        />
      )}
    </>
  );
};

// Detailed preview modal for SDS / UN38.3
interface BatteryDocPreviewModalProps {
  doc: BatteryDocumentItem;
  sku: string;
  color: string;
  batteryModel: string;
  unCode: string;
  onClose: () => void;
}

const BatteryDocPreviewModal: React.FC<BatteryDocPreviewModalProps> = ({
  doc,
  sku,
  color,
  batteryModel,
  unCode,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-2xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-md shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#f7f8fa] border-b border-[#e8eaec]">
          <div className="flex items-center gap-2 min-w-0">
            <FileCheck size={18} className="text-[#22a699] shrink-0" />
            <div className="min-w-0">
              <h3 className="font-semibold text-[#262626] text-sm truncate">
                {doc.categoryName} - 在线查验预览
              </h3>
              <p className="text-[11px] text-slate-500 truncate">
                关联SKU: {sku} ({color}) · 电池规格: {batteryModel} · UN编码: {unCode || '无'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body: High fidelity document preview sheet */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50 space-y-4">
          <div className="bg-white border border-[#d9d9d9] rounded-sm p-6 shadow-xs relative">
            {/* Top Seal / Badge */}
            <div className="absolute right-6 top-6 flex flex-col items-center border border-emerald-600 text-emerald-700 rounded-sm px-2.5 py-1 text-center rotate-3 bg-emerald-50/50">
              <span className="text-[10px] tracking-wider uppercase font-semibold">VERIFIED</span>
              <span className="text-xs font-bold">检测合格 / PASS</span>
            </div>

            {/* Document Header */}
            <div className="text-center pb-4 border-b border-slate-200">
              <p className="text-[10px] text-slate-400 tracking-widest uppercase mb-1">
                LITHIUM BATTERY TRANSPORT SAFETY COMPLIANCE REPORT
              </p>
              <h2 className="text-base font-bold text-slate-900 mb-1">
                {doc.category === 'un38_3'
                  ? 'UN38.3 锂电池运输试验概要与测试报告'
                  : doc.category === 'sds'
                  ? 'SAFETY DATA SHEET (SDS / MSDS 安全说明书)'
                  : doc.category === 'transport_appraisal'
                  ? '货物运输条件鉴定书 (AIR/SEA TRANSPORT APPRAISAL)'
                  : `${doc.categoryName} (COMPLIANCE ATTACHMENT)`}
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                报告编号: {doc.reportNumber || 'RZUN2026-08129-U8'} · 签发机构: {doc.issuer || '国家电池检测认证中心'}
              </p>
            </div>

            {/* Verification Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 my-4 p-3 bg-slate-50 rounded-xs border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500">文件原名: </span>
                <span className="font-medium text-slate-800 break-all">{doc.name}</span>
              </div>
              <div>
                <span className="text-slate-500">文件大小: </span>
                <span className="font-medium text-slate-800">{doc.size}</span>
              </div>
              <div>
                <span className="text-slate-500">上传登记日期: </span>
                <span className="font-medium text-slate-800">{doc.uploadTime}</span>
              </div>
              <div>
                <span className="text-slate-500">资质有效性: </span>
                <span className="font-medium text-emerald-600">{doc.expiryYear || '长期有效'}</span>
              </div>
            </div>

            {/* Key Technical Checks Table */}
            <div className="space-y-2 mt-4">
              <h4 className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-[#22a699]" />
                <span>申报与海关核验关键参数核对表</span>
              </h4>

              <table className="w-full text-xs text-left border border-slate-200">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="p-2 border-b border-slate-200">核验项目</th>
                    <th className="p-2 border-b border-slate-200">报告标注值 / 结论</th>
                    <th className="p-2 border-b border-slate-200">系统当前设置值</th>
                    <th className="p-2 border-b border-slate-200">核对状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2 font-medium text-slate-700">UN 危险品分类</td>
                    <td className="p-2 text-slate-600">UN3481 (含在设备中的锂离子电池)</td>
                    <td className="p-2 text-slate-600">{unCode || '无'}</td>
                    <td className="p-2 text-emerald-600 font-medium">✓ 一致</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-medium text-slate-700">电池封装型号</td>
                    <td className="p-2 text-slate-600">INR18650 / 锂离子可充电池</td>
                    <td className="p-2 text-slate-600">{batteryModel}</td>
                    <td className="p-2 text-emerald-600 font-medium">✓ 一致</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-medium text-slate-700">合规性结论</td>
                    <td className="p-2 text-slate-600">全部测试项合格，符合出入境国际运输规范</td>
                    <td className="p-2 text-slate-600">符合出口规范</td>
                    <td className="p-2 text-emerald-600 font-medium">✓ 合格</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-2.5 bg-amber-50/60 border border-amber-200/80 rounded-xs text-[11px] text-amber-800">
              💡 提示：海关与货代审核时，请确保报告所附电芯参数（WH瓦时数/电压/重量）与外箱危险品锂电池标签贴纸标注完全对应。
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#f7f8fa] border-t border-[#e8eaec]">
          <span className="text-[11px] text-slate-500">
            格式: {doc.fileType?.toUpperCase() || 'PDF'} · 可直接用于跨境订舱与海关申报
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                alert(`正在下载合规报告文件：${doc.name}`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#d9d9d9] hover:border-[#22a699] text-slate-700 text-xs rounded-[3px] cursor-pointer"
            >
              <Download size={13} />
              <span>下载报告原件</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-[#22a699] hover:bg-[#1b8c80] text-white text-xs rounded-[3px] cursor-pointer"
            >
              关闭预览
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
