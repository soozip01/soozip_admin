/**
 * SOOZIP 관리자센터 - 대시보드
 * 핵심 KPI 카드, 매출 차트, 최근 검수 대기 상품, 최근 주문 목록
 */
import { useState } from 'react';
import { Link } from 'wouter';
import {
  TrendingUp, Package, ShoppingCart, Users, CreditCard,
  Clock, CheckCircle, XCircle, ArrowRight, ArrowUpRight,
  Store, AlertCircle,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  dashboardStats, salesChartData, categoryChartData,
  orderStatusData, mockProducts, mockOrders,
} from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

function StatCard({
  icon: Icon, label, value, sub, trend, color = SOOZIP_RED,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  trend?: number;
  color?: string;
}) {
  return (
    <div className="stat-card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</span>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={17} style={{ color }} />
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
          <ArrowUpRight size={13} className={trend < 0 ? 'rotate-180' : ''} />
          <span>{Math.abs(trend)}% 전월 대비</span>
        </div>
      )}
    </div>
  );
}

const statusLabel: Record<string, string> = {
  payment_complete: '결제완료',
  preparing: '배송준비',
  shipping: '배송중',
  delivered: '배송완료',
  cancelled: '취소',
  return_requested: '반품요청',
  exchange_requested: '교환요청',
};

const statusColor: Record<string, string> = {
  payment_complete: 'bg-blue-100 text-blue-700',
  preparing: 'bg-amber-100 text-amber-700',
  shipping: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  return_requested: 'bg-orange-100 text-orange-700',
  exchange_requested: 'bg-cyan-100 text-cyan-700',
};

export default function Dashboard() {
  const pendingProducts = mockProducts.filter(p => p.status === 'pending');
  const recentOrders = mockOrders.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">대시보드</h1>
          <p className="text-sm text-gray-500 mt-0.5">수집 플랫폼 현황을 한눈에 확인하세요.</p>
        </div>
        <div className="text-xs text-gray-400 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
          2026년 3월 8일 기준
        </div>
      </div>

      {/* 검수 대기 알림 배너 */}
      {pendingProducts.length > 0 && (
        <div
          className="flex items-center justify-between p-4 rounded-xl"
          style={{ background: 'rgba(232,52,28,0.06)', border: '1px solid rgba(232,52,28,0.2)' }}
        >
          <div className="flex items-center gap-3">
            <AlertCircle size={18} style={{ color: SOOZIP_RED }} />
            <div>
              <span className="text-sm font-semibold" style={{ color: SOOZIP_RED }}>
                검수 대기 상품 {pendingProducts.length}건
              </span>
              <span className="text-sm text-gray-600 ml-2">이 승인을 기다리고 있습니다.</span>
            </div>
          </div>
          <Link href="/products/review">
            <span
              className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white transition-all"
              style={{ background: SOOZIP_RED }}
            >
              검수하러 가기
            </span>
          </Link>
        </div>
      )}

      {/* KPI 카드 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrendingUp}
          label="이번달 매출"
          value={`₩${(dashboardStats.totalSales / 10000).toFixed(0)}만`}
          sub="2026년 3월 누계"
          trend={dashboardStats.monthlyGrowth}
          color={SOOZIP_RED}
        />
        <StatCard
          icon={ShoppingCart}
          label="총 주문수"
          value={dashboardStats.totalOrders.toLocaleString()}
          sub="이번달 주문"
          trend={8.2}
          color="#3B82F6"
        />
        <StatCard
          icon={Package}
          label="검수 대기"
          value={`${dashboardStats.pendingProducts}건`}
          sub="즉시 처리 필요"
          color="#F59E0B"
        />
        <StatCard
          icon={Users}
          label="활성 파트너"
          value={`${dashboardStats.activePartners}개`}
          sub={`신규 회원 오늘 +${dashboardStats.newMembersToday}`}
          color="#22C55E"
        />
      </div>

      {/* 차트 영역 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 매출 추이 */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">매출 추이</h3>
              <p className="text-xs text-gray-500">최근 18일</p>
            </div>
            <div className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-50 text-green-700">
              +{dashboardStats.monthlyGrowth}% ↑
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={salesChartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={SOOZIP_RED} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={SOOZIP_RED} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false}
                tickFormatter={v => `${(v / 10000).toFixed(0)}만`} />
              <Tooltip
                formatter={(v: number) => [`₩${v.toLocaleString()}`, '매출']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E5E7EB' }}
              />
              <Area type="monotone" dataKey="amount" stroke={SOOZIP_RED} strokeWidth={2}
                fill="url(#salesGrad)" dot={false} activeDot={{ r: 4, fill: SOOZIP_RED }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 카테고리 비율 */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-gray-900">카테고리별 판매</h3>
            <p className="text-xs text-gray-500">이번달 비율</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={categoryChartData}
                cx="50%" cy="50%"
                innerRadius={45} outerRadius={70}
                dataKey="value"
                paddingAngle={3}
              >
                {categoryChartData.map((_, i) => (
                  <Cell key={i} fill={[SOOZIP_RED, '#3B82F6', '#22C55E', '#F59E0B', '#8B5CF6'][i % 5]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, '']} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {categoryChartData.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: [SOOZIP_RED, '#3B82F6', '#22C55E', '#F59E0B', '#8B5CF6'][i % 5] }}
                  />
                  <span className="text-gray-600">{item.name}</span>
                </div>
                <span className="font-semibold text-gray-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 하단 테이블 영역 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 검수 대기 상품 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900">검수 대기 상품</h3>
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                style={{ background: SOOZIP_RED }}
              >
                {pendingProducts.length}
              </span>
            </div>
            <Link href="/products/review">
              <span className="text-xs font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors">
                전체보기 <ArrowRight size={12} />
              </span>
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {pendingProducts.slice(0, 4).map(product => (
              <div key={product.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                <img
                  src={product.imageUrl}
                  alt={product.productName}
                  className="w-10 h-10 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">{product.productName}</div>
                  <div className="text-xs text-gray-500">{product.brandName} · {product.registeredAt}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="badge-pending">대기</span>
                </div>
              </div>
            ))}
            {pendingProducts.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                <CheckCircle size={32} className="mb-2 text-green-400" />
                <p className="text-sm">검수 대기 상품이 없습니다.</p>
              </div>
            )}
          </div>
        </div>

        {/* 최근 주문 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
            <h3 className="text-sm font-bold text-gray-900">최근 주문</h3>
            <Link href="/orders/list">
              <span className="text-xs font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors">
                전체보기 <ArrowRight size={12} />
              </span>
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentOrders.map(order => (
              <div key={order.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                <img
                  src={order.productImage}
                  alt={order.productName}
                  className="w-10 h-10 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">{order.productName}</div>
                  <div className="text-xs text-gray-500">{order.customerName} · {order.orderedAt.slice(5, 16)}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-semibold text-gray-900">₩{order.totalAmount.toLocaleString()}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[order.status]}`}>
                    {statusLabel[order.status]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 주문 상태 현황 */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="text-sm font-bold text-gray-900 mb-4">주문 상태 현황</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {orderStatusData.map(item => (
            <div
              key={item.status}
              className="flex flex-col items-center justify-center p-4 rounded-xl"
              style={{ background: `${item.color}10`, border: `1px solid ${item.color}25` }}
            >
              <div className="text-2xl font-bold" style={{ color: item.color }}>{item.count}</div>
              <div className="text-xs font-medium text-gray-600 mt-1">{item.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
