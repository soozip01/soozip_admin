/**
 * SOOZIP 관리자센터 - 정산 관리
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { CreditCard, CheckCircle, Clock, AlertCircle, Download } from 'lucide-react';
import { mockSettlements, type Settlement } from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

const statusLabel = {
  pending: '정산 대기',
  processing: '처리 중',
  completed: '정산 완료',
};

const statusColor = {
  pending: 'badge-pending',
  processing: 'bg-blue-100 text-blue-700',
  completed: 'badge-approved',
};

export default function SettlementPage() {
  const [settlements, setSettlements] = useState(mockSettlements);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'processing' | 'completed'>('all');

  const filtered = settlements.filter(s =>
    filterStatus === 'all' || s.status === filterStatus
  );

  const totalPending = settlements.filter(s => s.status === 'pending').reduce((acc, s) => acc + s.netAmount, 0);
  const totalProcessing = settlements.filter(s => s.status === 'processing').reduce((acc, s) => acc + s.netAmount, 0);
  const totalCompleted = settlements.filter(s => s.status === 'completed').reduce((acc, s) => acc + s.netAmount, 0);

  const handleProcess = (id: string) => {
    setSettlements(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'processing' as const } : s
    ));
    toast.success('정산 처리가 시작되었습니다.');
  };

  const handleComplete = (id: string) => {
    setSettlements(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'completed' as const, completedAt: new Date().toISOString().slice(0, 10) } : s
    ));
    toast.success('정산이 완료 처리되었습니다.');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">정산 관리</h1>
          <p className="text-sm text-gray-500 mt-0.5">파트너 브랜드 정산을 관리합니다.</p>
        </div>
        <button
          onClick={() => toast.info('엑셀 다운로드 기능은 준비 중입니다.')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <Download size={15} />
          엑셀 다운로드
        </button>
      </div>

      {/* 정산 현황 카드 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={16} className="text-amber-500" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">정산 대기</span>
          </div>
          <div className="text-2xl font-bold text-amber-600">₩{totalPending.toLocaleString()}</div>
          <div className="text-xs text-gray-500 mt-0.5">{settlements.filter(s => s.status === 'pending').length}건</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle size={16} className="text-blue-500" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">처리 중</span>
          </div>
          <div className="text-2xl font-bold text-blue-600">₩{totalProcessing.toLocaleString()}</div>
          <div className="text-xs text-gray-500 mt-0.5">{settlements.filter(s => s.status === 'processing').length}건</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle size={16} className="text-green-500" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">정산 완료</span>
          </div>
          <div className="text-2xl font-bold text-green-600">₩{totalCompleted.toLocaleString()}</div>
          <div className="text-xs text-gray-500 mt-0.5">{settlements.filter(s => s.status === 'completed').length}건</div>
        </div>
      </div>

      {/* 필터 + 테이블 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
          {[
            { key: 'all', label: '전체' },
            { key: 'pending', label: '대기' },
            { key: 'processing', label: '처리 중' },
            { key: 'completed', label: '완료' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === tab.key ? 'text-white' : 'text-gray-500 bg-gray-100 hover:bg-gray-200'
              }`}
              style={filterStatus === tab.key ? { background: SOOZIP_RED } : {}}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>브랜드</th>
                <th>정산 기간</th>
                <th>총 판매액</th>
                <th>수수료 (15%)</th>
                <th>정산 금액</th>
                <th>정산 예정일</th>
                <th>상태</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td>
                    <div className="text-sm font-semibold text-gray-900">{s.brandName}</div>
                    <div className="text-xs text-gray-400">{s.brandId}</div>
                  </td>
                  <td className="text-sm text-gray-700">{s.period}</td>
                  <td className="text-sm font-semibold text-gray-900">₩{s.totalSales.toLocaleString()}</td>
                  <td className="text-sm text-red-500">-₩{s.commission.toLocaleString()}</td>
                  <td className="text-sm font-bold text-gray-900">₩{s.netAmount.toLocaleString()}</td>
                  <td className="text-sm text-gray-700">{s.dueDate}</td>
                  <td>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${statusColor[s.status]}`}>
                      {statusLabel[s.status]}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-1.5">
                      {s.status === 'pending' && (
                        <button
                          onClick={() => handleProcess(s.id)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all"
                        >
                          처리 시작
                        </button>
                      )}
                      {s.status === 'processing' && (
                        <button
                          onClick={() => handleComplete(s.id)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-white transition-all"
                          style={{ background: '#22C55E' }}
                        >
                          완료 처리
                        </button>
                      )}
                      {s.status === 'completed' && (
                        <span className="text-xs text-gray-400">{s.completedAt}</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
