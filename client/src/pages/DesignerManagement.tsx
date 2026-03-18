/**
 * DesignerManagement - 디자이너용 홈 스타일링 관리 페이지
 * Design: 미니멀 모노크롬 (Bauhaus Minimalism)
 * - 승인된 항목만 표시 (styling_approved === true)
 * - styling_type별로 다른 step 구조 적용
 * - Step별로 파일 + 텍스트 입력 가능
 */

import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Loader2, Upload, X, Download } from "lucide-react";
import { stylingSupabase as supabase, type SurveySubmission } from "@/lib/supabase";
import { getStepConfig, canDesignerInput, canUploadFile, type StylingType } from "@/lib/stepConfig";
import { uploadStepFile, getFileNameFromUrl } from "@/lib/storageUtils";

const ITEMS_PER_PAGE = 10;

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

  // 검색 필터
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
        {/* 헤더 */}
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

        {/* 검색창 */}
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

        {/* 총 건수 */}
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[13px] text-[#888] font-medium">
            총 {filteredItems.length}건
          </span>
          <span className="text-[13px] text-[#888] font-medium">
            {currentPage} / {totalPages} 페이지
          </span>
        </div>

        {/* 항목 목록 */}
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

interface StepManagementDetailProps {
  item: SurveySubmission;
  onBack: () => void;
}

function StepManagementDetail({ item, onBack }: StepManagementDetailProps) {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [stepData, setStepData] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const stylingType = item.styling_type as StylingType;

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

  const handleSaveStep = async (stepNum: number, content: string) => {
    console.log('[DEBUG] handleSaveStep called with content:', content);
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
            />
          ))}
        </div>
      </div>
    </div>
  );
}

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
}: StepAccordionProps) {
  return (
    <div className="border-2 border-[#1A1A1A] rounded-lg overflow-hidden bg-white">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between hover:bg-[#F5F5F5] transition-colors text-left"
      >
        <span className="font-bold text-[#1A1A1A]">Step {step.num}</span>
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
        </div>
      )}
    </div>
  );
}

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

  // content prop 변경 시 editContent 업데이트
  useEffect(() => {
    setEditContent(content);
    if (content) {
      const urls = content.match(/https:\/\/[^\s]+/g) || [];
      setFileUrls(urls);
    }
  }, [content]);

  const handleSave = () => {
    console.log('[DEBUG] handleSave called with editContent:', editContent);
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

/**
 * 사용자 제출 데이터 표시 컴포넌트 (읽기 전용)
 */
interface UserStepDisplayProps {
  content: string;
}

function UserStepDisplay({ content }: UserStepDisplayProps) {
  // URL 추출
  const urlRegex = /https:\/\/[^\s\]"']+/g;
  const urls = content.match(urlRegex) || [];
  const textContent = content.replace(urlRegex, "").trim();

  return (
    <div className="space-y-4">
      {/* 텍스트 내용 */}
      {textContent && (
        <div className="bg-[#F7F7F7] p-4 rounded-lg text-sm text-[#333] whitespace-pre-wrap border-l-4 border-[#1A1A1A]">
          {textContent}
        </div>
      )}

      {/* 파일 목록 */}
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
