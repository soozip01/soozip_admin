/**
 * SOOZIP 관리자센터 - 파트너 관리
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { Search, Store, ExternalLink, Package, TrendingUp } from 'lucide-react';
import { mockMembers, mockProducts, mockSettlements } from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

const gradeColor: Record<string, string> = {
  Gold: 'bg-yellow-100 text-yellow-700',
  Silver: 'bg-gray-100 text-gray-600',
  Bronze: 'bg-orange-100 text-orange-700',
};

export default function PartnerList() {
  const [search, setSearch] = useState('');
  const partners = mockMembers.filter(m => m.type === 'partner');

  const filtered = partners.filter(p =>
    !search || p.name.includes(search) || p.brandName?.includes(search) || p.userId.includes(search)
  );

  const getProductCount = (brandId: string) =>
    mockProducts.filter(p => p.brandId === brandId).length;

  const getSettlement = (brandId: string) =>
    mockSettlements.find(s => s.brandId === brandId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">파트너 관리</h1>
        <p className="text-sm text-gray-500 mt-0.5">입점 브랜드 파트너를 관리합니다.</p>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '전체 파트너', value: `${partners.length}개`, color: '#3B82F6' },
          { label: '활성 파트너', value: `${partners.filter(p => p.status === 'active').length}개`, color: '#22C55E' },
          { label: '이번달 정산 대기', value: '₩4,153,000', color: SOOZIP_RED },
          { label: '총 등록 상품', value: `${mockProducts.filter(p => p.brandId !== 'admin').length}개`, color: '#8B5CF6' },
        ].map(item => (
          <div key={item.label} className="stat-card">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{item.label}</div>
            <div className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</div>
          </div>
        ))}
      </div>

      {/* 검색 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="브랜드명, 파트너 이름 검색"
            className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 w-64"
            style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
          />
        </div>
        <div className="ml-auto text-sm text-gray-500">
          총 <span className="font-bold text-gray-900">{filtered.length}</span>개 파트너
        </div>
      </div>

      {/* 파트너 카드 그리드 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(partner => {
          const productCount = getProductCount(partner.userId);
          const settlement = getSettlement(partner.userId);
          return (
            <div key={partner.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-lg"
                    style={{ background: '#3B82F6' }}
                  >
                    {(partner.brandName || partner.name).charAt(0)}
                  </div>
                  <div>
                    <div className="text-base font-bold text-gray-900">{partner.brandName}</div>
                    <div className="text-xs text-gray-500">{partner.name} · {partner.userId}</div>
                  </div>
                </div>
                {partner.partnerGrade && (
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${gradeColor[partner.partnerGrade] || 'bg-gray-100 text-gray-600'}`}>
                    {partner.partnerGrade}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500 mb-0.5">등록 상품</div>
                  <div className="text-lg font-bold text-gray-900">{productCount}개</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500 mb-0.5">이번달 매출</div>
                  <div className="text-lg font-bold text-gray-900">
                    {settlement ? `₩${(settlement.totalSales / 10000).toFixed(0)}만` : '-'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100">
                <span>가입: {partner.joinedAt}</span>
                <span>최종접속: {partner.lastLoginAt}</span>
              </div>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => toast.info('파트너 상세 페이지 (준비 중)')}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  상세보기
                </button>
                <button
                  onClick={() => toast.info('파트너에게 메시지를 발송합니다.')}
                  className="flex-1 py-2 rounded-xl text-xs font-bold text-white transition-all"
                  style={{ background: SOOZIP_RED }}
                >
                  메시지 발송
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
