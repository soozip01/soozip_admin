/**
 * SOOZIP 관리자센터 - 주문 관리
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { Search, ShoppingCart, ExternalLink } from 'lucide-react';
import { mockOrders, type OrderStatus } from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

const statusLabel: Record<OrderStatus, string> = {
  payment_complete: '결제완료',
  preparing: '배송준비',
  shipping: '배송중',
  delivered: '배송완료',
  cancelled: '취소',
  return_requested: '반품요청',
  exchange_requested: '교환요청',
};

const statusColor: Record<OrderStatus, string> = {
  payment_complete: 'bg-blue-100 text-blue-700',
  preparing: 'bg-amber-100 text-amber-700',
  shipping: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  return_requested: 'bg-orange-100 text-orange-700',
  exchange_requested: 'bg-cyan-100 text-cyan-700',
};

const statusCounts = (orders: typeof mockOrders) => ({
  all: orders.length,
  payment_complete: orders.filter(o => o.status === 'payment_complete').length,
  preparing: orders.filter(o => o.status === 'preparing').length,
  shipping: orders.filter(o => o.status === 'shipping').length,
  delivered: orders.filter(o => o.status === 'delivered').length,
  cancelled: orders.filter(o => o.status === 'cancelled').length,
});

export default function OrderList() {
  const [orders] = useState(mockOrders);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const counts = statusCounts(orders);

  const filtered = orders.filter(o => {
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchSearch = !search ||
      o.orderNumber.includes(search) ||
      o.customerName.includes(search) ||
      o.productName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const tabs = [
    { key: 'all' as const, label: '전체', count: counts.all },
    { key: 'payment_complete' as const, label: '결제완료', count: counts.payment_complete },
    { key: 'preparing' as const, label: '배송준비', count: counts.preparing },
    { key: 'shipping' as const, label: '배송중', count: counts.shipping },
    { key: 'delivered' as const, label: '배송완료', count: counts.delivered },
    { key: 'cancelled' as const, label: '취소', count: counts.cancelled },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">주문 관리</h1>
        <p className="text-sm text-gray-500 mt-0.5">플랫폼 전체 주문 현황을 관리합니다.</p>
      </div>

      {/* 상태 탭 카드 */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            className={`bg-white rounded-xl p-4 text-center border transition-all ${
              filterStatus === tab.key ? 'shadow-md' : 'border-gray-100 shadow-sm hover:shadow-md'
            }`}
            style={filterStatus === tab.key ? { borderColor: SOOZIP_RED } : {}}
          >
            <div
              className="text-2xl font-bold"
              style={filterStatus === tab.key ? { color: SOOZIP_RED } : { color: '#374151' }}
            >
              {tab.count}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">{tab.label}</div>
          </button>
        ))}
      </div>

      {/* 검색 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="주문번호, 주문자명, 상품명 검색"
            className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 w-64"
            style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
          />
        </div>
        <div className="ml-auto text-sm text-gray-500">
          총 <span className="font-bold text-gray-900">{filtered.length}</span>건
        </div>
      </div>

      {/* 테이블 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>주문번호</th>
                <th>상품</th>
                <th>브랜드</th>
                <th>주문자</th>
                <th>결제금액</th>
                <th>결제수단</th>
                <th>상태</th>
                <th>주문일시</th>
                <th>송장번호</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <tr key={order.id}>
                  <td>
                    <div className="text-xs font-mono text-gray-700">{order.orderNumber}</div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <img
                        src={order.productImage}
                        alt={order.productName}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-gray-100"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-[160px]">
                          {order.productName}
                        </div>
                        <div className="text-xs text-gray-400">수량 {order.quantity}개</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="text-sm font-medium text-gray-900">{order.brandName}</div>
                    <div className="text-xs text-gray-400">{order.brandId}</div>
                  </td>
                  <td>
                    <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                    <div className="text-xs text-gray-400">{order.customerId}</div>
                  </td>
                  <td>
                    <div className="text-sm font-bold text-gray-900">₩{order.totalAmount.toLocaleString()}</div>
                  </td>
                  <td className="text-sm text-gray-700">{order.paymentMethod}</td>
                  <td>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${statusColor[order.status]}`}>
                      {statusLabel[order.status]}
                    </span>
                  </td>
                  <td className="text-xs text-gray-500">{order.orderedAt}</td>
                  <td>
                    {order.trackingNumber ? (
                      <div className="text-xs font-mono text-blue-600">{order.trackingNumber}</div>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-16">
                    <ShoppingCart size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-400">해당하는 주문이 없습니다.</p>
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
