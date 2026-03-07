/**
 * SOOZIP 관리자센터 - 전체 상품 목록
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { Search, Package, Eye } from 'lucide-react';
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

export default function ProductList() {
  const [products, setProducts] = useState(mockProducts);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<ProductStatus | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const categories = ['all', ...Array.from(new Set(mockProducts.map(p => p.category)))];

  const filtered = products.filter(p => {
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchCat = filterCategory === 'all' || p.category === filterCategory;
    const matchSearch = !search || p.productName.toLowerCase().includes(search.toLowerCase()) || p.brandName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchCat && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">전체 상품</h1>
        <p className="text-sm text-gray-500 mt-0.5">플랫폼에 등록된 모든 상품을 관리합니다.</p>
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
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value as ProductStatus | 'all')}
          className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none"
        >
          <option value="all">전체 상태</option>
          <option value="pending">검수 대기</option>
          <option value="approved">승인</option>
          <option value="rejected">불가</option>
        </select>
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
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>상품 정보</th>
                <th>브랜드</th>
                <th>카테고리</th>
                <th>판매가</th>
                <th>재고</th>
                <th>조회수</th>
                <th>등록일</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(product => (
                <tr key={product.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={product.imageUrl}
                        alt={product.productName}
                        className="w-12 h-12 rounded-lg object-cover shrink-0 border border-gray-100"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 truncate max-w-[220px]">
                          {product.productName}
                        </div>
                        <div className="text-xs text-gray-400">{product.id}</div>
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
                  <td className="text-sm text-gray-700">{product.views.toLocaleString()}</td>
                  <td className="text-xs text-gray-500">{product.registeredAt}</td>
                  <td>
                    <span className={statusBadge[product.status]}>{statusLabel[product.status]}</span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <Package size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-400">해당하는 상품이 없습니다.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
