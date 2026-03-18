/**
 * SOOZIP 관리자센터 - 클레임 관리 (반품/교환)
 */
import { toast } from 'sonner';
import { AlertTriangle, RefreshCw, Package } from 'lucide-react';
import { mockOrders } from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

export default function Claims() {
  const claims = mockOrders.filter(o =>
    o.status === 'return_requested' || o.status === 'exchange_requested' || o.status === 'cancelled'
  );

  const statusLabel: Record<string, string> = {
    return_requested: '반품 요청',
    exchange_requested: '교환 요청',
    cancelled: '취소',
  };

  const statusColor: Record<string, string> = {
    return_requested: 'bg-orange-100 text-orange-700',
    exchange_requested: 'bg-cyan-100 text-cyan-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">클레임 관리</h1>
        <p className="text-sm text-gray-500 mt-0.5">반품, 교환, 취소 요청을 처리합니다.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: '반품 요청', count: claims.filter(c => c.status === 'return_requested').length, color: '#F97316' },
          { label: '교환 요청', count: claims.filter(c => c.status === 'exchange_requested').length, color: '#06B6D4' },
          { label: '취소', count: claims.filter(c => c.status === 'cancelled').length, color: '#EF4444' },
        ].map(item => (
          <div key={item.label} className="stat-card text-center">
            <div className="text-3xl font-bold mb-1" style={{ color: item.color }}>{item.count}</div>
            <div className="text-xs text-gray-500">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>주문번호</th>
                <th>상품</th>
                <th>주문자</th>
                <th>금액</th>
                <th>유형</th>
                <th>주문일시</th>
                <th>처리</th>
              </tr>
            </thead>
            <tbody>
              {claims.map(claim => (
                <tr key={claim.id}>
                  <td className="text-xs font-mono text-gray-700">{claim.orderNumber}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <img src={claim.productImage} alt="" className="w-10 h-10 rounded-lg object-cover border border-gray-100" />
                      <div className="text-sm font-medium text-gray-900 truncate max-w-[160px]">{claim.productName}</div>
                    </div>
                  </td>
                  <td>
                    <div className="text-sm font-medium text-gray-900">{claim.customerName}</div>
                  </td>
                  <td className="text-sm font-bold text-gray-900">₩{claim.totalAmount.toLocaleString()}</td>
                  <td>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${statusColor[claim.status]}`}>
                      {statusLabel[claim.status]}
                    </span>
                  </td>
                  <td className="text-xs text-gray-500">{claim.orderedAt}</td>
                  <td>
                    <button
                      onClick={() => toast.info('클레임 처리 기능은 준비 중입니다.')}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold text-white transition-all"
                      style={{ background: SOOZIP_RED }}
                    >
                      처리하기
                    </button>
                  </td>
                </tr>
              ))}
              {claims.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-16">
                    <Package size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-400">처리할 클레임이 없습니다.</p>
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
