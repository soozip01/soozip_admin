/**
 * PackageShare - 공유용 패키지 페이지
 * Design: 미니멀 모노크롬 (Bauhaus Minimalism)
 * - 로그인 없이 접근 가능 (공개 링크)
 * - 패키지 내 제품 목록, 총 금액 표시
 * - 제품별 이미지, 브랜드, 상품명, 가격 표시
 * - 깔끔한 모바일 최적화 레이아웃
 */

import { useState, useEffect } from "react";
import { useParams } from "wouter";
import {
  Package, ShoppingBag, Loader2, ExternalLink, ChevronDown, ChevronUp,
  Copy, Check, Heart,
} from "lucide-react";
import {
  fetchStylingPackageDetail,
  type StylingPackage,
  type StylingPackageItem,
} from "@/lib/supabase";

export default function PackageShare() {
  const params = useParams<{ id: string }>();
  const packageId = params.id;

  const [pkg, setPkg] = useState<StylingPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!packageId) return;
    loadPackage();
  }, [packageId]);

  const loadPackage = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchStylingPackageDetail(packageId!);
      if (!data) {
        setError("패키지를 찾을 수 없습니다");
        return;
      }
      setPkg(data);
    } catch (err) {
      console.error("패키지 로드 실패:", err);
      setError("패키지를 불러오는 중 오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  // ── 로딩 ──
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A1A1A] mx-auto mb-3" />
          <p className="text-[14px] text-gray-500">패키지를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // ── 에러 ──
  if (error || !pkg) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4">
        <div className="text-center max-w-[320px]">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-300" />
          </div>
          <h1 className="font-bold text-[18px] text-[#1A1A1A] mb-2">
            패키지를 찾을 수 없습니다
          </h1>
          <p className="text-[13px] text-gray-500 leading-relaxed">
            링크가 올바르지 않거나 패키지가 삭제되었을 수 있습니다.
            관리자에게 문의해 주세요.
          </p>
        </div>
      </div>
    );
  }

  const items = pkg.styling_package_items || [];
  const totalPrice = items.reduce((sum, i) => sum + i.sale_price * i.quantity, 0);
  const totalOriginalPrice = items.reduce((sum, i) => sum + i.original_price * i.quantity, 0);
  const totalDiscount = totalOriginalPrice - totalPrice;
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <div className="max-w-[480px] mx-auto flex flex-col min-h-screen">

        {/* ── 헤더 ── */}
        <header className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-[#F0F0F0]">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1A1A1A] flex items-center justify-center">
                  <span className="text-white font-bold text-[11px] tracking-tight">S</span>
                </div>
                <span className="font-bold text-[15px] text-[#1A1A1A] tracking-tight">SOOZIP</span>
              </div>
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E0E0E0] bg-white text-[12px] text-gray-500 hover:bg-[#F5F5F5] transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-500" />
                    <span className="text-green-600">복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>링크 복사</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* ── 패키지 정보 ── */}
        <section className="px-5 pt-6 pb-4">
          <div className="mb-1">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Styling Package
            </span>
          </div>
          <h1 className="font-bold text-[22px] text-[#1A1A1A] tracking-tight leading-tight mb-2">
            {pkg.package_name}
          </h1>
          <div className="flex items-center gap-2 text-[13px] text-gray-500">
            <span>{pkg.survey_name}님</span>
            {pkg.styling_type && (
              <>
                <span className="text-gray-300">·</span>
                <span>{pkg.styling_type}</span>
              </>
            )}
          </div>
          {pkg.designer_name && (
            <p className="text-[12px] text-gray-400 mt-1">
              담당 디자이너: {pkg.designer_name}
            </p>
          )}
          {pkg.memo && (
            <div className="mt-3 p-3 rounded-xl bg-[#F5F5F5] border border-[#EBEBEB]">
              <p className="text-[12px] text-gray-600 leading-relaxed">{pkg.memo}</p>
            </div>
          )}
        </section>

        {/* ── 요약 카드 ── */}
        <section className="px-5 pb-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white rounded-xl border border-[#EBEBEB] p-3 text-center">
              <p className="text-[20px] font-bold text-[#1A1A1A]">{totalItems}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">제품 수</p>
            </div>
            <div className="bg-white rounded-xl border border-[#EBEBEB] p-3 text-center">
              <p className="text-[15px] font-bold text-[#1A1A1A]">
                {(totalPrice / 10000).toFixed(0)}<span className="text-[12px] font-medium">만</span>
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">총 금액</p>
            </div>
            {totalDiscount > 0 && (
              <div className="bg-[#FFF5F5] rounded-xl border border-[#FFE0E0] p-3 text-center">
                <p className="text-[15px] font-bold text-red-500">
                  -{(totalDiscount / 10000).toFixed(0)}<span className="text-[12px] font-medium">만</span>
                </p>
                <p className="text-[11px] text-red-400 mt-0.5">할인</p>
              </div>
            )}
            {totalDiscount <= 0 && (
              <div className="bg-white rounded-xl border border-[#EBEBEB] p-3 text-center">
                <p className="text-[15px] font-bold text-[#1A1A1A]">{items.length}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">브랜드</p>
              </div>
            )}
          </div>
        </section>

        {/* ── 구분선 ── */}
        <div className="h-2 bg-[#F0F0F0]" />

        {/* ── 제품 리스트 ── */}
        <section className="px-5 pt-5 pb-8 flex-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-[15px] text-[#1A1A1A]">제품 목록</h2>
            <span className="text-[12px] text-gray-400">{items.length}개</span>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <ShoppingBag className="w-10 h-10 mb-3" />
              <p className="text-[14px] font-medium">제품이 없습니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item, idx) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  index={idx}
                  isExpanded={expandedItem === item.id}
                  onToggle={() =>
                    setExpandedItem(expandedItem === item.id ? null : item.id)
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* ── 하단 총 금액 바 ── */}
        <div className="sticky bottom-0 bg-white border-t border-[#E0E0E0]">
          <div className="max-w-[480px] mx-auto px-5 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-400">총 {totalItems}개 제품</p>
                <div className="flex items-baseline gap-2">
                  {totalDiscount > 0 && (
                    <span className="text-[13px] text-gray-400 line-through">
                      {totalOriginalPrice.toLocaleString()}원
                    </span>
                  )}
                  <span className="font-bold text-[18px] text-[#1A1A1A]">
                    {totalPrice.toLocaleString()}원
                  </span>
                </div>
              </div>
              <button
                onClick={handleCopyLink}
                className="bg-[#1A1A1A] text-white rounded-xl px-5 py-3 font-bold text-[14px] hover:bg-[#333] transition-colors flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                링크 공유
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// 제품 카드 컴포넌트
// ══════════════════════════════════════════════════════════════

interface ProductCardProps {
  item: StylingPackageItem;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}

function ProductCard({ item, index, isExpanded, onToggle }: ProductCardProps) {
  const hasDiscount = item.original_price > item.sale_price;
  const discountRate = hasDiscount
    ? Math.round(((item.original_price - item.sale_price) / item.original_price) * 100)
    : 0;

  return (
    <div
      className="survey-card-enter rounded-2xl border border-[#EBEBEB] bg-white overflow-hidden"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* 메인 영역 */}
      <button
        onClick={onToggle}
        className="w-full text-left p-4 flex gap-3.5 hover:bg-[#FAFAFA] transition-colors"
      >
        {/* 이미지 */}
        <div className="w-20 h-20 rounded-xl bg-[#F5F5F5] overflow-hidden flex-shrink-0">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.product_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-6 h-6 text-gray-300" />
            </div>
          )}
        </div>

        {/* 정보 */}
        <div className="flex-1 min-w-0 py-0.5">
          <p className="text-[11px] text-gray-400 truncate mb-0.5">{item.brand_name}</p>
          <p className="text-[13px] font-semibold text-[#1A1A1A] leading-snug line-clamp-2">
            {item.product_name}
          </p>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            {hasDiscount && (
              <span className="text-[12px] font-bold text-red-500">{discountRate}%</span>
            )}
            <span className="text-[14px] font-bold text-[#1A1A1A]">
              {item.sale_price.toLocaleString()}원
            </span>
            {hasDiscount && (
              <span className="text-[11px] text-gray-400 line-through">
                {item.original_price.toLocaleString()}원
              </span>
            )}
          </div>
        </div>

        {/* 수량 & 화살표 */}
        <div className="flex flex-col items-end justify-between flex-shrink-0 py-0.5">
          {item.quantity > 1 && (
            <span className="text-[11px] font-medium text-gray-400 bg-[#F5F5F5] px-2 py-0.5 rounded-md">
              x{item.quantity}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-gray-300 transition-transform ${isExpanded ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {/* 확장 영역 */}
      {isExpanded && (
        <div className="border-t border-[#F0F0F0] px-4 py-3 bg-[#FAFAFA]">
          <div className="grid grid-cols-2 gap-2 text-[12px]">
            <div>
              <span className="text-gray-400">브랜드</span>
              <p className="font-medium text-[#1A1A1A] mt-0.5">{item.brand_name}</p>
            </div>
            <div>
              <span className="text-gray-400">카테고리</span>
              <p className="font-medium text-[#1A1A1A] mt-0.5">
                {item.main_category}
                {item.sub_category && ` > ${item.sub_category}`}
              </p>
            </div>
            <div>
              <span className="text-gray-400">수량</span>
              <p className="font-medium text-[#1A1A1A] mt-0.5">{item.quantity}개</p>
            </div>
            <div>
              <span className="text-gray-400">소계</span>
              <p className="font-bold text-[#1A1A1A] mt-0.5">
                {(item.sale_price * item.quantity).toLocaleString()}원
              </p>
            </div>
          </div>
          {item.memo && (
            <div className="mt-2 pt-2 border-t border-[#EBEBEB]">
              <span className="text-[11px] text-gray-400">메모</span>
              <p className="text-[12px] text-gray-600 mt-0.5">{item.memo}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
