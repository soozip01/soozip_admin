/**
 * SOOZIP 관리자센터 - 전체 상품 목록
 * Design: Dark Command Center
 * - Supabase products 테이블에서 전체 상품 조회 (상태 필터 포함)
 */
import { useState, useEffect, useCallback } from 'react';
import { Search, Package, RefreshCw, Loader2 } from 'lucide-react';
import { fetchAllProducts, getMainImageUrl, type Product } from '@/lib/supabase';
import { toast } from 'sonner';

const SOOZIP_RED = '#E8341C';

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected' | 'draft';

const STATUS_LABELS: Record<string, string> = {
  pending: '검수 대기',
  approved: '승인',
  rejected: '불가',
  draft: '임시저장',
};

const STATUS_BADGE_CLASS: Record<string, string> = {
  pending: 'badge-pending',
  approved: 'badge-approved',
  rejected: 'badge-rejected',
  draft: 'badge-inactive',
};

function formatPrice(v: number) {
  return `₩${v.toLocaleString()}`;
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  });
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllProducts();
      setProducts(data);
    } catch {
      toast.error('상품 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // 카테고리 목록 동적 추출
  const categories = ['all', ...Array.from(new Set(products.map(p => p.main_category).filter(Boolean)))];

  const filtered = products.filter(p => {
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchCat = filterCategory === 'all' || p.main_category === filterCategory;
    const matchSearch = !search
      || p.product_name.toLowerCase().includes(search.toLowerCase())
      || p.brand_name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchCat && matchSearch;
  });

  // 상태별 카운트
  const counts = {
    all: products.length,
    pending: products.filter(p => p.status === 'pending').length,
    approved: products.filter(p => p.status === 'approved').length,
    rejected: products.filter(p => p.status === 'rejected').length,
    draft: products.filter(p => p.status === 'draft').length,
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">전체 상품</h1>
          <p className="text-sm text-gray-500 mt-0.5">플랫폼에 등록된 모든 상품을 관리합니다.</p>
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

      {/* 상태 탭 */}
      <div className="flex gap-2 flex-wrap">
        {([
          { key: 'all', label: '전체' },
          { key: 'pending', label: '검수 대기' },
          { key: 'approved', label: '승인' },
          { key: 'rejected', label: '불가' },
          { key: 'draft', label: '임시저장' },
        ] as { key: StatusFilter; label: string }[]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border transition-all ${
              filterStatus === tab.key
                ? 'text-white border-transparent'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
            }`}
            style={filterStatus === tab.key ? { background: SOOZIP_RED, borderColor: SOOZIP_RED } : {}}
          >
            {tab.label}
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                filterStatus === tab.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {counts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {/* 필터 바 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative">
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
        <select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none"
        >
          {categories.map(c => (
            <option key={c} value={c}>{c === 'all' ? '전체 카테고리' : c}</option>
          ))}
        </select>
        <div className="ml-auto text-sm text-gray-500">
          총 <span className="font-bold text-gray-900">{filtered.length}</span>개
        </div>
      </div>

      {/* 테이블 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={28} className="animate-spin" style={{ color: SOOZIP_RED }} />
            <span className="ml-3 text-sm text-gray-500">상품 목록을 불러오는 중...</span>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>상품 정보</th>
                <th>브랜드</th>
                <th>카테고리</th>
                <th>판매가</th>
                <th>할인율</th>
                <th>수수료율</th>
                <th>등록일</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(product => {
                const mainImg = getMainImageUrl(product);
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {mainImg ? (
                          <img
                            src={mainImg}
                            alt={product.product_name}
                            className="w-12 h-12 rounded-lg object-cover shrink-0 border border-gray-100"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                            <Package size={18} className="text-gray-400" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-900 truncate max-w-[220px]">
                            {product.product_name}
                          </div>
                          <div className="text-xs text-gray-400 font-mono">{product.id.slice(0, 8)}...</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="text-sm font-medium text-gray-900">{product.brand_name}</div>
                    </td>
                    <td>
                      <div className="text-sm text-gray-700">{product.main_category}</div>
                      <div className="text-xs text-gray-400">{product.sub_category}</div>
                    </td>
                    <td>
                      <div className="text-sm font-semibold text-gray-900">{formatPrice(product.sale_price)}</div>
                      <div className="text-xs text-gray-400 line-through">{formatPrice(product.original_price)}</div>
                    </td>
                    <td>
                      {product.discount_rate > 0 ? (
                        <span className="text-xs font-bold text-red-500">{product.discount_rate}%</span>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>
                    <td>
                      <span className="text-sm text-gray-700">{product.commission_rate}%</span>
                    </td>
                    <td className="text-xs text-gray-500">{formatDate(product.created_at)}</td>
                    <td>
                      <span className={STATUS_BADGE_CLASS[product.status] ?? 'badge-inactive'}>
                        {STATUS_LABELS[product.status] ?? product.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <Package size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-400">
                      {search ? '검색 결과가 없습니다.' : '해당하는 상품이 없습니다.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
