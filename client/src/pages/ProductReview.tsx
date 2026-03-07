/**
 * SOOZIP 관리자센터 - 상품 검수 페이지
 * 입점 브랜드가 등록한 상품을 승인/불가 처리하는 핵심 기능
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Eye, Search, Filter, ChevronDown, AlertCircle, Package } from 'lucide-react';
import { mockProducts, type Product, type ProductStatus } from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

const statusLabel: Record<ProductStatus, string> = {
  pending: '검수 대기',
  approved: '승인',
  rejected: '불가',
};

const statusBadge: Record<ProductStatus, string> = {
  pending: 'badge-pending',
  approved: 'badge-approved',
  rejected: 'badge-rejected',
};

interface RejectModalProps {
  product: Product;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

function RejectModal({ product, onConfirm, onClose }: RejectModalProps) {
  const [reason, setReason] = useState('');
  const presets = [
    '상품 이미지 해상도 미달 (최소 800x800px 필요)',
    '상세페이지 내 필수 정보 누락 (가격, 소재, 사이즈 등)',
    '카테고리 분류 오류',
    '상품명 및 설명 부적절',
    '저작권 침해 우려 이미지 사용',
    '판매 불가 상품 (법적 규제 등)',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
            <XCircle size={20} className="text-red-500" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">검수 불가 처리</h3>
            <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">{product.productName}</p>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-semibold text-gray-700 mb-2">반려 사유 선택</label>
          <div className="space-y-1.5">
            {presets.map(p => (
              <button
                key={p}
                onClick={() => setReason(p)}
                className={`w-full text-left text-xs px-3 py-2 rounded-lg border transition-all ${
                  reason === p
                    ? 'border-red-400 bg-red-50 text-red-700 font-medium'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-700 mb-2">직접 입력 (선택)</label>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="반려 사유를 직접 입력하세요..."
            rows={3}
            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 resize-none"
            style={{ '--tw-ring-color': '#EF4444' } as React.CSSProperties}
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            취소
          </button>
          <button
            onClick={() => reason.trim() ? onConfirm(reason) : toast.error('반려 사유를 입력해 주세요.')}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
            style={{ background: '#EF4444' }}
          >
            불가 처리
          </button>
        </div>
      </div>
    </div>
  );
}

interface DetailModalProps {
  product: Product;
  onApprove: () => void;
  onReject: () => void;
  onClose: () => void;
}

function DetailModal({ product, onApprove, onReject, onClose }: DetailModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-gray-100 rounded-t-2xl">
          <h3 className="text-base font-bold text-gray-900">상품 상세 검수</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none">×</button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex gap-5">
            <img
              src={product.imageUrl}
              alt={product.productName}
              className="w-32 h-32 rounded-xl object-cover shrink-0 border border-gray-100"
            />
            <div className="flex-1 space-y-2">
              <div>
                <span className={statusBadge[product.status]}>{statusLabel[product.status]}</span>
              </div>
              <h4 className="text-lg font-bold text-gray-900">{product.productName}</h4>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="font-medium text-gray-700">{product.brandName}</span>
                <span>·</span>
                <span>{product.brandId}</span>
              </div>
              <div className="text-sm text-gray-500">{product.category} &gt; {product.subCategory}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: '판매가', value: `₩${product.salePrice.toLocaleString()}` },
              { label: '정가', value: `₩${product.originalPrice.toLocaleString()}` },
              { label: '할인율', value: `${product.discountRate}%` },
              { label: '재고', value: `${product.stock}개` },
              { label: '등록일', value: product.registeredAt },
              { label: '조회수', value: `${product.views.toLocaleString()}회` },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl px-4 py-3">
                <div className="text-xs text-gray-500 mb-0.5">{label}</div>
                <div className="text-sm font-semibold text-gray-900">{value}</div>
              </div>
            ))}
          </div>

          {product.rejectReason && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle size={14} className="text-red-500" />
                <span className="text-xs font-semibold text-red-700">반려 사유</span>
              </div>
              <p className="text-sm text-red-600">{product.rejectReason}</p>
            </div>
          )}
        </div>

        {product.status === 'pending' && (
          <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex gap-3 rounded-b-2xl">
            <button
              onClick={onReject}
              className="flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all"
              style={{ background: '#EF4444' }}
            >
              <XCircle size={16} />
              검수 불가
            </button>
            <button
              onClick={onApprove}
              className="flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all"
              style={{ background: '#22C55E' }}
            >
              <CheckCircle size={16} />
              검수 승인
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductReview() {
  const [products, setProducts] = useState(mockProducts);
  const [filterStatus, setFilterStatus] = useState<ProductStatus | 'all'>('pending');
  const [search, setSearch] = useState('');
  const [rejectTarget, setRejectTarget] = useState<Product | null>(null);
  const [detailTarget, setDetailTarget] = useState<Product | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filtered = products.filter(p => {
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchSearch = !search || p.productName.toLowerCase().includes(search.toLowerCase()) || p.brandName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    all: products.length,
    pending: products.filter(p => p.status === 'pending').length,
    approved: products.filter(p => p.status === 'approved').length,
    rejected: products.filter(p => p.status === 'rejected').length,
  };

  const handleApprove = (id: string) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, status: 'approved' as ProductStatus } : p));
    setDetailTarget(null);
    toast.success('상품이 승인되었습니다.');
  };

  const handleReject = (id: string, reason: string) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, status: 'rejected' as ProductStatus, rejectReason: reason } : p));
    setRejectTarget(null);
    setDetailTarget(null);
    toast.error('상품이 반려 처리되었습니다.');
  };

  const handleBulkApprove = () => {
    if (selectedIds.size === 0) { toast.error('선택된 상품이 없습니다.'); return; }
    setProducts(prev => prev.map(p => selectedIds.has(p.id) ? { ...p, status: 'approved' as ProductStatus } : p));
    toast.success(`${selectedIds.size}개 상품이 승인되었습니다.`);
    setSelectedIds(new Set());
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(p => p.id)));
    }
  };

  const tabs: { key: ProductStatus | 'all'; label: string }[] = [
    { key: 'all', label: '전체' },
    { key: 'pending', label: '검수 대기' },
    { key: 'approved', label: '승인' },
    { key: 'rejected', label: '불가' },
  ];

  return (
    <div className="space-y-5">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">상품 검수</h1>
          <p className="text-sm text-gray-500 mt-0.5">입점 브랜드가 등록한 상품을 검수하고 승인/불가 처리합니다.</p>
        </div>
        {selectedIds.size > 0 && (
          <button
            onClick={handleBulkApprove}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all"
            style={{ background: '#22C55E' }}
          >
            <CheckCircle size={15} />
            선택 {selectedIds.size}건 일괄 승인
          </button>
        )}
      </div>

      {/* 탭 + 검색 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-4 pb-0 flex-wrap gap-3">
          <div className="flex gap-1">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilterStatus(tab.key)}
                className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-all border-b-2 ${
                  filterStatus === tab.key
                    ? 'text-gray-900 border-current'
                    : 'text-gray-400 border-transparent hover:text-gray-600'
                }`}
                style={filterStatus === tab.key ? { color: SOOZIP_RED, borderColor: SOOZIP_RED } : {}}
              >
                {tab.label}
                <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full font-bold ${
                  filterStatus === tab.key ? 'text-white' : 'bg-gray-100 text-gray-500'
                }`}
                  style={filterStatus === tab.key ? { background: SOOZIP_RED } : {}}
                >
                  {counts[tab.key]}
                </span>
              </button>
            ))}
          </div>
          <div className="relative mb-2">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="상품명, 브랜드명 검색"
              className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 w-52"
              style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
            />
          </div>
        </div>

        {/* 테이블 */}
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th className="w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.size === filtered.length && filtered.length > 0}
                    onChange={toggleAll}
                    className="rounded"
                  />
                </th>
                <th>상품 정보</th>
                <th>브랜드</th>
                <th>카테고리</th>
                <th>판매가</th>
                <th>재고</th>
                <th>등록일</th>
                <th>상태</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(product => (
                <tr key={product.id}>
                  <td className="text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(product.id)}
                      onChange={() => toggleSelect(product.id)}
                      className="rounded"
                    />
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={product.imageUrl}
                        alt={product.productName}
                        className="w-12 h-12 rounded-lg object-cover shrink-0 border border-gray-100"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 truncate max-w-[200px]">
                          {product.productName}
                        </div>
                        {product.rejectReason && (
                          <div className="text-xs text-red-500 mt-0.5 truncate max-w-[200px]">
                            반려: {product.rejectReason}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="text-sm font-medium text-gray-900">{product.brandName}</div>
                    <div className="text-xs text-gray-400">{product.brandId}</div>
                  </td>
                  <td>
                    <div className="text-sm text-gray-700">{product.category}</div>
                    <div className="text-xs text-gray-400">{product.subCategory}</div>
                  </td>
                  <td>
                    <div className="text-sm font-semibold text-gray-900">₩{product.salePrice.toLocaleString()}</div>
                    {product.discountRate > 0 && (
                      <div className="text-xs text-red-500">{product.discountRate}% 할인</div>
                    )}
                  </td>
                  <td className="text-sm text-gray-700">{product.stock.toLocaleString()}</td>
                  <td className="text-xs text-gray-500">{product.registeredAt}</td>
                  <td>
                    <span className={statusBadge[product.status]}>{statusLabel[product.status]}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setDetailTarget(product)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
                        title="상세보기"
                      >
                        <Eye size={14} />
                      </button>
                      {product.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(product.id)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-white transition-all"
                            style={{ background: '#22C55E' }}
                          >
                            승인
                          </button>
                          <button
                            onClick={() => setRejectTarget(product)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-white transition-all"
                            style={{ background: '#EF4444' }}
                          >
                            불가
                          </button>
                        </>
                      )}
                      {product.status === 'approved' && (
                        <button
                          onClick={() => setRejectTarget(product)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-all"
                        >
                          승인취소
                        </button>
                      )}
                      {product.status === 'rejected' && (
                        <button
                          onClick={() => handleApprove(product.id)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-green-600 bg-green-50 hover:bg-green-100 transition-all"
                        >
                          재승인
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-16">
                    <Package size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-400">해당하는 상품이 없습니다.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 모달 */}
      {rejectTarget && (
        <RejectModal
          product={rejectTarget}
          onConfirm={reason => handleReject(rejectTarget.id, reason)}
          onClose={() => setRejectTarget(null)}
        />
      )}
      {detailTarget && (
        <DetailModal
          product={detailTarget}
          onApprove={() => handleApprove(detailTarget.id)}
          onReject={() => { setRejectTarget(detailTarget); setDetailTarget(null); }}
          onClose={() => setDetailTarget(null)}
        />
      )}
    </div>
  );
}
