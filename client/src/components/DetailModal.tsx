/**
 * DetailModal - 설문 상세 정보 모달
 * Design: 미니멀 모노크롬 (Bauhaus Minimalism)
 * - 하단 슬라이드업 (모바일) / 중앙 팝업 (데스크탑)
 * - 헤더 우측: 3단계 토글 (진행 전 / 진행 중 / 진행 완료)
 * - 토글 클릭 시 Supabase styling_state 업데이트
 * - "스타일 이미지" 섹션: Supabase Storage 실제 이미지 그리드
 * - "첨부한 사진" 섹션: photo_urls 이미지 그리드 (구매 예정 가구 아래)
 *
 * styling_state DB 값:
 *   1 = NEW(미확인), 2 = 진행 전, 3 = 진행 중, 4 = 진행 완료
 * 토글 단계(0-based):
 *   0 = 진행 전 (DB: 2), 1 = 진행 중 (DB: 3), 2 = 진행 완료 (DB: 4)
 */

import {
  X,
  Home,
  Maximize2,
  Activity,
  Image,
  FileText,
  Calendar,
  Clock,
  Truck,
  ShoppingCart,
  Camera,
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import type { SurveySubmission } from "@/lib/supabase";
import { stylingSupabase as supabase, TOGGLE_LABELS, TOGGLE_TO_STATE, STATE_TO_TOGGLE } from "@/lib/supabase";

interface DetailModalProps {
  survey: SurveySubmission | null;
  onClose: () => void;
  onStateChange: (id: number, newState: number) => void;
}

// ─────────────────────────────────────────────
// 3단계 토글 컴포넌트
// ─────────────────────────────────────────────
interface ThreeStageToggleProps {
  step: number; // 0=진행 전, 1=진행 중, 2=진행 완료
  onChange: (step: number) => void;
  disabled?: boolean;
}

const TOGGLE_COLORS = ["#CCCCCC", "#FBC02D", "#4CAF50"];

function ThreeStageToggle({ step, onChange, disabled }: ThreeStageToggleProps) {
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const sectionWidth = rect.width / 3;
    let newStep = Math.floor(clickX / sectionWidth);
    if (newStep > 2) newStep = 2;
    if (newStep < 0) newStep = 0;
    onChange(newStep);
  };

  // 120px 너비, 28px knob 기준: 각 섹션 40px
  // step0: 4px, step1: 44px, step2: 84px
  const knobLeft = step === 0 ? "4px" : step === 1 ? "44px" : "84px";

  return (
    <div
      role="slider"
      aria-valuenow={step}
      aria-valuemin={0}
      aria-valuemax={2}
      aria-label="진행 상태"
      onClick={handleClick}
      style={{
        position: "relative",
        width: "120px",
        height: "36px",
        background: TOGGLE_COLORS[step],
        borderRadius: "40px",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background 0.3s",
        flexShrink: 0,
        userSelect: "none",
      }}
    >
      {/* 슬라이딩 버튼 */}
      <div
        style={{
          position: "absolute",
          top: "4px",
          left: knobLeft,
          width: "28px",
          height: "28px",
          background: "white",
          borderRadius: "50%",
          transition: "left 0.3s",
          boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
          pointerEvents: "none",
        }}
      />
      {/* 라벨 */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          textAlign: "center",
          lineHeight: "36px",
          fontWeight: "bold",
          fontSize: "11px",
          color: step === 0 ? "#555" : "white",
          pointerEvents: "none",
          letterSpacing: "-0.3px",
        }}
      >
        {TOGGLE_LABELS[step]}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// 스타일 이미지 그리드
// ─────────────────────────────────────────────
const STYLE_IMAGE_BASE =
  "https://lrozgykdsydvoppqnjdl.supabase.co/storage/v1/object/public/soozip_style_image/";

interface StyleImageGridProps {
  imageNumbers: number[];
}

function StyleImageGrid({ imageNumbers }: StyleImageGridProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  if (!imageNumbers || imageNumbers.length === 0) return null;

  return (
    <>
      <div className="flex items-start gap-3 py-3 border-b border-[#F0F0F0] last:border-0">
        <div className="w-5 h-5 shrink-0 mt-0.5 text-[#888]">
          <Image className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-[#999] font-medium uppercase tracking-wider mb-2">
            스타일 이미지
          </p>
          <div
            className={`grid gap-2 ${
              imageNumbers.length === 1 ? "grid-cols-1" : "grid-cols-2"
            }`}
          >
            {imageNumbers.map((n) => {
              const url = `${STYLE_IMAGE_BASE}${n}.png`;
              return (
                <button
                  key={n}
                  onClick={() => setLightboxUrl(url)}
                  className="relative aspect-square rounded-xl overflow-hidden bg-[#F0F0F0]
                             hover:opacity-90 active:opacity-80 transition-opacity duration-150
                             focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]"
                >
                  <img
                    src={url}
                    alt={`스타일 이미지 ${n}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = "none";
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `<div class="w-full h-full flex items-center justify-center text-[#BBB] text-[12px]">이미지 ${n}</div>`;
                      }
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 라이트박스 */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center
                       rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            onClick={() => setLightboxUrl(null)}
            aria-label="닫기"
          >
            <X className="w-5 h-5 text-white" strokeWidth={2.5} />
          </button>
          <img
            src={lightboxUrl}
            alt="스타일 이미지 전체 보기"
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────────
// 첨부 사진 그리드
// ─────────────────────────────────────────────
interface PhotoGridProps {
  urls: string[];
}

function PhotoGrid({ urls }: PhotoGridProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  if (urls.length === 0) return null;

  return (
    <>
      <div className="flex items-start gap-3 py-3 border-b border-[#F0F0F0] last:border-0">
        <div className="w-5 h-5 shrink-0 mt-0.5 text-[#888]">
          <Camera className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-[#999] font-medium uppercase tracking-wider mb-2">
            첨부한 사진
          </p>
          <div
            className={`grid gap-2 ${
              urls.length === 1 ? "grid-cols-1" : "grid-cols-2"
            }`}
          >
            {urls.map((url, i) => (
              <button
                key={i}
                onClick={() => setLightboxUrl(url)}
                className="relative aspect-square rounded-xl overflow-hidden bg-[#F0F0F0]
                           hover:opacity-90 active:opacity-80 transition-opacity duration-150
                           focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]"
              >
                <img
                  src={url}
                  alt={`첨부 사진 ${i + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.style.display = "none";
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML =
                        '<div class="w-full h-full flex items-center justify-center text-[#BBB] text-[12px]">이미지 로드 실패</div>';
                    }
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 라이트박스 */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center
                       rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            onClick={() => setLightboxUrl(null)}
            aria-label="닫기"
          >
            <X className="w-5 h-5 text-white" strokeWidth={2.5} />
          </button>
          <img
            src={lightboxUrl}
            alt="첨부 사진 전체 보기"
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────────
// InfoRow
// ─────────────────────────────────────────────
interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  tags?: string[] | null;
}

function InfoRow({ icon, label, value, tags }: InfoRowProps) {
  if (!value && (!tags || tags.length === 0)) return null;

  return (
    <div className="flex items-start gap-3 py-3 border-b border-[#F0F0F0] last:border-0">
      <div className="w-5 h-5 shrink-0 mt-0.5 text-[#888]">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-[#999] font-medium uppercase tracking-wider mb-0.5">
          {label}
        </p>
        {value && (
          <p className="text-[14px] text-[#1A1A1A] font-medium break-words">
            {value}
          </p>
        )}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {tags.map((tag, i) => (
              <span
                key={i}
                className="inline-block bg-[#F0F0F0] text-[#333] text-[12px] font-medium px-2.5 py-1 rounded-lg"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DetailModal 메인
// ─────────────────────────────────────────────
export default function DetailModal({ survey, onClose, onStateChange }: DetailModalProps) {
  const [toggleStep, setToggleStep] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  // survey가 바뀔 때 토글 초기값 설정
  useEffect(() => {
    if (survey) {
      const dbState = survey.styling_state ?? 1;
      setToggleStep(STATE_TO_TOGGLE[dbState] ?? 0);
    }
  }, [survey]);

  // ESC 키로 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // 스크롤 잠금
  useEffect(() => {
    if (survey) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [survey]);

  const handleToggleChange = useCallback(
    async (newStep: number) => {
      if (!survey || isSaving) return;
      setToggleStep(newStep);
      const newDbState = TOGGLE_TO_STATE[newStep];
      setIsSaving(true);
      try {
        const { error } = await supabase
          .from("survey_submissions")
          .update({ styling_state: newDbState })
          .eq("id", survey.id);
        if (error) throw error;
        onStateChange(survey.id, newDbState);
      } catch (err) {
        console.error("상태 저장 실패:", err);
        // 실패 시 원래 값으로 복원
        setToggleStep(STATE_TO_TOGGLE[survey.styling_state ?? 1] ?? 0);
      } finally {
        setIsSaving(false);
      }
    },
    [survey, isSaving, onStateChange]
  );

  if (!survey) return null;

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return dateStr;
    }
  };

  const displayName = survey.name || "이름 없음";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      {/* 백드롭 */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* 모달 컨테이너 */}
      <div
        className="relative w-full max-w-[480px] bg-white rounded-t-2xl sm:rounded-2xl
                      max-h-[85vh] flex flex-col shadow-2xl mx-0 sm:mx-4
                      modal-slide-up sm:modal-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFEFEF] gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-[17px] text-[#1A1A1A] tracking-tight truncate">
              {displayName}
            </h2>
            <p className="text-[12px] text-[#888] mt-0.5">
              {formatDate(survey.created_at)}
            </p>
          </div>

          {/* 3단계 토글 */}
          <ThreeStageToggle
            step={toggleStep}
            onChange={handleToggleChange}
            disabled={isSaving}
          />

          {/* 닫기 버튼 */}
          <button
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 flex items-center justify-center rounded-full
                       bg-[#F5F5F5] hover:bg-[#EBEBEB] transition-colors shrink-0"
          >
            <X className="w-4 h-4 text-[#555]" strokeWidth={2.5} />
          </button>
        </div>

        {/* 스크롤 가능한 본문 */}
        <div className="flex-1 overflow-y-auto px-6 py-2">
          {/* 예산 강조 표시 */}
          <div className="bg-[#1A1A1A] text-white rounded-xl px-5 py-3 my-4 text-center">
            <p className="text-[11px] text-[#888] uppercase tracking-wider mb-0.5">
              구매 예산
            </p>
            <p className="text-[22px] font-bold tracking-tight">{survey.budget}</p>
          </div>

          {/* 상세 정보 목록 */}
          <div className="divide-y divide-[#F0F0F0]">
            <InfoRow
              icon={<Home className="w-4 h-4" />}
              label="주거 형태"
              value={survey.housing_type}
            />
            <InfoRow
              icon={<Maximize2 className="w-4 h-4" />}
              label="방 크기"
              value={survey.room_size}
            />
            {survey.styling_type && (
              <InfoRow
                icon={<Activity className="w-4 h-4" />}
                label="스타일링 유형"
                value={survey.styling_type}
              />
            )}
            <InfoRow
              icon={<Activity className="w-4 h-4" />}
              label="주요 활동"
              tags={survey.activities}
            />
            {survey.style_images && survey.style_images.length > 0 && (
              <StyleImageGrid imageNumbers={survey.style_images} />
            )}
            <InfoRow
              icon={<FileText className="w-4 h-4" />}
              label="레퍼런스 메모"
              value={survey.reference_note}
            />
            {survey.move_in_date && (
              <InfoRow
                icon={<Calendar className="w-4 h-4" />}
                label="입주 예정일"
                value={survey.move_in_date}
              />
            )}
            {survey.deadline && (
              <InfoRow
                icon={<Clock className="w-4 h-4" />}
                label="스타일링 마감일"
                value={survey.deadline}
              />
            )}
            <InfoRow
              icon={<Truck className="w-4 h-4" />}
              label="기존 가구"
              tags={survey.existing_furniture}
            />
            <InfoRow
              icon={<ShoppingCart className="w-4 h-4" />}
              label="구매 예정 가구"
              tags={survey.buy_furniture}
            />

            {/* 첨부한 사진 - 구매 예정 가구 아래 */}
            {survey.photo_urls && survey.photo_urls.length > 0 && (
              <PhotoGrid urls={survey.photo_urls} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
