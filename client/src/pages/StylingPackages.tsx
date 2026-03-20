/**
 * StylingPackages - 스타일링 패키지 관리 페이지
 * Design: 미니멀 모노크롬 (Bauhaus Minimalism) - StylingHome과 동일한 디자인 톤
 * - 팀(설문 1건) 단위로 패키지 생성/관리
 * - 전체상품에서 제품을 검색/선택하여 장바구니처럼 담기
 * - 패키지 확정 후 홈 스타일링 관리 마지막 Step에서 연결
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft, Plus, Search, Package, Trash2, ChevronDown, ChevronUp,
  ShoppingBag, RefreshCw, Loader2, X, Minus, Check, Edit2, Save, Copy, Link,
} from "lucide-react";
import {
  supabase,
  type Product,
  type StylingPackage,
  type StylingPackageItem,
  fetchAllProducts,
  fetchStylingPackages,
  createStylingPackage,
  updateStylingPackage,
  deleteStylingPackage,
  addItemToPackage,
  removeItemFromPackage,
  updatePackageItemQuantity,
  getMainImageUrl,
  stylingSupabase,
  type SurveySubmission,
} from "@/lib/supabase";

type ViewMode = "list" | "create" | "detail" | "add-products";

export default function StylingPackages() {
  const [, setLocation] = useLocation();

  // 패키지 목록
  const [packages, setPackages] = useState<StylingPackage[]>([]);
  const [loading, setLoading] = useState(true);

  // 설문 목록 (팀 선택용)
  const [surveys, setSurveys] = useState<SurveySubmission[]>([]);

  // 상품 목록 (제품 추가용)
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productSearch, setProductSearch] = useState("");

  // 뷰 모드
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedPackage, setSelectedPackage] = useState<StylingPackage | null>(null);

  // 패키지 생성 폼
  const [formSurveyId, setFormSurveyId] = useState("");
  const [formSurveyName, setFormSurveyName] = useState("");
  const [formPackageName, setFormPackageName] = useState("");
  const [formStylingType, setFormStylingType] = useState("");
  const [formDesignerName, setFormDesignerName] = useState("");
  const [formMemo, setFormMemo] = useState("");

  // 검색/필터
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "confirmed" | "delivered">("all");

  // 편집 모드
  const [editingName, setEditingName] = useState(false);
  const [editName, setEditName] = useState("");

  // 공유 링크
  const [copiedPkgId, setCopiedPkgId] = useState<string | null>(null);

  const getShareUrl = (pkgId: string) => {
    const base = window.location.origin;
    return `${base}/package/${pkgId}`;
  };

  const handleCopyShareLink = async (pkgId: string) => {
    try {
      await navigator.clipboard.writeText(getShareUrl(pkgId));
      setCopiedPkgId(pkgId);
      setTimeout(() => setCopiedPkgId(null), 2000);
    } catch {
      // fallback
    }
  };

  // ── 데이터 로드 ──
  const loadPackages = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchStylingPackages();
      setPackages(data);
    } catch (err) {
      console.error("패키지 로드 실패:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSurveys = useCallback(async () => {
    try {
      const { data } = await stylingSupabase
        .from("survey_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      setSurveys((data || []) as SurveySubmission[]);
    } catch (err) {
      console.error("설문 로드 실패:", err);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      setProductsLoading(true);
      const data = await fetchAllProducts("approved");
      setProducts(data);
    } catch (err) {
      console.error("상품 로드 실패:", err);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPackages();
    loadSurveys();
  }, [loadPackages, loadSurveys]);

  // ── 필터링된 패키지 ──
  const filteredPackages = useMemo(() => {
    let result = packages;
    if (statusFilter !== "all") {
      result = result.filter((p) => p.status === statusFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.survey_name.toLowerCase().includes(q) ||
          p.package_name.toLowerCase().includes(q) ||
          p.designer_name?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [packages, statusFilter, searchQuery]);

  // ── 필터링된 상품 ──
  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return products;
    const q = productSearch.toLowerCase();
    return products.filter(
      (p) =>
        p.product_name.toLowerCase().includes(q) ||
        p.brand_name.toLowerCase().includes(q) ||
        p.main_category?.toLowerCase().includes(q) ||
        p.sub_category?.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  // ── 패키지 생성 ──
  const handleCreatePackage = async () => {
    if (!formSurveyId || !formPackageName) return;
    try {
      const newPkg = await createStylingPackage({
        survey_id: formSurveyId,
        survey_name: formSurveyName,
        package_name: formPackageName,
        styling_type: formStylingType,
        designer_name: formDesignerName,
        memo: formMemo,
      });
      setPackages((prev) => [{ ...newPkg, styling_package_items: [] }, ...prev]);
      setSelectedPackage({ ...newPkg, styling_package_items: [] });
      setViewMode("detail");
      // 폼 리셋
      setFormSurveyId("");
      setFormSurveyName("");
      setFormPackageName("");
      setFormStylingType("");
      setFormDesignerName("");
      setFormMemo("");
    } catch (err) {
      console.error("패키지 생성 실패:", err);
    }
  };

  // ── 제품 추가 ──
  const handleAddProduct = async (product: Product) => {
    if (!selectedPackage) return;
    // 이미 추가된 제품인지 확인
    const existing = selectedPackage.styling_package_items?.find(
      (item) => item.product_id === product.id
    );
    if (existing) return;

    try {
      const imageUrl = getMainImageUrl(product);
      const newItem = await addItemToPackage({
        package_id: selectedPackage.id,
        product_id: product.id,
        product_name: product.product_name,
        brand_name: product.brand_name,
        main_category: product.main_category,
        sub_category: product.sub_category,
        sale_price: product.sale_price,
        original_price: product.original_price,
        image_url: imageUrl,
        quantity: 1,
        sort_order: (selectedPackage.styling_package_items?.length || 0) + 1,
      });
      setSelectedPackage((prev) =>
        prev
          ? {
              ...prev,
              styling_package_items: [...(prev.styling_package_items || []), newItem],
            }
          : prev
      );
      // 전체 목록도 업데이트
      setPackages((prev) =>
        prev.map((p) =>
          p.id === selectedPackage.id
            ? { ...p, styling_package_items: [...(p.styling_package_items || []), newItem] }
            : p
        )
      );
    } catch (err) {
      console.error("제품 추가 실패:", err);
    }
  };

  // ── 제품 제거 ──
  const handleRemoveItem = async (itemId: string) => {
    if (!selectedPackage) return;
    try {
      await removeItemFromPackage(itemId);
      const updated = (selectedPackage.styling_package_items || []).filter(
        (i) => i.id !== itemId
      );
      setSelectedPackage((prev) => (prev ? { ...prev, styling_package_items: updated } : prev));
      setPackages((prev) =>
        prev.map((p) =>
          p.id === selectedPackage.id ? { ...p, styling_package_items: updated } : p
        )
      );
    } catch (err) {
      console.error("제품 제거 실패:", err);
    }
  };

  // ── 수량 변경 ──
  const handleQuantityChange = async (itemId: string, newQty: number) => {
    if (!selectedPackage || newQty < 1) return;
    try {
      await updatePackageItemQuantity(itemId, newQty);
      const updated = (selectedPackage.styling_package_items || []).map((i) =>
        i.id === itemId ? { ...i, quantity: newQty } : i
      );
      setSelectedPackage((prev) => (prev ? { ...prev, styling_package_items: updated } : prev));
      setPackages((prev) =>
        prev.map((p) =>
          p.id === selectedPackage.id ? { ...p, styling_package_items: updated } : p
        )
      );
    } catch (err) {
      console.error("수량 변경 실패:", err);
    }
  };

  // ── 패키지 상태 변경 ──
  const handleStatusChange = async (status: "draft" | "confirmed" | "delivered") => {
    if (!selectedPackage) return;
    try {
      await updateStylingPackage(selectedPackage.id, { status });
      setSelectedPackage((prev) => (prev ? { ...prev, status } : prev));
      setPackages((prev) =>
        prev.map((p) => (p.id === selectedPackage.id ? { ...p, status } : p))
      );
    } catch (err) {
      console.error("상태 변경 실패:", err);
    }
  };

  // ── 패키지 삭제 확인 모달 state ──
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // ── 패키지 삭제 ──
  const handleDeletePackage = async (pkgId: string) => {
    setDeleteConfirmId(null);
    try {
      await deleteStylingPackage(pkgId);
      setPackages((prev) => prev.filter((p) => p.id !== pkgId));
      if (selectedPackage?.id === pkgId) {
        setSelectedPackage(null);
        setViewMode("list");
      }
    } catch (err) {
      console.error("패키지 삭제 실패:", err);
    }
  };

  // ── 패키지명 수정 ──
  const handleSaveName = async () => {
    if (!selectedPackage || !editName.trim()) return;
    try {
      await updateStylingPackage(selectedPackage.id, { package_name: editName.trim() });
      setSelectedPackage((prev) => (prev ? { ...prev, package_name: editName.trim() } : prev));
      setPackages((prev) =>
        prev.map((p) =>
          p.id === selectedPackage.id ? { ...p, package_name: editName.trim() } : p
        )
      );
      setEditingName(false);
    } catch (err) {
      console.error("이름 수정 실패:", err);
    }
  };

  // ── 설문 선택 시 자동 채우기 ──
  const handleSurveySelect = (surveyId: string) => {
    setFormSurveyId(surveyId);
    const survey = surveys.find((s) => String(s.id) === surveyId);
    if (survey) {
      setFormSurveyName(survey.name || "이름 없음");
      setFormStylingType(survey.styling_type || "");
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "draft": return "준비 중";
      case "confirmed": return "확정";
      case "delivered": return "전달 완료";
      default: return status;
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "draft": return "bg-gray-100 text-gray-600 border-gray-300";
      case "confirmed": return "bg-blue-50 text-blue-700 border-blue-300";
      case "delivered": return "bg-green-50 text-green-700 border-green-300";
      default: return "bg-gray-100 text-gray-600 border-gray-300";
    }
  };

  const totalPrice = (items: StylingPackageItem[]) =>
    items.reduce((sum, i) => sum + i.sale_price * i.quantity, 0);

  // ══════════════════════════════════════════════════════════════
  // 뷰: 제품 추가 (상품 검색/선택)
  // ══════════════════════════════════════════════════════════════
  if (viewMode === "add-products") {
    const addedIds = new Set(
      (selectedPackage?.styling_package_items || []).map((i) => i.product_id)
    );

    return (
      <div className="min-h-screen bg-[#F7F7F7]">
        <div className="max-w-[480px] mx-auto px-4 py-5 flex flex-col min-h-screen">
          {/* 헤더 */}
          <header className="flex items-center gap-3 mb-4">
            <button
              onClick={() => setViewMode("detail")}
              className="w-10 h-10 flex items-center justify-center rounded-lg border-2 border-[#1A1A1A] bg-white hover:bg-[#F0F0F0] transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#1A1A1A]" strokeWidth={2.5} />
            </button>
            <h1 className="font-bold text-[17px] text-[#1A1A1A] tracking-tight">제품 추가</h1>
            <span className="ml-auto text-[13px] text-gray-500">
              {selectedPackage?.styling_package_items?.length || 0}개 담김
            </span>
          </header>

          {/* 검색 */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="상품명, 브랜드, 카테고리 검색"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white text-[14px] focus:outline-none focus:border-[#1A1A1A] transition-colors"
            />
          </div>

          {/* 상품 목록 */}
          {productsLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-2 pb-20">
              <p className="text-[12px] text-gray-500 mb-2">총 {filteredProducts.length}개 상품</p>
              {filteredProducts.map((product) => {
                const isAdded = addedIds.has(product.id);
                const imgUrl = getMainImageUrl(product);
                return (
                  <button
                    key={product.id}
                    onClick={() => !isAdded && handleAddProduct(product)}
                    disabled={isAdded}
                    className={`w-full text-left rounded-xl px-4 py-3 border-2 transition-colors duration-150 flex items-center gap-3
                      ${isAdded
                        ? "border-green-300 bg-green-50 opacity-60"
                        : "border-[#E0E0E0] bg-white hover:bg-[#F5F5F5] active:bg-[#EBEBEB]"
                      }`}
                  >
                    {/* 이미지 */}
                    <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                      {imgUrl ? (
                        <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-5 h-5 text-gray-300" />
                        </div>
                      )}
                    </div>
                    {/* 정보 */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-gray-400 truncate">{product.brand_name}</p>
                      <p className="text-[13px] font-semibold text-[#1A1A1A] truncate">
                        {product.product_name}
                      </p>
                      <p className="text-[12px] text-gray-500">
                        {product.sale_price.toLocaleString()}원
                      </p>
                    </div>
                    {/* 상태 */}
                    {isAdded ? (
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    ) : (
                      <Plus className="w-5 h-5 text-[#1A1A1A] flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // 뷰: 패키지 상세
  // ══════════════════════════════════════════════════════════════
  if (viewMode === "detail" && selectedPackage) {
    const items = selectedPackage.styling_package_items || [];
    const total = totalPrice(items);

    return (
      <div className="min-h-screen bg-[#F7F7F7]">
        <div className="max-w-[480px] mx-auto px-4 py-5 flex flex-col min-h-screen">
          {/* 헤더 */}
          <header className="flex items-center gap-3 mb-4">
            <button
              onClick={() => { setViewMode("list"); setSelectedPackage(null); }}
              className="w-10 h-10 flex items-center justify-center rounded-lg border-2 border-[#1A1A1A] bg-white hover:bg-[#F0F0F0] transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#1A1A1A]" strokeWidth={2.5} />
            </button>
            <div className="flex-1 min-w-0">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 px-2 py-1 rounded-lg border-2 border-[#1A1A1A] text-[15px] font-bold focus:outline-none"
                    autoFocus
                  />
                  <button onClick={handleSaveName} className="p-1">
                    <Save className="w-4 h-4 text-[#1A1A1A]" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-[17px] text-[#1A1A1A] tracking-tight truncate">
                    {selectedPackage.package_name}
                  </h1>
                  <button
                    onClick={() => { setEditingName(true); setEditName(selectedPackage.package_name); }}
                    className="p-1"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                </div>
              )}
              <p className="text-[12px] text-gray-500">{selectedPackage.survey_name} · {selectedPackage.styling_type}</p>
            </div>
          </header>

          {/* 상태 & 정보 */}
          <div className="flex items-center gap-2 mb-4">
            <span className={`text-[11px] font-semibold px-3 py-1 rounded-full border ${statusColor(selectedPackage.status)}`}>
              {statusLabel(selectedPackage.status)}
            </span>
            <span className="text-[12px] text-gray-400 ml-auto">
              {items.length}개 제품 · 총 {total.toLocaleString()}원
            </span>
            <button
              onClick={() => setDeleteConfirmId(selectedPackage.id)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              title="패키지 삭제"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* 상태 변경 버튼 */}
          <div className="flex gap-2 mb-4">
            {selectedPackage.status === "draft" && (
              <button
                onClick={() => handleStatusChange("confirmed")}
                className="flex-1 bg-[#1A1A1A] text-white rounded-xl py-3 font-bold text-[13px] hover:bg-[#333] transition-colors"
              >
                패키지 확정
              </button>
            )}
            {selectedPackage.status === "confirmed" && (
              <button
                onClick={() => handleStatusChange("delivered")}
                className="flex-1 bg-blue-600 text-white rounded-xl py-3 font-bold text-[13px] hover:bg-blue-700 transition-colors"
              >
                전달 완료
              </button>
            )}
            {selectedPackage.status !== "delivered" && (
              <button
                onClick={() => {
                  loadProducts();
                  setViewMode("add-products");
                }}
                className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border-2 border-[#1A1A1A] bg-white font-bold text-[13px] hover:bg-[#F0F0F0] transition-colors"
              >
                <Plus className="w-4 h-4" /> 제품 추가
              </button>
            )}
          </div>

          {/* 공유 링크 */}
          {(selectedPackage.status === "confirmed" || selectedPackage.status === "delivered") && (
            <div className="mb-4">
              <button
                onClick={() => handleCopyShareLink(selectedPackage.id)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white text-[13px] font-semibold text-gray-600 hover:bg-[#F5F5F5] transition-colors"
              >
                {copiedPkgId === selectedPackage.id ? (
                  <>
                    <Check className="w-4 h-4 text-green-500" />
                    <span className="text-green-600">링크가 복사되었습니다</span>
                  </>
                ) : (
                  <>
                    <Link className="w-4 h-4" />
                    공유 링크 복사
                  </>
                )}
              </button>
              <p className="text-[11px] text-gray-400 text-center mt-1.5">
                고객에게 이 링크를 공유하면 패키지 제품을 확인할 수 있습니다
              </p>
            </div>
          )}

          {/* 제품 리스트 */}
          <div className="flex-1 overflow-y-auto space-y-2 pb-20">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <ShoppingBag className="w-10 h-10 mb-3" />
                <p className="text-[14px] font-medium">아직 담은 제품이 없습니다</p>
                <p className="text-[12px] mt-1">제품 추가 버튼을 눌러 상품을 담아보세요</p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border-2 border-[#E0E0E0] bg-white px-4 py-3 flex items-center gap-3"
                >
                  {/* 이미지 */}
                  <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    {item.image_url ? (
                      <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-5 h-5 text-gray-300" />
                      </div>
                    )}
                  </div>
                  {/* 정보 */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-gray-400 truncate">{item.brand_name}</p>
                    <p className="text-[13px] font-semibold text-[#1A1A1A] truncate">
                      {item.product_name}
                    </p>
                    <p className="text-[12px] text-gray-500">
                      {item.sale_price.toLocaleString()}원
                    </p>
                  </div>
                  {/* 수량 & 삭제 */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    {selectedPackage.status !== "delivered" && (
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1 || selectedPackage.status === "delivered"}
                        className="w-6 h-6 flex items-center justify-center rounded-md border border-gray-300 disabled:opacity-30"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-[13px] font-semibold w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        disabled={selectedPackage.status === "delivered"}
                        className="w-6 h-6 flex items-center justify-center rounded-md border border-gray-300 disabled:opacity-30"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* 삭제 확인 모달 */}
          {deleteConfirmId === selectedPackage.id && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
              <div className="w-full max-w-[480px] bg-white rounded-t-2xl px-5 py-6 shadow-xl">
                <h3 className="font-bold text-[16px] text-[#1A1A1A] mb-1">패키지를 삭제하시겠습니까?</h3>
                <p className="text-[13px] text-gray-500 mb-5">
                  <span className="font-semibold text-[#1A1A1A]">{selectedPackage.package_name}</span> 패키지와 담긴 제품 목록이 모두 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteConfirmId(null)}
                    className="flex-1 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white font-bold text-[14px] text-[#1A1A1A] hover:bg-[#F0F0F0] transition-colors"
                  >
                    취소
                  </button>
                  <button
                    onClick={() => handleDeletePackage(selectedPackage.id)}
                    className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold text-[14px] hover:bg-red-600 transition-colors"
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // 뷰: 패키지 생성
  // ══════════════════════════════════════════════════════════════
  if (viewMode === "create") {
    return (
      <div className="min-h-screen bg-[#F7F7F7]">
        <div className="max-w-[480px] mx-auto px-4 py-5 flex flex-col min-h-screen">
          {/* 헤더 */}
          <header className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setViewMode("list")}
              className="w-10 h-10 flex items-center justify-center rounded-lg border-2 border-[#1A1A1A] bg-white hover:bg-[#F0F0F0] transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#1A1A1A]" strokeWidth={2.5} />
            </button>
            <h1 className="font-bold text-[17px] text-[#1A1A1A] tracking-tight">새 패키지 생성</h1>
          </header>

          {/* 폼 */}
          <div className="space-y-4">
            {/* 팀(설문) 선택 */}
            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                팀 (설문 선택)
              </label>
              <select
                value={formSurveyId}
                onChange={(e) => handleSurveySelect(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white text-[14px] focus:outline-none focus:border-[#1A1A1A] transition-colors"
              >
                <option value="">설문을 선택하세요</option>
                {surveys.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name || "이름 없음"} - {s.styling_type || "미지정"}
                  </option>
                ))}
              </select>
            </div>

            {/* 패키지명 */}
            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                패키지명
              </label>
              <input
                type="text"
                placeholder="예: 거실 메인 패키지"
                value={formPackageName}
                onChange={(e) => setFormPackageName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white text-[14px] focus:outline-none focus:border-[#1A1A1A] transition-colors"
              />
            </div>

            {/* 스타일링 타입 */}
            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                스타일링 타입
              </label>
              <select
                value={formStylingType}
                onChange={(e) => setFormStylingType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white text-[14px] focus:outline-none focus:border-[#1A1A1A] transition-colors"
              >
                <option value="">선택</option>
                <option value="배치솔루션">배치솔루션</option>
                <option value="풀 스타일링(온라인)">풀 스타일링(온라인)</option>
                <option value="풀 스타일링(오프라인)">풀 스타일링(오프라인)</option>
              </select>
            </div>

            {/* 담당 디자이너 */}
            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                담당 디자이너
              </label>
              <input
                type="text"
                placeholder="디자이너 이름"
                value={formDesignerName}
                onChange={(e) => setFormDesignerName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white text-[14px] focus:outline-none focus:border-[#1A1A1A] transition-colors"
              />
            </div>

            {/* 메모 */}
            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                메모
              </label>
              <textarea
                placeholder="패키지에 대한 메모"
                value={formMemo}
                onChange={(e) => setFormMemo(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white text-[14px] focus:outline-none focus:border-[#1A1A1A] transition-colors resize-none"
              />
            </div>
          </div>

          {/* 생성 버튼 */}
          <button
            onClick={handleCreatePackage}
            disabled={!formSurveyId || !formPackageName}
            className="mt-6 w-full bg-[#1A1A1A] text-white rounded-xl py-4 font-bold text-[15px] hover:bg-[#333] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            패키지 생성
          </button>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // 뷰: 패키지 목록 (메인)
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <div className="max-w-[480px] mx-auto px-4 py-5 flex flex-col min-h-screen">
        {/* 헤더 */}
        <header className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLocation("/")}
              className="w-10 h-10 flex items-center justify-center rounded-lg border-2 border-[#1A1A1A] bg-white hover:bg-[#F0F0F0] transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#1A1A1A]" strokeWidth={2.5} />
            </button>
            <h1 className="font-bold text-[17px] text-[#1A1A1A] tracking-tight">
              스타일링 패키지
            </h1>
          </div>
          <button
            onClick={() => setViewMode("create")}
            className="bg-[#1A1A1A] text-white rounded-xl px-4 py-3 font-bold text-[13px] hover:bg-[#333] transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> 새 패키지
          </button>
        </header>

        {/* 필터 탭 */}
        <div className="flex gap-2 mb-3">
          {(["all", "draft", "confirmed", "delivered"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold border-2 transition-colors
                ${statusFilter === s
                  ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                  : "bg-white text-[#1A1A1A] border-[#E0E0E0] hover:bg-[#F0F0F0]"
                }`}
            >
              {s === "all" ? "전체" : statusLabel(s)}
            </button>
          ))}
        </div>

        {/* 검색 */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="검색"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white text-[14px] focus:outline-none focus:border-[#1A1A1A] transition-colors"
          />
        </div>

        {/* 건수 & 새로고침 */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-[13px] text-gray-500">총 {filteredPackages.length}건</span>
          <button
            onClick={loadPackages}
            className="flex items-center gap-1 text-[12px] text-gray-500 hover:text-[#1A1A1A] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> 새로고침
          </button>
        </div>

        {/* 패키지 목록 */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <ShoppingBag className="w-10 h-10 mb-3" />
            <p className="text-[14px] font-medium">패키지가 없습니다</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2 pb-4">
            {filteredPackages.map((pkg, idx) => {
              const itemCount = pkg.styling_package_items?.length || 0;
              const total = totalPrice(pkg.styling_package_items || []);
              return (
                <div
                  key={pkg.id}
                  className="survey-card-enter"
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  <button
                    onClick={() => { setSelectedPackage(pkg); setViewMode("detail"); }}
                    className="w-full text-left rounded-xl px-5 py-4 border-2 border-[#E0E0E0] bg-white hover:bg-[#F5F5F5] active:bg-[#EBEBEB] transition-colors duration-150"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-[14px] text-[#1A1A1A] truncate">
                        {pkg.package_name}
                      </span>
                      <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${statusColor(pkg.status)}`}>
                        {statusLabel(pkg.status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px] text-gray-500">
                      <span>{pkg.survey_name}</span>
                      <span>·</span>
                      <span>{pkg.styling_type}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 text-[12px] text-gray-400">
                      <span>{itemCount}개 제품</span>
                      <span>·</span>
                      <span>{total.toLocaleString()}원</span>
                      {pkg.designer_name && (
                        <>
                          <span>·</span>
                          <span>{pkg.designer_name}</span>
                        </>
                      )}
                    </div>
                  </button>
                  <div className="flex gap-1.5 mt-1">
                    {(pkg.status === "confirmed" || pkg.status === "delivered") && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleCopyShareLink(pkg.id); }}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#E0E0E0] bg-[#FAFAFA] text-[11px] font-medium text-gray-500 hover:bg-[#F0F0F0] transition-colors"
                      >
                        {copiedPkgId === pkg.id ? (
                          <>
                            <Check className="w-3 h-3 text-green-500" />
                            <span className="text-green-600">복사됨</span>
                          </>
                        ) : (
                          <>
                            <Link className="w-3 h-3" />
                            공유 링크 복사
                          </>
                        )}
                      </button>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(pkg.id); }}
                      className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-[#E0E0E0] bg-[#FAFAFA] text-[11px] font-medium text-red-400 hover:bg-red-50 hover:border-red-200 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      삭제
                    </button>
                  </div>

                  {/* 목록에서 삭제 확인 모달 */}
                  {deleteConfirmId === pkg.id && (
                    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
                      <div className="w-full max-w-[480px] bg-white rounded-t-2xl px-5 py-6 shadow-xl">
                        <h3 className="font-bold text-[16px] text-[#1A1A1A] mb-1">패키지를 삭제하시겠습니까?</h3>
                        <p className="text-[13px] text-gray-500 mb-5">
                          <span className="font-semibold text-[#1A1A1A]">{pkg.package_name}</span> 패키지와 담긴 제품 목록이 모두 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                        </p>
                        <div className="flex gap-3">
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(null); }}
                            className="flex-1 py-3 rounded-xl border-2 border-[#E0E0E0] bg-white font-bold text-[14px] text-[#1A1A1A] hover:bg-[#F0F0F0] transition-colors"
                          >
                            취소
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeletePackage(pkg.id); }}
                            className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold text-[14px] hover:bg-red-600 transition-colors"
                          >
                            삭제
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
