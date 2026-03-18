/**
 * UserStylingProgress - 사용자용 스타일링 진행 상황 페이지
 * Design: 미니멀 모노크롬 (Bauhaus Minimalism)
 * - styling_approved=true인 항목만 접근 가능
 * - styling_type별로 다른 step 구조 표시
 * - 각 step별로 사용자/디자이너 데이터 확인 및 입력 가능
 */

import { useState, useEffect } from "react";
import { ChevronLeft, Loader2, Upload, Download } from "lucide-react";
import { stylingSupabase as supabase, type SurveySubmission } from "@/lib/supabase";
import { getStepConfig, canUserInput, canUploadFile, type StylingType } from "@/lib/stepConfig";
import { uploadStepFile } from "@/lib/storageUtils";

interface UserStylingProgressProps {
  surveyId: string;
  onBack: () => void;
}

export default function UserStylingProgress({ surveyId, onBack }: UserStylingProgressProps) {
  const [survey, setSurvey] = useState<SurveySubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  useEffect(() => {
    const loadSurvey = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("survey_submissions")
        .select("*")
        .eq("id", surveyId)
        .eq("styling_approved", true)
        .single();

      if (error) {
        console.error("Error loading survey:", error);
      } else {
        setSurvey(data);
      }
      setLoading(false);
    };

    loadSurvey();
  }, [surveyId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#1A1A1A]" size={32} />
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 hover:bg-[#EBEBEB] rounded-lg transition-colors mb-8"
          >
            <ChevronLeft size={24} className="text-[#1A1A1A]" />
          </button>
          <div className="text-center py-20 text-[#666]">
            <p className="text-lg">승인되지 않은 항목입니다.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] p-6">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 hover:bg-[#EBEBEB] rounded-lg transition-colors"
          >
            <ChevronLeft size={24} className="text-[#1A1A1A]" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-[#1A1A1A]">스타일링 진행 상황</h1>
            <p className="text-sm text-[#666] mt-1">{survey.name}</p>
          </div>
        </div>

        {/* 진행 상황 요약 */}
        <div className="border-2 border-[#1A1A1A] bg-white rounded-xl p-6 mb-8">
          <h2 className="font-bold text-[#1A1A1A] mb-4">진행 상황</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[#666]">스타일링 타입</p>
              <p className="font-bold text-[#1A1A1A]">{survey.styling_type}</p>
            </div>
            <div>
              <p className="text-sm text-[#666]">구매 예산</p>
              <p className="font-bold text-[#1A1A1A]">{survey.budget}</p>
            </div>
          </div>
        </div>

        {/* Step별 섹션 */}
        <div className="space-y-4">
          <StepsList survey={survey} expandedStep={expandedStep} setExpandedStep={setExpandedStep} />
        </div>
      </div>
    </div>
  );
}

/**
 * Step 목록 컴포넌트
 */
interface StepsListProps {
  survey: SurveySubmission;
  expandedStep: number | null;
  setExpandedStep: (step: number | null) => void;
}

function StepsList({ survey, expandedStep, setExpandedStep }: StepsListProps) {
  const steps = [
    { num: 1, label: "Step 1" },
    { num: 2, label: "Step 2" },
    { num: 3, label: "Step 3" },
    { num: 4, label: "Step 4" },
    { num: 5, label: "Step 5" },
    { num: 6, label: "Step 6" },
    { num: 7, label: "Step 7" },
  ];

  const getStepData = (stepNum: number) => {
    const key = `step${stepNum}` as keyof SurveySubmission;
    const designerKey = `step${stepNum}_m` as keyof SurveySubmission;
    return {
      user: survey[key] as string | null,
      designer: survey[designerKey] as string | null,
    };
  };

  return (
    <>
      {steps.map((step) => {
        const data = getStepData(step.num);
        const isExpanded = expandedStep === step.num;
        const config = getStepConfig(survey.styling_type as StylingType, step.num);
        const canUserEdit = config && canUserInput(survey.styling_type as StylingType, step.num);
        const hasDesignerData = !!data.designer;

        // 사용자가 입력할 수 없고 디자이너 데이터도 없으면 표시하지 않음
        if (!canUserEdit && !hasDesignerData) {
          return null;
        }

        return (
          <div
            key={step.num}
            className={`border-2 rounded-xl overflow-hidden transition-colors ${
              isExpanded
                ? "border-[#1A1A1A] bg-white"
                : "border-[#CCCCCC] bg-white hover:border-[#1A1A1A]"
            }`}
          >
            {/* Step 헤더 */}
            <button
              onClick={() => setExpandedStep(isExpanded ? null : step.num)}
              className="w-full px-6 py-4 flex justify-between items-center hover:bg-[#F5F5F5] transition-colors"
            >
              <div className="text-left">
                <p className="font-bold text-[#1A1A1A]">{step.label}</p>
                {!canUserEdit && hasDesignerData && (
                  <p className="text-xs text-[#999] mt-1">디자이너 피드백 대기 중</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {hasDesignerData && (
                  <span className="text-xs bg-[#1A1A1A] text-white px-2 py-1 rounded">
                    피드백
                  </span>
                )}
                <svg
                  className={`w-5 h-5 text-[#1A1A1A] transition-transform ${
                    isExpanded ? "rotate-90" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </button>

            {/* Step 내용 */}
            {isExpanded && (
              <div className="border-t-2 border-[#1A1A1A] px-6 py-4 space-y-6">
                {/* 사용자 입력 영역 */}
                {canUserEdit && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] mb-3">내 정보</h3>
                    <UserStepEditor
                      stepNum={step.num}
                      content={data.user || ""}
                      canUpload={!!(config && canUploadFile(survey.styling_type as StylingType, step.num, 'user'))}
                      surveyId={survey.id}
                      onUpdate={(newContent) => {
                        // 로컬 상태 업데이트는 여기서 처리
                      }}
                    />
                  </div>
                )}

                {/* 사용자 제출 데이터 표시 (편집 불가) */}
                {!canUserEdit && data.user && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] mb-3">제출된 정보</h3>
                    <UserStepDisplay content={data.user} />
                  </div>
                )}

                {/* 디자이너 피드백 영역 */}
                {hasDesignerData && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] mb-3">디자이너 피드백</h3>
                    <div className="bg-[#F7F7F7] p-4 rounded-lg text-sm text-[#333] whitespace-pre-wrap border-l-4 border-[#1A1A1A]">
                      {data.designer}
                    </div>
                  </div>
                )}

                {!canUserEdit && !hasDesignerData && (
                  <div className="text-center py-8 text-[#999]">
                    <p className="text-sm italic">이 단계는 아직 활성화되지 않았습니다.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

/**
 * 사용자 Step 에디터 컴포넌트
 */
interface UserStepEditorProps {
  stepNum: number;
  content: string;
  canUpload: boolean;
  surveyId: string | number;
  onUpdate: (content: string) => void;
}

function UserStepEditor({
  stepNum,
  content,
  canUpload,
  surveyId,
  onUpdate,
}: UserStepEditorProps) {
  const [editContent, setEditContent] = useState(content);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileUrls, setFileUrls] = useState<string[]>([]);

  // 기존 content에서 URL 추출
  useEffect(() => {
    if (content) {
      const urls = content.match(/https:\/\/[^\s]+/g) || [];
      setFileUrls(urls);
    }
  }, [content]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await uploadStepFile(file, surveyId, stepNum, 'user');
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
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const key = `step${stepNum}` as keyof SurveySubmission;

    try {
      const { error } = await supabase
        .from("survey_submissions")
        .update({ [key]: editContent })
        .eq("id", surveyId);

      if (error) throw error;

      onUpdate(editContent);
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving user data:", error);
      alert("저장에 실패했습니다.");
    } finally {
      setSaving(false);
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
        placeholder="여기에 내용을 입력하세요..."
        className="w-full p-3 border-2 border-[#1A1A1A] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A1A1A] focus:ring-offset-2 resize-none"
        rows={6}
      />

      {canUpload && (
        <div>
          <label className="border-2 border-dashed border-[#1A1A1A] rounded-lg p-4 text-center cursor-pointer hover:bg-[#F5F5F5] transition-colors block">
            <Upload size={20} className="mx-auto text-[#1A1A1A] mb-2" />
            <p className="text-sm text-[#666]">파일을 드래그하거나 클릭하여 업로드</p>
            <p className="text-xs text-[#999] mt-1">최대 50MB</p>
            <input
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
                  <span className="text-[#333] truncate">{url.split("/").pop() || "파일"}</span>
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

  // 파일명 추출 함수
  const getFileNameFromUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const parts = pathname.split("/");
      const fileName = parts[parts.length - 1];
      return decodeURIComponent(fileName) || "파일";
    } catch {
      return "파일";
    }
  };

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
