/**
 * SOOZIP 관리자센터 - 상품 검수 페이지
 * Design: Dark Command Center
 * - Supabase products 테이블에서 status='pending' 상품 실시간 조회
 * - 승인(approved) / 반려(rejected + reject_reason) 처리
 * - 상세 모달: 이미지, 옵션, 배송, 상세페이지 전체 확인
 */
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  CheckCircle, XCircle, Eye, RefreshCw, Package,
  ChevronLeft, ChevronRight, AlertCircle, Loader2,
  Tag, Truck, RotateCcw, Image as ImageIcon, Info,
} from 'lucide-react';
import {
  fetchPendingProducts, fetchProductDetail, approveProduct, rejectProduct,
  getMainImageUrl, type Product,
} from '@/lib/supabase';

const SOOZIP_RED = '#E8341C';

const REJECT_PRESETS = [
  '상품 이미지가 불명확하거나 품질이 낮습니다.',
  '상품 정보(가격, 카테고리 등)가 올바르지 않습니다.',
  '상세페이지 내용이 부족하거나 누락되었습니다.',
  '저작권 침해 또는 불법 상품으로 판단됩니다.',
  '배송 정보가 누락되었습니다.',
  '수집 플랫폼 입점 기준에 부합하지 않습니다.',
];

function formatPrice(v: number) {
  return `₩${v.toLocaleString()}`;
}

function formatDate(s: string) {
  return new Date(s).toLocaleString('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
}

// ── 상세 모달 ─────────────────────────────────────────────────────────────
function ProductDetailModal({
  productId,
  onClose,
  onApprove,
  onReject,
}: {
  productId: string;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'images' | 'detail' | 'shipping'>('info');
  const [mainImgIdx, setMainImgIdx] = useState(0);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchProductDetail(productId)
      .then(setProduct)
      .catch(() => toast.error('상품 상세 정보를 불러오지 못했습니다.'))
      .finally(() => setLoading(false));
  }, [productId]);

  const handleApprove = async () => {
    if (!product) return;
    setProcessing(true);
    try {
      await approveProduct(product.id);
      toast.success(`"${product.product_name}" 상품이 승인되었습니다.`);
      onApprove(product.id);
      onClose();
    } catch {
      toast.error('승인 처리 중 오류가 발생했습니다.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!product || !rejectReason.trim()) {
      toast.warning('반려 사유를 입력해 주세요.');
      return;
    }
    setProcessing(true);
    try {
      await rejectProduct(product.id, rejectReason.trim());
      toast.success(`"${product.product_name}" 상품이 반려 처리되었습니다.`);
      onReject(product.id);
      onClose();
    } catch {
      toast.error('반려 처리 중 오류가 발생했습니다.');
    } finally {
      setProcessing(false);
    }
  };

  const allImages = product?.product_images ?? [];
  const mainImages = allImages.filter(i => i.image_type === 'main').sort((a, b) => a.sort_order - b.sort_order);
  const subImages = allImages.filter(i => i.image_type === 'sub').sort((a, b) => a.sort_order - b.sort_order);
  const detailImages = product?.product_detail_images ?? [];
  const shipping = product?.product_shipping?.[0];
  const returnInfo = product?.product_return_info?.[0];
  const detailPage = product?.product_detail_page?.[0];
  const options = product?.product_options ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div
        className="relative bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{ width: '100%', maxWidth: '860px', maxHeight: '90vh' }}
      >
        {/* 모달 헤더 */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid #F3F4F6' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `${SOOZIP_RED}15` }}
            >
              <Package size={16} style={{ color: SOOZIP_RED }} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                {loading ? '상품 정보 로딩 중...' : (product?.product_name ?? '상품 상세')}
              </h2>
              {product && (
                <p className="text-xs text-gray-500">{product.brand_name} · {product.main_category} / {product.sub_category}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-500 text-lg"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin" style={{ color: SOOZIP_RED }} />
          </div>
        ) : !product ? (
          <div className="flex-1 flex items-center justify-center py-20 text-gray-400">
            상품 정보를 불러올 수 없습니다.
          </div>
        ) : (
          <>
            {/* 탭 */}
            <div className="flex gap-1 px-6 pt-3 shrink-0" style={{ borderBottom: '1px solid #F3F4F6' }}>
              {([
                { id: 'info' as const, label: '기본 정보', icon: Info },
                { id: 'images' as const, label: `이미지 (${allImages.length})`, icon: ImageIcon },
                { id: 'detail' as const, label: '상세페이지', icon: Eye },
                { id: 'shipping' as const, label: '배송/반품', icon: Truck },
              ]).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors -mb-px ${
                    activeTab === tab.id
                      ? 'border-red-500 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                  style={activeTab === tab.id ? { borderColor: SOOZIP_RED, color: SOOZIP_RED } : {}}
                >
                  <tab.icon size={13} />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 탭 콘텐츠 */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'info' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: '정가', value: formatPrice(product.original_price) },
                      { label: '판매가', value: formatPrice(product.sale_price), highlight: true },
                      { label: '할인율', value: `${product.discount_rate}%` },
                      { label: '수수료율', value: `${product.commission_rate}%` },
                    ].map(item => (
                      <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 mb-1">{item.label}</div>
                        <div
                          className="text-base font-bold"
                          style={item.highlight ? { color: SOOZIP_RED } : { color: '#111827' }}
                        >
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                      <tbody>
                        {[
                          { label: '브랜드', value: product.brand_name },
                          { label: '상품명', value: product.product_name },
                          { label: 'SKU', value: product.sku_code ?? '-' },
                          { label: '대카테고리', value: product.main_category },
                          { label: '소카테고리', value: product.sub_category },
                          { label: '태그', value: product.tags?.join(', ') ?? '-' },
                          { label: '등록일', value: formatDate(product.created_at) },
                          { label: '수정일', value: formatDate(product.updated_at) },
                        ].map((row, i) => (
                          <tr key={row.label} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                            <td className="px-4 py-2.5 text-xs font-semibold text-gray-500 w-28 whitespace-nowrap">{row.label}</td>
                            <td className="px-4 py-2.5 text-sm text-gray-900">{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {options.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1.5">
                        <Tag size={12} /> 상품 옵션
                      </h4>
                      <div className="space-y-2">
                        {options.map(opt => (
                          <div key={opt.id} className="flex items-start gap-3 bg-gray-50 rounded-lg px-4 py-2.5">
                            <span className="text-xs font-semibold text-gray-600 w-20 shrink-0">{opt.option_name}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {(opt.option_values ?? []).map((v: string) => (
                                <span key={v} className="text-xs bg-white border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-700">
                                  {v}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'images' && (
                <div className="space-y-5">
                  {mainImages.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 mb-3">대표 이미지 ({mainImages.length})</h4>
                      <div className="relative">
                        <img
                          src={mainImages[mainImgIdx]?.image_url}
                          alt="대표이미지"
                          className="w-full max-h-72 object-contain rounded-xl bg-gray-50 border border-gray-100"
                        />
                        {mainImages.length > 1 && (
                          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
                            <button
                              onClick={() => setMainImgIdx(i => Math.max(0, i - 1))}
                              className="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center shadow"
                            >
                              <ChevronLeft size={14} />
                            </button>
                            <span className="text-xs bg-white/80 rounded-full px-2.5 py-1 font-medium">
                              {mainImgIdx + 1} / {mainImages.length}
                            </span>
                            <button
                              onClick={() => setMainImgIdx(i => Math.min(mainImages.length - 1, i + 1))}
                              className="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center shadow"
                            >
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {subImages.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 mb-3">서브 이미지 ({subImages.length})</h4>
                      <div className="grid grid-cols-4 gap-2">
                        {subImages.map(img => (
                          <img
                            key={img.id}
                            src={img.image_url}
                            alt="서브이미지"
                            className="w-full aspect-square object-cover rounded-lg border border-gray-100 bg-gray-50"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {allImages.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                      <ImageIcon size={32} className="mb-2" />
                      <p className="text-sm">등록된 이미지가 없습니다.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'detail' && (
                <div className="space-y-4">
                  {detailPage?.detail_type === 'html' && detailPage.html_content ? (
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 mb-3">HTML 상세페이지</h4>
                      <div
                        className="border border-gray-100 rounded-xl p-4 overflow-auto max-h-96 text-sm"
                        dangerouslySetInnerHTML={{ __html: detailPage.html_content }}
                      />
                    </div>
                  ) : detailImages.length > 0 ? (
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 mb-3">상세 이미지 ({detailImages.length})</h4>
                      <div className="space-y-2">
                        {detailImages
                          .sort((a, b) => a.sort_order - b.sort_order)
                          .map(img => (
                            <img
                              key={img.id}
                              src={img.image_url}
                              alt="상세이미지"
                              className="w-full rounded-lg border border-gray-100"
                            />
                          ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                      <Eye size={32} className="mb-2" />
                      <p className="text-sm">등록된 상세페이지가 없습니다.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-4">
                  {shipping ? (
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
                        <Truck size={12} /> 배송 정보
                      </h4>
                      <div className="rounded-xl border border-gray-100 overflow-hidden">
                        <table className="w-full text-sm">
                          <tbody>
                            {[
                              { label: '배송 방법', value: shipping.shipping_method ?? '-' },
                              { label: '기본 배송비', value: shipping.shipping_fee != null ? formatPrice(shipping.shipping_fee) : '-' },
                              { label: '도서산간 추가비', value: shipping.island_extra_fee != null ? formatPrice(shipping.island_extra_fee) : '-' },
                            ].map((row, i) => (
                              <tr key={row.label} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                <td className="px-4 py-2.5 text-xs font-semibold text-gray-500 w-32">{row.label}</td>
                                <td className="px-4 py-2.5 text-sm text-gray-900">{row.value}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-400 py-4">배송 정보가 없습니다.</div>
                  )}
                  {returnInfo ? (
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
                        <RotateCcw size={12} /> 반품/교환 정보
                      </h4>
                      <div className="rounded-xl border border-gray-100 overflow-hidden">
                        <table className="w-full text-sm">
                          <tbody>
                            {[
                              { label: '반품 비용', value: returnInfo.return_fee != null ? formatPrice(returnInfo.return_fee) : '-' },
                              { label: '교환 비용', value: returnInfo.exchange_fee != null ? formatPrice(returnInfo.exchange_fee) : '-' },
                              { label: '반품 주소', value: returnInfo.return_address ?? '-' },
                            ].map((row, i) => (
                              <tr key={row.label} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                <td className="px-4 py-2.5 text-xs font-semibold text-gray-500 w-32">{row.label}</td>
                                <td className="px-4 py-2.5 text-sm text-gray-900">{row.value}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-400 py-4">반품/교환 정보가 없습니다.</div>
                  )}
                </div>
              )}
            </div>

            {/* 반려 사유 입력 폼 */}
            {showRejectForm && (
              <div className="px-6 py-4 shrink-0" style={{ borderTop: '1px solid #FEE2E2', background: '#FFF5F5' }}>
                <p className="text-xs font-bold text-red-700 mb-2">반려 사유 입력</p>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {REJECT_PRESETS.map(preset => (
                    <button
                      key={preset}
                      onClick={() => setRejectReason(preset)}
                      className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                      style={
                        rejectReason === preset
                          ? { background: SOOZIP_RED, color: 'white', borderColor: SOOZIP_RED }
                          : { background: 'white', color: '#374151', borderColor: '#E5E7EB' }
                      }
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <textarea
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="반려 사유를 직접 입력하거나 위에서 선택하세요."
                  rows={2}
                  className="w-full text-sm border border-red-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 resize-none"
                  style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => { setShowRejectForm(false); setRejectReason(''); }}
                    className="flex-1 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={processing || !rejectReason.trim()}
                    className="flex-1 py-2 text-xs font-bold rounded-lg text-white transition-colors disabled:opacity-50"
                    style={{ background: SOOZIP_RED }}
                  >
                    {processing ? <Loader2 size={13} className="animate-spin mx-auto" /> : '반려 확정'}
                  </button>
                </div>
              </div>
            )}

            {/* 모달 푸터 */}
            {product.status === 'pending' && !showRejectForm && (
              <div
                className="flex gap-3 px-6 py-4 shrink-0"
                style={{ borderTop: '1px solid #F3F4F6' }}
              >
                <button
                  onClick={() => setShowRejectForm(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-bold transition-all"
                  style={{ borderColor: SOOZIP_RED, color: SOOZIP_RED }}
                >
                  <XCircle size={16} />
                  반려
                </button>
                <button
                  onClick={handleApprove}
                  disabled={processing}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                  style={{ background: '#16A34A' }}
                >
                  {processing
                    ? <Loader2 size={16} className="animate-spin" />
                    : <><CheckCircle size={16} /> 승인</>
                  }
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── 메인 페이지 ───────────────────────────────────────────────────────────
export default function ProductReview() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchPendingProducts();
      setProducts(data);
    } catch {
      toast.error('상품 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = products.filter(p =>
    !search || p.product_name.includes(search) || p.brand_name.includes(search)
  );

  const allChecked = filtered.length > 0 && filtered.every(p => selected.has(p.id));
  const toggleAll = () => {
    if (allChecked) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map(p => p.id)));
    }
  };
  const toggleOne = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleApprove = async (id: string) => {
    setProcessingIds(prev => new Set(prev).add(id));
    try {
      await approveProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      setSelected(prev => { const n = new Set(prev); n.delete(id); return n; });
      toast.success('상품이 승인되었습니다. 소비자 페이지에 즉시 노출됩니다.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`승인 처리 실패: ${msg}`);
    } finally {
      setProcessingIds(prev => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  const handleReject = async (id: string) => {
    setProcessingIds(prev => new Set(prev).add(id));
    try {
      await rejectProduct(id, '관리자 검토 후 반려 처리되었습니다.');
      setProducts(prev => prev.filter(p => p.id !== id));
      setSelected(prev => { const n = new Set(prev); n.delete(id); return n; });
      toast.success('상품이 반려 처리되었습니다.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`반려 처리 실패: ${msg}`);
    } finally {
      setProcessingIds(prev => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  const handleBulkApprove = async () => {
    if (selected.size === 0) return;
    const ids = Array.from(selected);
    setProcessingIds(new Set(ids));
    try {
      await Promise.all(ids.map(id => approveProduct(id)));
      setProducts(prev => prev.filter(p => !selected.has(p.id)));
      setSelected(new Set());
      toast.success(`${ids.length}건이 승인되었습니다.`);
    } catch {
      toast.error('일괄 승인 중 오류가 발생했습니다.');
    } finally {
      setProcessingIds(new Set());
    }
  };

  const handleModalApprove = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setSelected(prev => { const n = new Set(prev); n.delete(id); return n; });
  };
  const handleModalReject = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setSelected(prev => { const n = new Set(prev); n.delete(id); return n; });
  };

  return (
    <div className="space-y-5">
      {/* 페이지 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">상품 검수</h1>
          <p className="text-sm text-gray-500 mt-0.5">입점 브랜드가 등록한 상품을 검수하고 승인/불가 처리합니다.</p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          새로고침
        </button>
      </div>

      {/* 검수 대기 배너 */}
      {!loading && products.length > 0 && (
        <div
          className="flex items-center gap-3 px-5 py-3.5 rounded-xl"
          style={{ background: 'rgba(232,52,28,0.06)', border: '1px solid rgba(232,52,28,0.2)' }}
        >
          <AlertCircle size={17} style={{ color: SOOZIP_RED }} />
          <span className="text-sm font-semibold" style={{ color: SOOZIP_RED }}>
            검수 대기 {products.length}건
          </span>
          <span className="text-sm text-gray-600">이 승인을 기다리고 있습니다.</span>
        </div>
      )}

      {/* 툴바 + 테이블 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid #F9FAFB' }}>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="상품명, 브랜드명 검색"
              className="pl-4 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 w-56"
              style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
            />
            {search && (
              <button onClick={() => setSearch('')} className="text-xs text-gray-400 hover:text-gray-600">
                초기화
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {selected.size > 0 && (
              <button
                onClick={handleBulkApprove}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white rounded-lg transition-colors"
                style={{ background: '#16A34A' }}
              >
                <CheckCircle size={13} />
                선택 {selected.size}건 일괄 승인
              </button>
            )}
            <span className="text-xs text-gray-400">
              총 <strong className="text-gray-700">{filtered.length}</strong>건
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={28} className="animate-spin" style={{ color: SOOZIP_RED }} />
            <span className="ml-3 text-sm text-gray-500">검수 대기 상품을 불러오는 중...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <CheckCircle size={40} className="mb-3 text-green-400" />
            <p className="text-sm font-medium text-gray-600">
              {search ? '검색 결과가 없습니다.' : '검수 대기 상품이 없습니다.'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {search ? '다른 검색어를 시도해 보세요.' : '모든 상품이 처리되었습니다.'}
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>
                  <input type="checkbox" checked={allChecked} onChange={toggleAll} className="rounded" />
                </th>
                <th>상품 정보</th>
                <th>브랜드</th>
                <th>카테고리</th>
                <th>판매가</th>
                <th>등록일</th>
                <th>상태</th>
                <th style={{ textAlign: 'right' }}>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(product => {
                const mainImg = getMainImageUrl(product);
                const isProcessing = processingIds.has(product.id);
                return (
                  <tr key={product.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.has(product.id)}
                        onChange={() => toggleOne(product.id)}
                        className="rounded"
                      />
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        {mainImg ? (
                          <img
                            src={mainImg}
                            alt={product.product_name}
                            className="w-11 h-11 rounded-lg object-cover shrink-0 border border-gray-100"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                            <Package size={16} className="text-gray-400" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-900 truncate max-w-[200px]">
                            {product.product_name}
                          </div>
                          {product.sku_code && (
                            <div className="text-xs text-gray-400">SKU: {product.sku_code}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td><span className="text-sm text-gray-700">{product.brand_name}</span></td>
                    <td>
                      <div className="text-xs text-gray-600">{product.main_category}</div>
                      <div className="text-xs text-gray-400">{product.sub_category}</div>
                    </td>
                    <td>
                      <div className="text-sm font-semibold text-gray-900">{formatPrice(product.sale_price)}</div>
                      {product.discount_rate > 0 && (
                        <div className="text-xs text-red-500">{product.discount_rate}% 할인</div>
                      )}
                    </td>
                    <td>
                      <div className="text-xs text-gray-500">{formatDate(product.created_at)}</div>
                    </td>
                    <td>
                      <span className="badge-pending">검수 대기</span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedId(product.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
                          title="상세보기"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => handleApprove(product.id)}
                          disabled={isProcessing}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white rounded-lg transition-colors disabled:opacity-50"
                          style={{ background: '#16A34A' }}
                        >
                          {isProcessing ? <Loader2 size={11} className="animate-spin" /> : <CheckCircle size={11} />}
                          승인
                        </button>
                        <button
                          onClick={() => setSelectedId(product.id)}
                          disabled={isProcessing}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg border-2 transition-colors disabled:opacity-50"
                          style={{ borderColor: SOOZIP_RED, color: SOOZIP_RED }}
                        >
                          <XCircle size={11} />
                          불가
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* 상세 모달 */}
      {selectedId && (
        <ProductDetailModal
          productId={selectedId}
          onClose={() => setSelectedId(null)}
          onApprove={handleModalApprove}
          onReject={handleModalReject}
        />
      )}
    </div>
  );
}
