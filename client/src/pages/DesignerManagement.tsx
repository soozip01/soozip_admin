/**
 * DesignerManagement - 디자이너용 홈 스타일링 관리 페이지
 * Design: 미니멀 모노크롬 (Bauhaus Minimalism)
 * - 승인된 항목만 표시 (styling_approved === true)
 * - styling_type별로 다른 step 구조 적용
 * - Step별로 파일 + 텍스트 입력 가능
 * - 타입별 마지막 Step에 스타일링 패키지 연결 기능
 *   (배치솔루션: Step5, 풀스타일링 온라인/오프라인: Step6)
 */

import { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft, ChevronRight, Loader2, Upload, X, Download,
  Package, ShoppingBag, ExternalLink, Link, Copy, Check,
} from "lucide-react";
import {
  stylingSupabase as supabase,
  type SurveySubmission,
  type StylingPackage,
  fetchPackagesBySurveyId,
} from "@/lib/supabase";
import { getStepConfig, canDesignerInput, canUploadFile, type StylingType } from "@/lib/stepConfig";
import { uploadStepFile, getFileNameFromUrl } from "@/lib/storageUtils";

const ITEMS_PER_PAGE = 10;

/** 타입별 마지막 Step 번호 */
function getLastStepNum(stylingType: string): number {
  if (stylingType === "배치솔루션") return 5;
  return 6; // 풀스타일링(온라인), 풀스타일링(오프라인)
}

interface DesignerManagementProps {
  onBack?: () => void;
}

export default function DesignerManagement({ onBack }: DesignerManagementProps) {
  const [items, setItems] = useState<SurveySubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<SurveySubmission | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadDesignerItems();
  }, []);

  const loadDesignerItems = async () => {
    try {
      const { data, error } = await supabase
        .from("survey_submissions")
        .select("*")
        .eq("styling_approved", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error("Failed to load items:", error);
      alert("데이터 로드 실패");
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter((item) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      (item.name || "이름 없음").toLowerCase().includes(query) ||
      (item.budget || "").toLowerCase().includes(query) ||
      (item.styling_type || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#1A1A1A]" />
      </div>
    );
  }

  if (selectedItem) {
    return (
      <StepManagementDetail
        item={selectedItem}
        onBack={() => {
          setSelectedItem(null);
          loadDesignerItems();
        }}
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filteredItems.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <div className="max-w-[480px] mx-auto px-4 py-5 flex flex-col min-h-screen">
        <header className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#1A1A1A]">홈 스타일링 관리</h2>
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-[#F5F5F5] rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
          )}
        </header>

        <div className="relative mb-4">
          <input
            type="text"
            placeholder="검색..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="w-full bg-white border border-[#DEDEDE] rounded-xl
                       pl-4 pr-4 py-3 text-[14px] text-[#1A1A1A]
                       placeholder:text-[#BBBBBB]
                       focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]
                       transition-colors duration-150"
          />
        </div>

        <div className="mb-3 flex items-center justify-between">
          <span className="text-[13px] text-[#888] font-medium">
            총 {filteredItems.length}건
          </span>
          <span className="text-[13px] text-[#888] font-medium">
            {currentPage} / {totalPages} 페이지
          </span>
        </div>

        <div className="space-y-2 flex-1">
          {paginatedItems.length > 0 ? (
            paginatedItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="w-full text-left p-4 border-2 border-[#1A1A1A] rounded-lg hover:bg-[#F5F5F5] transition-colors bg-white"
              >
                <p className="font-bold text-[#1A1A1A]">{item.name || '이름 없음'}</p>
                <p className="text-sm text-[#666]">
                  {item.budget} &bull; {item.housing_type || '정보 없음'} &bull; {item.styling_type}
                </p>
              </button>
            ))
          ) : (
            <div className="flex items-center justify-center py-16">
              <p className="text-[14px] text-[#BBB] font-medium">승인된 항목이 없습니다</p>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-9 h-9 flex items-center justify-center rounded-lg
                         border-2 border-[#1A1A1A] bg-white
                         hover:bg-[#F0F0F0] active:bg-[#E0E0E0]
                         disabled:opacity-30 disabled:cursor-not-allowed
                         transition-colors duration-150"
            >
              <ChevronLeft className="w-4 h-4 text-[#1A1A1A]" strokeWidth={2.5} />
            </button>
            <span className="text-[13px] text-[#888] font-medium min-w-[40px] text-center">
              {currentPage}/{totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-9 h-9 flex items-center justify-center rounded-lg
                         border-2 border-[#1A1A1A] bg-white
                         hover:bg-[#F0F0F0] active:bg-[#E0E0E0]
                         disabled:opacity-30 disabled:cursor-not-allowed
                         transition-colors duration-150"
            >
              <ChevronRight className="w-4 h-4 text-[#1A1A1A]" strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// Step 관리 상세 페이지
// ══════════════════════════════════════════════════════════════

interface StepManagementDetailProps {
  item: SurveySubmission;
  onBack: () => void;
}

function StepManagementDetail({ item, onBack }: StepManagementDetailProps) {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [stepData, setStepData] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [packages, setPackages] = useState<StylingPackage[]>([]);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const stylingType = item.styling_type as StylingType;
  const lastStepNum = getLastStepNum(item.styling_type || "");

  useEffect(() => {
    const data: Record<string, string> = {};
    for (let i = 1; i <= 7; i++) {
      const userKey = `step${i}` as keyof SurveySubmission;
      const designerKey = `step${i}_m` as keyof SurveySubmission;
      data[`step${i}`] = (item[userKey] as string) || "";
      data[`step${i}_m`] = (item[designerKey] as string) || "";
    }
    setStepData(data);
  }, [item]);

  // 해당 팀의 패키지 로드
  const loadPackages = useCallback(async () => {
    setPackagesLoading(true);
    try {
      const pkgs = await fetchPackagesBySurveyId(String(item.id));
      setPackages(pkgs);
    } catch (err) {
      console.error("패키지 로드 실패:", err);
    } finally {
      setPackagesLoading(false);
    }
  }, [item.id]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  // 탭 포커스 시 자동 재조회 (패키지 삭제 후 돌아왔을 때 즉시 반영)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadPackages();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [loadPackages]);

  const handleSaveStep = async (stepNum: number, content: string) => {
    setSaving(true);
    try {
      const updateData: Record<string, string> = {};
      updateData[`step${stepNum}_m`] = content;

      const { error } = await supabase
        .from("survey_submissions")
        .update(updateData)
        .eq("id", item.id);

      if (error) throw error;

      setStepData((prev) => ({
        ...prev,
        [`step${stepNum}_m`]: content,
      }));
      alert("저장되었습니다");
    } catch (error) {
      console.error("Save error:", error);
      alert("저장 실패");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <div className="max-w-[480px] mx-auto px-4 py-5 flex flex-col min-h-screen">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#1A1A1A]">{item.name || '이름 없음'}</h2>
            <p className="text-sm text-[#666]">
              {item.budget} &bull; {item.housing_type || '정보 없음'} &bull; {item.styling_type}
            </p>
          </div>
          <button
            onClick={onBack}
            className="p-2 hover:bg-[#F5F5F5] rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
        </div>

        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6, 7].map((stepNum) => (
            <StepAccordion
              key={stepNum}
              step={{ num: stepNum, label: `Step ${stepNum}` }}
              expanded={expandedStep === stepNum}
              onToggle={() =>
                setExpandedStep(expandedStep === stepNum ? null : stepNum)
              }
              userContent={(item[`step${stepNum}` as keyof SurveySubmission] as string) || ""}
              designerContent={stepData[`step${stepNum}_m`] || ""}
              canUpload={canUploadFile(stylingType, stepNum, 'designer')}
              onSave={(content) => handleSaveStep(stepNum, content)}
              saving={saving}
              surveyId={item.id}
              isLastStep={stepNum === lastStepNum}
              packages={packages}
              packagesLoading={packagesLoading}
              onRefreshPackages={loadPackages}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// Step 아코디언
// ══════════════════════════════════════════════════════════════

interface StepAccordionProps {
  step: { num: number; label: string };
  expanded: boolean;
  onToggle: () => void;
  userContent: string;
  designerContent: string;
  canUpload: boolean;
  onSave: (content: string) => void;
  saving: boolean;
  surveyId: string | number;
  isLastStep: boolean;
  packages: StylingPackage[];
  packagesLoading: boolean;
  onRefreshPackages?: () => void;
}

function StepAccordion({
  step,
  expanded,
  onToggle,
  userContent,
  designerContent,
  canUpload,
  onSave,
  saving,
  surveyId,
  isLastStep,
  packages,
  packagesLoading,
  onRefreshPackages,
}: StepAccordionProps) {
  return (
    <div className="border-2 border-[#1A1A1A] rounded-lg overflow-hidden bg-white">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between hover:bg-[#F5F5F5] transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#1A1A1A]">Step {step.num}</span>
          {isLastStep && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-300">
              최종 단계
            </span>
          )}
        </div>
        <ChevronRight
          size={20}
          className={`transition-transform ${expanded ? "rotate-90" : ""}`}
        />
      </button>

      {expanded && (
        <div className="border-t-2 border-[#1A1A1A] p-4 space-y-4">
          <div>
            <h4 className="font-bold text-[#1A1A1A] mb-2">사용자 제출</h4>
            {userContent ? (
              <UserStepDisplay content={userContent} />
            ) : (
              <div className="bg-[#F7F7F7] p-4 rounded-lg text-sm text-[#999] italic text-center">
                pending
              </div>
            )}
          </div>

          <div>
            <h4 className="font-bold text-[#1A1A1A] mb-2">디자이너 관리</h4>
            <StepDesignerEditor
              stepNum={step.num}
              content={designerContent}
              canUpload={canUpload}
              onSave={onSave}
              saving={saving}
              surveyId={surveyId}
            />
          </div>

          {/* 마지막 Step: 스타일링 패키지 연결 영역 */}
          {isLastStep && (
            <div>
              <h4 className="font-bold text-[#1A1A1A] mb-2 flex items-center gap-2">
                <Package size={16} />
                스타일링 패키지
              </h4>
              <PackageSection
                packages={packages}
                loading={packagesLoading}
                surveyId={surveyId}
                onRefresh={onRefreshPackages}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// 패키지 섹션 (마지막 Step 전용)
// ══════════════════════════════════════════════════════════════

interface PackageSectionProps {
  packages: StylingPackage[];
  loading: boolean;
  surveyId: string | number;
  onRefresh?: () => void;
}

function PackageSection({ packages, loading, surveyId, onRefresh }: PackageSectionProps) {
  const [expandedPkg, setExpandedPkg] = useState<string | null>(null);
  const [copiedPkgId, setCopiedPkgId] = useState<string | null>(null);

  const handleCopyShareLink = async (pkgId: string) => {
    try {
      const url = `${window.location.origin}/package/${pkgId}`;
      await navigator.clipboard.writeText(url);
      setCopiedPkgId(pkgId);
      setTimeout(() => setCopiedPkgId(null), 2000);
    } catch {
      // fallback
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 size={20} className="animate-spin text-gray-400" />
      </div>
    );
  }

  const RefreshButton = () => onRefresh ? (
    <button
      onClick={onRefresh}
      className="ml-auto flex items-center gap-1 text-[11px] text-gray-400 hover:text-[#1A1A1A] transition-colors"
      title="패키지 새로고침"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
      새로고침
    </button>
  ) : null;

  const confirmedPackages = packages.filter(
    (p) => p.status === "confirmed" || p.status === "delivered"
  );

  if (confirmedPackages.length === 0) {
    return (
      <div>
        {onRefresh && (
          <div className="flex justify-end mb-2">
            <RefreshButton />
          </div>
        )}
      <div className="bg-[#F7F7F7] rounded-xl p-5 text-center">
        <ShoppingBag className="w-8 h-8 text-gray-300 mx-auto mb-2" />
        <p className="text-[13px] text-gray-500 font-medium">연결된 패키지가 없습니다</p>
        <p className="text-[11px] text-gray-400 mt-1">
          스타일링 패키지 관리에서 패키지를 생성하고 확정해주세요
        </p>
        <a
          href="/styling/packages"
          className="inline-flex items-center gap-1 mt-3 text-[12px] font-semibold text-[#1A1A1A] hover:underline"
        >
          패키지 관리로 이동 <ExternalLink size={12} />
        </a>
      </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {onRefresh && (
        <div className="flex justify-end">
          <RefreshButton />
        </div>
      )}
      {confirmedPackages.map((pkg) => {
        const items = pkg.styling_package_items || [];
        const total = items.reduce((sum, i) => sum + i.sale_price * i.quantity, 0);
        const isExpanded = expandedPkg === pkg.id;

        return (
          <div
            key={pkg.id}
            className="border-2 border-[#E0E0E0] rounded-xl overflow-hidden bg-white"
          >
            <button
              onClick={() => setExpandedPkg(isExpanded ? null : pkg.id)}
              className="w-full p-3 flex items-center justify-between hover:bg-[#FAFAFA] transition-colors text-left"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[13px] text-[#1A1A1A] truncate">
                    {pkg.package_name}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      pkg.status === "delivered"
                        ? "bg-green-50 text-green-700 border-green-300"
                        : "bg-blue-50 text-blue-700 border-blue-300"
                    }`}
                  >
                    {pkg.status === "delivered" ? "전달 완료" : "확정"}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {items.length}개 제품 · 총 {total.toLocaleString()}원
                </p>
              </div>
              <ChevronRight
                size={16}
                className={`text-gray-400 transition-transform ${isExpanded ? "rotate-90" : ""}`}
              />
            </button>

            {isExpanded && (
              <div className="border-t border-[#E0E0E0] p-3 space-y-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2.5 py-1.5"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                      {item.image_url ? (
                        <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-4 h-4 text-gray-300" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-gray-400 truncate">{item.brand_name}</p>
                      <p className="text-[12px] font-semibold text-[#1A1A1A] truncate">
                        {item.product_name}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-[11px] text-gray-500">{item.sale_price.toLocaleString()}원</p>
                      <p className="text-[10px] text-gray-400">x{item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 공유 링크 */}
            <div className="border-t border-[#E0E0E0] p-3">
              <button
                onClick={() => handleCopyShareLink(pkg.id)}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#E0E0E0] bg-[#FAFAFA] text-[11px] font-medium text-gray-500 hover:bg-[#F0F0F0] transition-colors"
              >
                {copiedPkgId === pkg.id ? (
                  <>
                    <Check size={12} className="text-green-500" />
                    <span className="text-green-600">링크 복사됨</span>
                  </>
                ) : (
                  <>
                    <Link size={12} />
                    공유 링크 복사
                  </>
                )}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// 디자이너 에디터
// ══════════════════════════════════════════════════════════════

interface StepDesignerEditorProps {
  stepNum: number;
  content: string;
  canUpload: boolean;
  onSave: (content: string) => void;
  saving: boolean;
  surveyId: string | number;
}

function StepDesignerEditor({
  stepNum,
  content,
  canUpload,
  onSave,
  saving,
  surveyId,
}: StepDesignerEditorProps) {
  const [editContent, setEditContent] = useState(content);
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileUrls, setFileUrls] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditContent(content);
    if (content) {
      const urls = content.match(/https:\/\/[^\s]+/g) || [];
      setFileUrls(urls);
    }
  }, [content]);

  const handleSave = () => {
    onSave(editContent);
    setIsEditing(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files || files.length === 0) return;
    await processFiles(files);
  };

  const processFiles = async (files: FileList) => {
    setUploading(true);
    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await uploadStepFile(file, surveyId, stepNum, "designer");
        newUrls.push(url);
      }

      const updatedContent = editContent
        ? `${editContent}\n\n${newUrls.join("\n")}`
        : newUrls.join("\n");
      setEditContent(updatedContent);
      setFileUrls([...fileUrls, ...newUrls]);
    } catch (error) {
      alert(error instanceof Error ? error.message : "파일 업로드 실패");
    } finally {
      setUploading(false);
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processFiles(files);
    }
  };

  if (!isEditing) {
    return (
      <div
        onClick={() => setIsEditing(true)}
        className="bg-[#F7F7F7] p-4 rounded-lg text-sm text-[#333] cursor-pointer hover:bg-[#EBEBEB] transition-colors min-h-[100px] flex items-center justify-center"
      >
        {content ? (
          <div className="whitespace-pre-wrap w-full">{content}</div>
        ) : (
          <p className="text-[#999] italic">클릭하여 내용 추가</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <textarea
        value={editContent}
        onChange={(e) => setEditContent(e.target.value)}
        placeholder="디자이너 관리 내용을 입력하세요..."
        className="w-full p-3 border-2 border-[#1A1A1A] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A1A1A] focus:ring-offset-2 resize-none"
        rows={6}
      />

      {canUpload && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
            isDragging
              ? 'border-[#1A1A1A] bg-[#F0F0F0]'
              : 'border-[#1A1A1A] hover:bg-[#F5F5F5]'
          } cursor-pointer`}
        >
          <label className="block cursor-pointer">
            <Upload size={20} className="mx-auto text-[#1A1A1A] mb-2" />
            <p className="text-sm text-[#666]">파일을 드래그하거나 클릭하여 업로드</p>
            <p className="text-xs text-[#999] mt-1">최대 50MB</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
            />
          </label>
          {uploading && (
            <div className="flex items-center justify-center gap-2 mt-2 text-sm text-[#666]">
              <Loader2 size={16} className="animate-spin" />
              업로드 중...
            </div>
          )}
          {fileUrls.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-bold text-[#1A1A1A]">업로드된 파일:</p>
              {fileUrls.map((url) => (
                <div
                  key={url}
                  className="flex items-center justify-between bg-[#F7F7F7] p-2 rounded text-xs"
                >
                  <span className="text-[#333] truncate">{getFileNameFromUrl(url)}</span>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1A1A1A] hover:text-[#666]"
                  >
                    <Download size={14} />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2 justify-end">
        <button
          onClick={() => {
            setEditContent(content);
            setIsEditing(false);
          }}
          className="px-4 py-2 border-2 border-[#1A1A1A] text-[#1A1A1A] rounded-lg hover:bg-[#F5F5F5] transition-colors"
        >
          취소
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-[#1A1A1A] text-white rounded-lg hover:bg-[#333] disabled:opacity-50 transition-colors flex items-center gap-2"
        >
          {saving && <Loader2 size={16} className="animate-spin" />}
          저장
        </button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// 사용자 제출 데이터 표시 (읽기 전용)
// ══════════════════════════════════════════════════════════════

interface UserStepDisplayProps {
  content: string;
}

function UserStepDisplay({ content }: UserStepDisplayProps) {
  const urlRegex = /https:\/\/[^\s\]"']+/g;
  const urls = content.match(urlRegex) || [];
  const textContent = content.replace(urlRegex, "").trim();

  return (
    <div className="space-y-4">
      {textContent && (
        <div className="bg-[#F7F7F7] p-4 rounded-lg text-sm text-[#333] whitespace-pre-wrap border-l-4 border-[#1A1A1A]">
          {textContent}
        </div>
      )}

      {urls.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#1A1A1A]">첨부 파일:</p>
          {urls.map((url) => (
            <a
              key={url}
              href={url}
              download
              className="flex items-center justify-between bg-white border-2 border-[#CCCCCC] p-3 rounded-lg hover:border-[#1A1A1A] transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Download size={16} className="text-[#1A1A1A] flex-shrink-0" />
                <span className="text-sm text-[#333] truncate group-hover:text-[#1A1A1A]">
                  {getFileNameFromUrl(url)}
                </span>
              </div>
              <span className="text-xs text-[#999] ml-2 flex-shrink-0">다운로드</span>
            </a>
          ))}
        </div>
      )}

      {!textContent && urls.length === 0 && (
        <div className="bg-[#F7F7F7] p-4 rounded-lg text-sm text-[#999] italic text-center">
          제출된 정보가 없습니다.
        </div>
      )}
    </div>
  );
}
