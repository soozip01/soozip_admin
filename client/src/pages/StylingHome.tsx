/**
 * StylingHome - 홈 스타일링 설문 관리자 메인 페이지
 * Design: 미니멀 모노크롬 (Bauhaus Minimalism)
 * - 배경: #F7F7F7, 주요 색상: #1A1A1A
 * - 필터 탭: 전체 / 진행 전 / 진행 중 / 완료
 * - NEW 배지: styling_state === 1 (미확인 신규)
 * - Supabase survey_submissions 테이블에서 실시간 데이터 로드
 */

import { useState, useMemo, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, Search, RefreshCw, Loader2 } from "lucide-react";
import DetailModal from "@/components/DetailModal";
import DesignerManagement from "./DesignerManagement";
import { stylingSupabase as supabase, type SurveySubmission } from "@/lib/supabase";

const ITEMS_PER_PAGE = 10;

// 필터 탭 정의
type FilterTab = "all" | "pending" | "inprogress" | "done";
type HomeTab = "survey" | "designer";
const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "pending", label: "진행 전" },
  { key: "inprogress", label: "진행 중" },
  { key: "done", label: "완료" },
];

interface SurveyCardProps {
  survey: SurveySubmission;
  onClick: () => void;
  animationDelay: number;
}

function SurveyCard({ survey, onClick, animationDelay }: SurveyCardProps) {
  const displayName = survey.name || "이름 없음";
  const isNew = !survey.styling_state || survey.styling_state === 1;

  return (
    <div className="survey-card-enter" style={{ animationDelay: `${animationDelay}ms` }}>
      <button
        onClick={onClick}
        className={`w-full text-left rounded-xl px-6 py-4 transition-colors duration-150
          ${isNew
            ? "border-2 border-[#E8A090] bg-[#FDE8E3] hover:bg-[#FBDDD5] active:bg-[#F8CFC5]"
            : "border-2 border-[#1A1A1A] bg-white hover:bg-[#F5F5F5] active:bg-[#EBEBEB]"
          }`}
      >
        <div className="flex items-center gap-4">
          {/* 이름: 고정 너비 */}
          <span className="font-bold text-[15px] text-[#1A1A1A] tracking-tight truncate flex-1 text-left">
            {displayName}
          </span>
          {/* NEW 배지: 정중앙 */}
          <span className="flex-1 text-center">
            {isNew && (
              <span className="font-bold text-[13px] text-[#C0392B] tracking-widest">
                NEW
              </span>
            )}
          </span>
          {/* 예산: 우측 고정 */}
          <span className="font-medium text-[14px] text-[#555] flex-1 text-right">
            {survey.budget}
          </span>
        </div>
      </button>
    </div>
  );
}

export default function StylingHome() {
  const [surveys, setSurveys] = useState<SurveySubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSurvey, setSelectedSurvey] = useState<SurveySubmission | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [activeTab, setActiveTab] = useState<HomeTab>("survey");

  const fetchSurveys = useCallback(async () => {
    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from("survey_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      setSurveys(data || []);
    } catch (err) {
      setError("데이터를 불러오는 데 실패했습니다.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSurveys();
  }, [fetchSurveys]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchSurveys();
    setTimeout(() => setIsRefreshing(false), 400);
  }, [fetchSurveys]);

  // 모달에서 상태 변경 시 로컬 state도 업데이트
  const handleStateChange = useCallback((id: number, newState: number) => {
    setSurveys((prev) =>
      prev.map((s) => (s.id === id ? { ...s, styling_state: newState } : s))
    );
    setSelectedSurvey((prev) =>
      prev && prev.id === id ? { ...prev, styling_state: newState } : prev
    );
  }, []);

  // 카드 클릭 시: NEW 항목이면 styling_state를 2(진행 전)로 변경
  const handleCardClick = useCallback(async (survey: SurveySubmission) => {
    setSelectedSurvey(survey);
    if (!survey.styling_state || survey.styling_state === 1) {
      // 로컬 즉시 반영
      setSurveys((prev) =>
        prev.map((s) => (s.id === survey.id ? { ...s, styling_state: 2 } : s))
      );
      // Supabase 업데이트 (백그라운드)
      await supabase
        .from("survey_submissions")
        .update({ styling_state: 2 })
        .eq("id", survey.id);
    }
  }, []);

  // 필터 + 검색 적용
  const filteredSurveys = useMemo(() => {
    let result = surveys;

    // 탭 필터
    if (activeFilter === "pending") {
      // 진행 전: NEW(1) + 진행 전(2)
      result = result.filter(
        (s) => !s.styling_state || s.styling_state === 1 || s.styling_state === 2
      );
    } else if (activeFilter === "inprogress") {
      result = result.filter((s) => s.styling_state === 3);
    } else if (activeFilter === "done") {
      result = result.filter((s) => s.styling_state === 4);
    }

    // 검색 필터
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          (s.name || "이름 없음").toLowerCase().includes(query) ||
          s.budget.toLowerCase().includes(query)
      );
    }

    return result;
  }, [surveys, searchQuery, activeFilter]);

  // 페이지네이션
  const totalPages = Math.max(1, Math.ceil(filteredSurveys.length / ITEMS_PER_PAGE));
  const paginatedSurveys = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredSurveys.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredSurveys, currentPage]);

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  }, []);

  const handleFilterChange = useCallback((tab: FilterTab) => {
    setActiveFilter(tab);
    setCurrentPage(1);
  }, []);

  // 디자이너 관리 탭
  if (activeTab === "designer") {
    return <DesignerManagement onBack={() => setActiveTab("survey")} />;
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <div className="max-w-[480px] mx-auto px-4 py-5 flex flex-col min-h-screen">

        {/* 헤더 */}
        <header className="flex items-center justify-between mb-4">
          <div className="bg-[#1A1A1A] text-white rounded-xl px-5 py-3">
            <span className="font-bold text-[15px] tracking-tight whitespace-nowrap">
              수집 홈 스타일링 설문
            </span>
          </div>
          <button
            onClick={() => setActiveTab("designer")}
            className="bg-[#1A1A1A] text-white rounded-xl px-4 py-3 font-bold text-[13px] hover:bg-[#333] transition-colors"
          >
            홈 스타일링 관리
          </button>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              aria-label="이전 페이지"
              className="w-10 h-10 flex items-center justify-center rounded-lg
                         border-2 border-[#1A1A1A] bg-white
                         hover:bg-[#F0F0F0] active:bg-[#E0E0E0]
                         disabled:opacity-30 disabled:cursor-not-allowed
                         transition-colors duration-150"
            >
              <ChevronLeft className="w-5 h-5 text-[#1A1A1A]" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              aria-label="다음 페이지"
              className="w-10 h-10 flex items-center justify-center rounded-lg
                         border-2 border-[#1A1A1A] bg-white
                         hover:bg-[#F0F0F0] active:bg-[#E0E0E0]
                         disabled:opacity-30 disabled:cursor-not-allowed
                         transition-colors duration-150"
            >
              <ChevronRight className="w-5 h-5 text-[#1A1A1A]" strokeWidth={2.5} />
            </button>
          </div>
        </header>

        {/* 필터 탭 버튼 */}
        <div className="flex items-center gap-2 mb-4">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleFilterChange(tab.key)}
              className={`flex-1 py-2.5 rounded-xl text-[13px] font-bold tracking-tight
                          transition-colors duration-150
                          ${activeFilter === tab.key
                            ? "bg-[#1A1A1A] text-white"
                            : "bg-white border-2 border-[#DEDEDE] text-[#555] hover:border-[#1A1A1A] hover:text-[#1A1A1A]"
                          }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 검색창 */}
        <div className="relative mb-4">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999]"
            strokeWidth={2}
          />
          <input
            type="text"
            placeholder="검색"
            value={searchQuery}
            onChange={handleSearch}
            className="w-full bg-white border border-[#DEDEDE] rounded-xl
                       pl-10 pr-10 py-3 text-[14px] text-[#1A1A1A]
                       placeholder:text-[#BBBBBB]
                       focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]
                       transition-colors duration-150"
          />
        </div>

        {/* 총 건수 및 새로고침 */}
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[13px] text-[#888] font-medium">
            총 {filteredSurveys.length}건
          </span>
          <button
            onClick={handleRefresh}
            aria-label="새로고침"
            className="flex items-center gap-1 text-[12px] text-[#AAA] hover:text-[#555] transition-colors"
          >
            <RefreshCw
              className={`w-3 h-3 ${isRefreshing ? "animate-spin" : ""}`}
              strokeWidth={2}
            />
            새로고침
          </button>
        </div>

        {/* 설문 카드 목록 */}
        <div className="flex flex-col gap-2.5 flex-1">
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-[#BBB] animate-spin" />
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2">
              <p className="text-[14px] text-[#BBB] font-medium">{error}</p>
              <button
                onClick={handleRefresh}
                className="text-[13px] text-[#888] underline hover:text-[#555]"
              >
                다시 시도
              </button>
            </div>
          ) : paginatedSurveys.length > 0 ? (
            paginatedSurveys.map((survey, index) => (
              <SurveyCard
                key={survey.id}
                survey={survey}
                onClick={() => handleCardClick(survey)}
                animationDelay={index * 35}
              />
            ))
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[14px] text-[#BBB] font-medium">검색 결과가 없습니다</p>
            </div>
          )}
        </div>

        {/* 하단 페이지네이션 */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            aria-label="이전 페이지"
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
            disabled={currentPage >= totalPages}
            aria-label="다음 페이지"
            className="w-9 h-9 flex items-center justify-center rounded-lg
                       border-2 border-[#1A1A1A] bg-white
                       hover:bg-[#F0F0F0] active:bg-[#E0E0E0]
                       disabled:opacity-30 disabled:cursor-not-allowed
                       transition-colors duration-150"
          >
            <ChevronRight className="w-4 h-4 text-[#1A1A1A]" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* 상세 모달 */}
      <DetailModal
        survey={selectedSurvey}
        onClose={() => setSelectedSurvey(null)}
        onStateChange={handleStateChange}
      />
    </div>
  );
}
