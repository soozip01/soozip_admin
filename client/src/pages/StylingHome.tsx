/**
 * StylingHome - 스타일링 설문 관리 페이지
 * 관리자센터 AdminLayout 내부에서 사용
 * - 필터 탭: 전체 / 진행 전 / 진행 중 / 완료
 * - NEW 배지: styling_state === 1 (미확인 신규)
 * - Supabase survey_submissions 테이블에서 실시간 데이터 로드
 */

import { useState, useMemo, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, Search, RefreshCw, Loader2 } from "lucide-react";
import DetailModal from "@/components/DetailModal";
import { stylingSupabase as supabase, type SurveySubmission } from "@/lib/supabase";

const ITEMS_PER_PAGE = 10;

// 필터 탭 정의
type FilterTab = "all" | "pending" | "inprogress" | "done";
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
        className={`w-full text-left rounded-xl px-5 py-3.5 transition-colors duration-150
          ${isNew
            ? "border border-red-200 bg-red-50 hover:bg-red-100"
            : "border border-gray-200 bg-white hover:bg-gray-50"
          }`}
      >
        <div className="flex items-center gap-4">
          <span className="font-semibold text-sm text-gray-900 truncate flex-1 text-left">
            {displayName}
          </span>
          {isNew && (
            <span className="shrink-0 text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full"
              style={{ background: '#E8341C', color: 'white' }}>
              NEW
            </span>
          )}
          <span className="text-xs text-gray-500 shrink-0">
            {survey.styling_type || "미지정"}
          </span>
          <span className="font-medium text-sm text-gray-600 flex-1 text-right">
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

  const handleStateChange = useCallback((id: number, newState: number) => {
    setSurveys((prev) =>
      prev.map((s) => (s.id === id ? { ...s, styling_state: newState } : s))
    );
    setSelectedSurvey((prev) =>
      prev && prev.id === id ? { ...prev, styling_state: newState } : prev
    );
  }, []);

  const handleCardClick = useCallback(async (survey: SurveySubmission) => {
    setSelectedSurvey(survey);
    if (!survey.styling_state || survey.styling_state === 1) {
      setSurveys((prev) =>
        prev.map((s) => (s.id === survey.id ? { ...s, styling_state: 2 } : s))
      );
      await supabase
        .from("survey_submissions")
        .update({ styling_state: 2 })
        .eq("id", survey.id);
    }
  }, []);

  const filteredSurveys = useMemo(() => {
    let result = surveys;

    if (activeFilter === "pending") {
      result = result.filter(
        (s) => !s.styling_state || s.styling_state === 1 || s.styling_state === 2
      );
    } else if (activeFilter === "inprogress") {
      result = result.filter((s) => s.styling_state === 3);
    } else if (activeFilter === "done") {
      result = result.filter((s) => s.styling_state === 4);
    }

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

  return (
    <div>
      {/* 페이지 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">설문 관리</h1>
          <p className="text-sm text-gray-500 mt-1">홈 스타일링 설문 신청 내역을 관리합니다</p>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          새로고침
        </button>
      </div>

      {/* 필터 탭 + 검색 */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleFilterChange(tab.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                    ${activeFilter === tab.key
                      ? "text-white"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                    }`}
                  style={activeFilter === tab.key ? { background: '#E8341C' } : undefined}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="이름, 예산 검색..."
                value={searchQuery}
                onChange={handleSearch}
                className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E8341C] focus:border-[#E8341C] w-56 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* 총 건수 */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            총 <strong className="text-gray-900">{filteredSurveys.length}</strong>건
          </span>
          <span className="text-xs text-gray-400">
            {currentPage} / {totalPages} 페이지
          </span>
        </div>

        {/* 설문 카드 목록 */}
        <div className="p-4 space-y-2 min-h-[300px]">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16 gap-2">
              <p className="text-sm text-gray-500">{error}</p>
              <button
                onClick={handleRefresh}
                className="text-sm text-[#E8341C] hover:underline"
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
            <div className="flex items-center justify-center py-16">
              <p className="text-sm text-gray-400">검색 결과가 없습니다</p>
            </div>
          )}
        </div>

        {/* 페이지네이션 */}
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-center gap-3">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <span className="text-sm text-gray-500 min-w-[40px] text-center">
            {currentPage}/{totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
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
